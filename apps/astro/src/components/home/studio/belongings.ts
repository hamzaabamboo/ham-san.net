import * as THREE from 'three';
import { clear } from './mattes';
import { pause, type Parts, type Point } from './parts';
import { atlasTile, cord, dye, place, sew, sheet, type Dyes } from './dye';
import { outline, slab, tile } from './sculpt';

const steel = 0xc9ced4;

const doll = (hair: number, shade: number, top: number, bottom: number, eye: number) => {
  const ball = (r: number, tint: number, at: Point, scale: Point = [1, 1, 1]) =>
    dye(new THREE.SphereGeometry(r, 28, 20), tint, { at, scale });
  const skin = 0xfde0c6;
  return [
    ball(0.0265, skin, [0, 0.066, 0], [1, 0.95, 0.9]),
    dye(
      new THREE.SphereGeometry(0.0285, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.6).rotateX(-0.62),
      hair,
      { at: [0, 0.0672, -0.001], scale: [1.02, 0.98, 0.94] }
    ),
    ...[-0.014, -0.004, 0.0065, 0.0155].map((x, i) =>
      ball(0.0072, i % 2 ? shade : hair, [x, 0.0795 - Math.abs(x) * 0.25, 0.0195], [1, 1.35, 0.6])
    ),
    ...[-1, 1].flatMap((side) => [
      ball(0.0078, shade, [side * 0.0268, 0.055, 0], [0.8, 2, 0.9]),
      ball(0.0042, eye, [side * 0.0098, 0.0622, 0.0226], [0.85, 1.2, 0.4]),
      ball(0.0013, 0xffffff, [side * 0.0098 + 0.0012, 0.0642, 0.0243]),
      ball(0.0038, 0xf8b3a6, [side * 0.0168, 0.0545, 0.0195], [1.1, 0.6, 0.4]),
      ball(0.0062, skin, [side * 0.0175, 0.034, 0.004]),
      ball(0.0072, 0xfbf7ef, [side * 0.0078, 0.0085, 0.004], [0.9, 1, 1.15])
    ]),
    ball(0.0155, top, [0, 0.0325, 0], [1, 1.05, 0.8]),
    ball(0.0158, bottom, [0, 0.0205, 0], [1.05, 0.7, 0.86]),
    ball(0.004, 0xf0c23a, [0, 0.0395, 0.0125], [1.5, 0.8, 0.6])
  ];
};

const pouches = (room: Parts, dyes: Dyes) => {
  const group = room.group('Clear plush pouches', 'nesoberi');
  const [wide, high, deep] = [0.086, 0.118, 0.052];
  const solid: THREE.BufferGeometry[] = [];
  const film: THREE.BufferGeometry[] = [];
  const looks: Parameters<typeof doll>[] = [
    [0xf0744a, 0xe25f36, 0x3a2a2a, 0x2d2224, 0x2f8f96],
    [0xf2c787, 0xe4b26c, 0xf7f3ea, 0x3f7fd0, 0xa8322f]
  ];
  looks.forEach((look, i) => {
    const x = 0.752 + i * 0.1;
    const [y, z] = [0.315 - i * 0.004, -1.458];
    const turn: Point = [0, 0.12 - i * 0.2, 0.03 - i * 0.05];
    const rim = tile(wide, high, 0.02)
      .getSpacedPoints(60)
      .slice(0, -1)
      .map((p): Point => [p.x, p.y, 0]);
    const at: Point = [x, y, z];
    const pieces = [
      ...[-1, 1].map((side) =>
        dye(cord(rim, 0.0019, 120, 8, true), 0xf0dfae, { at: [0, 0, (side * deep) / 2] })
      ),
      dye(cord(rim, 0.0011, 120, 6, true), 0xd8c48c),
      dye(new THREE.BoxGeometry(0.004, 0.011, 0.002), steel, {
        at: [wide / 2 + 0.001, 0.02, 0.003]
      }),
      ...doll(...look).map((piece) =>
        place(piece, { at: [0, -0.0535, 0], scale: [1.12, 1.12, 0.92] })
      )
    ];
    solid.push(
      ...pieces.map((piece) => place(piece, { at, turn })),
      dye(
        cord(
          [
            [x, 0.372, z],
            [x + 0.006, 0.377, z - 0.002],
            [x + 0.002, 0.387, z - 0.012],
            [x, 0.395, z - 0.027],
            [x, 0.3945, z - 0.037],
            [x, 0.388, z - 0.038]
          ],
          0.0014,
          40,
          8
        ),
        steel
      )
    );
    film.push(place(slab(tile(wide, high, 0.02), deep, 0.002, 2), { at, turn }));
  });
  group.mesh(sew(solid), dyes.soft, [0, 0, 0]);
  group.mesh(sew(film), clear(0xf6fafc, 0.16), [0, 0, 0]);
};

