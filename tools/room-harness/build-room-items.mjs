import { readdirSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import { NodeIO, Document, getBounds } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import {
  dedup,
  flatten,
  join,
  mergeDocuments,
  meshopt,
  prune,
  simplify,
  textureCompress,
  unpartition,
  weld
} from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';

const [source, output] = process.argv.slice(2, 4).map((path) => resolve(path));
const wanted = process.argv.slice(4);
if (!source || !output) throw new Error('Usage: build-room-items.mjs <models directory> <output.glb> [ids]');
const detail = { chair: 14000, beanbag: 9000 };
const facing = {
  'plush-ginger': 13, 'plush-pink-bear': -8, 'plush-white-cat': -12,
  'plush-blonde': 181, 'plush-purple-suit': 191, cap: 179, duffel: 185
};
await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'meshopt.decoder': MeshoptDecoder,
  'meshopt.encoder': MeshoptEncoder
});
const triangles = (document) =>
  document
    .getRoot()
    .listMeshes()
    .flatMap((mesh) => mesh.listPrimitives())
    .reduce((sum, part) => sum + (part.getIndices() ?? part.getAttribute('POSITION')).getCount() / 3, 0);

const multiply = ([ax, ay, az, aw], [bx, by, bz, bw]) => [
  aw * bx + ax * bw + ay * bz - az * by,
  aw * by - ax * bz + ay * bw + az * bx,
  aw * bz + ax * by - ay * bx + az * bw,
  aw * bw - ax * bx - ay * by - az * bz
];
const rotate = ([x, y, z], angle) => [
  x * Math.cos(angle) + z * Math.sin(angle), y, z * Math.cos(angle) - x * Math.sin(angle)
];

const encoded = Uint8Array.from({ length: 256 }, (_, value) => {
  const light = value / 255;
  return Math.round(255 * (light <= 0.0031308 ? 12.92 * light : 1.055 * light ** (1 / 2.4) - 0.055));
});
const encodeColour = async (texture) => {
  const { data, info } = await sharp(texture.getImage()).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i++) data[i] = encoded[data[i]];
  texture.setImage(await sharp(data, { raw: info }).png().toBuffer()).setMimeType('image/png');
};

const collection = new Document();
const scene = collection.createScene('Room items');
for (const file of readdirSync(source).filter((name) => name.endsWith('.glb') && (!wanted.length || wanted.includes(basename(name, '.glb')))).sort()) {
  const id = basename(file, '.glb');
  const document = await io.read(resolve(source, file));
  await document.transform(flatten(), join(), weld());
  const before = triangles(document);
  const ratio = Math.min(1, (detail[id] ?? 7000) / before);
  await document.transform(simplify({ simplifier: MeshoptSimplifier, ratio, error: detail[id] ? 0.004 : 0.03 }));
  const turn = (-(facing[id] ?? 0) * Math.PI) / 360;
  for (const part of document.getRoot().listScenes()[0].listChildren())
    part.setRotation(multiply([0, Math.sin(turn), 0, Math.cos(turn)], part.getRotation())).setTranslation(rotate(part.getTranslation(), turn * 2));
  const { min, max } = getBounds(document.getRoot().listScenes()[0]);
  const scale = 1 / (max[1] - min[1]);
  const nodes = document.getRoot().listScenes()[0].listChildren();
  if (nodes.length !== 1) throw new Error(`${id} has ${nodes.length} nodes after joining`);
  const [node] = nodes;
  const [x, y, z] = node.getTranslation();
  node
    .setName(id)
    .setScale(node.getScale().map((value) => value * scale))
    .setTranslation([
      (x - (min[0] + max[0]) / 2) * scale,
      (y - min[1]) * scale,
      (z - (min[2] + max[2]) / 2) * scale
    ]);
  for (const material of document.getRoot().listMaterials()) {
    const painted = material.getName() === 'srgb';
    material.setName(id).setDoubleSided(false).setMetallicRoughnessTexture(null);
    material.setMetallicFactor(0).setRoughnessFactor(0.62);
    if (!painted) await encodeColour(material.getBaseColorTexture());
  }
  console.log(id, 'width', ((max[0] - min[0]) * scale).toFixed(2), 'depth', ((max[2] - min[2]) * scale).toFixed(2), Math.round(before), '->', Math.round(triangles(document)), 'triangles');
  const map = mergeDocuments(collection, document);
  scene.addChild(map.get(node));
}
for (const extra of collection.getRoot().listScenes()) if (extra !== scene) extra.dispose();
collection.getRoot().setDefaultScene(scene);
await collection.transform(
  dedup(),
  prune(),
  unpartition(),
  textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [512, 512], quality: 84 }),
  meshopt({ encoder: MeshoptEncoder, level: 'medium' })
);
await io.write(output, collection);
