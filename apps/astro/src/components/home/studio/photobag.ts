import * as THREE from 'three';
import { keepKit } from './loose';
import type { Parts, Point } from './parts';
import { cord, dye, sew, strap, type Dyes } from './dye';
import { slab, tile } from './sculpt';
import { border, pane, plastic, printed, tote } from './tote';

const leather = 0x24262d;
const lining = 0x23305c;
const silver = 0xd3d6da;
const middle = 0.13;
const opening: [number, number, number] = [0.149, 0.09, middle];
const bag = tote({ wide: 0.212, tall: 0.265, deep: 0.088, taper: 0.34, lean: 0.004, dip: 0.018 });

const lacing = (side: number) => {
  const columns = [0.164, 0.188].map((x) => side * x);
  const rows = Array.from({ length: 6 }, (_, i) => 0.042 + i * 0.035);
  const crossings = rows
    .slice(1)
    .flatMap((y, i) =>
      [0, 1].map((from) =>
        dye(
          cord(
            [
              bag.on(columns[from], rows[i], 0.002),
              bag.on(side * 0.176, (rows[i] + y) / 2, 0.005 + from * 0.0024),
              bag.on(columns[1 - from], y, 0.002)
            ],
            0.0016,
            10,
            6
          ),
          0x34363e
        )
      )
    );
  const eyelets = columns.flatMap((x) =>
    rows.map((y) =>
      dye(new THREE.TorusGeometry(0.0038, 0.0012, 5, 14), silver, { at: bag.on(x, y, 0.001) })
    )
  );
  return [...crossings, ...eyelets];
};

const handle = (side: number) => {
  const z = (x: number, y: number, lift: number) => side * bag.on(x, y, 0)[2] + side * lift;
  const flop = side > 0 ? 0.034 : -0.022;
  const path: Point[] = [
    [-0.098, 0.232, z(-0.098, 0.232, 0.004)],
    [-0.098, 0.262, z(-0.098, 0.262, 0.005)],
    [-0.093, 0.318, side * 0.05 + flop * 0.5],
    [-0.052, 0.366, side * 0.04 + flop],
    [0.02, 0.376, side * 0.036 + flop * 1.1],
    [0.076, 0.346, side * 0.042 + flop * 0.8],
    [0.098, 0.292, side * 0.055 + flop * 0.3],
    [0.098, 0.262, z(0.098, 0.262, 0.005)],
    [0.098, 0.232, z(0.098, 0.232, 0.004)]
  ];
  const twist = (t: number): Point => {
    const turn = THREE.MathUtils.smoothstep(Math.min(t, 1 - t), 0.1, 0.36);
    return [1 - turn, 0, turn];
  };
  return dye(strap(path, 0.022, 0.005, twist, 100), leather);
};

export const photobag = (
  room: Parts,
  dyes: Dyes,
  art: THREE.MeshStandardMaterial,
  at: Point,
  turn: number
) => {
  const item = room.group('Photo itabag', 'photobag');
  item.root.position.set(...at);
  item.root.rotation.y = turn;
  const cards = Array.from({ length: 10 }, (_, i) => {
    const x = ((i % 5) - 2) * 0.0585;
    const y = middle + (i < 5 ? 0.0432 : -0.0432);
    return printed(
      [(i % 8) * 128, 512 + Math.floor(i / 8) * 180, 128, 180],
      0.057,
      0.0802,
      bag.on(x, y, 0.004),
      [bag.tilt(y), 0, 0.014 * Math.sin(i * 2.3)]
    );
  });
  const edge = border(0.153, 0.094, 0.018, 160);
  const frame = Array.from({ length: 160 }, (_, i) => {
    const { point } = edge(i / 160);
    return bag.on(point.x, middle + point.y, 0.003);
  });
  const hook = bag.on(-0.112, 0.243, 0.006);
  const chain = Array.from({ length: 6 }, (_, i) =>
    dye(new THREE.TorusGeometry(0.0034, 0.0008, 6, 16), silver, {
      at: [hook[0], hook[1] - i * 0.0056, hook[2] + 0.0025 + i * 0.0014],
      turn: [0, i % 2 ? 1.3 : 0.2, 0],
      scale: [0.75, 1.15, 1]
    })
  );
  const tag: Point = [hook[0], hook[1] - 0.063, hook[2] + 0.013];
  const holder = (width: number, height: number, thick: number) =>
    slab(tile(width, height, 0.004), thick, 0.0006, 2);
  const star = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const angle = Math.PI / 2 + (i * Math.PI) / 5;
    const reach = i % 2 ? 0.009 : 0.02;
    star[i ? 'lineTo' : 'moveTo'](Math.cos(angle) * reach, Math.sin(angle) * reach);
  }
  item.mesh(
    sew([
      ...bag.shell(leather, lining, 0x4a4d57),
      handle(1),
      handle(-1),
      dye(pane(bag, opening, 0.0014, 0), 0x2b2d35),
      dye(cord(frame, 0.0034, 260, 8, true), leather),
      ...[-1, 1].flatMap(lacing),
      ...chain,
      dye(holder(0.05, 0.068, 0.004), 0xf6c52e, { at: tag }),
      dye(holder(0.036, 0.05, 0.0046), 0xfbf8ef, { at: [tag[0], tag[1] - 0.003, tag[2] + 0.0004] }),
      ...[0.01, 0, -0.01].map((y, i) =>
        dye(new THREE.BoxGeometry(0.024 - i * 0.005, 0.0022, 0.0006), 0x8c8f98, {
          at: [tag[0] - i * 0.002, tag[1] + y, tag[2] + 0.003]
        })
      ),
      dye(new THREE.BoxGeometry(0.31, 0.13, 0.006), 0xdfe5ea, {
        at: [0, 0.175, -0.022],
        turn: [-0.05, 0, 0.02]
      }),
      dye(slab(star, 0.002, 0.0003, 1), 0x2f9ce0, {
        at: [-0.05, 0.217, -0.018],
        turn: [-0.05, 0, 0.3]
      }),
      dye(slab(star.clone(), 0.002, 0.0003, 1), 0x2f9ce0, {
        at: [0.04, 0.219, -0.018],
        turn: [-0.05, 0, -0.2]
      })
    ]),
    dyes.gloss,
    [0, 0, 0]
  );
  item.mesh(sew(cards), art, [0, 0, 0]);
  const { sheet, look } = plastic(bag, opening, 0.0066);
  item.mesh(sheet, look, [0, 0, 0]);
  keepKit(item.root, { plastic: look });
};
