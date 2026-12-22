import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries as fuse } from 'three/addons/utils/BufferGeometryUtils.js';
import { pause, type Parts, type Point } from './parts';
import { slab } from './sculpt';

type Pen = CanvasRenderingContext2D;
type Coat = keyof typeof coats;
const tableTop = 0.36;
const origin: Point = [0, 0, 0];
const coats = { gloss: [0.2, 0], satin: [0.42, 0], matte: [0.86, 0], metal: [0.24, 1] };

const range = <T>(count: number, make: (index: number) => T) =>
  Array.from({ length: count }, (_, index) => make(index));

const scatter = (seed: number, count: number, drop: (next: () => number) => void) => {
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < count; i++) drop(next);
};

const fill = (pen: Pen, colour: string, ...box: [number, number, number, number]) => {
  pen.fillStyle = colour;
  pen.fillRect(...box);
};

const print = (width: number, height: number, draw: (pen: Pen) => void) => {
  const canvas = Object.assign(document.createElement('canvas'), { width, height });
  draw(canvas.getContext('2d')!);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  return texture;
};

const finish = (look: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(look);

const toyPaint = () => {
  const texels = Object.values(coats).flatMap(([rough, metal]) => [0, rough * 255, metal * 255, 0]);
  const map = new THREE.DataTexture(Uint8Array.from(texels), 4, 1);
  map.needsUpdate = true;
  return finish({ vertexColors: true, metalness: 1, roughnessMap: map, metalnessMap: map });
};

const paint = (source: THREE.BufferGeometry, colour: THREE.ColorRepresentation, coat: Coat) => {
  const geometry = source.index ? source.toNonIndexed() : source;
  const { count } = geometry.attributes.position;
  const tint = new THREE.Color(colour).toArray();
  const colours = Float32Array.from({ length: count * 3 }, (_, i) => tint[i % 3]);
  geometry.setAttribute('color', new THREE.BufferAttribute(colours, 3));
  const column = (Object.keys(coats).indexOf(coat) + 0.5) / 4;
  for (let i = 0; i < count; i++) geometry.attributes.uv.setXY(i, column, 0.5);
  return geometry;
};

const pairs = (flat: number[]) =>
  range(flat.length / 2, (i) => new THREE.Vector2(flat[i * 2], flat[i * 2 + 1]));

const turned = (profile: number[], sides = 40) =>
  new THREE.LatheGeometry(pairs(profile.map((value) => value * 0.0001)), sides);

const eased = (profile: number[], steps: number) => {
  const points = new THREE.SplineCurve(pairs(profile)).getPoints(steps);
  return points.flatMap(({ x, y }) => [Math.max(0, x), y]);
};

const cable = (flat: number[], steps: number, radius: number, sides: number, closed = false) => {
  const points = range(flat.length / 3, (i) => new THREE.Vector3().fromArray(flat, i * 3));
  const curve = new THREE.CatmullRomCurve3(points, closed, 'centripetal');
  return new THREE.TubeGeometry(curve, steps, radius, sides, closed);
};

const rounded = (halfWidth: number, halfHeight: number, radius: number) => {
  const shape = new THREE.Shape();
  for (let turn = 0; turn < 4; turn++) {
    const x = (turn % 3 ? -1 : 1) * (halfWidth - radius);
    const y = (turn < 2 ? 1 : -1) * (halfHeight - radius);
    shape.absarc(x, y, radius, (turn * Math.PI) / 2, ((turn + 1) * Math.PI) / 2);
  }
  return new THREE.Shape(shape.getPoints(5));
};

const dartGeometry = () => {
  const profile = [23, 316, 31, 336, 34, 366, ...range(41, (i) => [34, 400 + i * 7.5]).flat()];
  profile.push(34, 712, 30, 718, 30, 732, 34, 738, 34, 770, 28, 812, 21, 822);
  const barrel = turned(profile, 24);
  const { position } = barrel.attributes;
  for (let i = 0; i < position.count; i++) {
    const row = i % (profile.length / 2);
    const column = Math.floor(i / (profile.length / 2));
    if (row < 4 || row > 42 || (row + column) % 2 === 0) continue;
    position.setXYZ(i, position.getX(i) * 0.9, position.getY(i), position.getZ(i) * 0.9);
  }
  barrel.computeVertexNormals();
  const wing = [8, 1065, 175, 1185, 195, 1225, 198, 1395, 172, 1468, 128, 1498, 8, 1472];
  const right = pairs(wing.map((value) => value * 0.0001));
  const shape = [...right, ...right.map(({ x, y }) => new THREE.Vector2(-x, y)).reverse()];
  const flight = slab(new THREE.Shape(shape), 0.0004, 0).rotateY(Math.PI / 4);
  const shaft = [21, 815, 27, 835, 24, 880, 18, 980, 21, 1060, 26, 1100, 26, 1240, 0, 1256];
  return fuse([
    paint(turned([0, 0, 4, 16, 11, 75, 11, 300, 23, 318], 16), 0xb4b8bd, 'metal'),
    paint(barrel, 0x7d8088, 'metal'),
    paint(turned(shaft, 20), 0x17181b, 'satin'),
    paint(flight.clone().rotateY(Math.PI / 2), 0x24262c, 'satin'),
    paint(flight, 0x3a3d45, 'satin'),
    paint(turned([13, 1062, 13, 1474, 0, 1478], 12), 0x5a5e67, 'satin')
  ]);
};

const boardOrder = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
const boardRings = [0.0064, 0.016, 0.099, 0.107, 0.162, 0.17];

const drawBoard = (pen: Pen) => {
  const scale = 768 / 0.2236;
  fill(pen, '#101113', 0, 0, 1536, 1536);
  pen.translate(768, 768);
  const wedge = (outer: number, from: number, to: number, colour: string) => {
    pen.fillStyle = colour;
    pen.beginPath();
    pen.moveTo(0, 0);
    pen.arc(0, 0, outer * scale, from, to);
    pen.fill();
  };
  pen.font = '700 62px "Arial Narrow", Arial, sans-serif';
  pen.textAlign = 'center';
  boardOrder.forEach((number, i) => {
    const middle = ((i - 5) * Math.PI) / 10;
    const [bed, ring] = i % 2 ? ['#d8bd8c', '#15713f'] : ['#17171a', '#b3202c'];
    for (const k of [5, 4, 3, 2])
      wedge(boardRings[k], middle - Math.PI / 20, middle + Math.PI / 20, k % 2 ? ring : bed);
    pen.fillStyle = '#eceae2';
    pen.fillText(String(number), Math.cos(middle) * 692, Math.sin(middle) * 692 + 22);
  });
  wedge(boardRings[1], 0, Math.PI * 2, '#15713f');
  wedge(boardRings[0], 0, Math.PI * 2, '#b3202c');
  scatter(41, 28000, (next) => {
    const shade = next() > 0.5 ? 'rgba(255,240,214,0.09)' : 'rgba(0,0,0,0.13)';
    fill(pen, shade, next() * 1536 - 768, next() * 1536 - 768, 2, 2);
  });
};

const darts = (room: Parts, coat: THREE.Material) => {
  const board = room.group('Dartboard', 'darts');
  const [x, y, z] = [0.795, 1.54, -1.7445];
  const rings = boardRings.map((r) => new THREE.TorusGeometry(r, 0.0006, 6, r < 0.02 ? 48 : 128));
  const spokes = boardOrder.map((_, i) => {
    const spoke = new THREE.CylinderGeometry(0.0006, 0.0006, 0.1585, 6).translate(0, 0.0952, 0);
    return spoke.rotateZ(((i + 0.5) * Math.PI) / 10);
  });
  const wires = [...rings, ...spokes].map((wire) => paint(wire, 0xb9bcc0, 'metal'));
  const rim = turned([2200, -320, 2255, -300, 2255, -36, 2248, -12, 2236, 0], 128);
  const body = paint(rim.rotateX(Math.PI / 2), 0x121315, 'matte');
  board.mesh(fuse([body, ...wires.map((wire) => wire.translate(0, 0, 0.0006))]), coat, [x, y, z]);
  const sisal = finish({ map: print(1536, 1536, drawBoard), roughness: 0.92 });
  board.mesh(new THREE.CircleGeometry(0.2236, 128), sisal, [x, y, z]);
  const geometry = dartGeometry();
  const place = (index: number, at: Point, ...tail: Point) => {
    const dart = room.group(`Dart ${index}`, 'darts');
    dart.root.position.set(...at);
    dart.root.quaternion.setFromUnitVectors(dart.root.up, new THREE.Vector3(...tail).normalize());
    dart.mesh(geometry, coat, origin);
  };
  place(1, [0.588, 1.1067, -1.508], -0.015, 1, 0.02);
  place(2, [0.634, 1.1067, -1.508], 0, 1, 0.01);
  place(3, [0.702, 1.1067, -1.508], 0.015, 1, 0);
  place(4, [x - 0.012, y + 0.019, z - 0.0115], -0.1, 0.24, 1);
  place(5, [x + 0.021, y - 0.006, z - 0.0115], 0.17, 0.05, 1);
  place(6, [x - 0.018, y - 0.022, z - 0.0115], -0.07, -0.08, 1);
  const bar = new RoundedBoxGeometry(0.548, 0.0345, 0.034, 3, 0.003).translate(x, 1.1213, -1.508);
  room.group('Dart holder', 'darts').mesh(paint(bar, 0x17181a, 'satin'), coat, origin);
};

const lightNames = ['cyan', 'magenta', 'pink', 'royal blue', 'purple', 'cream'];
const lightInks = [0x3fb4d6, 0xd3246c, 0xf08fa9, 0x1f4aa6, 0x5d2a96, 0xf2e4c4];
const lightHandle = (kind: number, blade: number) => {
  const { r, g, b } = new THREE.Color(lightInks[kind]);
  const undo = new THREE.Color(1 / r, 1 / g, 1 / b);
  const over = (hex: number) => new THREE.Color(hex).multiply(undo);
  const grip = [126, 170, 137, 178];
  for (const y of [195, 225, 255]) grip.push(137, y, 142, y + 4, 142, y + 11, 137, y + 15);
  const waist = [138, 290, 134, 380, 116, 520, 111, 640, 119, 770, 126, 850, 119, 915];
  const taper = [138, 290, 143, 450, 141, 660, 132, 830, 119, 915];
  grip.push(...eased(kind % 4 === 1 ? taper : waist, 22), 113, 934, 102, 945, 85, 950, 0, 950);
  const collar = [142, -12, 150, -6, 150, 18, 146, 24, 146, 142, 150, 148, 150, 168, 126, 176];
  const foot = turned([0, -16, 136, -16, 145, -8, 145, 14, 141, 20]).translate(0, -blade, 0);
  const loop = [0, 0.092, 0, 0, 0.123, 0.006, 0, 0.1385, 0, 0, 0.123, -0.006];
  const button = new THREE.CylinderGeometry(0.0031, 0.0034, 0.0016, 24).rotateZ(Math.PI / 2);
  return fuse([
    paint(turned(grip), 0xffffff, 'gloss'),
    paint(turned(collar), over(kind === 4 ? 0x7a3cc0 : 0xe6d3ae), 'metal'),
    paint(foot, over(0xd9dbde), 'metal'),
    paint(cable(loop, 40, 0.0009, 6, true), over(0xf4f3ef), 'matte'),
    paint(button.translate(-0.0142, 0.0345, 0), over(0xf4f3ef), 'satin')
  ]);
};

const penlights = (room: Parts, coat: THREE.MeshStandardMaterial) => {
  const rack = room.group('Penlights', 'penlight');
  const film = print(128, 256, (pen) =>
    scatter(97, 9000, (next) => {
      const shade = 110 + Math.floor(next() ** 2 * 145);
      fill(pen, `rgb(${shade},${shade},${shade})`, next() * 128, next() * 256, 2, 1);
    })
  );
  film.repeat.set(2, 3);
  const hooks = range(12, (i) => {
    const kind = (i + Math.floor(i / 6) * 2) % 6;
    const color = lightInks[kind];
    const handle = coat.clone();
    handle.setValues({ name: `Penlight handle ${lightNames[kind]}`, color });
    const blade = 0.15 - (i % 3) * 0.006;
    const tube = (radius: number) =>
      new THREE.CylinderGeometry(radius, radius, blade, 40, 1, true).translate(0, -blade / 2, 0);
    const look = { color, emissive: color, emissiveMap: film, roughness: 0.35 };
    const core = finish({ name: `Penlight core ${lightNames[kind]}`, ...look });
    const light = rack.group(`Penlight row2 ${String(i + 1).padStart(2, '0')}`);
    light.mesh(lightHandle(kind, blade), handle, origin);
    light.mesh(tube(0.0122), core, origin);
    light.mesh(tube(0.0142), 'glass', origin);
    const z = 0.73 + i * 0.0645;
    const y = 1.812 + Math.sin(i * 2.4) * 0.018;
    light.root.rotation.x = Math.sin(i * 1.9 + 0.6) * 0.035;
    light.root.position.set(0, -0.1385, 0).applyEuler(light.root.rotation);
    light.root.position.add(new THREE.Vector3(3.222, y + 0.0014, z));
    const bend = [3.24, y, z, 3.225, y - 0.0018, z, 3.212, y - 0.0012, z, 3.206, y + 0.009, z];
    const clip = new RoundedBoxGeometry(0.0036, 0.034, 0.011, 2, 0.0012);
    return [
      cable(bend, 18, 0.0022, 10),
      new THREE.SphereGeometry(0.0026, 14, 10).translate(3.206, y + 0.0095, z),
      clip.translate(3.2384, y - 0.004, z)
    ].map((piece) => paint(piece, 0xf3f3f0, 'satin'));
  });
  rack.mesh(fuse(hooks.flat()), coat, origin);
};

const faceNames = ['white', 'yellow', 'blue', 'green', 'red', 'orange'];
const faceInks = [0xf2f2ee, 0xf0df1c, 0x0b5fc2, 0x0fae47, 0xd0202c, 0xf26a12];
const rubik = (room: Parts) => {
  const cube = room.group('Rubik', 'rubik');
  const center = new THREE.Vector3(2.0594, tableTop + 0.0287, -0.5356);
  const core = finish({ name: 'Rubik core', color: 0x16171a, roughness: 0.45 });
  const cubie = new RoundedBoxGeometry(0.0186, 0.0186, 0.0186, 2, 0.0024);
  const [middle, outer] = [0.0036, 0.0018].map((radius) =>
    slab(rounded(0.0085, 0.0085, radius), 0.0016, 0.0005, 2)
  );
  const looks = faceInks.map((color, i) => finish({ name: `Rubik ${faceNames[i]}`, color }));
  looks.forEach((look) => (look.roughness = 0.32));
  for (let i = 0; i < 27; i++) {
    if (i === 13) continue;
    const at = new THREE.Vector3((i % 3) - 1, (Math.floor(i / 3) % 3) - 1, Math.floor(i / 9) - 1);
    const label = at.toArray().join(' ');
    const home = at.clone().multiplyScalar(0.019).add(center);
    cube.mesh(cubie, core, home.toArray()).name = `Rubik cubie ${label}`;
    [1, 0, 2].forEach((axis, k) => {
      const sign = at.getComponent(axis);
      if (!sign) return;
      const side = k * 2 + Number(sign < 0);
      const normal = new THREE.Vector3().setComponent(axis, sign);
      const sticker = cube.mesh(at.lengthSq() === 1 ? middle : outer, looks[side], origin);
      sticker.position.copy(home).addScaledVector(normal, 0.0087);
      sticker.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);
      sticker.name = `Rubik sticker ${faceNames[side]} ${label}`;
    });
  }
};

