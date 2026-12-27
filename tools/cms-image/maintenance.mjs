import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { generateKeyPairSync, privateDecrypt, randomBytes } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';

const env = process.env;
assert.equal(env.CMS_IMAGE_TEST, '1');
assert.equal(env.DATABASE_HOST, 'cms-db');
assert.equal(env.STRAPI_TELEMETRY_DISABLED, 'true');
assert.ok(!env.S3_ENDPOINT || env.S3_ENDPOINT === 'http://cms-store:9000');

function run(script, args = [], values = {}) {
  const result = spawnSync(process.execPath, [`/checks/${script}.cjs`, ...args], {
    env: { ...env, ...values },
    encoding: 'utf8',
    timeout: 60000
  });
  assert.equal(result.status, 0, `Maintenance operation failed: ${script} ${args.join(' ')}`);
  return result.stdout;
}

async function checkAccess() {
  const nonce = randomBytes(16).toString('hex');
  const { publicKey, privateKey } = generateKeyPairSync('rsa', { modulusLength: 4096 });
  const issued = run('cms-access', ['issue'], {
    CMS_ACCESS_NONCE: nonce,
    CMS_ACCESS_PUBLIC_KEY: publicKey.export({ type: 'spki', format: 'pem' })
  });
  const encoded = issued.match(/^CMS_ACCESS_ENVELOPE=(.+)$/m)?.[1];
  assert.ok(encoded && issued.match(/^CMS_LOCALES=.*\bth\b/m));
  const token = JSON.parse(Buffer.from(encoded, 'base64'));
  assert.ok(token.nonce === nonce && token.ciphertext && token.id);
  const value = privateDecrypt(
    { key: privateKey, oaepHash: 'sha256' },
    Buffer.from(token.ciphertext, 'base64')
  );
  const projects = () =>
    fetch('http://127.0.0.1:1337/api/projects', {
      headers: { Authorization: `Bearer ${value}` },
      signal: AbortSignal.timeout(5000),
      redirect: 'error'
    });
  const allowed = await projects();
  assert.equal(allowed.status, 200);
  assert.equal((await allowed.json()).data[0].slug, 'test-project');
  const revoked = run('cms-access', ['revoke'], {
    CMS_ACCESS_NONCE: nonce,
    CMS_ACCESS_TOKEN_ID: String(token.id)
  });
  assert.ok(revoked.includes(`CMS_ACCESS_REVOKED=${token.id}`));
  const denied = await projects();
  assert.ok([401, 403].includes(denied.status));
  await denied.body.cancel();
  console.log('Custom access issued, used and revoked. Thai locale available.');
}

function checkCatalog() {
  const account = 'image-test';
  const date = new Date().toISOString();
  const post = {
    id: '1',
    url: 'https://example.invalid/1',
    createdAt: date,
    author: { userName: account },
    hashtags: [],
    mentions: [],
    media: []
  };
  const snapshot = {
    account,
    fetchedAt: date,
    newestSeenAt: date,
    hashtagQueries: [],
    posts: [post]
  };
  const values = {
    PHOTO_CATALOG_SNAPSHOT_GZIP_BASE64: gzipSync(JSON.stringify(snapshot)).toString('base64')
  };
  const plan = run('import-photo-catalog', [], values);
  assert.ok(plan.includes('mode=dry-run posts=1 create=1 update=0 unchanged=0'));
  const saved = run('import-photo-catalog', ['--write'], values);
  assert.ok(saved.includes('readback=verified watermark=updated'));
  const repeat = run('import-photo-catalog', [], values);
  assert.ok(repeat.includes('create=0 update=0 unchanged=1 catalog=unchanged'));
  console.log('Catalog preview, import, field readback and repeat preview passed.');
}

function checkMigration() {
  const plan = run('migrate-local-media');
  assert.ok(plan.includes('mode=dry-run localFiles=1 assets=2 alreadyAwsS3=1'));
  const saved = run('migrate-local-media', ['--write'], {
    MEDIA_MIGRATION_BACKUP_DIR: '/tmp/backup'
  });
  assert.ok(saved.includes('mode=write localFiles=1 assets=2 alreadyAwsS3=1 readback=verified'));
  const repeat = run('migrate-local-media');
  assert.ok(repeat.includes('mode=dry-run localFiles=0 assets=0 alreadyAwsS3=2'));
  console.log('Local image and thumbnail migrated to S3. Byte and metadata readback passed.');
}

