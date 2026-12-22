import * as THREE from 'three';
import { brickBlock, flats, house, tower } from './buildings';
import { Mason, ground, motion, skin } from './mason';
import { pause } from './parts';
import { createScenery, type Lamp } from './scenery';
import {
  bicycle,
  bush,
  castShadows,
  crossing,
  crow,
  hedge,
  lampAt,
  recycling,
  road,
  shadowSheet,
  streetLamp,
  tree,
  utilityPole,
  vendingMachine,
  wires
} from './street';

type Shades = Parameters<typeof castShadows>[1];
type Quarter = { name: string; steps: ((m: Mason) => void)[] };

const posts: [number, number][] = [
  [-52, -13.1],
  [-30, -13.1],
  [-7.6, -13.1],
  [14.6, -13.1],
  [37, -13.1],
  [58, -13.1]
];
const leaves = [0x6fa85a, 0x86b765, 0x5c9a5c, 0x9cbf62];

const shades: Shades = [
  { x: -27.5, z: -20.5, w: 10, d: 9, tall: 12 },
  { x: -16.6, z: -20.5, w: 8.4, d: 8, tall: 6.4 },
  { x: -7, z: -20.7, w: 7.6, d: 7.6, tall: 6.4 },
  { x: 2.1, z: -19.8, w: 7.2, d: 8, tall: 6.4 },
  { x: 12.4, z: -20.8, w: 9.6, d: 9, tall: 15 },
  { x: 22.6, z: -20.4, w: 8, d: 8, tall: 6.4 },
  { x: 32.6, z: -21, w: 10, d: 9, tall: 12 },
  { x: -2.4, z: -13.75, w: 1.05, d: 0.7, tall: 1.9 },
  { x: -3.8, z: -13.7, w: 1.05, d: 0.7, tall: 1.9 },
  { x: -11.7, z: -14.8, w: 2.6, d: 2.4, tall: 5 },
  { x: 7.2, z: -15.4, w: 1.6, d: 1.6, tall: 4 },
  { x: -13, z: -4.9, w: 2.2, d: 1.8, tall: 4 },
  { x: 9.5, z: -4.9, w: 2.2, d: 1.8, tall: 4 },
  ...posts.map(([x, z]) => ({ x, z, w: 0.3, d: 0.3, tall: 11 }))
];

