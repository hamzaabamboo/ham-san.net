import * as THREE from 'three';
import type { Parts, Point } from './parts';
import { matte, clear } from './mattes';
import { mouse } from './mouse';
import { slab, tile } from './sculpt';

const laptop = (room: Parts) => {
  const item = room.group('Laptop', 'typing');
  const [x, y, z]: Point = [-1.32, 0.72, -0.55];
  const grey = matte(0x7d7f86);
  item.box(grey, [x, y + 0.008, z], [0.22, 0.014, 0.31], 0.005, 4);
  item.box(matte(0x17181b), [x - 0.028, y + 0.0155, z], [0.105, 0.002, 0.275], 0.001);
  for (let row = 0; row < 5; row++)
    for (let column = 0; column < 13; column++)
      item.box(
        matte(0x2a2c31),
        [x - 0.068 + row * 0.02, y + 0.0175, z - 0.126 + column * 0.021],
        [0.0165, 0.003, 0.0175],
        0.001
      );
  item.box(matte(0x8d8f96), [x + 0.066, y + 0.0155, z], [0.068, 0.0015, 0.115], 0.0007);
  const lid = item.group('Laptop lid');
  lid.root.position.set(x - 0.108, y + 0.013, z);
  lid.root.rotation.z = 0.28;
  lid.box(grey, [0, 0.103, 0], [0.006, 0.206, 0.31], 0.003, 3);
  lid.box(matte(0x1c161d), [0.0034, 0.104, 0], [0.001, 0.19, 0.296]);
  for (const [tint, high, across, long] of [
    [0xff8a5c, 0.165, -0.06, 0.07],
    [0xff8a5c, 0.142, -0.03, 0.12],
    [0xd9c7cf, 0.12, 0.05, 0.13],
    [0xd9c7cf, 0.105, 0.06, 0.11],
    [0x57d3dd, 0.07, 0.07, 0.09]
  ])
    lid.box(matte(tint, 0.5), [0.0042, high, across], [0.0006, 0.007, long], 0.0003);
};

