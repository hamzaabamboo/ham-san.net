import * as THREE from 'three';
import type { Point } from './parts';
import { outlines } from './stand-outlines';

const [columns, rows, cellWidth, cellHeight, pad] = [12, 9, 170, 256, 24];
const facing = -Math.PI / 2;

type Look = { color: number; face: number; edge?: number; shine?: number };
type Base = 'round' | 'oval' | 'heart' | 'flower' | 'tile';

export type Crowd = {
  y: number;
  from: number;
  to: number;
  pool: number[];
  rows: { x: number; count: number; tall: number; lift?: number }[];
  vary?: number;
  tints?: number[];
};

export const dice = (seed: number) => {
  let state = seed;
  return () => {
    state = (Math.imul(state, 48271) >>> 0) % 2147483647;
    return state / 2147483647;
  };
};

const soup = (channels: 3 | 4) => {
  const [position, normal, uv, colour, index]: number[][] = [[], [], [], [], []];
  return {
    index,
    vertex(at: THREE.Vector3, way: THREE.Vector3, tint: number[], u = 0, v = 0) {
      position.push(at.x, at.y, at.z);
      normal.push(way.x, way.y, way.z);
      uv.push(u, v);
      colour.push(...tint);
      return position.length / 3 - 1;
    },
    geometry() {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
      geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
      geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(colour, channels));
      geometry.setIndex(index);
      return geometry;
    }
  };
};

const rgba = (color: number, alpha: number) => [...new THREE.Color(color).toArray(), alpha];

const outward = (points: THREE.Vector2[]) =>
  points.map((point, i) => {
    const before = points[(i + points.length - 1) % points.length];
    const after = points[(i + 1) % points.length];
    const a = point.clone().sub(before).normalize();
    const b = after.clone().sub(point).normalize();
    return new THREE.Vector2(a.y + b.y, -a.x - b.x).normalize();
  });

const oblong = (width: number, height: number, radius = 0) => {
  const [x, y] = [width / 2 - radius, height / 2 - radius];
  const corners: [number, number][] = [
    [x, -y],
    [x, y],
    [-x, y],
    [-x, -y]
  ];
  if (!radius) return corners.map((corner) => new THREE.Vector2(...corner));
  return corners.flatMap(([cx, cy], quarter) =>
    [0, 0.5, 1].map((step) => {
      const a = ((quarter - 1 + step) * Math.PI) / 2;
      return new THREE.Vector2(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius);
    })
  );
};

const footprint = (kind: Base, r: number) => {
  if (kind === 'tile') return oblong(r * 2.1, r * 1.6, r * 0.25);
  if (kind === 'heart') {
    const heart = new THREE.Shape();
    heart.moveTo(0, -r);
    heart.bezierCurveTo(r * 0.7, -r * 0.4, r * 1.3, r * 0.1, r * 1.05, r * 0.6);
    heart.bezierCurveTo(r * 0.8, r * 1.05, r * 0.2, r * 1.0, 0, r * 0.55);
    heart.bezierCurveTo(-r * 0.2, r * 1.0, -r * 0.8, r * 1.05, -r * 1.05, r * 0.6);
    heart.bezierCurveTo(-r * 1.3, r * 0.1, -r * 0.7, -r * 0.4, 0, -r);
    return heart.getPoints(6).slice(0, -1);
  }
  const sides = kind === 'flower' ? 36 : 22;
  return Array.from({ length: sides }, (_, i) => {
    const a = (i / sides) * Math.PI * 2;
    const reach = kind === 'flower' ? r * (1 + 0.1 * Math.cos(a * 6)) : r;
    return new THREE.Vector2(
      Math.cos(a) * reach * (kind === 'oval' ? 1.3 : 1),
      Math.sin(a) * reach
    );
  });
};

const figure = (cell: number) => {
  const values = outlines[cell].match(/../g)!.map((pair) => parseInt(pair, 36));
  const floor = pad - values[0];
  const points: THREE.Vector2[] = [];
  for (let i = 1; i < values.length; i += 2)
    points.push(new THREE.Vector2(values[i] - pad, values[i + 1]));
  const feet = points.filter(({ y }) => y < 3);
  const middle = feet.reduce((sum, { x }) => sum + x, 0) / feet.length;
  const top = Math.max(...points.map(({ y }) => y));
  return { points, floor, middle, top };
};