const kendama = (room: Parts, coat: THREE.Material, cord: THREE.Material) => {
  const toy = room.group('Kendama', 'kendama');
  const stem = [195, 20, 186, 80, 120, 170, 84, 260, 88, 450, 98, 680, 92, 900, 92, 1120];
  stem.push(72, 1180, 58, 1240, 52, 1420, 40, 1560);
  const handle = [0, 95, 80, 83, 145, 42, 172, 6, 184, 0, ...eased(stem, 54), 32, 1586, 0, 1600];
  const flare = [205, -344, 211, -320, 194, -240, 148, -120, 128, 0, 152, 110, 208, 230, 231, 318];
  const small = eased([0, -252, 70, -258, 130, -278, 170, -311, 188, -347], 14);
  const large = eased([207, 347, 186, 306, 140, 268, 75, 247, 0, 241], 14);
  const cups = [...small, 197, -350, ...eased([...flare, 226, 343], 44), 217, 350, ...large];
  const cross = turned(handle, 56).translate(0, -0.1, 0);
  const ken = fuse([turned(cups, 72), cross.rotateZ(Math.PI / 2)]);
  const map = print(256, 256, (pen) => {
    fill(pen, '#dcb98a', 0, 0, 256, 256);
    scatter(23, 420, (next) => {
      const shade = next() > 0.45 ? 'rgba(146,98,52,0.13)' : 'rgba(255,232,196,0.14)';
      fill(pen, shade, next() * 256, next() * 256 - 60, 0.6 + next() * 2.2, 60 + next() * 240);
    });
  });
  toy.mesh(ken, finish({ map, roughness: 0.5 }), [2.155, 0.3951, -0.354]).name = 'Kendama ken';
  const shell = (from: number, to: number) =>
    new THREE.SphereGeometry(0.03, 64, 28, 0, Math.PI * 2, from, to - from);
  const bore = [108, 280, 101, 274, 98, 262, 92, 120, 62, 80, 58, -60, 0, -85];
  const facing = new THREE.Vector3(-0.35, 0.62, 0.55).normalize();
  const tama = fuse([
    paint(shell(1.18, Math.PI), 0x563079, 'gloss'),
    paint(shell(0.369, 1.18), 0xe2611f, 'gloss'),
    paint(turned(bore, 64), 0xc99a63, 'matte')
  ]).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(toy.root.up, facing));
  const ball = new THREE.Vector3(2.17, tableTop + 0.0301, -0.435);
  toy.mesh(tama, coat, ball.toArray()).name = 'Kendama tama';
  const lay = tableTop + 0.0016;
  const path = [2.151, 0.395, -0.359, 2.138, 0.39, -0.372, 2.119, 0.372, -0.388];
  path.push(2.107, lay, -0.412, 2.109, lay, -0.455, 2.137, lay, -0.489, 2.185, lay, -0.501);
  path.push(2.232, lay, -0.482, 2.252, lay, -0.441, 2.236, lay, -0.408, 2.216, lay, -0.42);
  path.push(2.212, lay, -0.446, 2.199, lay, -0.461);
  path.push(...ball.addScaledVector(facing, -0.0296).toArray());
  toy.mesh(cable(path, 130, 0.0009, 8), cord, origin).name = 'Kendama string';
};