const street = (phone: boolean): Quarter[] => {
  const detail = phone ? 1 : 2;
  const simple = phone;
  const line = (from: number, to: number) => (m: Mason) => {
    for (const [x, z] of posts.filter(([at]) => at >= from && at < to)) {
      utilityPole(m, x, z, !phone && Math.abs(x) < 40);
      streetLamp(m, x, z);
    }
  };
  return [
    {
      name: 'Street west',
      steps: [
        (m) => {
          road(m, -110, -12);
          hedge(m, -40, -12, -6.1);
          hedge(m, -22, -13.4, -14.1);
        },
        line(-90, -12),
        (m) =>
          flats(m.place(-27.5, ground, -16), {
            w: 10,
            d: 9,
            floors: 4,
            bays: 3,
            wall: { color: 0xe6d3b8 },
            parapet: 0xf4f1e8,
            seed: 5,
            simple
          }),
        (m) =>
          house(m.place(-16.6, ground, -16.5), {
            w: 8.4,
            d: 8,
            wall: 0xf0d6a4,
            tiles: 0x5b6c82,
            shape: 'side',
            seed: 11,
            veranda: true,
            simple
          }),
        (m) => {
          tree(m, -23.4, -15.4, 4.6, leaves[1]);
          tree(m, -13, -4.9, 5, leaves[0], detail);
          tree(m, -34.5, -14.9, 6, leaves[2]);
          tower(m.place(-42, ground, -16), 14, 10, 4, 0xd8c8b4, 0, 3);
          tower(m.place(-60, ground, -15.8), 16, 10, 3, 0xe5e2da, 1, 9);
          tower(m.place(-92, ground, -4), 14, 22, 5, 0xc9c3bb, 0, 14);
        }
      ]
    },
    {
      name: 'Street ahead',
      steps: [
        (m) => {
          road(m, -12, 10);
          crossing(m, 5.2);
          hedge(m, -12, -1.4, -6.1);
          hedge(m, 1.8, 10, -6.1);
          hedge(m, -10.9, -5, -14.1, 0xd9cdb8);
        },
        line(-12, 10),
        (m) => wires(m, posts, phone),
        (m) =>
          house(m.place(-7, ground, -17), {
            w: 7.6,
            d: 7.6,
            wall: 0xf6e6cf,
            tiles: 0xb8674a,
            shape: 'hip',
            seed: 23,
            veranda: true,
            simple
          }),
        (m) =>
          house(m.place(2.1, ground, -15.8), {
            w: 7.2,
            d: 8,
            wall: 0xc3dcd2,
            tiles: 0x4d5a63,
            shape: 'front',
            seed: 37,
            shop: true,
            simple
          }),
        (m) => {
          vendingMachine(m, -2.4, -13.4, 0xd9534a);
          vendingMachine(m, -3.8, -13.4, 0xeceeea);
          recycling(m, -1.5, -13.6);
          bicycle(m, 0.7, -13.5, 0x4f9c95, 0.12);
          bicycle(m, 5, -14.4, 0xe0b23f, -0.5);
        },
        (m) => {
          tree(m, -11.7, -14.8, 6.2, leaves[0], detail);
          tree(m, 7.2, -15.4, 4.2, leaves[3], detail);
          bush(m, -9.2, -14.8, 0.6, leaves[2]);
          bush(m, -5.9, -14.8, 0.5, leaves[1]);
          for (const [x, z, size] of [
            [-10, -5.2, 0.6],
            [-6.8, -5.3, 0.7],
            [-3.4, -5.2, 0.55],
            [3.6, -5.3, 0.65],
            [6.6, -5.2, 0.6]
          ])
            bush(m, x, z, size, leaves[Math.round(Math.abs(x)) % 4]);
        }
      ]
    },
    {
      name: 'Street east',
      steps: [
        (m) => {
          road(m, 10, 110);
          hedge(m, 10, 40, -6.1);
          hedge(m, 18.6, 27, -14.1);
        },
        line(10, 90),
        (m) => brickBlock(m.place(12.4, ground, -16.4), 9.6, 9, 5, 7),
        (m) =>
          house(m.place(22.6, ground, -16.4), {
            w: 8,
            d: 8,
            wall: 0xecc9b0,
            tiles: 0x6b7f6a,
            shape: 'side',
            seed: 51,
            veranda: true,
            simple
          }),
        (m) =>
          flats(m.place(32.6, ground, -16.2), {
            w: 10,
            d: 9,
            floors: 4,
            bays: 3,
            wall: { color: 0xb3c4cc },
            parapet: 0xe9edec,
            seed: 61,
            simple
          }),
        (m) => {
          tree(m, 9.5, -4.9, 5, leaves[1], detail);
          tree(m, 18, -15, 5.4, leaves[2], 1);
          tree(m, 27.6, -14.9, 4.8, leaves[0]);
          tower(m.place(47, ground, -16), 14, 10, 4, 0xe2d6c2, 1, 21);
          tower(m.place(66, ground, -16), 16, 10, 5, 0xcfd2d2, 0, 27);
          tower(m.place(94, ground, -4), 14, 22, 4, 0xd8cdbd, 0, 33);
        }
      ]
    }
  ];
};

