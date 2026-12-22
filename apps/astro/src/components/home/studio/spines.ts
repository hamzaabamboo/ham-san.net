import * as THREE from 'three';

type Spine = {
  paper: string;
  ink?: string;
  head?: string;
  foot?: string;
  marks?: [number, number, number];
  rivets?: number[];
  stripes?: string;
  stitch?: string;
  label?: [number, number, string];
};

const series = [
  '#e4574f',
  '#3f8fce',
  '#ef9a3c',
  '#d96a9f',
  '#58b8c9',
  '#8c74c4',
  '#e8c23f',
  '#e87f6c'
];

const plain = (paper: string, ink = '#3b3b40', marks: Spine['marks'] = [60, 400, 17]): Spine => ({
  paper,
  ink,
  marks
});

const shelves = {
  monthly: series.map((head) => ({
    paper: '#f7f6f2',
    ink: '#4a4a50',
    head,
    marks: [112, 500, 12]
  })),
  photobook: [
    { paper: '#fbfaf7', ink: '#56565c', marks: [70, 300, 21] },
    { paper: '#f6f3ee', ink: '#7a6f6a', marks: [90, 330, 19] },
    { paper: '#fbfaf7', ink: '#56565c', foot: '#e08aa0', marks: [70, 300, 21] }
  ],
  mook: [
    { paper: '#f8f7f4', ink: '#4b4b52', marks: [40, 490, 12] },
    { paper: '#f3f1ec', ink: '#5a5058', marks: [40, 490, 13] },
    { paper: '#f8f7f4', ink: '#3f4a63', marks: [40, 470, 14] }
  ],
  headed: ['#8f74c0', '#3f8fce', '#9fbe3c'].map((head) => ({
    paper: '#fbfaf7',
    ink: '#4b4b52',
    head,
    marks: [150, 500, 14]
  })),
  slim: [
    plain('#e58bb2', '#ffffff'),
    plain('#2c3350', '#e8e8ee'),
    plain('#f4f1ea', '#c2487c'),
    plain('#c43f79', '#ffffff'),
    plain('#a9d3e6', '#ffffff'),
    { paper: '#fbf6e6', stripes: '#4e9fd0' },
    plain('#25262b', '#e9b9cc'),
    plain('#f4f1ea', '#3f7fae')
  ],
  bold: [
    plain('#c9353b', '#f7e6cf'),
    plain('#f2d63f', '#b0783a', [60, 420, 20]),
    plain('#f0b4c8', '#b4557c'),
    plain('#d8c6ae', '#8a705a'),
    plain('#6f8fae', '#f2f4f6'),
    plain('#42454d', '#d8d8dc')
  ],
  mixed: [
    plain('#1f2024', '#e4574f', [70, 380, 24]),
    { paper: '#f7f5f0', ink: '#c04f55', marks: [40, 470, 19] },
    { paper: '#f7f5f0', ink: '#d8628a', head: '#f3c9d6', marks: [120, 470, 19] },
    plain('#5a3038', '#ecc7cd', [60, 420, 20]),
    { paper: '#f9f8f5', ink: '#2c2c31', marks: [50, 480, 25], foot: '#d84a45' },
    plain('#2f5a4d', '#d9e6df', [60, 420, 20]),
    { paper: '#f9f8f5', ink: '#3b6fc0', marks: [40, 300, 27], foot: '#9db4e4' },
    plain('#26262b', '#a9a9b0', [80, 330, 16])
  ],
  paperback: [
    plain('#e56a78', '#ffffff', [60, 430, 20]),
    { paper: '#2a2a2f', ink: '#f2cf3a', marks: [40, 380, 26], foot: '#e4574f' },
    { paper: '#f6e24a', ink: '#2f2f33', marks: [40, 380, 24], foot: '#4fa05a' },
    { paper: '#f7f5ee', ink: '#2f2f33', marks: [50, 420, 23], foot: '#e0342f' },
    plain('#4f8fc4', '#ffffff', [60, 430, 20]),
    { paper: '#f7f5ee', ink: '#6d7b46', marks: [50, 420, 19], foot: '#a8c94b' },
    plain('#efe6d2', '#7a6a50', [60, 430, 17])
  ],
  disc: [
    plain('#f5f3ef', '#4a4a50', [60, 440, 24]),
    plain('#f2b9c6', '#8a3f5a', [60, 440, 24]),
    plain('#3f78b8', '#ffffff', [60, 440, 24]),
    plain('#c4606c', '#ffffff', [60, 440, 24]),
    plain('#f7f4ee', '#3f6fa8', [60, 440, 24]),
    plain('#454d7c', '#dfe3f4', [60, 440, 24]),
    plain('#8fc9dc', '#2f4a66', [60, 440, 24]),
    plain('#e8dfd2', '#6d5a50', [60, 440, 24])
  ],
  album: [{ paper: '#f7f6f3', ink: '#54545b', head: '#ffffff', marks: [90, 420, 22] }],
  binder: [{ paper: '#f3f3f0', rivets: [70, 440] }],
  pastel: [{ paper: '#efb7c6', stitch: '#ffffff' }],
  starry: [{ paper: '#232a5c', stitch: '#eceefa' }],
  tagged: [{ paper: '#f3f3f0', label: [40, 170, '#ee8296'], rivets: [230, 440] }],
  sleeve: [{ paper: '#cfd6da', stitch: '#f5f8f9' }],
  note: [{ paper: '#f3f1ea', ink: '#35353a', marks: [50, 470, 25] }],
  pages: [{ paper: '#efece4' }],
  blank: [{ paper: '#ffffff' }]
} satisfies Record<string, Spine[]>;

