import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';
import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import { Vector3 } from 'three';

assert.equal(process.env.GITHUB_ACTIONS, 'true');
const pack = 'apps/astro/src/assets/room/soft.bin';
assert(statSync(pack).size <= 1446784);
await MeshoptDecoder.ready;
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
const room = (await io.read(pack)).getRoot();
const toys = room.getDefaultScene().listChildren().filter((t) => t.getName().startsWith('plush-'));
assert.equal(toys.length, 14);
assert.equal(room.listSkins().length, 0);
assert.equal(room.listAnimations().length, 0);

for (const [id, panel, axis, centre, expected] of [
  ['sleepy', 'Pleated check', 2, [0, 47, -245], 93],
  ['lemon', 'Head back', 2, [0, 22, -118], 34],
  ['tealeye', 'Head back', 1, [0, 16, 0], 28]
]) {
  const toy = toys.find((t) => t.getName() === 'plush-' + id);
  const node = toy.listChildren().find((n) => n.getName() === panel);
  const face = node.getMesh().listPrimitives()[0];
  assert.equal(face.getMaterial().getAlphaMode(), 'OPAQUE');
  assert(face.getMaterial().getDoubleSided());
  assert.equal(face.listTargets().length, 0);
  const positions = face.getAttribute('POSITION');
  const points = Array.from({ length: positions.getCount() }, (_, i) =>
    new Vector3().fromArray(positions.getElement(i, []))
      .multiply(new Vector3().fromArray(node.getScale()))
      .add(new Vector3().fromArray(node.getTranslation())).multiplyScalar(1000)
  );
  const hub = points.length - 1;
  const middle = points[hub];
  assert(middle.distanceTo(new Vector3(...centre)) < 0.01);
  const key = (i) => points[i].toArray().join(',');
  const edge = (a, b) => key(a) + '/' + key(b);
  const fan = [];
  const cloth = new Map();
  const indices = face.getIndices().getArray();
  for (let i = 0; i < indices.length; i += 3) {
    const tri = indices.subarray(i, i + 3);
    const c = tri.indexOf(hub);
    if (c >= 0) fan.push([tri[(c + 1) % 3], tri[(c + 2) % 3]]);
    else for (let j = 0; j < 3; j++) {
      const k = edge(tri[j], tri[(j + 1) % 3]);
      cloth.set(k, (cloth.get(k) ?? 0) + 1);
    }
  }
  assert.equal(fan.length, expected);
  const next = new Map();
  let turn = 0;
  for (const [a, b] of fan) {
    assert.equal(cloth.get(edge(b, a)), 1);
    assert(!next.has(key(a)));
    next.set(key(a), key(b));
    const s = points[a].clone().sub(middle);
    const t = points[b].clone().sub(middle);
    s.setComponent(axis, 0);
    t.setComponent(axis, 0);
    const cross = new Vector3().crossVectors(s, t).getComponent(axis);
    assert(Math.abs(cross) > 0.0001);
    turn += Math.atan2(cross, s.dot(t));
  }
  const start = key(fan[0][0]);
  let cursor = start;
  for (let i = 0; i < expected; i++) {
    const after = next.get(cursor);
    assert(next.delete(cursor));
    cursor = after;
  }
  assert.equal(cursor, start);
  assert.equal(next.size, 0);
  assert(Math.abs(Math.abs(turn) - Math.PI * 2) < 1e-6);
  console.log(id, 'closed edges', fan.length, 'winding', turn / (Math.PI * 2));
}