const papers = (room: Parts, dyes: Dyes, map: THREE.Texture) => {
  const wall = room.group('Certificates and hanging poster');
  const prints = [
    { cell: [0, 512, 256, 360], z: -0.14 },
    { cell: [256, 512, 256, 360], z: 0.12 }
  ].map(({ cell, z }) =>
    atlasTile(new THREE.PlaneGeometry(0.196, 0.276), cell as [number, number, number, number])
      .rotateY(Math.PI / 2)
      .translate(-1.7655, 1.5, z)
  );
  const frames = [-0.14, 0.12].flatMap((z, i) => {
    const tint = i ? 0xe9d2a4 : 0x2b2523;
    return [
      dye(new THREE.BoxGeometry(0.006, 0.31, 0.23), tint, { at: [-1.7755, 1.5, z] }),
      ...[-1, 1].flatMap((side) => [
        dye(new THREE.BoxGeometry(0.016, 0.017, 0.23), tint, {
          at: [-1.771, 1.5 + side * 0.1465, z]
        }),
        dye(new THREE.BoxGeometry(0.016, 0.276, 0.017), tint, {
          at: [-1.771, 1.5, z + side * 0.1065]
        })
      ])
    ];
  });
  const [x, z] = [-1.47, -1.676];
  const poster = sheet(24, 40, (u, v) => [
    x + (u - 0.5) * 0.37,
    1.985 - (1 - v) * 0.945,
    z + 0.007 * Math.sin(u * 6 + 0.6) * (1.2 - v) + 0.012 * (1 - v) ** 6
  ]);
  prints.push(atlasTile(poster, [512, 0, 400, 1024]));
  const black = 0x1d1e21;
  const hanger = [
    dye(
      cord(
        [
          [x - 0.2, 1.998, z],
          [x - 0.185, 2.012, z],
          [x - 0.03, 2.078, z],
          [x + 0.03, 2.078, z],
          [x + 0.185, 2.012, z],
          [x + 0.2, 1.998, z],
          [x + 0.18, 1.99, z],
          [x - 0.18, 1.99, z]
        ],
        0.0048,
        160,
        10,
        true
      ),
      black
    ),
    dye(
      cord(
        [
          [x, 2.078, z],
          [x, 2.13, z - 0.004],
          [x, 2.19, z - 0.034],
          [x, 2.226, z - 0.078],
          [x, 2.2335, z - 0.114],
          [x, 2.218, z - 0.134]
        ],
        0.0032,
        50,
        8
      ),
      black
    ),
    ...[-0.13, 0.13].map((side) =>
      dye(new THREE.BoxGeometry(0.018, 0.034, 0.012), 0x2c2e33, {
        at: [x + side, 1.982, z + 0.001]
      })
    )
  ];
  wall.mesh(sew([...frames, ...hanger]), dyes.gloss, [0, 0, 0]);
  wall.mesh(
    sew(prints),
    new THREE.MeshStandardMaterial({ map, roughness: 0.55, side: THREE.DoubleSide }),
    [0, 0, 0]
  );
};