const juggling = (room: Parts, coat: THREE.Material) => {
  const group = room.group('Juggling', 'juggling');
  const gore = (index: number) => {
    const wedge = new THREE.SphereGeometry(0.033, 12, 30, (index * Math.PI) / 3, Math.PI / 3);
    const { position, uv } = wedge.attributes;
    for (let i = 0; i < uv.count; i++) {
      const puff = 1 - 0.024 * Math.abs(uv.getX(i) * 2 - 1) ** 6;
      position.setXYZ(i, position.getX(i) * puff, position.getY(i), position.getZ(i) * puff);
    }
    wedge.computeVertexNormals();
    return wedge.rotateX(0.7).rotateZ(0.5);
  };
  const [x, floor, z] = [0.9448, 0.2537, -1.6265];
  [0xc92f35, 0x2f62b5].forEach((colour, i) => {
    const panels = range(6, (k) => paint(gore(k), k % 2 ? 0xf0b92e : colour, 'satin'));
    const ball = group.mesh(fuse(panels), coat, [x + (i - 0.5) * 0.0716, floor + 0.0329, z]);
    ball.name = `Juggling ball ${i}`;
  });
  const box = new RoundedBoxGeometry(0.2, 0.17, 0.2, 4, 0.012).translate(x, floor - 0.085, z);
  group.mesh(paint(box, 0xeceae5, 'satin'), coat, origin);
};

