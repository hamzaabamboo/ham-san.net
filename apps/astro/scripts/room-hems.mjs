import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import sharp from 'sharp';

assert.equal(process.env.GITHUB_ACTIONS, 'true');
sharp.concurrency(1);
await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready]);
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const file = 'apps/astro/src/assets/room/soft.bin';
const input = readFileSync(file);
const sha = (data) => createHash('sha256').update(data).digest('hex');
assert.equal(sha(input), 'e7c4ff75aecaa1934bbe09d73966172d4e3819cfe38c55405484692a27e11096');
const doc = await io.readBinary(input);
const nodes = doc.getRoot().getDefaultScene().listChildren();
const sig = (n) => [
  n.getName(),
  n.getMatrix(),
  n
    .getMesh()
    ?.listPrimitives()
    .map((p) => [
      sha(p.getIndices().getArray()),
      p
        .listSemantics()
        .sort()
        .map((s) => [s, sha(p.getAttribute(s).getArray())]),
      sha(p.getMaterial().getBaseColorTexture().getImage())
    ]),
  n.listChildren().map(sig)
];
const old = nodes.map(sig);
const clamp = (v) => Math.min(1, Math.max(0, v));
const coordinate = (m, i) =>
  m
    .getMesh()
    .listPrimitives()[0]
    .getAttribute('POSITION')
    .getElement(i, [])
    .map((x, k) => (x * m.getScale()[k] + m.getTranslation()[k]) * 1000);

function groups(p) {
  const ix = p.getIndices().getArray();
  const parent = Array.from({ length: p.getAttribute('POSITION').getCount() }, (_, i) => i);
  function root(i) {
    if (parent[i] !== i) parent[i] = root(parent[i]);
    return parent[i];
  }
  for (let i = 0; i < ix.length; i += 3)
    for (let j = 1; j < 3; j++) parent[root(ix[i + j])] = root(ix[i]);
  const sets = new Map();
  for (let i = 0; i < parent.length; i++) {
    const id = root(i);
    if (!sets.has(id)) sets.set(id, []);
    sets.get(id).push(i);
  }
  return [...sets.values()];
}

function closeHem(m, keep, rim, axis, centre, expected) {
  const p = m.getMesh().listPrimitives()[0];
  const edges = new Map();
  for (let i = 0; i < keep.length; i += 3) {
    if (!rim.has(keep[i]) && !rim.has(keep[i + 1]) && !rim.has(keep[i + 2])) continue;
    for (let k = 0; k < 3; k++) {
      const a = keep[i + k],
        b = keep[i + ((k + 1) % 3)];
      if (!edges.delete(b + '-' + a)) edges.set(a + '-' + b, [a, b]);
    }
  }
  const end = [...edges.values()].filter((pair) => pair.every((i) => rim.has(i)));
  assert.equal(end.length, expected);
  const seen = new Map();
  for (const [a, b] of end)
    for (const i of [a, b]) {
      const key = coordinate(m, i).join(',');
      seen.set(key, (seen.get(key) ?? 0) + 1);
    }
  assert.equal(seen.size, expected);
  for (const count of seen.values()) assert.equal(count, 2);
  const source = end[0][0],
    index = p.getAttribute('POSITION').getCount();
  const v = centre.map((x, k) => (x / 1000 - m.getTranslation()[k]) / m.getScale()[k]);
  assert(v.every((x) => Math.abs(x) < 1));
  const normal = [0, 0, 0];
  normal[axis] = -1;
  const uv = p.getAttribute('TEXCOORD_0').getElement(source, []);
  for (const [key, value] of [
    ['POSITION', v],
    ['NORMAL', normal],
    ['TEXCOORD_0', expected === 93 ? [6, 3.2] : uv]
  ]) {
    const attr = p.getAttribute(key),
      raw = attr.getArray();
    const copy = new raw.constructor(raw.length + value.length);
    copy.set(raw);
    attr.setArray(copy).setElement(index, value);
  }
  for (const [a, b] of end) keep.push(b, a, index);
}

async function soften(tex) {
  const { data, info } = await sharp(tex.getImage())
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  assert.deepEqual([width, height, channels], [512, 512, 3]);
  let seed = 811;
  const fib = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296 - 0.5;
  const offset = (s, x, y) => 3 * ((y + 128 * Math.floor(s / 4)) * width + x + 128 * (s % 4));
  for (let slot = 0; slot < 16; slot++) {
    const rgb = [0, 0, 0];
    for (let y = 6; y < 122; y++)
      for (let x = 6; x < 122; x++)
        for (let k = 0; k < 3; k++) rgb[k] += data[offset(slot, x, y) + k] / (116 * 116);
    for (let y = 0; y < 128; y++)
      for (let x = 0; x < 128; x++) {
        const hair = slot === 1 || slot === 2;
        const strand = hair ? 7 * fib() + 2.3 * Math.sin(x * 1.31 + y * 2.5) : 0;
        for (let k = 0; k < 3; k++) {
          const i = offset(slot, x, y) + k;
          const tone = rgb[k] + (data[i] - rgb[k]) * (hair ? 0.14 : 0.64) + strand;
          data[i] = Math.round(255 * clamp(tone / 255));
        }
      }
  }
  const out = await sharp(data, { raw: { width, height, channels } })
    .avif({ quality: 50, chromaSubsampling: '4:4:4', effort: 5 })
    .toBuffer();
  console.log('Felt bytes', tex.getImage().length, out.length);
  tex.setImage(out);
}

