import { readFileSync, writeFileSync } from 'node:fs';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import {
  dedup,
  mergeDocuments,
  meshopt,
  prune,
  quantize,
  reorder,
  simplify,
  textureCompress,
  unpartition,
  weld
} from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';

const [source, target, soft] = process.argv.slice(2);
if (!source || !target)
  throw new Error('Usage: pack-dog.mjs <dog.glb from make-dog.py> <dog.bin> [soft.bin]');
await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'meshopt.decoder': MeshoptDecoder,
  'meshopt.encoder': MeshoptEncoder
});
const document = await io.read(source);
for (const mesh of document.getRoot().listMeshes())
  for (const primitive of mesh.listPrimitives()) {
    const part = primitive.getAttribute('_PART');
    part.setArray(Uint8Array.from(part.getArray(), Math.round));
  }
await document.transform(
  dedup(),
  prune({ keepAttributes: true }),
  textureCompress({ encoder: sharp, targetFormat: 'webp', quality: 86 }),
  meshopt({ encoder: MeshoptEncoder, level: 'medium' })
);
await io.write(target, document);

if (soft) {
  const small = await io.read(source);
  for (const mesh of small.getRoot().listMeshes())
    for (const primitive of mesh.listPrimitives()) primitive.setAttribute('_PART', null);
  await small.transform(
    weld(),
    simplify({ simplifier: MeshoptSimplifier, ratio: 0.13, error: 0.02 }),
    prune(),
    textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [320, 320], quality: 84 }),
    reorder({ encoder: MeshoptEncoder }),
    quantize()
  );
  const all = await io.readBinary(new Uint8Array(readFileSync(soft)));
  const old = all
    .getRoot()
    .listNodes()
    .find((node) => node.getName() === 'plush-striped-dog');
  if (!old) throw new Error(`${soft} has no striped dog`);
  const map = mergeDocuments(all, small);
  const fresh = small
    .getRoot()
    .listNodes()
    .find((node) => node.getMesh());
  const [x, y, z] = fresh.getTranslation();
  old
    .setMesh(map.get(fresh.getMesh()))
    .setTranslation([x, y, z])
    .setRotation(fresh.getRotation())
    .setScale(fresh.getScale());
  for (const scene of all.getRoot().listScenes().slice(1)) scene.dispose();
  await all.transform(prune(), unpartition());
  writeFileSync(soft, await io.writeBinary(all));
}
