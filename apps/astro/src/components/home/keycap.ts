import * as THREE from 'three';
import type { createKeyLight } from './key-light';

const capProfile = [
  [0.39, -0.018, 0.071],
  [0.443, -0.018, 0.085],
  [0.463, -0.011, 0.104],
  [0.471, 0.002, 0.112],
  [0.472, 0.022, 0.113],
  [0.466, 0.06, 0.112],
  [0.404, 0.318, 0.095],
  [0.399, 0.336, 0.093],
  [0.394, 0.35, 0.09],
  [0.385, 0.363, 0.083],
  [0.372, 0.374, 0.075],
  [0.353, 0.379, 0.06],
  [0.334, 0.379, 0.054],
  [0.31, 0.376, 0.052],
  [0.26, 0.369, 0.046],
  [0.2, 0.362, 0.036],
  [0.135, 0.356, 0.024],
  [0.07, 0.353, 0.012],
  [0.001, 0.352, 0.0001]
];

const plainRings = new Set([0, 3, 5, 6, 8, 10, 12, 14, 16, 18]);

export const createKeycap = (width = 1, plain = false) => {
  const positions: number[] = [];
  const indices: number[] = [];
  const profile = capProfile
    .map((ring, at) => ({ ring, at }))
    .filter(({ at }) => !plain || plainRings.has(at));
  const dish = profile.findIndex(({ at }) => at > 12);
  const arcSteps = plain ? 4 : 10;
  const sideSteps = plain ? 3 : 12;
  const cornerSteps = arcSteps + sideSteps;
  const perimeter = 4 * cornerSteps;
  profile.forEach(({ ring: [half, y, radius], at }, ring) => {
    for (let corner = 0; corner < 4; corner += 1) {
      const signX = corner === 0 || corner === 3 ? 1 : -1;
      const signZ = corner < 2 ? 1 : -1;
      const halfX = half - radius + (width - 1) / 2;
      const halfZ = half - radius;
      for (let step = 0; step < cornerSteps; step += 1) {
        const theta = (corner + Math.min(1, step / arcSteps)) * Math.PI * 0.5;
        const side = Math.max(0, step - arcSteps) / sideSteps;
        const x = signX * halfX * (corner % 2 ? 1 : 1 - side * 2) + radius * Math.cos(theta);
        const z = signZ * halfZ * (corner % 2 ? 1 - side * 2 : 1) + radius * Math.sin(theta);
        const u = width === 1 ? x : 0;
        const height = 0.352 + 0.143 * (u * u + 0.5 * z * z);
        positions.push(x, at >= 12 ? height : y, z);
        if (!ring) continue;
        const i = corner * cornerSteps + step;
        const a = ring * perimeter + i;
        const b = ring * perimeter + ((i + 1) % perimeter);
        indices.push(a - perimeter, a, b, a - perimeter, b, b - perimeter);
      }
    }
  });
  const last = (profile.length - 1) * perimeter;
  for (let i = 1; i < perimeter - 1; i += 1) indices.push(last, last + i + 1, last + i);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  const texels = new Float32Array((positions.length / 3) * 2);
  for (let i = 0; i < positions.length / 3; i++) {
    texels[2 * i] = 0.5 + positions[3 * i] / width;
    texels[2 * i + 1] = 0.5 + positions[3 * i + 2];
  }
  geometry.setAttribute('uv', new THREE.BufferAttribute(texels, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const normals = geometry.getAttribute('normal');
  for (let i = dish * perimeter; i < normals.count; i += 1) {
    normals.setXYZ(
      i,
      width === 1 ? -0.286 * positions[i * 3] : 0,
      1,
      -0.143 * positions[i * 3 + 2]
    );
  }
  return geometry;
};

type Key = {
  code: string;
  legend: string;
  x: number;
  z: number;
  width: number;
  tint: number;
};

const slate = 0x323b46;
const ash = 0x59636d;
const signal = 0xf4511c;

const rows: [string, string?, number?, number?][][] = [
  [
    ['Escape', 'esc', 1, signal],
    [''],
    ...[1, 2, 3, 4].map((n): [string, string] => [`F${n}`, `F${n}`]),
    ['', '', 0.5],
    ...[5, 6, 7, 8].map((n): [string, string, number, number] => [`F${n}`, `F${n}`, 1, ash]),
    ['', '', 0.5],
    ...[9, 10, 11, 12].map((n): [string, string] => [`F${n}`, `F${n}`]),
    ['Delete', 'del', 1, ash]
  ],
  [
    ['Backquote', '`', 1, ash],
    ...Array.from('1234567890', (n): [string, string] => [`Digit${n}`, n]),
    ['Minus', '-'],
    ['Equal', '='],
    ['Backspace', 'back', 2, ash],
    ['Home', 'home', 1, ash]
  ],
  [
    ['Tab', 'tab', 1.5, ash],
    ...Array.from('QWERTYUIOP', (n): [string, string] => [`Key${n}`, n]),
    ['BracketLeft', '['],
    ['BracketRight', ']'],
    ['Backslash', '\\', 1.5, ash],
    ['PageUp', 'pgup', 1, ash]
  ],
  [
    ['CapsLock', 'caps', 1.75, ash],
    ...Array.from('ASDFGHJKL', (n): [string, string] => [`Key${n}`, n]),
    ['Semicolon', ';'],
    ['Quote', "'"],
    ['Enter', 'enter', 2.25, ash],
    ['PageDown', 'pgdn', 1, ash]
  ],
  [
    ['ShiftLeft', 'shift', 2.25, ash],
    ...Array.from('ZXCVBNM', (n): [string, string] => [`Key${n}`, n]),
    ['Comma', ','],
    ['Period', '.'],
    ['Slash', '/'],
    ['ShiftRight', 'shift', 1.75, ash],
    ['ArrowUp', '\u2191', 1, ash],
    ['End', 'end', 1, ash]
  ],
  [
    ['ControlLeft', 'ctrl', 1.25, ash],
    ['AltLeft', 'opt', 1.25, ash],
    ['MetaLeft', 'cmd', 1.25, ash],
    ['Space', '', 6.25],
    ['MetaRight', 'cmd', 1, ash],
    ['Fn', 'fn', 1, ash],
    ['ControlRight', 'ctrl', 1, ash],
    ['ArrowLeft', '\u2190', 1, ash],
    ['ArrowDown', '\u2193', 1, ash],
    ['ArrowRight', '\u2192', 1, ash]
  ]
];

const layout = rows.flatMap((row, index) => {
  let edge = -7.25;
  return row.flatMap(([code, legend = '', width = 1, tint = slate]): Key[] => {
    const x = edge + width / 2;
    edge += width;
    return code ? [{ code, legend, x, z: index - 3, width, tint }] : [];
  });
});

const rise = (z: number) => Math.min(0.17, 0.026 * z * z);

const drawLabels = () => {
  const atlas = document.createElement('canvas');
  atlas.width = 2048;
  atlas.height = 768;
  const ctx = atlas.getContext('2d')!;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'white';
  layout.forEach(({ legend }, i) => {
    ctx.font = `500 ${[76, 76, 50][legend.length] ?? 38}px Arial, sans-serif`;
    ctx.fillText(legend, (i % 16) * 128 + 64, Math.floor(i / 16) * 128 + 67);
  });
  const labels = new THREE.CanvasTexture(atlas);
  labels.flipY = false;
  labels.anisotropy = 4;
  return labels;
};

export const createBoard = ({ keys, glass, uniforms }: ReturnType<typeof createKeyLight>) => {
  const labels = drawLabels();
  uniforms.labels.value = labels;
  const matrix = new THREE.Matrix4();
  const instances = (
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    items: { cell?: number; stretch?: number; tint: number }[]
  ) => {
    const mesh = new THREE.InstancedMesh(geometry, material, items.length);
    const glyphs = items.flatMap(({ cell = -1, stretch = 0 }) =>
      cell < 0 ? [-1, -1, stretch] : [cell % 16, Math.floor(cell / 16), stretch]
    );
    geometry.setAttribute('glyph', new THREE.InstancedBufferAttribute(new Float32Array(glyphs), 3));
    items.forEach(({ tint }, i) => {
      mesh.setMatrixAt(i, matrix.identity());
      mesh.setColorAt(i, new THREE.Color(tint));
    });
    mesh.receiveShadow = true;
    return mesh;
  };
  const caps = layout.flatMap((key, cell) =>
    key.code === 'KeyH' || key.code === 'Space'
      ? []
      : [{ ...key, cell, stretch: (key.width - 1) / 2 }]
  );
  const board = instances(createKeycap(1, true), keys, caps);
  const place = ({ x, z }: Key, i: number, drop: number) => {
    matrix.makeRotationX(z * 0.035).setPosition(x, rise(z) - drop, z);
    board.setMatrixAt(i, matrix);
  };
  caps.forEach((key, i) => place(key, i, 0));
  const cell = layout.findIndex(({ code }) => code === 'KeyH');
  const key = instances(createKeycap(), glass, [{ cell, tint: slate }]);
  const space = instances(createKeycap(6.25), keys, [{ tint: slate }]);
  space.position.set(layout.find(({ code }) => code === 'Space')!.x, 0.08, 2);
  const base = new THREE.BoxGeometry(16.1, 0.22, 6.1).translate(0.75, 0, -0.5);
  const plate = instances(base, keys, [{ tint: 0x17191c }]);
  plate.position.y = -0.22;
  const drops = new Float32Array(caps.length);
  const press = (held: Set<string>, delta: number) => {
    const travel = (from: number, code: string) =>
      THREE.MathUtils.damp(from, held.has(code) ? 0.2 : 0, 28, delta);
    space.position.y = 0.08 - travel(0.08 - space.position.y, 'Space');
    caps.forEach((cap, i) => {
      const drop = travel(drops[i], cap.code);
      if (Math.abs(drops[i] - drop) < 0.0001) return;
      drops[i] = drop;
      place(cap, i, drop);
      board.instanceMatrix.needsUpdate = true;
    });
  };
  return { board, key, space, plate, labels, press };
};