const middle = (phone: boolean): Quarter => ({
  name: 'Neighbourhood',
  steps: [
    (m) => {
      m.place(0, ground, 0);
      for (let x = -240; x < 240; x += 40)
        for (const [near, deep] of [
          [-40, -70],
          [-70, -120],
          [-120, -260],
          [-260, -900]
        ])
          m.face(
            [
              [x, 0, near],
              [x + 40, 0, near],
              [x + 40, 0, deep],
              [x, 0, deep]
            ],
            { color: 0xb5b6aa }
          );
    },
    (m) =>
      flats(m.place(-13.5, ground, -47), {
        w: 15,
        d: 11,
        floors: 8,
        bays: 5,
        wall: { color: 0xe3e5e4 },
        parapet: 0xf5f5f1,
        seed: 77,
        simple: phone
      }),
    (m) => {
      const roofs = [0x5b6c82, 0x8b5a47, 0x4d5a63, 0x9a7a5a, 0x5f7566, 0xa9604a];
      const walls = [0xf0dcb8, 0xcfdedb, 0xf5eee0, 0xe8c9ab, 0xd2dbe4];
      const plots: [number, number][] = [
        [-31, -32],
        [-21, -30.5],
        [-11.5, -31],
        [-2.6, -31.5],
        [6.6, -30.5],
        [24, -32],
        [34, -31],
        [-1, -44],
        [8.4, -43],
        [18.5, -44.5],
        [3.5, -57],
        [13, -56.5],
        [-5.4, -58],
        [23, -58],
        [-34, -46],
        [33, -45]
      ];
      plots.forEach(([x, z], i) => {
        if (phone && i % 3 === 2) return;
        house(m.place(x, ground, z), {
          w: 7.4 + (i % 3) * 0.7,
          d: 7.5,
          wall: walls[i % walls.length],
          tiles: roofs[(i * 5) % roofs.length],
          shape: (['side', 'hip', 'front'] as const)[i % 3],
          seed: 101 + i * 3,
          veranda: i % 4 === 1,
          simple: true
        });
      });
    },
    (m) => {
      tower(m.place(-30, ground, -60), 13, 12, 12, 0x93a3b1, 1, 41);
      tower(m.place(28, ground, -66), 16, 12, 9, 0xe8cfae, 1, 43);
      tower(m.place(43, ground, -52), 14, 12, 7, 0xd5dad9, 0, 47);
      tower(m.place(-49, ground, -50), 15, 12, 6, 0xdcb898, 1, 49);
      tower(m.place(60, ground, -62), 18, 14, 10, 0xc0c6ca, 0, 53);
      tower(m.place(-70, ground, -66), 18, 14, 9, 0xdad4c8, 0, 59);
      for (const [x, z, tall, i] of [
        [-16, -29, 6, 0],
        [2, -38, 7, 1],
        [12.8, -36, 6.4, 2],
        [-7, -51, 7.4, 0],
        [18, -52, 8, 3],
        [28.6, -37, 6, 1]
      ])
        tree(m, x, z, tall, leaves[i]);
    }
  ]
});