const slipper = (side: number) => {
  const sole = outline(
    [
      [0, 0.128],
      [0.034, 0.112],
      [0.045, 0.06],
      [0.036, -0.01],
      [0.034, -0.08],
      [0.022, -0.122],
      [-0.022, -0.122],
      [-0.034, -0.08],
      [-0.038, -0.01],
      [-0.043, 0.06],
      [-0.03, 0.112]
    ].map(([x, y]): [number, number] => [x * side, y])
  );
  const flat = (thick: number, lift: number, tint: number, scale: number) =>
    dye(slab(sole, thick, 0.004, 4), tint, {
      at: [0, lift, 0],
      turn: [Math.PI / 2, 0, 0],
      scale: [scale, scale, 1]
    });
  const upper = sheet(36, 22, (u, v) => {
    const angle = Math.PI * u;
    const back = 1 - v;
    const girth = Math.sin(Math.min(1, 0.06 + back * 1.35) * (Math.PI / 2)) ** 0.75;
    const lip = 0.012 * Math.sin(angle) * back ** 5;
    return [
      -Math.cos(angle) * 0.047 * girth,
      0.012 + Math.sin(angle) ** 0.8 * (0.02 + 0.036 * back ** 0.9) * girth,
      0.131 - 0.128 * back - lip * 1.6
    ];
  });
  const cuff: Point[] = Array.from({ length: 24 }, (_, i) => {
    const angle = (Math.PI * i) / 23;
    return [
      -Math.cos(angle) * 0.047,
      0.012 + Math.sin(angle) ** 0.8 * 0.056,
      0.003 - 0.0192 * Math.sin(angle)
    ];
  });
  return [
    flat(0.016, 0.009, 0x9486b4, 1),
    flat(0.008, 0.0165, 0xcabfe0, 0.93),
    dye(upper, 0xb7a9d4),
    dye(cord(cuff, 0.0036, 50, 10), 0xcabfe0)
  ];
};

const deskSide = (room: Parts, dyes: Dyes) => {
  const group = room.group('Things by the desk');
  const pieces: THREE.BufferGeometry[] = [];
  (
    [
      [-1.2, -0.5, 1.35, 1],
      [-1.235, -0.62, 1.62, -1]
    ] as const
  ).forEach(([x, z, turn, side]) =>
    pieces.push(...slipper(side).map((part) => place(part, { at: [x, 0, z], turn: [0, turn, 0] })))
  );
  [0xf4f4f0, 0x2f3036, 0xf08a35, 0xdfe6ea, 0x9ec9d2].forEach((tint, i) => {
    const [thick, high, long] = [0.019 + 0.004 * (i % 2), 0.31 - 0.006 * (i % 3), 0.23];
    const at: Point = [-1.6 - 0.008 * (i % 2), high / 2 + 0.004, -1.412 - i * 0.0265];
    const turn: Point = [0.055, 0, 0];
    pieces.push(
      dye(slab(tile(long, high, 0.005), thick, 0.0025, 2), tint, { at, turn }),
      dye(new THREE.BoxGeometry(0.0012, 0.1, thick * 0.6), i === 1 ? 0xe9e6dc : 0xffffff, {
        at: [at[0] + long / 2 + 0.0006, at[1] + 0.05, at[2] + 0.003],
        turn
      })
    );
  });
  group.mesh(sew(pieces), dyes.soft, [0, 0, 0]);
};

const sleeve = (room: Parts, dyes: Dyes) => {
  const pouch = room.group('Orange pouch');
  pouch.root.position.set(-1.752, 0.0955, -1.02);
  pouch.root.rotation.set(Math.PI / 2, 0, Math.PI / 2);
  const rim = tile(0.2625, 0.1925, 0.022)
    .getSpacedPoints(80)
    .slice(0, -1)
    .map((p): Point => [p.x, 0.0015, p.y]);
  const shape = slab(tile(0.255, 0.185, 0.02), 0.024, 0.0085, 6).rotateX(-Math.PI / 2);
  pouch.mesh(
    sew([
      dye(shape, 0xee6a3a),
      dye(cord(rim, 0.0016, 200, 6, true), 0xc94f25),
      dye(new THREE.BoxGeometry(0.034, 0.0012, 0.013), 0x34302f, { at: [0.095, 0.0122, 0.066] }),
      dye(new THREE.BoxGeometry(0.02, 0.0025, 0.006), 0xd9dbde, { at: [-0.09, 0.001, 0.103] })
    ]),
    dyes.soft,
    [0, 0, 0]
  );
};

export const belongings = async (room: Parts, dyes: Dyes, map: THREE.Texture) => {
  pouches(room, dyes);
  await pause();
  papers(room, dyes, map);
  await pause();
  deskSide(room, dyes);
  await pause();
  sleeve(room, dyes);
};
