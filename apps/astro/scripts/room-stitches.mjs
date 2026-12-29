import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import sharp from 'sharp';

assert.equal(process.env.GITHUB_ACTIONS, 'true');
sharp.concurrency(1);
const digest = (data) => createHash('sha256').update(data).digest('hex');
const path = 'apps/astro/src/assets/room/soft.bin';
const input = readFileSync(path);
assert.equal(digest(input), '789074c2410b70e18849054948bb06f6b5b6d35dc783dd6763d358005db2d4de');
await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready]);
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const doc = await io.readBinary(input);
const root = doc.getRoot();
const geometry = (model) => model.listAccessors().map((a) => digest(a.getArray()));
const original = geometry(root);
let masks = 0;
let pixels = 0;
let fitted = 0;
for (const material of root.listMaterials()) {
  const glow = material.getEmissiveTexture();
  if (!glow) continue;
  const cloth = material.getBaseColorTexture();
  assert.equal(cloth.getName(), 'Chain stitch on fleece');
  assert.equal(glow.getMimeType(), 'image/webp');
  const { width, height } = await sharp(cloth.getImage()).metadata();
  const old = glow.getImage();
  const size = await sharp(old).metadata();
  pixels += size.width * size.height;
  fitted += width * height;
  const next = await sharp(old).resize(width, height).webp({ lossless: true, effort: 6 }).toBuffer();
  const check = await sharp(next).metadata();
  assert.equal(check.width, width);
  assert.equal(check.height, height);
  const levels = async (image) => (await sharp(image).stats()).channels.map((c) => c.mean);
  const before = await levels(old);
  const after = await levels(next);
  assert(before.every((value, i) => Math.abs(value - after[i]) < 0.25));
  console.log(glow.getName(), size.width, width, old.length, next.length);
  glow.setImage(next);
  masks++;
}
assert.equal(masks, 4);
const packed = await io.writeBinary(doc);
const saved = (await io.readBinary(packed)).getRoot();
assert.deepEqual(geometry(saved), original);
const images = (model) => model.listTextures().map((t) => digest(t.getImage()));
assert.deepEqual(images(saved), images(root));
console.log({ pixels, fitted, bytes: packed.length, digest: digest(packed) });
assert(packed.length < input.length);
writeFileSync(path, packed);
