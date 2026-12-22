import * as THREE from 'three';

type Profile = [forward: number, height: number, halfWidth: number][];

const grid = (
  columns: number,
  rows: number,
  place: (u: number, v: number) => THREE.Vector3,
  closed = false
) => {
  const positions: number[] = [];
  const uvs: number[] = [];
  const index: number[] = [];
  for (let row = 0; row <= rows; row++) {
    for (let column = 0; column <= columns; column++) {
      const u = column / columns;
      const v = row / rows;
      positions.push(...place(u, v).toArray());
      uvs.push(u, v);
      if (row === rows || column === columns) continue;
      const a = row * (columns + 1) + column;
      const b = a + columns + 1;
      index.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  if (closed) {
    const normals = geometry.attributes.normal;
    const joined = new THREE.Vector3();
    for (let row = 0; row <= rows; row++) {
      const first = row * (columns + 1);
      joined
        .fromBufferAttribute(normals, first)
        .add(new THREE.Vector3().fromBufferAttribute(normals, first + columns))
        .normalize();
      normals.setXYZ(first, ...joined.toArray());
      normals.setXYZ(first + columns, ...joined.toArray());
    }
  }
  return geometry;
};

const scaleUv = (geometry: THREE.BufferGeometry, u: number, v: number) => {
  const uv = geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * u, uv.getY(i) * v);
  return geometry;
};

export const pleats = (width: number, height: number, folds: number, depth: number) =>
  scaleUv(
    grid(folds * 10, 14, (u, v) => {
      const phase = u * folds * Math.PI * 2;
      const gather = 0.62 + 0.38 * (1 - v) ** 0.7;
      const drift = Math.sin(u * 17.3) * 0.25 + Math.sin(u * 7.1 + 1.4) * 0.3;
      return new THREE.Vector3(
        (u - 0.5) * width + Math.sin(phase * 2 + drift) * depth * 0.16,
        (v - 0.5) * height - Math.cos(phase) * 0.004 * (1 - v),
        (Math.sin(phase + drift * (1 - v)) + 0.2 * Math.sin(phase * 2)) * depth * gather
      );
    }),
    width * 9,
    height * 4
  );

export const shell = (profile: Profile, thickness: number, cup: number) => {
  const spine = new THREE.CatmullRomCurve3(
    profile.map(([forward, height]) => new THREE.Vector3(-forward, height, 0))
  );
  const widths = new THREE.SplineCurve(
    profile.map(([, , half], i) => new THREE.Vector2(i / (profile.length - 1), half))
  );
  const surface = (u: number, v: number, offset: number) => {
    const across = u * 2 - 1;
    const point = spine.getPoint(v);
    const tangent = spine.getTangent(v);
    const normal = new THREE.Vector3(tangent.y, -tangent.x, 0).multiplyScalar(-1).normalize();
    const end = Math.min(1, Math.min(v, 1 - v) / 0.12);
    const half = widths.getPoint(v).y * (0.72 + 0.28 * Math.sqrt(1 - (1 - end) ** 2));
    const lift = cup * Math.abs(across) ** 2.4 * Math.sin(Math.PI * Math.min(1, v * 0.8 + 0.2));
    return point.addScaledVector(normal, lift + offset).setZ(across * half);
  };
  return grid(
    64,
    44,
    (u, v) => {
      const side = u < 0.5 ? u * 2 : 2 - u * 2;
      const round = Math.sqrt(Math.max(0, 1 - Math.abs(side * 2 - 1) ** 14));
      const taper = Math.sqrt(Math.max(0, 1 - Math.abs(v * 2 - 1) ** 20));
      return surface(side, v, (u < 0.5 ? 1 : -1) * thickness * 0.5 * round * taper);
    },
    true
  );
};

const ripple = (x: number, y: number, seed: number) =>
  Math.sin(x * 1.7 + seed + 1.3 * Math.sin(y * 2.1 + seed * 2.3)) *
  Math.sin(y * 1.9 - seed + 1.1 * Math.sin(x * 1.3 - seed * 1.7));

const crease = (x: number, y: number, seed: number) => 1 - Math.abs(ripple(x, y, seed)) ** 0.55;

export const beanbag = (radius: number, height: number) => {
  const place = (u: number, v: number) => {
    const polar = v * Math.PI;
    const angle = u * Math.PI * 2;
    const facing = Math.cos(angle - 2.7);
    const direction = new THREE.Vector3(
      Math.sin(polar) * Math.cos(angle),
      -Math.cos(polar),
      Math.sin(polar) * Math.sin(angle)
    );
    const { x, y, z } = direction;
    const belly = 1 + 0.07 * Math.sin(angle * 2 + 0.6) + 0.05 * Math.sin(angle * 3 - 1.1);
    const upper = Math.max(0, y);
    const wrinkle =
      0.022 * crease(x * 2.4 + z, y * 3.4 + z * 1.6, 0.4) +
      0.013 * crease(z * 4.2 - x * 2, y * 5.2 + x, 2.1) +
      0.007 * crease(x * 8 + y * 3, z * 8 - y * 5, 4.2);
    const tension = 0.35 + 0.65 * Math.exp(-(((y + 0.25) / 0.5) ** 2)) + 0.4 * upper ** 3;
    const reach = belly * (1 - wrinkle * tension * 2.2);
    const crown = height * (0.5 + 0.5 * Math.sign(y) * Math.abs(y) ** 0.86);
    const lean = 0.14 * upper * (1 - facing * 0.4);
    const seat = 0.24 * height * Math.max(0, facing + 0.25) * Math.exp(-(((y - 0.72) / 0.3) ** 2));
    return new THREE.Vector3(
      x * radius * reach + lean * 0.5,
      Math.max(0, crown - seat - wrinkle * tension * 0.5),
      z * radius * reach - lean * 0.3
    );
  };
  return scaleUv(grid(220, 120, place, true), 34, 13);
};

export const slab = (outline: THREE.Shape, depth: number, bevel: number, segments = 4) => {
  const geometry = new THREE.ExtrudeGeometry(outline, {
    depth: Math.max(0.0001, depth - bevel * 2),
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: segments,
    curveSegments: 20
  });
  geometry.translate(0, 0, -(depth - bevel * 2) / 2);
  geometry.clearGroups();
  return geometry;
};

export const outline = (points: [number, number][], smooth = 0.5) => {
  const vectors = points.map(([x, y]) => new THREE.Vector3(x, y, 0));
  const curve = new THREE.CatmullRomCurve3(vectors, true, 'catmullrom', smooth);
  return new THREE.Shape(
    curve.getPoints(points.length * 8).map(({ x, y }) => new THREE.Vector2(x, y))
  );
};
