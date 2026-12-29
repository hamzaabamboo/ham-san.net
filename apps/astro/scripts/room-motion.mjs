import { party } from '../src/components/home/studio/things/party.ts';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import * as T from 'three';
assert.equal(process.env.GITHUB_ACTIONS, 'true');
await MeshoptDecoder.ready;
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
const base = 'apps/astro/src/';
const doc = await io.read(base + 'assets/room/soft.bin');
const scene = doc.getRoot().getDefaultScene();
const items = readFileSync(base + 'components/home/studio/items.ts', 'utf8');
const chosen = ['sleepy', 'ginger', 'raven', 'pink-bear', 'tealeye', 'peach', 'purple-suit'];
const rack = {};
for (const id of chosen) {
  const m = items.split("plush('" + id + "', [")[1].split(')')[0];
  const [x, y, z, size, yaw] = m.replace(']', '').split(',').map(Number);
  assert([x, y, z, size, yaw].every(Number.isFinite));
  const root = scene.listChildren().find((n) => n.getName() === 'plush-' + id);
  const points = [],
    indices = [];
  root.traverse((n) => {
    const mat = new T.Matrix4().fromArray(n.getWorldMatrix());
    for (const p of n.getMesh()?.listPrimitives() ?? []) {
      const start = points.length,
        a = p.getAttribute('POSITION');
      for (let i = 0; i < a.getCount(); i++)
        points.push(
          new T.Vector3().fromArray(a.getElement(i, [])).applyMatrix4(mat).multiplyScalar(size)
        );
      for (const i of p.getIndices().getArray()) indices.push(start + i);
    }
  });
  rack[id] = { x, y, z, yaw, size, points, indices };
}
const res = 0.014,
  near = (t, f) => {
    const [a, b, c] = t;
    const ax = Math.floor(Math.min(a.x, b.x, c.x) / res),
      bx = Math.floor(Math.max(a.x, b.x, c.x) / res);
    const ay = Math.floor(Math.min(a.y, b.y, c.y) / res),
      by = Math.floor(Math.max(a.y, b.y, c.y) / res);
    const az = Math.floor(Math.min(a.z, b.z, c.z) / res),
      bz = Math.floor(Math.max(a.z, b.z, c.z) / res);
    for (let x = ax; x <= bx; x++)
      for (let y = ay; y <= by; y++)
        for (let z = az; z <= bz; z++) if (f(x * 1e6 + y * 1e3 + z)) return true;
    return false;
  };
const ray = new T.Ray(),
  hit = new T.Vector3();
function intersects(s, t) {
  for (let i = 0; i < 3; i++) {
    const u = s[i],
      v = s[(i + 1) % 3];
    ray.origin.copy(u);
    ray.direction.subVectors(v, u);
    if (
      ray.intersectTriangle(t[0], t[1], t[2], false, hit) &&
      hit.distanceToSquared(u) <= ray.direction.lengthSq()
    )
      return true;
  }
  return false;
}
const mesh = (item, points, cache = false) => {
  const box = new T.Box3().setFromPoints(points),
    tri = [],
    grid = new Map();
  const { indices } = item;
  for (let i = 0; i < indices.length; i += 3) {
    const t = [points[indices[i]], points[indices[i + 1]], points[indices[i + 2]]];
    tri.push(t);
    if (cache)
      near(t, (key) => {
        let cells = grid.get(key);
        if (!cells) grid.set(key, (cells = []));
        cells.push(t);
      });
  }
  return { box, tri, grid };
};
const collide = (a, b) => {
  if (!a.box.intersectsBox(b.box)) return false;
  assert(b.grid.size);
  const ax = b.box.min.x,
    bx = b.box.max.x;
  for (const t of a.tri) {
    if (Math.max(t[0].x, t[1].x, t[2].x) < ax || Math.min(t[0].x, t[1].x, t[2].x) > bx) continue;
    if (near(t, (k) => b.grid.get(k)?.some((u) => intersects(t, u) || intersects(u, t))))
      return true;
  }
  return false;
};
const clearance = (item, points) => {
  let d = 9;
  for (const v of points) {
    d = Math.min(d, v.z + 1.92);
    for (const x of [0.506, 1.084])
      for (const z of [-1.813, -1.49]) d = Math.min(d, Math.hypot(v.x - x, v.z - z) - 0.0115);
  }
  return Math.round(d * 10000) / 10;
};

