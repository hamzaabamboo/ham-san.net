import * as THREE from 'three';
import { pause, type Parts, type Point } from './parts';
import { atlasTile, dye, sew, type Dyes } from './dye';
import { bow, rosette, ruffle, ruffleSeams } from './itabag-trim';
import { handleHangs, itabagStraps, limpTogether, slingHangs } from './itabag-straps';
import { keepKit, sizeOf, type Badge } from './loose';
import { lathe, slab, tile } from './sculpt';
import { stitches } from './stitches';
import { pane, plastic, printed, tote } from './tote';
import { zip } from './zip';

const canvas = 0xefe9db;
const lining = 0xf0dfae;
const thread = 0xb3a078;
const silver = 0xc9ced4;
const badgeSize = 0.0272;
const pitch = 0.0562;
const middle = 0.155;
const opening: [number, number, number] = [0.146, 0.113, middle];
const bag = tote({
  wide: 0.19,
  tall: 0.335,
  deep: 0.078,
  taper: 0.5,
  lean: 0.016,
  dip: 0.022,
  crease: 0.0018
});

const badge = (design: number, at: Point, lean: number) => {
  const r = badgeSize;
  const cap = lathe(
    [
      [r * 0.95, 0],
      [r, 0.0006],
      [r * 0.985, 0.0016],
      [r * 0.95, 0.0026],
      [r * 0.88, 0.0036],
      [r * 0.7, 0.0047],
      [r * 0.4, 0.0055],
      [0.00001, 0.0059]
    ],
    48
  );
  const { position, uv } = cap.attributes;
  for (let i = 0; i < uv.count; i++)
    uv.setXY(i, 0.5 + (position.getX(i) / r) * 0.49, 0.5 - (position.getZ(i) / r) * 0.49);
  atlasTile(cap, [(design % 6) * 170, Math.floor(design / 6) * 170, 170, 170]);
  return cap
    .rotateX(Math.PI / 2)
    .rotateX(lean)
    .translate(...at);
};

const badges = () => {
  const caps: THREE.BufferGeometry[] = [];
  const rims: THREE.BufferGeometry[] = [];
  const list: Badge[] = [];
  const award = bag.on(0, middle + 0.108 - pitch * 2.5, 0.007);
  for (let row = 0; row < 3; row++)
    for (let column = 0; column < 5; column++) {
      const y = middle + 0.108 - pitch * (row + 0.5);
      const at = bag.on((column - 2) * pitch, y, 0.003);
      const lean = bag.tilt(y);
      if (row === 2 && column === 2) at[2] = award[2] + 0.006;
      const cap = badge(list.length, at, lean);
      const rim = dye(new THREE.TorusGeometry(badgeSize - 0.0002, 0.0007, 5, 28), silver, {
        at,
        turn: [lean, 0, 0]
      });
      list.push({
        at,
        lean,
        radius: badgeSize,
        cap: { start: sizeOf(caps), count: sizeOf([cap]) },
        rim: { start: sizeOf(rims), count: sizeOf([rim]) }
      });
      caps.push(cap);
      rims.push(rim);
    }
  return { award, caps, rims, list };
};

const charms = () => {
  const spots = [-0.122, -0.086, -0.05, 0.05, 0.086, 0.122];
  const y = 0.0705;
  return {
    cards: spots.map((x, i) =>
      printed([i * 128, 872, 128, 152], 0.0388, 0.046, bag.on(x, y, 0.006 + (i % 2) * 0.0015), [
        bag.tilt(y),
        0,
        0
      ])
    ),
    hooks: spots.map((x) =>
      dye(new THREE.TorusGeometry(0.0026, 0.0005, 5, 14), 0xe0b24c, {
        at: bag.on(x, 0.0935, 0.007)
      })
    )
  };
};

const seams = () => {
  const forward = () => new THREE.Vector3(0, 0, 1);
  const backward = () => new THREE.Vector3(0, 0, -1);
  const away = (at: THREE.Vector3) => new THREE.Vector3(at.x, 0, at.z * 4);
  const hem = (high: number) =>
    Array.from({ length: 121 }, (_, i) => bag.skin((i % 120) / 120, high, -0.0003));
  const side = (x: number, place: typeof bag.on) =>
    Array.from({ length: 14 }, (_, i) => place(x, 0.02 + i * 0.022, 0.0003));
  const sewn = [
    stitches(hem(0.95), away),
    stitches(hem(0.938), away),
    ...[-1, 1].flatMap((x) => [
      stitches(side(x * 0.177, bag.on), forward),
      stitches(side(x * 0.177, bag.behind), backward)
    ]),
    ...ruffleSeams(bag, middle).map((path) => stitches(path, forward))
  ].map((seam) => dye(seam, thread));
  for (const seam of sewn.splice(-2)) sewn.push(dye(seam, 0xd9a400));
  return sewn;
};