const distance = (phone: boolean): Quarter => ({
  name: 'Skyline',
  steps: [
    (m) => {
      const deck = 7.6;
      m.place(0, ground, -84);
      m.block([0, deck, 0], [460, 1.1, 9], { color: 0xc9c8c2 }, 'ft');
      m.block([0, deck + 1.1, 4.4], [460, 0.9, 0.2], { color: 0xdfe0dc }, 'f');
      for (let x = -220; x <= 220; x += phone ? 22 : 11)
        m.block([x, 0, 0], [1.6, deck, 5], { color: 0xb9b8b1 }, 'flr');
      for (let x = -210; x <= 210; x += 30) {
        m.block([x, deck + 1.1, 3.6], [0.22, 6.4, 0.22], { color: 0x84898c }, 'flr');
        m.block([x, deck + 6.6, 0], [0.16, 0.16, 7.2], { color: 0x84898c }, 'flr');
      }
      m.block([0, deck + 6.3, 2], [440, 0.05, 0.05], { color: 0x54585c }, 'f');
      for (let i = 0; i < 6; i++) {
        const x = (i - 2.5) * 17.4;
        const move = { motion: motion.train };
        m.block([x, deck + 1.5, 1], [17, 3.3, 2.9], { color: 0xf0efe9, ...move }, 'flrt');
        m.block([x, deck + 1.9, 1.02], [17.02, 0.45, 2.94], { color: 0x3f9f96, ...move }, 'flr');
        for (let k = 0; k < 4; k++)
          m.face(
            [
              [x - 7.6 + k * 4, deck + 2.9, 2.55],
              [x - 4.6 + k * 4, deck + 2.9, 2.55],
              [x - 4.6 + k * 4, deck + 4.2, 2.55],
              [x - 7.6 + k * 4, deck + 4.2, 2.55]
            ],
            { color: 0xe8ecec, skin: skin.lamp, shade: 0.4, ...move }
          );
      }
    },
    (m) => {
      const colours = [0xdccbb0, 0xa9b9c4, 0xecd9c0, 0x8fa3b3, 0xcbb39c, 0xdfe3e4];
      const count = phone ? 34 : 64;
      for (let i = 0; i < count; i++) {
        const t = (i * 0.618034) % 1;
        const z = -108 - ((i * 0.381966) % 1) * 190;
        const x = (t - 0.5) * (190 + -z * 1.35);
        const floors = 3 + Math.floor(((i * 0.7548) % 1) ** 2 * 13);
        tower(
          m.place(x, ground, z),
          11 + ((i * 5) % 9),
          12,
          floors,
          colours[i % colours.length],
          i % 3,
          i * 3 + 2
        );
      }
    },
    (m) => {
      const peaks: [number, number, number, number][] = [
        [-128, -360, 34, 0x9fb0be],
        [-96, -390, 27, 0xb4bfc6],
        [-168, -400, 24, 0xa8b4be],
        [-46, -430, 21, 0xb9c2c8],
        [34, -400, 26, 0xaab7c1],
        [62, -430, 38, 0x9daebb],
        [98, -380, 23, 0xb8c0c4],
        [170, -410, 31, 0xa4b3be],
        [-250, -420, 28, 0xadb8c0],
        [250, -400, 25, 0xadb8c0]
      ];
      for (const [i, [x, z, floors, color]] of peaks.entries()) {
        const height = tower(m.place(x, ground, z), 26, 24, floors, color, 2, i * 7 + 90);
        if (floors < 30) continue;
        m.tube(
          [
            [0, height, -12],
            [0, height + 16, -12]
          ],
          0.5,
          { color: 0x8f999f },
          4
        );
        for (const [bx, by] of [
          [0, 16],
          [-12.4, 1.4],
          [12.4, 1.4]
        ])
          m.blob(
            [bx, height + by, by > 9 ? -12 : 0],
            [0.95, 0.95, 0.95],
            { color: 0xb0453a, skin: skin.beacon, seed: i },
            0
          );
      }
      for (const seed of phone ? [0, 2] : [0, 1, 3]) crow(m, seed);
    }
  ]
});

export const createSkyline = (shared: Record<'time' | 'night', THREE.IUniform>, phone: boolean) => {
  const lamps: Lamp[] = [
    ...posts.slice(1, 5).map(([x, z]): Lamp => [...lampAt(x, z), 4.2]),
    [-3.1, ground + 1.5, -12.5, -5.5],
    [2.1, ground + 2.3, -14.6, 3.4]
  ];
  const sheet = shadowSheet(phone ? 512 : 1024);
  const material = createScenery(shared, sheet, lamps);
  material.addEventListener('dispose', () => sheet.dispose());
  const quarters = [
    ...street(phone),
    { name: 'City', steps: [...middle(phone).steps, ...distance(phone).steps] }
  ];
  const meshes = quarters.map(({ name }) => {
    const mesh = new THREE.Mesh(new THREE.BufferGeometry(), material);
    mesh.name = name;
    mesh.visible = false;
    mesh.renderOrder = 1;
    mesh.raycast = () => {};
    mesh.userData.scenery = true;
    return mesh;
  });
  const build = async () => {
    await pause();
    castShadows(sheet, shades);
    for (const [i, { steps }] of quarters.entries()) {
      const mason = new Mason();
      for (const step of steps) {
        await pause();
        step(mason);
      }
      await pause();
      meshes[i].geometry = mason.finish();
      meshes[i].geometry.computeBoundingSphere();
      meshes[i].visible = true;
    }
  };
  void build().catch((error: unknown) => console.error('View outside did not build', error));
  return meshes;
};