const riserThings = (room: Parts) => {
  const y = 0.854;
  const lilac = matte(0xb9a3dc);
  const fan = room.group('Desk fan', 'fan');
  fan.root.position.set(-1.64, y + 0.066, -0.35);
  fan.root.rotation.y = 0.35;
  const rim = fan.mesh(new THREE.TorusGeometry(0.052, 0.008, 14, 56), lilac, [0.022, 0, 0]);
  rim.rotation.y = Math.PI / 2;
  fan.drum(lilac, [-0.004, 0, 0], 0.054, 0.034, 'x', 48);
  fan.drum(matte(0x37343f), [0.0135, 0, 0], 0.05, 0.002, 'x', 48);
  fan.drum(lilac, [0.03, 0, 0], 0.013, 0.008, 'x', 32);
  for (let i = 0; i < 24; i++) {
    const angle = (i / 24) * Math.PI * 2;
    const at = (radius: number, turn: number): THREE.Vector3 =>
      new THREE.Vector3(0.028, Math.cos(angle + turn) * radius, Math.sin(angle + turn) * radius);
    fan.mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([at(0.012, 0), at(0.032, 0.2), at(0.05, 0.62)]),
        10,
        0.0013,
        6
      ),
      lilac,
      [0, 0, 0]
    );
  }
  const rotor = fan.group('Desk fan rotor');
  for (let i = 0; i < 5; i++) {
    const blade = rotor.box(matte(0xa892cc), [0.019, 0, 0], [0.002, 0.044, 0.02], 0.0009);
    const angle = (i / 5) * Math.PI * 2;
    blade.position.set(0.019, Math.cos(angle) * 0.026, Math.sin(angle) * 0.026);
    blade.rotation.set(angle, 0.5, 0, 'YXZ');
  }
  fan.drum(lilac, [-0.028, 0.045, 0], 0.017, 0.085, 'y', 36);
  fan.box(matte(0x9d87c4), [-0.0125, 0.068, 0], [0.004, 0.018, 0.02], 0.002);
  for (const side of [-1, 1]) fan.drum(lilac, [0.004, -0.058, side * 0.024], 0.005, 0.016, 'y', 16);

  const cup = room.group('Pen cup');
  const [cx, cz] = [-1.645, -0.455];
  cup.box(clear(), [cx, y + 0.042, cz], [0.062, 0.084, 0.062], 0.004, 3);
  cup.box(matte(0xf6d335), [cx + 0.0325, y + 0.04, cz], [0.0015, 0.068, 0.05], 0.0007);
  const burst = new THREE.Shape();
  for (let i = 0; i < 24; i++) {
    const r = i % 2 ? 0.011 : 0.02;
    const a = (i / 24) * Math.PI * 2;
    burst[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
  }
  cup.mesh(new THREE.ShapeGeometry(burst), matte(0xf28a2e), [cx + 0.034, y + 0.04, cz]).rotation.y =
    Math.PI / 2;
  [
    0x202124, 0xf4f4f2, 0xf5dd2b, 0x2a59c9, 0x202124, 0x9a9ca1, 0xf4f4f2, 0x202124, 0x7cc7dc
  ].forEach((tint, i) => {
    const a = (i / 9) * Math.PI * 2;
    const r = i === 4 ? 0 : 0.017;
    const foot: Point = [cx + Math.cos(a) * r, y + 0.006, cz + Math.sin(a) * r];
    const lean = 1.6 + (i % 3) * 0.25;
    const tip: Point = [
      cx + Math.cos(a) * r * lean,
      y + 0.118 + (i % 4) * 0.009,
      cz + Math.sin(a) * r * lean
    ];
    cup.rod(matte(tint), foot, tip, 0.0042, 14);
    cup.mesh(new THREE.SphereGeometry(0.0043, 12, 8), matte(tint), tip);
  });

  const phones = room.group('Headphones');
  phones.root.position.set(-1.64, y + 0.045, -1.29);
  phones.root.rotation.y = 0.3;
  const black = matte(0x222326);
  const band = new THREE.CatmullRomCurve3(
    Array.from({ length: 13 }, (_, i) => {
      const a = (i / 12) * Math.PI;
      return new THREE.Vector3(0, 0.02 + Math.sin(a) * 0.115, Math.cos(a) * 0.078);
    })
  );
  phones.mesh(new THREE.TubeGeometry(band, 48, 0.0085, 14), black, [0, 0, 0]);
  for (const side of [-1, 1]) {
    phones.drum(matte(0x55575d), [0, 0.032, side * 0.077], 0.0095, 0.022, 'y', 24);
    const shellCup = phones.mesh(new THREE.SphereGeometry(0.041, 36, 22), black, [
      0,
      0,
      side * 0.078
    ]);
    shellCup.scale.set(0.82, 1.08, 0.42);
    const pad = phones.mesh(new THREE.TorusGeometry(0.026, 0.0115, 16, 40), matte(0x111214, 0.95), [
      0,
      0,
      side * 0.059
    ]);
    pad.scale.set(0.85, 1.12, 1);
  }
};