const notebooks = () => {
  const book = (at: Point, turn: number, size: Point, cover: number) => {
    const place = { at, turn: [-0.05, 0, turn] as Point };
    const [wide, tall, deep] = size;
    return [
      dye(slab(tile(wide, tall, 0.007), deep, 0.0008, 2), cover, place),
      dye(new THREE.BoxGeometry(wide - 0.006, tall + 0.0006, deep * 0.62), 0xfaf6ea, place)
    ];
  };
  return [
    ...book([0.01, 0.222, -0.012], 0.03, [0.25, 0.17, 0.007], 0xf3e98d),
    ...book([-0.03, 0.212, -0.026], -0.04, [0.22, 0.17, 0.01], 0x8ecbd6)
  ];
};

export const itabag = async (
  room: Parts,
  dyes: Dyes,
  art: THREE.MeshStandardMaterial,
  at: Point,
  turn: number
) => {
  const item = room.group('Itabag', 'itabag');
  item.root.position.set(...at);
  item.root.rotation.y = turn;
  const cloth = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.9,
    side: THREE.DoubleSide,
    normalMap: room.palette.cream.normalMap,
    normalScale: new THREE.Vector2(0.45, 0.45)
  });
  cloth.userData.tile = [0.085, 0.085];
  const { award, caps, rims, list } = badges();
  const { cards, hooks } = charms();
  const { frill, tails } = rosette(award, bag.tilt(award[1]));
  await pause();
  const straps = await itabagStraps(bag, canvas, thread);
  await pause();
  const pocket = zip(bag.behind, 0.112, 0.178, 0xe2d9c4, thread);
  const clasp = bag.on(-0.17, 0.1, 0.02);
  const clip = [
    dye(new THREE.TorusGeometry(0.0055, 0.0011, 6, 20), silver, { at: clasp }),
    dye(new THREE.TorusGeometry(0.0032, 0.0008, 6, 16), silver, {
      at: [clasp[0], clasp[1] - 0.0085, clasp[2] + 0.002],
      turn: [0, 1.2, 0]
    })
  ];
  const free = limpTogether([
    {
      pieces: straps.front,
      heavy: handleHangs,
      feel: { lever: [0, 0.4, 0], stiff: 90, drag: 5, x: [-0.03, 0.03], z: [-0.04, 0.04] }
    },
    {
      pieces: straps.back,
      heavy: slingHangs,
      feel: { lever: [-0.22, 0.13, 0], stiff: 46, drag: 3.2, x: [-0.06, 0.006], z: [-0.06, 0.06] }
    },
    {
      pieces: bow([clasp[0], 0.08, clasp[2] + 0.006]),
      heavy: (_, y) => THREE.MathUtils.clamp((0.082 - y) / 0.066, 0, 1),
      feel: { lever: [-0.17, 0.02, 0.09], stiff: 130, drag: 5, x: [-0.02, 0.02], z: [-0.006, 0.03] }
    },
    {
      pieces: tails,
      heavy: (_, y) => THREE.MathUtils.clamp((award[1] - 0.024 - y) / 0.05, 0, 1),
      feel: { lever: [0, 0.05, 0.08], stiff: 170, drag: 7, x: [-0.006, 0.006], z: [-0.001, 0.004] }
    }
  ]);
  await pause();
  const shell = bag.shell(canvas, lining, canvas);
  await pause();
  const sewn = seams();
  await pause();
  const frame = dye(ruffle(bag, middle), (_, v) =>
    Math.abs(Math.abs(v - 0.5) - 0.31) < 0.05 ? 0xedb70f : 0xffcf1c
  );
  await pause();
  item.mesh(
    sew([
      ...shell,
      ...sewn,
      ...straps.seams,
      ...pocket.cloth,
      dye(pane(bag, opening, 0.0014, 0), 0xfbeecb),
      frame,
      ...frill,
      ...notebooks()
    ]),
    cloth,
    [0, 0, 0]
  );
  await pause();
  const strapMesh = item.mesh(free.geometry, cloth, [0, 0, 0]);
  strapMesh.name = 'Itabag straps';
  const rimMesh = item.mesh(
    sew([...rims, ...hooks, ...clip, ...pocket.metal]),
    dyes.gloss,
    [0, 0, 0]
  );
  const capMesh = item.mesh(sew([...caps, ...cards]), art, [0, 0, 0]);
  const film = plastic(bag, [0.144, 0.111, middle], 0.009, 0.0125);
  item.mesh(film.sheet, film.look, [0, 0, 0]);
  keepKit(item.root, {
    plastic: film.look,
    straps: strapMesh,
    limp: free.limp,
    caps: capMesh,
    rims: rimMesh,
    badges: list
  });
};