for (const name of ['sleepy', 'lemon', 'tealeye']) {
  const item = nodes.find((n) => n.getName() === 'plush-' + name);
  const kanata = name === 'sleepy',
    polka = name === 'lemon',
    standing = name === 'tealeye';
  let removed = 0,
    sealed = 0;
  for (const m of item.listChildren()) {
    const p = m.getMesh()?.listPrimitives()[0];
    if (!p) continue;
    const check = m.getName() === 'Pleated check';
    const cloth = p.getMaterial().getName() === 'Fabric';
    if (!check && !cloth) continue;
    if (cloth && !standing) await soften(p.getMaterial().getBaseColorTexture());
    const a = p.getAttribute('POSITION'),
      uv = p.getAttribute('TEXCOORD_0'),
      indices = p.getIndices();
    const axis = standing ? 1 : 2;
    const drop = new Set(),
      rim = new Set();
    for (const group of groups(p)) {
      const [s, t] = uv.getElement(group[0], []);
      const slot = Math.floor(s * 4) + 4 * Math.floor(t * 4);
      const pos = group.map((i) => coordinate(m, i)[axis]);
      const lo = Math.min(...pos),
        hi = Math.max(...pos);
      const filling = kanata
        ? slot === 5 && lo < -210
        : polka && slot === 8 && lo < -85 && hi > -60;
      const upperLeg = slot === 0 && (kanata ? hi < -185 : polka ? hi < -75 : hi < 36);
      if (!check && (filling || upperLeg)) {
        group.forEach((i) => drop.add(i));
        removed += group.length;
        continue;
      }
      const pleat =
        check || (polka && slot === 6 && lo < -90) || (standing && slot === 4 && lo < 19);
      const trim = kanata
        ? slot === 9 && lo < -207
        : polka && (slot === 7 || slot === 8) && lo < -89 && hi > -62;
      if (!pleat && !trim) continue;
      for (const i of group) {
        const z = coordinate(m, i)[axis];
        if (pleat && z < (standing ? 19 : kanata ? -213 : -89)) rim.add(i);
        if (standing) continue;
        const v = a.getElement(i, []);
        const weight = clamp(kanata ? (-z - 140) / 77 : (-z - 58) / 33);
        v[2] -= (weight * 0.026) / m.getScale()[2];
        if (polka) v[1] -= (weight * 0.00045) / m.getScale()[1];
        assert(v.every((x) => Math.abs(x) <= 1.00001));
        a.setElement(i, v);
      }
    }
    const keep = [...indices.getArray()].filter((i) => !drop.has(i));
    assert.equal(keep.length % 3, 0);
    if (rim.size) {
      closeHem(
        m,
        keep,
        rim,
        axis,
        standing ? [0, 16, 0] : kanata ? [0, 47, -245] : [0, 22, -118],
        standing ? 28 : kanata ? 93 : 34
      );
      sealed++;
    }
    const used = [...new Set(keep)].sort((a, b) => a - b);
    const map = new Map(used.map((v, i) => [v, i]));
    for (const attr of p.listAttributes()) {
      const arr = attr.getArray(),
        size = attr.getElementSize();
      const out = new arr.constructor(used.length * size);
      used.forEach((id, i) => out.set(arr.subarray(id * size, (id + 1) * size), i * size));
      attr.setArray(out);
    }
    indices.setArray(new (indices.getArray().constructor)(keep.map((i) => map.get(i))));
  }
  console.log(name, { removed, sealed });
  assert.equal(sealed, 1);
  assert(removed > 125);
}
const packed = await io.writeBinary(doc);
const result = await io.readBinary(packed);
const after = result.getRoot().getDefaultScene().listChildren();
assert.deepEqual(after.slice(0, 13).map(sig), old.slice(0, 13));
for (const [index, item] of after.entries()) {
  const children = nodes[index].listChildren();
  for (const [j, part] of item.listChildren().entries()) {
    if (!part.getMesh()) continue;
    for (const [k, p] of part.getMesh().listPrimitives().entries()) {
      const actual = p.getIndices().getArray();
      const original = children[j].getMesh().listPrimitives()[k].getIndices().getArray();
      assert.equal(actual.length, original.length);
      for (let i = 0; i < actual.length; i += 3) {
        const same = (offset) =>
          [0, 1, 2].every((d) => actual[i + d] === original[i + ((d + offset) % 3)]);
        assert(same(0) || same(1) || same(2));
      }
      original.set(actual);
    }
  }
}
assert.deepEqual(after.map(sig), nodes.map(sig));
assert.equal(sha(await io.writeBinary(result)), sha(packed));
console.log('Final bytes', packed.length, sha(packed));
assert(packed.length <= input.length);
writeFileSync(file, packed);