const yoyo = (room: Parts, coat: THREE.Material, cord: THREE.Material) => {
  const group = room.group('Yoyo', 'yoyo');
  const cup = [38, 23, 94, 23, 102, 31, 126, 44, 176, 78, 222, 116, 256, 148];
  const rim = [256, 148, 272, 156, 280, 168, 280, 192, 274, 205, 262, 208, 250, 203, 244, 192];
  const hub = [244, 192, 226, 158, 186, 132, 118, 122, 92, 124, 84, 136, 62, 142, 0, 142];
  const bearing = new THREE.CylinderGeometry(0.0064, 0.0064, 0.0048, 40).rotateX(Math.PI / 2);
  const half = fuse([
    paint(turned(eased(cup, 24), 72), 0x1d8f9e, 'metal'),
    paint(turned(rim, 72), 0xd7dade, 'metal'),
    paint(turned(hub, 72), 0x1d8f9e, 'metal')
  ]).rotateX(Math.PI / 2);
  const body = fuse([half, half.clone().rotateX(Math.PI), paint(bearing, 0xc7cacf, 'metal')]);
  const [x, z, lay] = [1.8535, -0.3434, tableTop + 0.0012];
  group.mesh(body, coat, [x, tableTop + 0.0281, z]).name = 'Skill toy yoyo';
  const path = [x, tableTop + 0.0214, z, x - 0.0075, 0.366, z, x - 0.0245, lay, z - 0.0016];
  for (let i = 0; i <= 26; i++) {
    const angle = 0.35 + (i / 26) * Math.PI * 4.4;
    const reach = 0.036 - i * 0.00085;
    path.push(1.769 + Math.cos(angle) * reach * 1.15, lay, -0.352 + Math.sin(angle) * reach);
  }
  group.mesh(cable(path, 260, 0.0007, 6), cord, origin).name = 'Skill toy yoyo string';
};

