import * as THREE from 'three';
import { doorway } from './closet-doors';
import { goods, hanger } from './closet-goods';
import { cord, place, sew } from './dye';
import { fabricAtlas, onFabric, underLamp } from './fabric';
import { tailor, type Cut } from './garment';
import { pause, type Parts, type Point } from './parts';
import { coarse, Mechanism } from './workings';

const [railY, railZ] = [1.7, 2.11];

const cut = (
  kind: Cut['kind'],
  fabric: Cut['fabric'],
  tint: number | undefined,
  length: number,
  depth: number,
  sleeve: number,
  trim?: number,
  width = 0.226
) => ({ kind, fabric, tint, trim, length, depth, sleeve, width });

const nearWindow = [
  cut('trousers', 'twill', 0x24262c, 0.74, 0.02, 0, 0x17181c, 0.15),
  cut('trousers', 'twill', 0xa8977a, 0.71, 0.02, 0, 0x8d7d63, 0.15),
  cut('shirt', 'plain', 0xd3dde3, 0.83, 0.027, 0.53),
  cut('jacket', 'twill', 0x85715a, 0.98, 0.044, 0.55, 0x917c63, 0.235),
  cut('jacket', 'plain', 0x2b2f3a, 0.84, 0.038, 0.54, 0x343947),
  cut('shirt', 'tartan', undefined, 0.84, 0.029, 0.53, 0x76303a),
  cut('tee', 'skyline', undefined, 0.78, 0.025, 0.18, 0xbf9440),
  cut('tee', 'encore', undefined, 0.79, 0.026, 0.18, 0x2a2b30)
];

const nearWall = [
  cut('shirt', 'coral', undefined, 0.8, 0.027, 0.2, 0xcf7a68),
  cut('shirt', 'petals', undefined, 0.8, 0.027, 0.2, 0x2a2d37),
  cut('knit', 'rib', 0xe0b3b0, 0.74, 0.034, 0.5, 0xd3a19f),
  cut('hoodie', 'plain', 0x2b2c31, 0.78, 0.042, 0.53, 0x303137, 0.234),
  cut('hoodie', 'plain', 0xa9adae, 0.77, 0.041, 0.52, 0xa1a5a6, 0.234),
  cut('happi', 'happi', undefined, 0.88, 0.028, 0.28, 0xeef1ee, 0.24),
  cut('tee', 'burst', undefined, 0.78, 0.025, 0.18, 0x5a5270),
  cut('tee', 'waves', undefined, 0.77, 0.026, 0.18, 0xe6e2d8)
];

const hook = () => {
  const reach = 0.0158;
  return cord(
    [
      [0, -0.058, 0],
      [0, -0.032, 0],
      ...Array.from({ length: 8 }, (_, i) => {
        const a = -Math.PI * 0.42 + (i / 7) * Math.PI * 1.35;
        return [0, Math.sin(a) * reach, Math.cos(a) * reach] as Point;
      })
    ],
    0.0019,
    18,
    5
  );
};

const hang = async (
  cuts: ReturnType<typeof cut>[],
  start: number,
  facing: number,
  fine: number
) => {
  const cloth: THREE.BufferGeometry[] = [];
  const hooks: THREE.BufferGeometry[] = [];
  let x = start;
  for (const [i, item] of cuts.entries()) {
    const seed = i * 1.9 + (facing > 0 ? 0 : 5);
    const lean = 0.22 + i * 0.029;
    const turn = facing > 0 ? lean : Math.PI - lean;
    const where = { at: [x, railY, railZ] as Point, turn: [0, turn, 0] as Point };
    const wood = item.kind === 'jacket' ? 0x8a5a34 : i % 3 ? 0x2b2c30 : 0xefece4;
    const frame = hanger(wood, item.kind === 'trousers');
    for (const piece of frame) {
      const { uv } = piece.attributes;
      for (let k = 0; k < uv.count; k++) uv.setXY(k, ...onFabric('plain', 0.5, 0.5));
    }
    const garment = sew([...tailor({ ...item, seed }, fine), ...frame]);
    const { position } = garment.attributes;
    const loose = new Float32Array(position.count * 2);
    for (let k = 0; k < position.count; k++)
      loose.set([Math.max(0, -position.getY(k) - 0.02), 0.5 + x * 0.55], k * 2);
    garment.setAttribute('hang', new THREE.BufferAttribute(loose, 2));
    cloth.push(place(garment, where));
    hooks.push(place(hook(), where));
    const next = cuts[i + 1];
    if (next) x += (facing * (item.depth + next.depth + 0.0262)) / Math.cos(lean);
    await pause();
  }
  return { cloth, hooks };
};

export const closet = async (room: Parts) => {
  const lamp = { glow: { value: 0 }, sway: { value: new THREE.Vector2() } };
  const inside = room.group('Closet interior', 'closet');
  const spring = { at: 0, speed: 0, open: 0 };
  room.root.add(
    new Mechanism((_, delta) => {
      const { open } = doorway;
      inside.root.visible = open > 0.004;
      lamp.glow.value = 0.8 * THREE.MathUtils.smoothstep(open, 0.02, 0.6);
      const moved = open - spring.open;
      spring.open = open;
      if (Math.abs(moved) < 0.5) spring.speed -= moved * 0.42;
      spring.speed -= (spring.at * 30 + spring.speed * 1.7) * delta;
      spring.at += spring.speed * delta;
      if (Math.abs(moved) >= 0.5) spring.at = spring.speed = 0;
      lamp.sway.value.set(spring.at, spring.speed * 0.12);
    })
  );
  const { palette } = room;
  const plaster = underLamp(palette.plaster.clone(), lamp);
  inside.box(plaster, [2.31, 1.08, 2.44], [1.9, 2.2, 0.04]);
  for (const x of [1.386, 3.234]) inside.box(plaster, [x, 1.08, 2.13], [0.04, 2.2, 0.66]);
  inside.box(plaster, [2.31, 2.18, 2.13], [1.9, 0.04, 0.66]);
  inside.box(underLamp(palette.oak.clone(), lamp), [2.31, 0.012, 2.13], [1.84, 0.024, 0.66]);
  inside.box(
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.55, 1.12) }),
    [2.31, 2.146, 1.852],
    [1.5, 0.008, 0.016]
  );
  await pause();

  const fine = coarse() ? 0.62 : 1;
  const low = await hang(nearWindow, 1.555, 1, fine);
  const high = await hang(nearWall, 3.12, -1, fine);
  const cloth = underLamp(
    new THREE.MeshStandardMaterial({
      map: fabricAtlas(),
      vertexColors: true,
      roughness: 0.88,
      side: THREE.DoubleSide
    }),
    lamp,
    true
  );
  await pause();
  inside.mesh(sew([...low.cloth, ...high.cloth]), cloth, [0, 0, 0]).name = 'Hanging clothes';
  await pause();

  const metal = underLamp(palette.chrome.clone(), lamp);
  inside.rod(metal, [1.4, railY, railZ], [3.22, railY, railZ], 0.0125, 18);
  inside.mesh(sew([...low.hooks, ...high.hooks]), metal, [0, 0, 0]);
  const solid = underLamp(
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.62,
      side: THREE.DoubleSide
    }),
    lamp
  );
  for (const make of goods) {
    inside.mesh(sew(make()), solid, [0, 0, 0]);
    await pause();
  }
};
