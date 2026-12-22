import * as THREE from 'three';
import { clear } from './mattes';
import type { Parts, Point } from './parts';
import { atlasTile, cord, dye, sew, sheet, strap, type Dyes } from './dye';
import { lathe } from './sculpt';

const white = 0xf6f6f3;
const gold = 0xe0b24c;
const boardX = 3.24;

const wristStraps = () => {
  const tints = [
    0x5fc6c4, 0x1f2a52, 0xf08fb4, 0x4a6a9a, 0x23356b, 0xd3247c, 0xd8232f, 0x2f62c0, 0x5d2a96,
    0x17181a, 0xb79ad6, 0x53b447, 0xf4f1e6, 0xf0a020
  ];
  return tints.flatMap((tint, i) => {
    const x = 0.715 + i * 0.0415;
    const y = 2.052;
    const long = 0.158 + 0.006 * Math.sin(i * 2.1);
    const hook = cord(
      [
        [x, y + 0.004, 0],
        [x, y, 0.012],
        [x, y - 0.001, 0.026],
        [x, y + 0.01, 0.033]
      ],
      0.0024,
      16,
      8
    );
    const swing = 0.006 * Math.sin(i * 1.7);
    const loop: Point[] = [
      [x + swing, y - long, 0.0172],
      [x - 0.0022 + swing * 0.5, y - long * 0.5, 0.0125],
      [x - 0.001, y - 0.008, 0.0145],
      [x, y + 0.0036, 0.018],
      [x + 0.001, y - 0.008, 0.0215],
      [x + 0.0022 + swing * 0.5, y - long * 0.5, 0.0232],
      [x + swing, y - long, 0.0188]
    ];
    return [
      dye(hook, white),
      dye(new THREE.BoxGeometry(0.013, 0.032, 0.0035), white, { at: [x, y - 0.002, 0.001] }),
      dye(
        strap(loop, 0.0098, 0.0013, () => [1, 0, 0.12], 44),
        tint
      ),
      dye(new THREE.CapsuleGeometry(0.0042, 0.013, 6, 14), i % 7 === 2 ? 0x222327 : white, {
        at: [x + swing * 1.05, y - long - 0.007, 0.018]
      }),
      dye(new THREE.TorusGeometry(0.0028, 0.0006, 6, 16), 0xd0d3d6, {
        at: [x + swing * 1.05, y - long - 0.0185, 0.018]
      })
    ];
  });
};

const globeLight = (x: number, y: number, out: number) => {
  const spiral: Point[] = Array.from({ length: 40 }, (_, i) => {
    const angle = (i / 39) * Math.PI * 7;
    return [
      x - 0.0125 + i * 0.00064,
      y + 0.034 + 0.0052 * Math.sin(angle),
      out + 0.0052 * Math.cos(angle)
    ];
  });
  return [
    dye(
      lathe([
        [0.0001, -0.072],
        [0.0135, -0.072],
        [0.0145, -0.066],
        [0.0118, -0.045],
        [0.0108, -0.025],
        [0.0145, -0.004]
      ]),
      0xb9c4ea,
      { at: [x, y, out] }
    ),
    dye(
      lathe([
        [0.0145, -0.004],
        [0.0168, -0.003],
        [0.0168, 0.003],
        [0.0155, 0.0045],
        [0.0155, 0.0085],
        [0.0001, 0.0095]
      ]),
      gold,
      { at: [x, y, out] }
    ),
    dye(new THREE.TorusGeometry(0.0432, 0.0008, 6, 60), 0xb9d2e2, { at: [x, y + 0.05, out] }),
    dye(new THREE.BoxGeometry(0.0062, 0.012, 0.003), 0x5f86c6, {
      at: [x, y - 0.024, out + 0.0115]
    }),
    dye(cord(spiral, 0.0007, 160, 5), 0xfffbe8),
    ...[-1, 1].map((side) =>
      dye(new THREE.CylinderGeometry(0.0006, 0.0006, 0.026, 6), 0xfffbe8, {
        at: [x + side * 0.0125, y + 0.021, out]
      })
    )
  ];
};