const cardStock = (height: number) => {
  const stock = slab(rounded(0.0315, 0.044, 0.0035), height, 0).rotateX(-Math.PI / 2);
  const { position, normal, uv } = stock.attributes;
  for (let i = 0; i < uv.count; i++)
    uv.setXY(i, position.getX(i) / 0.063 + 0.5, 0.5 - position.getZ(i) / 0.088);
  const corners = range(uv.count, (i) => i);
  return [1, -1, 0].map((side) =>
    stock.clone().setIndex(corners.filter((i) => Math.round(normal.getY(i)) === side))
  );
};

const suits = [
  'M16 3L27 16A6 6 0 0 1 17 21L20 29H12L15 21A6 6 0 0 1 5 16Z',
  'M16 28L5 15A6.5 6.5 0 0 1 16 8A6.5 6.5 0 0 1 27 15Z',
  'M12 12A6 6 0 1 1 20 12A6 6 0 1 1 18 21L20 29H12L14 21A6 6 0 1 1 12 12Z',
  'M16 3L26 16L16 29L6 16Z'
];
const pipRows = [[3], [0, 6], [0, 3, 6], [], [3], [], [1.5], [1.5, 4.5], [3], [1, 5]];

const pip = (pen: Pen, suit: number, x: number, y: number, size: number, turn = 1) => {
  const scale = (size / 32) * turn;
  pen.setTransform(scale, 0, 0, scale, x - 16 * scale, y - 16 * scale);
  pen.fill(new Path2D(suits[suit]));
};

