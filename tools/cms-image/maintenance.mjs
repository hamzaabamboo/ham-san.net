import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

assert.equal(process.env.CMS_IMAGE_TEST, '1');
assert.equal(process.env.DATABASE_HOST, 'cms-db');
assert.equal(process.env.STRAPI_TELEMETRY_DISABLED, 'true');
assert.equal(process.env.S3_ENDPOINT, undefined);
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
  assert.equal(entries[0].tags[0].slug, 'test-tag');
  assert.equal(entries[0].banner.provider, 'aws-s3');
  assert.equal(typeof app.plugin('upload').provider.upload, 'function');
  assert.equal(typeof app.plugin('users-permissions').service('role').find, 'function');
  assert.equal(await app.db.query('api::kameko-post.kameko-post').count(), 0);
  console.log('Maintenance startup, published records, photo catalog and local uploads passed.');
} finally {
  await app.destroy();
}