const deskThings = (room: Parts) => {
  const y = 0.72;
  const black = matte(0x232428);
  const printer = room.group('Label printer');
  printer.box(black, [-1.33, y + 0.026, -1.42], [0.095, 0.05, 0.085], 0.012, 5);
  const hood = printer.box(
    matte(0x2e3035),
    [-1.352, y + 0.055, -1.42],
    [0.05, 0.022, 0.081],
    0.009,
    5
  );
  hood.rotation.z = -0.25;
  const paper = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.335, y + 0.056, 0),
    new THREE.Vector3(-1.34, y + 0.082, 0),
    new THREE.Vector3(-1.36, y + 0.104, 0)
  ]);
  const strip = new THREE.ExtrudeGeometry(
    new THREE.Shape([
      new THREE.Vector2(-0.0005, -0.027),
      new THREE.Vector2(0.0005, -0.027),
      new THREE.Vector2(0.0005, 0.027),
      new THREE.Vector2(-0.0005, 0.027)
    ]),
    { steps: 16, extrudePath: paper, bevelEnabled: false }
  );
  strip.clearGroups();
  printer.mesh(strip, matte(0xf7f6f2, 0.9), [0, 0, -1.42]);
  for (const side of [0, 0.022])
    printer.drum(matte(0x4a4d54), [-1.302, y + 0.0515, -1.418 + side], 0.007, 0.003, 'y', 24);
  printer.box(matte(0xdfe9f2), [-1.302, y + 0.0515, -1.443], [0.008, 0.002, 0.008], 0.001);

  const mat = room.group('Mouse mat');
  const cloth = (size: number, thick: number) =>
    slab(tile(size, size, 0.012), thick, 0.0006, 2).rotateX(-Math.PI / 2);
  mat.mesh(cloth(0.22, 0.0026), matte(0x46484f, 0.9), [-1.26, y + 0.0014, -1.248]);
  mat.mesh(cloth(0.214, 0.0032), matte(0x2c2e33, 0.96), [-1.26, y + 0.0017, -1.248]);
  mouse(room, [-1.25, y + 0.0032, -1.235], 0.12);

  const gun = room.group('Massage gun');
  gun.root.position.set(-1.44, y + 0.021, -0.27);
  gun.root.rotation.y = 0.5;
  const body = gun.mesh(new THREE.CapsuleGeometry(0.02, 0.09, 10, 28), black, [0, 0, 0]);
  body.rotation.x = Math.PI / 2;
  gun.drum(black, [0, 0.024, 0.024], 0.015, 0.034, 'y', 28);
  gun.drum(matte(0xc9c4bd, 0.3), [0, 0.046, 0.024], 0.007, 0.014, 'y', 20);
  gun.mesh(new THREE.SphereGeometry(0.0225, 32, 20), matte(0x19191b, 0.95), [0, 0.07, 0.024]);
  gun.box(matte(0xd9a95a, 0.4), [0.0198, 0.002, -0.004], [0.0016, 0.004, 0.08], 0.0007);

  const bottle = room.group('Water bottle');
  const [bx, bz] = [-1.66, -0.09];
  bottle.drum(clear(0xdcebf0, 0.36), [bx, y + 0.078, bz], 0.032, 0.156, 'y', 48);
  const glass = matte(0xf4fafc, 0.12);
  for (const [high, wide] of [
    [0.003, 0.0305],
    [0.013, 0.031],
    [0.152, 0.0315]
  ])
    bottle.ring(glass, [bx, y + high, bz], wide, 0.0011);
  bottle.drum('veneer', [bx, y + 0.172, bz], 0.0335, 0.032, 'y', 48);

  const rope = room.group('Jump rope');
  const red = matte(0xd3202c, 0.45);
  rope.rod(red, [-1.36, y + 0.011, -0.13], [-1.24, y + 0.011, -0.08], 0.0105, 24);
  rope.rod(red, [-1.5, y + 0.011, -0.16], [-1.43, y + 0.011, -0.05], 0.0105, 24);
  const coil = new THREE.CatmullRomCurve3(
    Array.from({ length: 73 }, (_, i) => {
      const a = (i / 72) * Math.PI * 7;
      const r = 0.034 + 0.005 * Math.sin(i * 0.7);
      return new THREE.Vector3(
        -1.392 + Math.cos(a) * r,
        y + 0.005 + i * 0.00012,
        -0.078 + Math.sin(a) * r
      );
    })
  );
  rope.mesh(new THREE.TubeGeometry(coil, 260, 0.0024, 7), red, [0, 0, 0]);
};