export type Binding = keyof typeof shelves;

const order = Object.entries(shelves).flatMap(([name, spines]) =>
  (spines as Spine[]).map((spine) => ({ name, spine }))
);

export const cellsOf = (binding: Binding) =>
  order.flatMap(({ name }, index) => (name === binding ? [index] : []));

const paintSpine = (
  paint: CanvasRenderingContext2D,
  x: number,
  y: number,
  spine: Spine,
  seed: number
) => {
  let state = seed * 7919 + 13;
  const random = () => {
    state = (Math.imul(state, 48271) >>> 0) % 2147483647;
    return state / 2147483647;
  };
  const bar = (left: number, top: number, width: number, height: number, colour: string) => {
    paint.fillStyle = colour;
    paint.fillRect(x + left, y + top, width, height);
  };
  bar(0, 0, 32, 512, spine.paper);
  if (spine.head) bar(0, 0, 32, 84, spine.head);
  if (spine.head && spine.marks && spine.marks[0] < 130) bar(8, 14, 16, 46, '#ffffff');
  if (spine.foot) bar(0, 400, 32, 112, spine.foot);
  if (spine.stripes) {
    paint.save();
    paint.beginPath();
    paint.rect(x, y, 32, 512);
    paint.clip();
    for (let i = 0; i < 14; i++) {
      paint.fillStyle = i % 2 ? '#f0c63c' : spine.stripes;
      paint.beginPath();
      paint.moveTo(x, y + i * 40);
      paint.lineTo(x + 32, y + i * 40 - 24);
      paint.lineTo(x + 32, y + i * 40 - 6);
      paint.lineTo(x, y + i * 40 + 18);
      paint.fill();
    }
    paint.restore();
  }
  if (spine.stitch) for (let i = 0; i < 40; i++) bar(14, 14 + i * 12.4, 4, 5, spine.stitch);
  if (spine.label) {
    const [top, bottom, colour] = spine.label;
    bar(3, top, 26, bottom - top, '#ffffff');
    bar(3, top + 50, 26, bottom - top - 50, colour);
    bar(9, top + 10, 14, 28, colour);
  }
  for (const rivet of spine.rivets ?? []) {
    paint.fillStyle = '#9b9ea3';
    paint.beginPath();
    paint.ellipse(x + 16, y + rivet, 5, 9, 0, 0, Math.PI * 2);
    paint.fill();
  }
  if (!spine.marks) return;
  const [top, bottom, size] = spine.marks;
  for (let at = top; at < bottom - size; at += size * 1.1) {
    if (random() < 0.1) {
      at += size * 0.8;
      continue;
    }
    paint.fillStyle = spine.ink!;
    for (let stroke = 0; stroke < 3; stroke++) {
      const wide = random() < 0.6;
      const reach = 7 + random() * 8;
      const thick = size * 0.13;
      const left = 9 + random() * (15 - reach);
      const drop = (stroke * 0.27 + random() * 0.12) * size;
      if (wide) paint.fillRect(x + left, y + at + drop, reach, thick);
      else paint.fillRect(x + 10 + random() * 10, y + at + random() * size * 0.2, 2, size * 0.74);
    }
  }
};

export const paintSpines = () => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1024;
  const paint = canvas.getContext('2d')!;
  order.forEach(({ spine }, index) =>
    paintSpine(paint, (index % 32) * 32, Math.floor(index / 32) * 512, spine, index + 1)
  );
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return map;
};
