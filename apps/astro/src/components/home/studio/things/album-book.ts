import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { leaves } from '~/utils/room-photos';
import { clamp, dice, lerp, smootherstep } from './paper';

export const page = { across: 0.26, along: 0.36 };
const board = { thick: 0.0034, lap: 0.005, joint: 0.009 };
const card = { thick: 0.0014, pitch: 0.0019 };
const grid = { across: 18, along: 6 };
const span = board.thick + leaves * card.pitch + 0.001;
const linen = 0.036;
const lag = 0.2;
const twist = 0.14;
const floor = board.thick / 2;
const steps = Array.from({ length: grid.across + 1 }, (_, k) => (k / grid.across) ** 1.7);
export const cover = {
  across: page.across + board.lap - board.joint,
  along: page.along + board.lap * 2,
  linen: linen - board.joint
};
export const book = { across: page.across + board.lap, along: cover.along, thick: span };

export const weave = (size: number, threads: number) => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const pen = canvas.getContext('2d')!;
  const picture = pen.createImageData(size, size);
  const wide = size / threads;
  const tone = (n: number, along: number) =>
    0.84 + 0.2 * dice(n) + (dice(n + 77) > 0.86 ? 0.12 * Math.sin(along * 9 + n) : 0);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const [column, row] = [Math.floor(x / wide), Math.floor(y / wide)];
      const over = (column + row) % 2;
      const across = ((over ? x : y) % wide) / wide - 0.5;
      const along = ((over ? y : x) % wide) / wide - 0.5;
      const strand = over ? tone(column, y / size) : tone(row + 400, x / size);
      const shade = strand * (1 - 1.7 * across * across) * (1 - 0.8 * along * along);
      const value = 255 * clamp(shade - 0.05 * dice(x * 3.1 + y * 7.7), 0, 1);
      picture.data.set([value, value, value, 255], (y * size + x) * 4);
    }
  pen.putImageData(picture, 0, 0);
  return canvas;
};

const clothTile = 0.1;
export const cloth = (threads: HTMLCanvasElement, color: number) => {
  const map = new THREE.CanvasTexture(threads);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;
  return new THREE.MeshStandardMaterial({ color, map, roughness: 0.9, side: THREE.DoubleSide });
};

const boardShape = () => {
  const shape = new RoundedBoxGeometry(cover.across, board.thick, cover.along, 2, 0.0013);
  shape.translate(board.joint + cover.across / 2, 0, 0);
  const { position, uv } = shape.attributes;
  for (const { start, count, materialIndex } of shape.groups)
    for (let i = start; i < start + count; i++) {
      const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)];
      const across = (x - board.joint) / cover.across;
      if (materialIndex === 2) uv.setXY(i, across, 0.5 - z / cover.along);
      else if (materialIndex === 3) uv.setXY(i, 1 - across, 0.5 - z / cover.along);
      else uv.setXY(i, (x + y) / clothTile, (z + y) / clothTile);
    }
  return shape;
};

const leafShape = () => {
  const { across, along } = grid;
  const face = (across + 1) * (along + 1);
  const fore = face * 2;
  const head = fore + (along + 1) * 2;
  const tail = head + (across + 1) * 2;
  const total = tail + (across + 1) * 2;
  const uv = new Float32Array(total * 2);
  const [front, back, edges]: number[][] = [[], [], []];
  const quad = (list: number[], a: number, b: number, c: number, d: number) =>
    list.push(a, b, c, a, c, d);
  const spot = (c: number, r: number) => r * (across + 1) + c;
  for (let r = 0; r <= along; r++)
    for (let c = 0; c <= across; c++) {
      uv.set([steps[c], r / along], spot(c, r) * 2);
      uv.set([1 - steps[c], r / along], (face + spot(c, r)) * 2);
      if (c === across || r === along) continue;
      const corners = [spot(c, r), spot(c + 1, r), spot(c + 1, r + 1), spot(c, r + 1)];
      const [a, b, d, e] = corners;
      quad(front, a, b, d, e);
      quad(back, face + a, face + e, face + d, face + b);
    }
  for (let r = 0; r < along; r++) {
    const at = fore + r * 2;
    quad(edges, at + 1, at + 3, at + 2, at);
  }
  for (let c = 0; c < across; c++) {
    quad(edges, head + c * 2 + 3, head + c * 2 + 1, head + c * 2, head + c * 2 + 2);
    quad(edges, tail + c * 2 + 1, tail + c * 2 + 3, tail + c * 2 + 2, tail + c * 2);
  }
  const shape = new THREE.BufferGeometry();
  const place = new THREE.BufferAttribute(new Float32Array(total * 3), 3);
  const lean = new THREE.BufferAttribute(new Float32Array(total * 3), 3);
  shape.setAttribute('position', place);
  shape.setAttribute('normal', lean);
  shape.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  shape.setIndex([...front, ...back, ...edges]);
  shape.addGroup(0, front.length, 0);
  shape.addGroup(front.length, back.length, 1);
  shape.addGroup(front.length + back.length, edges.length, 2);
  shape.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 0.6);
  return { shape, place, lean, face, fore, head, tail };
};
type Leaf = ReturnType<typeof leafShape>;

