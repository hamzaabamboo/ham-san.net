import { createRequire } from 'node:module';

const api = 'http://127.0.0.1:1337';
const store = 'http://cms-store:9000';
const env = process.env;
let step = 'isolated production environment';

class Failure extends Error {}

function check(condition, message) {
  if (!condition) throw new Failure(message);
}

async function request(label, path, { token, body, method, status = 200, origin = api } = {}) {
  step = label;
  const url = new URL(path, origin);
  check(url.origin === origin && !url.username && !url.password, 'unexpected origin');
  const headers = new Headers();
  if (token) headers.set('authorization', `Bearer ${token}`);
  if (body && !(body instanceof FormData)) {
    headers.set('content-type', 'application/json');
    body = JSON.stringify(body);
  }
  const response = await fetch(url, {
    method: method ?? (body ? 'POST' : 'GET'),
    headers,
    body,
    redirect: 'error',
    signal: AbortSignal.timeout(15000)
  });
  check(response.status === status, `expected HTTP ${status}, received ${response.status}`);
  return response;
}

async function json(label, path, options) {
  const response = await request(label, path, options);
  check(response.headers.get('content-type')?.startsWith('application/json'), 'expected JSON');
  return response.json();
}

async function checkAdminShell() {
  const health = await request('health', '/_health', { status: 204 });
  check(health.headers.has('strapi'), 'missing Strapi header');
  const icon = await request('admin favicon', '/favicon.ico');
  const bytes = Buffer.from(await icon.arrayBuffer());
  check(bytes.subarray(1, 4).toString() === 'PNG', 'missing admin icon');
  const robots = await request('crawler directives', '/robots.txt');
  check(robots.headers.get('content-type')?.startsWith('text/plain'), 'missing robots.txt');
  const shell = await request('admin shell', '/admin/');
  check(shell.headers.get('content-type')?.startsWith('text/html'), 'expected HTML');
  const html = await shell.text();
  const entries = [...html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["']/gi)];
  check(entries.length > 0, 'missing admin entry');
  for (const [, src] of entries) {
    const script = await request('admin entry', new URL(src, shell.url));
    const type = script.headers.get('content-type');
    check(/^(application|text)\/javascript\b/i.test(type), 'expected JavaScript');
    const source = (await script.text()).trim();
    check(source && !source.startsWith('<'), 'empty script or HTML fallback');
  }
}

async function authenticate() {
  const credentials = { email: 'cms@example.invalid', password: env.CMS_TEST_PASSWORD };
  check(credentials.password?.length >= 32, 'missing test password');
  const registration = await json('register admin', '/admin/register-admin', {
    body: { ...credentials, firstname: 'CMS', lastname: 'Test' }
  });
  check(registration.data.user.email === credentials.email, 'unexpected admin');
  const { data: login } = await json('admin login', '/admin/login', { body: credentials });
  check(login.accessToken && login.user.id === registration.data.user.id, 'invalid login');
  const info = await json('admin environment', '/admin/information', { token: login.accessToken });
  const { version } = createRequire(import.meta.url)('@strapi/strapi/package.json');
  check(info.data.currentEnvironment === 'production', 'wrong server environment');
  check(info.data.strapiVersion === version, 'unexpected Strapi version');
  const { data } = await json('create content API token', '/admin/api-tokens', {
    token: login.accessToken,
    body: { name: 'Image test', type: 'full-access', lifespan: 7 * 86_400_000 },
    status: 201
  });
  check(data.type === 'full-access' && data.accessKey, 'missing API token');
  return data.accessKey;
}

async function uploadImage(token) {
  step = 'prepare isolated bucket';
  const fromProvider = createRequire(import.meta.resolve('@strapi/provider-upload-aws-s3'));
  const { S3Client, CreateBucketCommand, PutBucketPolicyCommand } =
    fromProvider('@aws-sdk/client-s3');
  const client = new S3Client({
    endpoint: store,
    forcePathStyle: true,
    region: env.S3_REGION,
    credentials: { accessKeyId: env.S3_ACCESS_KEY_ID, secretAccessKey: env.S3_SECRET_ACCESS_KEY }
  });
  const Bucket = env.S3_BUCKET;
  const Policy = JSON.stringify({
    Version: '2012-10-17',
    Statement: [
      {
        Effect: 'Allow',
        Principal: '*',
        Action: 's3:GetObject',
        Resource: `arn:aws:s3:::${Bucket}/*`
      }
    ]
  });
  await client.send(new CreateBucketCommand({ Bucket }));
  await client.send(new PutBucketPolicyCommand({ Bucket, Policy }));
  client.destroy();
  step = 'generate PNG';
  const strapi = createRequire(import.meta.resolve('@strapi/strapi'));
  const sharp = createRequire(strapi.resolve('@strapi/upload/package.json'))('sharp');
  const create = { width: 320, height: 320, channels: 3, background: 'blue' };
  const png = await sharp({ create }).png().toBuffer();
  const body = new FormData();
  body.append('files', new Blob([png], { type: 'image/png' }), 'smoke.png');
  const files = await json('upload PNG', '/api/upload', { token, body, status: 201 });
  check(files.length === 1 && files[0].provider === 'aws-s3', 'expected one S3 upload');
  const [image] = files;
  const root = env.S3_ROOT_PATH?.replace(/\/+$/, '');
  const prefix = [store, env.S3_BUCKET, root].filter(Boolean).join('/');
  const variants = [
    [image, 320],
    [image.formats?.thumbnail, 156]
  ];
  for (const [file, size] of variants) {
    step = `verify ${size}px PNG`;
    check(file?.width === size && file.height === size, 'incorrect dimensions');
    check(file.mime === 'image/png' && file.url === `${prefix}/${file.hash}.png`, 'bad media URL');
    const response = await request(step, file.url, { origin: store });
    check(response.headers.get('content-type') === 'image/png', 'incorrect object type');
    const bytes = Buffer.from(await response.arrayBuffer());
    const decoded = await sharp(bytes).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    check(decoded.info.width === size && decoded.info.height === size, 'incorrect object size');
    const expected = Buffer.alloc(size * size * 3, Buffer.from([0, 0, 255]));
    check(decoded.data.equals(expected), 'bad pixels');
  }
  return image;
}

async function checkContent(token, image) {
  const tag = { title: 'Test tag', slug: 'test-tag' };
  const project = { title: 'Test project', slug: 'test-project', effort: 'sprint', workDays: 3 };
  const { data: linked } = await json('publish tag', '/api/tags?status=published', {
    token,
    body: { data: tag },
    status: 201
  });
  check(linked.documentId && linked.publishedAt, 'tag not published');
  const { data: saved } = await json('publish project', '/api/projects?status=published', {
    token,
    body: { data: { ...project, tags: { connect: [linked.documentId] }, banner: image.id } },
    status: 201
  });
  check(saved.documentId && saved.publishedAt, 'project not published');
  const { data } = await json(
    'read published project',
    `/api/projects/${saved.documentId}?populate[0]=tags&populate[1]=banner`,
    { token }
  );
  check(data.documentId === saved.documentId, 'wrong document');
  check(data.publishedAt === saved.publishedAt, 'wrong publication date');
  check(
    Object.entries(project).every(([key, value]) => data[key] === value),
    'wrong project'
  );
  check(data.tags.length === 1 && data.tags[0].documentId === linked.documentId, 'missing tag');
  check(data.banner.id === image.id && data.banner.url === image.url, 'missing banner');

  const query = `{
    projects { documentId title tags { documentId title } }
    tags { documentId slug projects { documentId } }
  }`;
  const result = await json('GraphQL readback', '/graphql', { token, body: { query } });
  check(!result.errors, 'GraphQL returned errors');
  const { projects, tags } = result.data;
  check(projects.length === 1 && tags.length === 1, 'unexpected collection sizes');
  const [entry] = projects;
  const [topic] = tags;
  check(entry.documentId === saved.documentId && entry.title === project.title, 'wrong project');
  check(topic.documentId === linked.documentId && topic.slug === tag.slug, 'wrong tag');
  check(entry.tags.length === 1 && entry.tags[0].documentId === topic.documentId, 'wrong link');
  check(entry.tags[0].title === tag.title, 'wrong tag title');
  check(
    topic.projects.length === 1 && topic.projects[0].documentId === entry.documentId,
    'wrong inverse relation'
  );

  const path = `/api/projects/${saved.documentId}`;
  const { data: updated } = await json('update project', `${path}?status=published`, {
    method: 'PUT',
    token,
    body: { data: { workDays: 5 } }
  });
  check(updated.documentId === saved.documentId && updated.workDays === 5, 'wrong update');
  const { data: extra } = await json('create draft', '/api/projects?status=draft', {
    token,
    body: { data: { ...project, slug: 'extra-draft' } },
    status: 201
  });
  check(extra.documentId && !extra.publishedAt, 'unexpected published draft');
  const draft = `/api/projects/${extra.documentId}`;
  await request('delete draft', draft, { token, method: 'DELETE', status: 204 });
  await request('confirm deletion', `${draft}?status=draft`, { token, status: 404 });
}

try {
  check(
    env.CMS_IMAGE_TEST === '1' &&
      env.NODE_ENV === 'production' &&
      env.STRAPI_TELEMETRY_DISABLED === 'true' &&
      env.DATABASE_HOST === 'cms-db' &&
      env.S3_ENDPOINT === store &&
      env.S3_PUBLIC_BASE_URL?.replace(/\/+$/, '') === `${store}/${env.S3_BUCKET}`,
    'refusing to run outside the CMS image test'
  );
  await checkAdminShell();
  const init = await json('fresh database', '/admin/init');
  check(init.data.hasAdmin === false, 'admin already registered');
  for (const body of [undefined, { data: { title: 'Denied' } }]) {
    const label = body ? 'anonymous project write' : 'anonymous project read';
    const denied = await json(label, '/api/projects', { body, status: 403 });
    check(denied.error.status === 403 && denied.data === null, 'expected forbidden response');
  }
  const token = await authenticate();
  const image = await uploadImage(token);
  await checkContent(token, image);
  console.log('CMS image passed health, admin, permissions, upload, REST and GraphQL checks.');
} catch (error) {
  const reason = error instanceof Failure ? error.message : 'request or response processing failed';
  console.error(`CMS image failed at ${step}: ${reason}`);
  process.exitCode = 1;
}