const cellUv = (cell: number, x: number, y: number): [number, number] => [
  ((cell % columns) + x / cellWidth) / columns,
  (rows - 1 - Math.floor(cell / columns) + y / cellHeight) / rows
];

export const place = (at: Point, turn = 0, tilt = 0, roll = 0) =>
  new THREE.Matrix4().compose(
    new THREE.Vector3(...at),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt, facing + turn, roll, 'YXZ')),
    new THREE.Vector3(1, 1, 1)
  );

const acrylicSurface = () => {
  const material = new THREE.MeshStandardMaterial({
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    roughness: 0.07,
    envMapIntensity: 1.6
  });
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `vec3 mirror = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
       vec3 sheen = reflectedLight.directSpecular * .12 + reflectedLight.indirectSpecular;
       vec3 glint = min(max(sheen - .05, 0.), .55);
       outgoingLight += glint - mirror;
       diffuseColor.a = min(1., diffuseColor.a + max(glint.r, max(glint.g, glint.b)));
       #include <opaque_fragment>`
    );
  };
  return material;
};

export const acrylics = (map: THREE.Texture) => {
  const clear = soup(4);
  const ink = soup(3);

  const fill = (
    points: THREE.Vector2[],
    z: number,
    at: THREE.Matrix4,
    tint: number[],
    target = clear,
    uvs?: (point: THREE.Vector2) => [number, number]
  ) => {
    const way = new THREE.Vector3(0, 0, 1).transformDirection(at);
    const corners = points.map((point) =>
      target.vertex(
        new THREE.Vector3(point.x, point.y, z).applyMatrix4(at),
        way,
        tint,
        ...(uvs?.(point) ?? [])
      )
    );
    for (const face of THREE.ShapeUtils.triangulateShape(points, []))
      target.index.push(...face.map((i) => corners[i]));
  };

  const pane = (
    points: THREE.Vector2[],
    depth: number,
    at: THREE.Matrix4,
    { color, face, edge = 0.5, shine = 0.85 }: Look,
    [shade, light] = [0.0006, 0.001]
  ) => {
    const ways = outward(points);
    const rim = (inset: number) =>
      points.map((point, i) => point.clone().addScaledVector(ways[i], -inset));
    const [outer, line, inner] = [points, rim(shade), rim(shade + light)];
    const pale = new THREE.Color(color).lerp(new THREE.Color(0xffffff), 0.75).getHex();
    const dusk = new THREE.Color(color).lerp(new THREE.Color(0x6d7f92), 0.6).getHex();
    const z = depth / 2;
    const quad = (
      corners: [THREE.Vector2, number, THREE.Vector3][],
      tint: number[],
      flip = false
    ) => {
      const [a, b, c, d] = corners.map(([point, height, way]) =>
        clear.vertex(
          new THREE.Vector3(point.x, point.y, height).applyMatrix4(at),
          way.clone().transformDirection(at),
          tint
        )
      );
      clear.index.push(...(flip ? [a, c, b, a, d, c] : [a, b, c, a, c, d]));
    };
    const slant = ways.map(({ x, y }) => new THREE.Vector3(x * 0.6, y * 0.6, 0.8));
    points.forEach((_, i) => {
      const j = (i + 1) % points.length;
      const side = new THREE.Vector3(
        points[j].y - points[i].y,
        points[i].x - points[j].x,
        0
      ).normalize();
      quad(
        [
          [outer[i], -z, side],
          [outer[j], -z, side],
          [outer[j], z, side],
          [outer[i], z, side]
        ],
        rgba(dusk, edge)
      );
      for (const [from, to, tint] of [
        [outer, line, rgba(dusk, edge)],
        [line, inner, rgba(pale, shine)]
      ] as const)
        quad(
          [
            [from[i], z, slant[i]],
            [from[j], z, slant[j]],
            [to[j], z, slant[j]],
            [to[i], z, slant[i]]
          ],
          [...tint]
        );
    });
    fill(inner, z, at, rgba(color, face));
  };

  const block = (center: Point, size: Point, look: Look, lines?: [number, number], turn = 0) =>
    pane(oblong(size[2], size[1]), size[0], place(center, turn), look, lines);

  const stand = (
    cell: number,
    [x, y, z]: Point,
    tall: number,
    turn: number,
    base: Base,
    tint: number,
    white = false
  ) => {
    const { points, floor, middle, top } = figure(cell);
    const scale = tall / top;
    const shape = points.map((point) =>
      new THREE.Vector2(point.x - middle, point.y).multiplyScalar(scale)
    );
    const at = place([x, y + 0.0015, z], turn);
    const width = Math.max(...shape.map((p) => p.x)) - Math.min(...shape.map((p) => p.x));
    const radius = THREE.MathUtils.clamp(width * 0.34, 0.016, 0.034);
    const flat = place([x, y + 0.002, z], turn).multiply(
      new THREE.Matrix4().makeRotationX(-Math.PI / 2)
    );
    pane(footprint(base, radius), 0.003, flat, { color: tint, face: 0.8, edge: 0.85 });
    pane(shape, 0.003, at, {
      color: white ? 0xffffff : 0xeaf3f8,
      face: white ? 0.93 : 0.1,
      edge: 0.62
    });
    fill(
      points.map(
        (point) =>
          new THREE.Vector2(
            (THREE.MathUtils.clamp(point.x, 0.5, cellWidth - 0.5) - middle) * scale,
            THREE.MathUtils.clamp(point.y, floor + 0.5, floor + cellHeight - 0.5) * scale
          )
      ),
      0.0019,
      at,
      [1, 1, 1],
      ink,
      (point) => cellUv(cell, point.x / scale + middle, point.y / scale - floor)
    );
  };

  const crop = (
    cell: number,
    at: THREE.Matrix4,
    [width, height]: [number, number],
    lift: number,
    zoom = 1
  ) => {
    const span = cellWidth / zoom;
    const reach = (span * height) / width;
    fill(oblong(width, height), lift, at, [1, 1, 1], ink, ({ x, y }) =>
      cellUv(
        cell,
        cellWidth / 2 + (x / width) * span,
        Math.max(1, cellHeight - reach / 2 + (y / height) * reach)
      )
    );
  };

  const crowd = ({ y, from, to, pool, rows: ranks, vary = 0.16, tints }: Crowd) => {
    const random = dice(Math.round((from + 9) * 7919 + y * 104729));
    const queue = [...pool];
    const kinds: Base[] = ['round', 'oval', 'flower', 'tile', 'heart'];
    const shades = tints ?? [0xb49ad6, 0xeef4f7, 0x9c86cf, 0xe6b8cf, 0x8fd2cf, 0xd7c28b, 0xeef4f7];
    ranks.forEach(({ x, count, tall, lift = 0 }, rank) => {
      if (lift)
        block([x, y + lift / 2, (from + to) / 2], [0.05, lift, to - from], {
          color: 0xe8f1f6,
          face: 0.1,
          edge: 0.22
        });
      for (let i = 0; i < count; i++) {
        const cell = queue.splice(Math.floor(random() * queue.length), 1)[0];
        if (cell === undefined) throw new Error('Acrylic crowd needs more figures');
        const step = (i + 0.5 + (rank % 2 ? 0.22 : -0.22)) / count;
        stand(
          cell,
          [
            x + (random() - 0.5) * 0.022,
            y + lift,
            THREE.MathUtils.lerp(from + 0.02, to - 0.02, step) + (random() - 0.5) * 0.014
          ],
          tall * (1 - vary + random() * vary * 2),
          (random() - 0.5) * 0.46,
          kinds[Math.floor(random() * kinds.length)],
          shades[Math.floor(random() * shades.length)],
          random() < 0.2
        );
      }
    });
  };

  const meshes = () => {
    const printed = new THREE.Mesh(
      ink.geometry(),
      new THREE.MeshStandardMaterial({
        map,
        alphaTest: 0.5,
        alphaToCoverage: true,
        roughness: 0.24,
        side: THREE.DoubleSide
      })
    );
    printed.castShadow = printed.receiveShadow = true;
    printed.name = 'Acrylic prints';
    const plates = new THREE.Mesh(clear.geometry(), acrylicSurface());
    plates.name = 'Acrylic plates';
    plates.renderOrder = 1;
    return [printed, plates];
  };

  return { pane, block, stand, crop, crowd, meshes };
};

export type Acrylics = ReturnType<typeof acrylics>;
export { oblong };