const tabletArm = (room: Parts) => {
  const arm = room.group('Tablet arm');
  const black = matte(0x222327);
  const base: Point = [-1.72, 0.72, -1.49];
  const elbow: Point = [-1.7, 1.02, -1.53];
  const wrist: Point = [-1.56, 0.93, -1.46];
  arm.box(black, [base[0], 0.725, base[2]], [0.05, 0.03, 0.05], 0.006, 3);
  arm.drum(black, [base[0], 0.76, base[2]], 0.012, 0.05, 'y', 24);
  for (const [a, b] of [
    [[base[0], 0.78, base[2]], elbow],
    [elbow, wrist]
  ] as [Point, Point][])
    for (const side of [-0.007, 0.007])
      arm.rod(black, [a[0], a[1], a[2] + side], [b[0], b[1], b[2] + side], 0.0042, 14);
  for (const joint of [elbow, wrist]) arm.drum(black, joint, 0.014, 0.03, 'z', 28);
  const tablet = arm.group('Tablet');
  tablet.root.position.set(-1.525, 0.92, -1.43);
  tablet.root.rotation.set(0, -0.35, -0.12);
  const pane = (width: number, height: number, corner: number, thick: number) =>
    slab(tile(width, height, corner), thick, 0.0008, 3).rotateY(Math.PI / 2);
  tablet.mesh(pane(0.24, 0.17, 0.013, 0.007), matte(0x9fb7d4, 0.35), [-0.001, 0, 0]);
  tablet.mesh(pane(0.235, 0.165, 0.0115, 0.002), matte(0x0a0a0c, 0.15), [0.0028, 0, 0]);
  for (const side of [-1, 1])
    tablet.box(matte(0xe0503f), [0.002, side * 0.084, 0], [0.012, 0.008, 0.03], 0.002);
};

const foldingFan = (room: Parts) => {
  const fan = room.group('Folding fan');
  fan.root.position.set(-1.768, 1.47, -0.56);
  fan.root.rotation.y = Math.PI / 2;
  const [folds, inner, outer, spread] = [30, 0.075, 0.2, 2.5];
  const positions: number[] = [];
  for (let i = 0; i < folds; i++) {
    const at = (n: number, r: number) => {
      const a = Math.PI / 2 + spread / 2 - (n / folds) * spread;
      return [Math.cos(a) * r, Math.sin(a) * r, n % 2 ? 0.007 : 0];
    };
    const [a, b, c, d] = [at(i, inner), at(i + 1, inner), at(i, outer), at(i + 1, outer)];
    positions.push(...a, ...b, ...c, ...c, ...b, ...d);
  }
  const leaf = new THREE.BufferGeometry();
  leaf.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  leaf.setAttribute(
    'uv',
    new THREE.Float32BufferAttribute(new Float32Array((positions.length / 3) * 2), 2)
  );
  leaf.computeVertexNormals();
  fan.mesh(leaf, matte(0xf8f7f3, 0.9, true), [0, 0, 0]);
  for (let i = 0; i <= folds / 2; i++) {
    const a = Math.PI / 2 + spread / 2 - (i / (folds / 2)) * spread;
    fan.rod(
      matte(0xe6cfa0),
      [Math.cos(a) * 0.006, Math.sin(a) * 0.006, 0.002],
      [Math.cos(a) * (inner + 0.012), Math.sin(a) * (inner + 0.012), 0.002],
      0.0019,
      6
    );
  }
  fan.drum(matte(0xc9a86a), [0, 0, 0.004], 0.006, 0.01, 'z', 20);
  const ink = matte(0xef6b2f);
  const stroke = (angle: number, radius: number, wave: number, length: number) =>
    fan.mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(
          Array.from({ length: 12 }, (_, i) => {
            const a = angle - (i / 11) * length;
            const r = radius + Math.sin(i * 1.5) * wave;
            return new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0.0085);
          })
        ),
        44,
        0.0013,
        5
      ),
      ink,
      [0, 0, 0]
    );
  stroke(2.35, 0.15, 0.014, 0.42);
  stroke(2.2, 0.118, 0.008, 0.3);
  stroke(1.35, 0.17, 0.008, 0.36);
  stroke(1.3, 0.145, 0.008, 0.3);
  stroke(1.2, 0.12, 0.006, 0.24);
};

export const deskware = (room: Parts) => {
  laptop(room);
  riserThings(room);
  deskThings(room);
  tabletArm(room);
  foldingFan(room);
};