const climb = (start: number, fade: number) => {
  let sum = 0;
  for (let k = 1; k < steps.length; k++)
    sum +=
      (steps[k] - steps[k - 1]) * Math.sin(start * Math.exp(-(steps[k] + steps[k - 1]) / 2 / fade));
  return sum * page.across;
};
const fadeFor = (start: number, height: number) => {
  let [low, high] = [0.0004, 0.7];
  for (let i = 0; i < 18; i++) {
    const middle = (low + high) / 2;
    if (climb(start, middle) < height) low = middle;
    else high = middle;
  }
  return high;
};

export const binding = (looks: {
  blue: THREE.Material;
  linen: THREE.Material;
  edge: THREE.Material;
  lid: THREE.Material;
  opening: THREE.Material;
  closing: THREE.Material;
  faces: [THREE.Material, THREE.Material][];
}) => {
  const group = new THREE.Group();
  const solid = (shape: THREE.BufferGeometry, look: THREE.Material | THREE.Material[]) => {
    const mesh = new THREE.Mesh(shape, look);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  const { blue } = looks;
  const lid = solid(boardShape(), [blue, blue, looks.lid, looks.opening, blue, blue]);
  const base = solid(boardShape(), [blue, blue, looks.closing, blue, blue, blue]);
  const bound = looks.faces.map(([front, back]) => {
    const leaf = leafShape();
    const mesh = solid(leaf.shape, [front, back, looks.edge]);
    mesh.frustumCulled = false;
    return { ...leaf, mesh };
  });

  const arc = 9;
  const ribs = arc + 6;
  const strip = new THREE.BufferGeometry();
  const stripPlace = new THREE.BufferAttribute(new Float32Array(ribs * 6), 3);
  const stripUv = new THREE.BufferAttribute(new Float32Array(ribs * 4), 2);
  strip.setAttribute('position', stripPlace);
  strip.setAttribute('uv', stripUv);
  strip.setIndex(
    Array.from({ length: ribs - 1 }, (_, k) => k * 2).flatMap((k) => [
      k,
      k + 1,
      k + 2,
      k + 2,
      k + 1,
      k + 3
    ])
  );
  const spine = solid(strip, looks.linen);
  spine.frustumCulled = false;

  const wrapSpine = (sigma: number, from: THREE.Vector2, to: THREE.Vector2, open: number) => {
    const outside = board.thick / 2 + 0.0004;
    const folds: [number, number][] = [
      [linen, outside],
      [board.joint + 0.0012, outside],
      [board.joint * 0.55, outside - 0.0016]
    ];
    const points = folds.map(([x, y]) => [
      to.x + Math.cos(open) * x - Math.sin(open) * y,
      to.y + Math.sin(open) * x + Math.cos(open) * y
    ]);
    const [start, end] = [
      [to.x - Math.sin(open) * outside, to.y + Math.cos(open) * outside],
      [from.x, from.y - outside]
    ];
    for (let k = 0; k < arc; k++) {
      const q = k / (arc - 1);
      const bulge = 0.0065 * Math.sin(sigma) * Math.sin(Math.PI * q) ** 0.7;
      points.push([
        lerp(start[0], end[0], q) - Math.sin(sigma) * bulge,
        lerp(start[1], end[1], q) + Math.cos(sigma) * bulge
      ]);
    }
    for (const [x, y] of [...folds].reverse()) points.push([from.x + x, from.y - y]);
    let length = 0;
    points.forEach(([x, y], k) => {
      if (k) length += Math.hypot(x - points[k - 1][0], y - points[k - 1][1]);
      for (const row of [0, 1]) {
        const z = (row ? -1 : 1) * (cover.along / 2 + 0.0003);
        stripPlace.setXYZ(k * 2 + row, x, Math.max(0.0003, y), z);
        stripUv.setXY(k * 2 + row, length / clothTile, z / clothTile);
      }
    });
    stripPlace.needsUpdate = stripUv.needsUpdate = true;
    strip.computeVertexNormals();
  };

  const rows = grid.along + 1;
  const columns = grid.across + 1;
  const xs = new Float32Array(rows * columns);
  const ys = new Float32Array(rows * columns);
  const angles = new Float32Array(rows * columns);

  const bend = (leaf: Leaf, n: number, t: number, sigma: number, shift: number) => {
    const deep = span - board.thick / 2 - 0.0005 - (n + 0.5) * card.pitch;
    const start = sigma - Math.PI / 2;
    const x0 = shift + Math.cos(sigma) * deep + Math.cos(start) * 0.001;
    const y0 = floor + Math.sin(sigma) * deep + Math.sin(start) * 0.001;
    const right = start > 0.001 ? fadeFor(start, floor + deep - y0) : 1;
    const left = t ? fadeFor(Math.PI - start, floor + span - deep - y0) : 1;
    const angleAt = (u: number, r: number) => {
      const lying = start * Math.exp(-u / right);
      if (!t) return lying;
      const over = Math.PI - (Math.PI - start) * Math.exp(-u / left);
      if (t === 1) return over;
      const late = lag * (1 - u) + twist * u * (r / grid.along);
      return lerp(lying, over, smootherstep(clamp(t * (1 + lag + twist) - late, 0, 1), 0, 1));
    };
    for (let r = 0; r < rows; r++) {
      let [x, y] = [x0, y0];
      for (let c = 0; c < columns; c++) {
        const at = r * columns + c;
        if (r && (!t || t === 1)) {
          xs[at] = xs[c];
          ys[at] = ys[c];
          angles[at] = angles[c];
          continue;
        }
        if (c) {
          const length = (steps[c] - steps[c - 1]) * page.across;
          const angle = angleAt((steps[c] + steps[c - 1]) / 2, r);
          x += Math.cos(angle) * length;
          y += Math.sin(angle) * length;
        }
        xs[at] = x;
        ys[at] = Math.max(y, card.thick);
        angles[at] = angleAt(steps[c], r);
      }
    }
    const { place, lean, face, fore, head, tail } = leaf;
    const half = card.thick / 2;
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < columns; c++) {
        const at = r * columns + c;
        const [above, below] = [
          Math.min(rows - 1, r + 1) * columns + c,
          Math.max(0, r - 1) * columns + c
        ];
        const z = (0.5 - r / grid.along) * page.along;
        const [cos, sin] = [Math.cos(angles[at]), Math.sin(angles[at])];
        const down = ((above - below) / columns / grid.along) * page.along;
        let nx = -sin * down;
        let ny = cos * down;
        let nz = cos * (ys[above] - ys[below]) - sin * (xs[above] - xs[below]);
        const size = Math.hypot(nx, ny, nz);
        nx /= size;
        ny /= size;
        nz /= size;
        const put = (i: number, side: number, ax: number, ay: number, az: number) => {
          place.setXYZ(
            i,
            xs[at] + nx * half * side,
            ys[at] + ny * half * side,
            z + nz * half * side
          );
          lean.setXYZ(i, ax, ay, az);
        };
        put(at, 1, nx, ny, nz);
        put(face + at, -1, -nx, -ny, -nz);
        if (c === grid.across) {
          put(fore + r * 2, 1, cos, sin, 0);
          put(fore + r * 2 + 1, -1, cos, sin, 0);
        }
        if (r === grid.along) {
          put(head + c * 2, 1, 0, 0, -1);
          put(head + c * 2 + 1, -1, 0, 0, -1);
        }
        if (!r) {
          put(tail + c * 2, 1, 0, 0, 1);
          put(tail + c * 2 + 1, -1, 0, 0, 1);
        }
      }
    place.needsUpdate = lean.needsUpdate = true;
  };

  const from = new THREE.Vector2();
  const to = new THREE.Vector2();
  let opened = -1;
  const laid = looks.faces.map(() => -1);
  return {
    group,
    lid,
    base,
    leaves: bound.map(({ mesh }) => mesh),
    lay(turns: number[]) {
      const open = Math.PI * smootherstep(turns[0], 0, 1);
      const sigma = (Math.PI + open) / 2;
      const shift = (-Math.cos(sigma) * span) / 2;
      const fresh = turns[0] !== opened;
      if (fresh) {
        opened = turns[0];
        from.set(shift, floor);
        to.set(shift + Math.cos(sigma) * span, floor + Math.sin(sigma) * span);
        lid.position.set(to.x, to.y, 0);
        lid.rotation.z = open;
        base.position.set(from.x, from.y, 0);
        wrapSpine(sigma, from, to, open);
      }
      bound.forEach((leaf, n) => {
        const t = turns[n + 1];
        if (!fresh && laid[n] === t) return;
        laid[n] = t;
        bend(leaf, n, t, sigma, shift);
      });
    },
    spot(n: number, back: boolean, across: number, along: number) {
      const { place, face } = bound[n];
      const u = back ? 1 - across : across;
      const c = clamp(
        steps.findIndex((step) => step >= u),
        1,
        grid.across
      );
      const share = (u - steps[c - 1]) / (steps[c] - steps[c - 1]);
      const at = back ? face : 0;
      const [a, b] = [at + c - 1, at + c].map((i) =>
        new THREE.Vector3().fromBufferAttribute(place, i)
      );
      const point = a.lerp(b, share);
      point.z = (along - 0.5) * page.along;
      point.y += 0.001;
      return point;
    }
  };
};