const drawFaces = (pen: Pen) => {
  fill(pen, '#fbfaf6', 0, 0, 1024, 1074);
  for (let card = 0; card < 12; card++) {
    const [left, top] = [(card % 4) * 256, Math.floor(card / 4) * 358];
    const count = 10 - (card % 10);
    const mark = (x: number, row: number, size = 52) =>
      pip(pen, card % 4, left + x, top + 61 + row * 39.4, size, row > 3 ? -1 : 1);
    pen.fillStyle = card % 2 ? '#c3202f' : '#17181c';
    const side = count < 4 ? 0 : count < 6 ? 2 : count < 9 ? 3 : 4;
    for (let i = 0; i < side; i++) [80, 176].forEach((x) => mark(x, (i * 6) / (side - 1)));
    pipRows[count - 1].forEach((row) => mark(128, row, count === 1 ? 104 : 52));
    mark(24, -0.8, 32);
    mark(232, 6.8, 32);
  }
};

const drawBack = (pen: Pen) => {
  fill(pen, '#f7f5ef', 0, 0, 256, 358);
  fill(pen, '#1c2f5c', 14, 14, 228, 330);
  pen.fillStyle = '#b9c6e4';
  for (let i = 0; i < 209; i++)
    pip(pen, 3, 29 + (i % 11) * 19.8, 29 + Math.floor(i / 11) * 16.67, i % 2 ? 20 : 11);
};