async function checkHomepage() {
  const input = { en: 'test-en', ja: 'test-ja', th: 'test-th' };
  const path = '/tmp/focus.json';
  await writeFile(path, JSON.stringify(input), { flag: 'wx' });
  const focus = (...args) => run('import-homepage-focus', ['--input', path, ...args]);
  assert.ok(focus('--preflight-publish').includes('draftUpdates=3 publications=3'));
  assert.ok(focus('--write', '--publish').includes('mode=publish draftUpdates=3 publications=3'));
  assert.ok(focus().includes('mode=dry-run draftUpdates=0 publications=0'));
  console.log('Homepage localized, published and read back in English, Japanese and Thai.');
}

async function prepareLocalMedia(app, banner) {
  const source = new URL(banner.url);
  assert.equal(source.origin, 'http://cms-store:9000');
  const response = await fetch(source, { redirect: 'error', signal: AbortSignal.timeout(5000) });
  assert.equal(response.status, 200);
  const bytes = new Uint8Array(await response.arrayBuffer());
  const filepath = '/tmp/local.png';
  await writeFile(filepath, bytes, { flag: 'wx' });
  const [file] = await app
    .plugin('upload')
    .service('upload')
    .upload({
      data: {},
      files: { filepath, originalFilename: 'local.png', mimetype: 'image/png', size: bytes.length }
    });
  assert.equal(file.provider, 'local');
  assert.ok(file.url.startsWith('/uploads/') && file.formats.thumbnail.url.startsWith('/uploads/'));
}

if (env.CMS_CHECK_ACCESS === '1') {
  await checkAccess();
  process.exit(0);
}

if (env.S3_ENDPOINT) checkMigration();
else checkCatalog();

const fromStrapi = createRequire(import.meta.resolve('@strapi/strapi'));
const { compileStrapi, createStrapi } = fromStrapi('@strapi/core');
const app = createStrapi(await compileStrapi({ appDir: process.cwd() }));
try {
  await app.load();
  const entries = await app.documents('api::project.project').findMany({
    status: 'published',
    populate: ['tags', 'banner']
  });
  assert.equal(entries.length, 1);
  assert.equal(entries[0].slug, 'test-project');
  assert.equal(entries[0].workDays, 5);
  assert.equal(entries[0].tags[0].slug, 'test-tag');
  assert.equal(entries[0].banner.provider, 'aws-s3');
  const provider = app.plugin('upload').provider;
  assert.equal(typeof app.plugin('users-permissions').service('role').find, 'function');
  if (env.S3_ENDPOINT) {
    assert.equal(await provider.objectExists(entries[0].banner), true);
    const media = await app.db.query('plugin::upload.file').findMany();
    assert.equal(media.length, 2);
    for (const image of media) {
      assert.equal(image.provider, 'aws-s3');
      assert.ok(await provider.objectExists(image));
      assert.ok(await provider.objectExists(image.formats.thumbnail));
    }
    console.log('S3 lookup passed for both originals and both thumbnails.');
  } else {
    assert.equal(await app.db.query('api::kameko-post.kameko-post').count(), 1);
    const file = { ext: '.txt', hash: 'readback', buffer: randomBytes(32) };
    await provider.upload(file);
    assert.equal(file.url, '/uploads/readback.txt');
    assert.deepEqual(await readFile('public/uploads/readback.txt'), file.buffer);
    await provider.delete(file);
    await assert.rejects(readFile('public/uploads/readback.txt'), { code: 'ENOENT' });
    await prepareLocalMedia(app, entries[0].banner);
    const locales = app.plugin('i18n').service('locales');
    if (!(await locales.findByCode('ja')))
      await locales.create({ code: 'ja', name: 'Japanese (ja)' });
    await app.documents('api::homepage.homepage').create({
      locale: 'en',
      status: 'published',
      data: { hero: 'test' }
    });
    console.log(
      'Maintenance startup, published relations and local upload, readback and removal passed.'
    );
  }
} finally {
  await app.destroy();
}

if (!env.S3_ENDPOINT) await checkHomepage();
