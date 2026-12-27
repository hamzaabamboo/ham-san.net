import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { generateKeyPairSync, randomBytes } from 'node:crypto';
import { readFile } from 'node:fs/promises';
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

function checkAccess() {
  const nonce = randomBytes(16).toString('hex');
  const { publicKey } = generateKeyPairSync('rsa', { modulusLength: 4096 });
  const issued = run('cms-access', ['issue'], {
    CMS_ACCESS_NONCE: nonce,
    CMS_ACCESS_PUBLIC_KEY: publicKey.export({ type: 'spki', format: 'pem' })
  });
  const encoded = issued.match(/^CMS_ACCESS_ENVELOPE=(.+)$/m)?.[1];
  assert.ok(encoded && issued.match(/^CMS_LOCALES=.*\bth\b/m));
  const token = JSON.parse(Buffer.from(encoded, 'base64'));
  assert.ok(token.nonce === nonce && token.ciphertext && token.id);
  const revoked = run('cms-access', ['revoke'], {
    CMS_ACCESS_NONCE: nonce,
    CMS_ACCESS_TOKEN_ID: String(token.id)
  });
  assert.ok(revoked.includes(`CMS_ACCESS_REVOKED=${token.id}`));
  console.log('Custom access issued and revoked. Thai locale available.');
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

if (env.S3_ENDPOINT) {
  const migration = run('migrate-local-media');
  assert.ok(migration.includes('mode=dry-run localFiles=0 assets=0 alreadyAwsS3=1'));
} else {
  checkAccess();
  checkCatalog();
}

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
    console.log('Media migration preview and S3 object lookup passed.');
  } else {
    assert.equal(await app.db.query('api::kameko-post.kameko-post').count(), 1);
    const file = { ext: '.txt', hash: 'readback', buffer: randomBytes(32) };
    await provider.upload(file);
    assert.equal(file.url, '/uploads/readback.txt');
    assert.deepEqual(await readFile('public/uploads/readback.txt'), file.buffer);
    await provider.delete(file);
    await assert.rejects(readFile('public/uploads/readback.txt'), { code: 'ENOENT' });
    console.log(
      'Maintenance startup, published relations and local upload, readback and removal passed.'
    );
  }
} finally {
  await app.destroy();
}