const cards = (room: Parts) => {
  const looks = [
    finish({ name: 'Card face suits', map: print(1024, 1074, drawFaces), roughness: 0.45 }),
    finish({ name: 'Card back print', map: print(256, 358, drawBack), roughness: 0.45 }),
    finish({ name: 'Card edge unprinted paper', color: 0xefebe0, roughness: 0.8 })
  ];
  const group = room.group('Cardistry', 'cardistry');
  const spread = range(12, (i) => {
    const parts = cardStock(0.0003);
    const { uv } = parts[0].attributes;
    for (let k = 0; k < uv.count; k++)
      uv.setXY(k, (uv.getX(k) + (i % 4)) / 4, (uv.getY(k) + 2 - Math.floor(i / 4)) / 3);
    const dx = (i - 5.5) * 0.011;
    return parts.map((part) => {
      part.translate(-0.0315, 0, 0).rotateZ(i ? -0.034 : 0);
      return part.rotateY(dx * -1.64).translate(dx + 0.0315, 0, dx * dx * 0.82);
    });
  });
  const deck = range(14, (i) => {
    const [top, , edge] = cardStock(0.0008);
    const turn = 0.08 + Math.sin(i * 2.7) * 0.014;
    return [top, edge].map((part) => part.rotateY(turn).translate(0, i * 0.0008 + 0.0001, 0));
  });
  const lay = (name: string, x: number, z: number, stacks: THREE.BufferGeometry[][], from = 0) => {
    const node = group.group(name);
    node.root.position.set(x, tableTop + 0.0005, z);
    stacks[0].forEach((_, role) =>
      node.mesh(fuse(stacks.map((stack) => stack[role])), looks[role + from], origin)
    );
  };
  lay('Skill toy card spread', 1.79, -0.522, spread);
  lay('Skill toy cardistry deck', 1.752, -0.652, deck, 1);
};