const microphone = (x: number, y: number, out: number, lean: number) => {
  const pieces = [
    dye(
      lathe([
        [0.0001, -0.155],
        [0.0098, -0.155],
        [0.0106, -0.15],
        [0.0125, -0.05],
        [0.0155, -0.012],
        [0.0165, -0.002]
      ]),
      0x1b1c1f
    ),
    dye(
      lathe([
        [0.0165, -0.002],
        [0.0215, 0.001],
        [0.0215, 0.006],
        [0.0195, 0.008]
      ]),
      0x3a3c42
    ),
    dye(
      new THREE.SphereGeometry(0.0238, 40, 26),
      (u, v) => ((Math.floor(u * 40) + Math.floor(v * 26)) % 2 ? 0x2c2e33 : 0x54575e),
      {
        at: [0, 0.023, 0],
        scale: [1, 0.96, 1]
      }
    ),
    dye(new THREE.TorusGeometry(0.0236, 0.0016, 8, 44), 0x3f4248, {
      at: [0, 0.021, 0],
      turn: [Math.PI / 2, 0, 0]
    }),
    dye(new THREE.BoxGeometry(0.0055, 0.015, 0.003), 0x767a82, { at: [0, -0.045, 0.0122] })
  ];
  return pieces.map((piece) => piece.rotateZ(lean).translate(x, y, out));
};

const holders = (levels: [number, number][]) =>
  sew(
    levels.flatMap(([y, wide]) => [
      new THREE.BoxGeometry(wide, 0.0035, 0.056).translate(1.552, y, 0.034),
      new THREE.BoxGeometry(wide, 0.026, 0.0025).translate(1.552, y + 0.011, 0.0066)
    ])
  );

const pennant = (room: Parts, dyes: Dyes, print: THREE.Texture) => {
  const flag = room.group('Pennant flag', 'events');
  const foot = new THREE.Vector3(3.2, 1.452, 1.6);
  const tip = new THREE.Vector3(3.045, 2.13, 1.602);
  const along = (t: number) => foot.clone().lerp(tip, t);
  const wrap = along(0.44);
  const pole = (from: THREE.Vector3, to: THREE.Vector3, radius: number, tint: number) => {
    const reach = to.clone().sub(from);
    const rod = new THREE.CylinderGeometry(radius, radius, reach.length(), 18);
    rod.applyQuaternion(
      new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), reach.normalize())
    );
    return dye(rod, tint, { at: from.clone().lerp(to, 0.5).toArray() });
  };
  flag.mesh(
    sew([
      pole(foot, along(0.47), 0.0048, white),
      pole(wrap, tip, 0.0064, 0xf0a02c),
      dye(new THREE.SphereGeometry(0.0074, 16, 12), 0xf0a02c, { at: tip.toArray() })
    ]),
    dyes.gloss,
    [0, 0, 0]
  );
  const cloth = sheet(36, 36, (u, v) => {
    const from = wrap.clone().lerp(tip, v);
    const swing = u ** 0.92;
    const fold = 0.016 * Math.sin(u * 8.5 + v * 2.4) * u + 0.007 * Math.sin(u * 17 - v * 3) * u;
    return [
      from.x - 0.2 * swing * (0.62 + 0.38 * v),
      from.y - 0.31 * swing * (0.86 + 0.2 * (1 - v)) - 0.012 * Math.sin(u * 5) * u,
      from.z - 0.004 - fold * 0.9 - 0.012 * u
    ];
  });
  atlasTile(cloth, [8, 8, 496, 496]);
  const { uv } = cloth.attributes;
  for (let i = 0; i < uv.count; i++) uv.setX(i, 512 / 1024 - uv.getX(i));
  flag.mesh(
    cloth,
    new THREE.MeshStandardMaterial({ map: print, roughness: 0.9, side: THREE.DoubleSide }),
    [0, 0, 0]
  );
};

export const wallgoods = (room: Parts, dyes: Dyes, print: THREE.Texture) => {
  const wall = room.group('Grid wall goods', 'events');
  wall.root.position.x = boardX;
  wall.root.rotation.y = -Math.PI / 2;
  wall.mesh(sew(wristStraps()), dyes.soft, [0, 0, 0]);
  wall.mesh(
    sew([...globeLight(1.53, 1.7, 0.046), ...microphone(1.545, 1.572, 0.04, 0.16)]),
    dyes.gloss,
    [0, 0, 0]
  );
  wall.mesh(
    sew([
      new THREE.SphereGeometry(0.043, 40, 28).translate(1.53, 1.75, 0.046),
      holders([
        [1.6275, 0.126],
        [1.455, 0.118]
      ])
    ]),
    clear(0xdcebf5, 0.34),
    [0, 0, 0]
  );
  pennant(room, dyes, print);
};