const room = new T.Group();
const toys = {};
for (const [id, item] of Object.entries(rack)) {
  const holder = new T.Group();
  const geo = new T.BufferGeometry().setFromPoints(
    item.points.map((p) => p.clone().divideScalar(item.size))
  );
  geo.setIndex(item.indices);
  holder.add(new T.Mesh(geo, new T.MeshStandardMaterial()));
  holder.name = 'Item plush-' + id;
  holder.position.set(item.x, item.y, item.z);
  holder.rotation.y = item.yaw;
  holder.scale.setScalar(item.size);
  holder.updateMatrix();
  holder.userData.home = holder.matrix.clone();
  toys[id] = holder;
  room.add(holder);
}
for (const name of ['Item beanbag', 'Item plush-cat']) {
  const h = new T.Group();
  h.add(new T.Mesh(new T.BoxGeometry(0.01, 0.01, 0.01), new T.MeshBasicMaterial()));
  h.name = name;
  h.position.set(name === 'Item beanbag' ? 1.99 : 0.4, 0.01, name === 'Item beanbag' ? 0.55 : 1.59);
  room.add(h);
}
const unique = [
  [-2.9482663983441677, 0.08065892352604709, 2.2110798808746823],
  [-2.9497961945386706, 0.08055726867722013, 1.2929604279806526],
  [-2.96438025554696, 0.08072697117722272, 0.9187405573410272],
  [-2.9643948542066285, 0.08072697117722577, 0.4956185492841354],
  [-2.8865989447596974, 0.08072697117722577, 0.17649070746371942],
  [-2.8865210709764684, 0.08072697117722882, -0.5167199258007233],
  [-2.3822679995384606, 0.08089658867723443, -0.5174135109954787],
  [-2.3816368943176407, 0.08089658867723742, 0.175304702276031],
  [-2.464374964611176, 0.08089658867723742, 0.4947965983909812],
  [-2.564336805068196, 0.08089658867724042, 0.917837689278175],
  [-2.561731731840376, 0.08106612117724005, 1.2917097660746384],
  [-2.5617276306100614, 0.08106612117724304, 2.210632280861313]
].map((p) => ({ glyph: null, at: new T.Vector3(...p) }));
assert.equal(unique.length, 12);
const title = {
  perches(lane) {
    return lane === 0.24 ? unique.slice(0, 6).reverse() : unique.slice(6);
  },
  press() {}
};
let action;
const angular = {};
let prior = {};
function measure(phase, frame) {
  for (const id of ['sleepy', 'peach', 'pink-bear', 'raven']) {
    const m = toys[id].userData.stage.matrix;
    const q = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().extractRotation(m));
    const prev = prior[id];
    if (prev) {
      const deg = (prev.angleTo(q) * 180) / Math.PI;
      const k = id + ' ' + phase;
      if (!angular[k] || angular[k][0] < deg) angular[k] = [+deg.toFixed(2), frame];
    }
    prior[id] = q;
  }
}
let checked = 0,
  maxHeight = 0,
  hops = 0,
  contacts = {},
  maxZ = -10,
  minZ = 10,
  minPost = 500;