const pen = (room: Parts, coat: THREE.Material) => {
  const group = room.group('Penspinning', 'penspinning');
  group.root.position.set(1.951, tableTop, -0.44);
  group.root.rotation.y = 0.33;
  const grip: number[] = [];
  for (let y = 320; y < 640; y += 20) grip.push(56, y, 60, y + 5, 60, y + 13, 56, y + 18);
  const half = fuse([
    paint(turned([50, 0, 50, 320], 32), 0xf0f0ec, 'gloss'),
    paint(turned(grip, 32), 0x232428, 'matte'),
    paint(turned([50, 640, 54, 646, 54, 940, 48, 965], 32), 0x2fa7c4, 'gloss'),
    paint(turned([48, 965, 26, 1005, 22, 1035, 12, 1048, 0, 1050], 32), 0xc9ccd0, 'metal')
  ]).rotateZ(Math.PI / 2);
  const body = fuse([half, half.clone().rotateZ(Math.PI)]);
  group.mesh(body, coat, [0, 0.0187, 0]).name = 'Skill toy penspinning pen';
  const cradle = new THREE.Shape(pairs([-0.0125, 0.0006, 0.0125, 0.0006, 0.0088, 0.02]));
  cradle.absarc(0, 0.0187, 0.0067, 0.15, Math.PI - 0.15, true).lineTo(-0.0088, 0.02);
  const foot = slab(cradle, 0.009, 0.0006).rotateY(Math.PI / 2);
  const feet = [-0.047, 0.047].map((x) => foot.clone().translate(x, 0, 0));
  const beam = new RoundedBoxGeometry(0.094, 0.004, 0.009, 2, 0.001).translate(0, 0.002, 0);
  const stand = fuse([...feet, beam].map((piece) => paint(piece, 0x3b3d43, 'satin')));
  group.mesh(stand, coat, origin).name = 'Skill toy pen rest';
};

const drawEditor = (pen: Pen) => {
  const inks = ['#7aa2f7', '#c792ea', '#9ece6a', '#e0af68', '#8a93a8', '#7dcfff'];
  fill(pen, '#151821', 0, 0, 1280, 720);
  fill(pen, '#0f1118', 0, 0, 232, 720);
  fill(pen, '#0b0d12', 422, 0, 858, 36);
  fill(pen, '#e0af68', 232, 0, 190, 3);
  fill(pen, '#1d2c4a', 0, 700, 1280, 20);
  let line = 0;
  scatter(7, 25, (next) => {
    const y = 58 + line * 25;
    fill(pen, '#3a4356', 26 + (line % 5 ? 18 : 0), y, 60 + next() * 100, 9);
    fill(pen, '#2f3645', 252, y, 16, 9);
    let x = 296 + [0, 1, 2, 2, 1, 2, 3, 3, 2, 1][line % 10] * 32;
    for (let word = line++ % 9 === 8 ? 0 : 2 + next() * 5; word > 0; word--) {
      const width = 24 + next() * 96;
      fill(pen, inks[Math.floor(next() * 6)], x, y, width, 10);
      x += width + 12;
    }
  });
};

const screen = (room: Parts) => {
  const map = print(1280, 720, drawEditor);
  map.flipY = false;
  const panel = new THREE.PlaneGeometry(0.624, 0.351).rotateY(Math.PI / 2);
  panel.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 1, 1], 2));
  const look = finish({ name: 'Screen monitor', map, emissiveMap: map, emissive: 0xffffff });
  const display = room.group('Monitor picture', 'projects');
  display.mesh(panel, look, [-1.6638, 1.1555, -0.84]).name = 'Monitor screen image';
};

export const toys = async (room: Parts) => {
  const coat = toyPaint();
  const cord = finish({ name: 'Toy cord', color: 0xf1efe8, roughness: 0.9 });
  await pause();
  darts(room, coat);
  await pause();
  penlights(room, coat);
  await pause();
  rubik(room);
  await pause();
  kendama(room, coat, cord);
  juggling(room, coat);
  await pause();
  yoyo(room, coat, cord);
  cards(room);
  await pause();
  pen(room, coat);
  screen(room);
};