const block = (x, y, z, X, Y, Z) => new T.Box3(new T.Vector3(x, y, z), new T.Vector3(X, Y, Z));
const obstacles = {
  desk: block(-1.783, 0.694, -1.553, -1.067, 0.72, -0.017),
  legs: block(-1.76, 0.006, -1.405, -1.14, 0.693, -0.165),
  monitor: block(-1.73, 0.855, -1.164, -1.58, 1.343, -0.516),
  stand: block(-1.76, 0.719, -1.385, -1.54, 0.854, -0.285),
  keyboard: block(-1.579, 0.737, 0.095, -1.377, 0.805, 1.065),
  chair: block(-0.932, 0.018, -1.071, -0.304, 0.858, -0.51)
};
const visits = new Set();
const inspect = (scenario, frame) => {
  const active = {};
  const get = (id) => {
    if (active[id]) return active[id];
    const holder = toys[id];
    const m = holder.matrix
      .clone()
      .multiply(holder.userData.stage.matrix)
      .scale(new T.Vector3().setScalar(1 / rack[id].size));
    const points = rack[id].points.map((p) => p.clone().applyMatrix4(m));
    const box = new T.Box3().setFromPoints(points);
    return (active[id] = { box, points });
  };
  const check = (left, right) => {
    const a = get(left),
      b = get(right);
    if (!a.box.intersectsBox(b.box)) return;
    const thin = (id, pose, limit, less, cache) => {
      const { indices } = rack[id],
        { points } = pose;
      const subset = [];
      for (let i = 0; i < indices.length; i += 3) {
        const x = indices[i],
          y = indices[i + 1],
          z = indices[i + 2];
        if (
          less
            ? Math.min(points[x].x, points[y].x, points[z].x) > limit
            : Math.max(points[x].x, points[y].x, points[z].x) < limit
        )
          continue;
        subset.push(x, y, z);
      }
      return mesh({ indices: subset }, points, cache);
    };
    if (collide(thin(left, a, b.box.min.x, false, false), thin(right, b, a.box.max.x, true, true)))
      fail(left + '-' + right);
  };
  const fail = (pair) => {
    if (!contacts[scenario + ' ' + pair])
      console.log(
        'at',
        scenario,
        frame,
        pair,
        JSON.stringify(
          Object.fromEntries(
            ['sleepy', 'raven', 'pink-bear', 'peach'].map((id) => [
              id,
              get(id)
                .box.getCenter(new T.Vector3())
                .toArray()
                .map((x) => Math.round(x * 1000))
            ])
          )
        )
      );
    const name = scenario + ' ' + pair;
    let c = (contacts[name] ??= { count: 0, first: frame });
    c.count++;
    c.last = frame;
  };
  const a = get('sleepy');
  const origin = new T.Vector3()
    .setFromMatrixPosition(toys.sleepy.userData.stage.matrix)
    .multiplyScalar(rack.sleepy.size)
    .add(toys.sleepy.position);
  maxZ = Math.max(maxZ, origin.z);
  minZ = Math.min(minZ, origin.z);
  if (origin.z > 0.35 && origin.y > 0.65) hops++;
  if (a.box.min.z < -1.49) {
    maxHeight = Math.max(maxHeight, a.box.max.y);
    if (a.box.max.y > 0.7266 && a.points.some((p) => p.z < -1.487 && p.y > 0.7266))
      fail('top-shelf');
    if (a.box.min.y < 0.42 && a.points.some((p) => p.z < -1.49 && p.y < 0.42)) fail('bottom-shelf');
  }
  for (const id of ['pink-bear', 'peach', 'purple-suit', 'tealeye']) {
    const v = get(id);
    if (v.points.some((p) => p.z < -1.4866 && p.y < 0.7566)) fail(id + '-shelf');
  }
  for (const id of ['raven', 'ginger']) {
    const b = get(id);
    if (b.points.some((p) => p.z < -1.487 && p.y > 0.7266)) fail(id + '-top');
    if (b.points.some((p) => p.z < -1.49 && p.y < 0.42)) fail(id + '-bottom');
  }
  for (const [i, id] of chosen.entries()) {
    const { box, points } = get(id);
    if (scenario === 'normal' && box.max.x < -2.15) visits.add(id);
    for (const [obstacle, bounds] of Object.entries(obstacles)) {
      if (!box.intersectsBox(bounds)) continue;
      const ix = rack[id].indices;
      for (let j = 0; j < ix.length; j += 3) {
        const triangle = new T.Triangle(points[ix[j]], points[ix[j + 1]], points[ix[j + 2]]);
        if (bounds.intersectsTriangle(triangle)) {
          fail(id + '-' + obstacle);
          break;
        }
      }
    }
    for (const other of chosen.slice(i + 1)) check(id, other);
    const gap = clearance(rack[id], get(id).points);
    minPost = Math.min(minPost, gap);
    if (gap < 0) fail(id + '-post');
  }
  checked++;
};
const options = { wild: false, grooving: true, busy: false, letters: false, view: 0 };
function tick(opt = options, looks = 0) {
  action.update(opt, 1 / 60, looks);
}
const cutoffs = new Set([
  187,
  199,
  212,
  234,
  256,
  280,
  318,
  425,
  572,
  783,
  870,
  942,
  988,
  1020,
  1140,
  ...Array.from({ length: 54 }, (_, i) => 200 + i * 16),
  ...Array.from({ length: 132 }, (_, i) => 400 + i * 4),
  ...Array.from({ length: 32 }, (_, i) => 712 + i),
  ...Array.from({ length: 120 }, (_, i) => 900 + i)
]);
console.log('Interrupted trips', cutoffs.size);
for (const cutoff of cutoffs) {
  prior = {};
  action = party(room, title);
  for (let i = 0; i < cutoff; i++) {
    tick({ ...options, letters: true, wild: true, view: -0.9 });
    if (cutoff === 1140 || i === cutoff - 1) measure('normal', i);
    if (cutoff === 1140) inspect('normal', i);
  }
  for (let i = 0; i < 42; i++) {
    tick();
    measure('return', cutoff + '+' + i);
    inspect('return' + cutoff, i);
  }
  action.reset();
}
for (const id of ['ginger', 'raven', 'sleepy', 'pink-bear', 'peach', 'tealeye', 'purple-suit']) {
  for (const angle of [0, -0.8, 0.8]) {
    const scene = { ...options, view: angle };
    const mouse = Math.sign(angle);
    action = party(room, title);
    for (let i = 0; i < 140; i++) tick(scene, mouse);
    const p = toys[id].position.clone();
    const h = new T.Box3().setFromObject(toys[id]);
    p.y = h.getCenter(new T.Vector3()).y;
    p.z += 0.75;
    action.cheer(new T.Ray(p, new T.Vector3(0, 0, -1)), 1);
    for (let i = 0; i < 36; i++) {
      tick(scene, mouse);
      inspect('tap ' + id + ' ' + angle, i);
    }
    action.reset();
  }
}
console.log({ angular });
console.log({ checked, hops, minZ, maxZ, maxHeight, minPost, contacts });
assert.deepEqual(contacts, {});
assert.deepEqual([...visits].sort(), ['peach', 'pink-bear', 'raven']);
assert(hops > 0 && maxZ > 0.5 && minZ < -1.6);
for (const [who, [degrees]] of Object.entries(angular)) assert(degrees < 90, who);
