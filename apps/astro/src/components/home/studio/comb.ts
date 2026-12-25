import * as THREE from 'three';
import { mergeGeometries as fuse } from 'three/addons/utils/BufferGeometryUtils.js';
import { slab } from './sculpt';
import { paint, range, rounded } from './toy-kit';

const steel = 0xc3c7cc;
const dark = 0x26282d;
const [wide, long, top] = [0.0118, 0.126, 0.006];
const apart = 0.0061;

const plate = () => {
  const shape = rounded(wide / 2, long / 2, 0.0042);
  range(6, (i) => {
    const hole = new THREE.Path();
    hole.absarc(0, long / 2 - 0.021 - i * 0.0172, 0.0034, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  });
  return slab(shape, 0.0016, 0.0003).translate(0, top - long / 2, 0);
};

const handle = (outer: 1 | -1) => {
  const screw = (y: number, radius: number) =>
    paint(
      new THREE.CylinderGeometry(radius, radius, 0.0104, 20)
        .rotateX(Math.PI / 2)
        .translate(0, y, 0),
      dark,
      'metal'
    );
  const spine = new THREE.BoxGeometry(0.0014, long - 0.02, 0.0062);
  return fuse(
    [
      paint(plate().translate(0, 0, 0.0039), steel, 'metal'),
      paint(plate().translate(0, 0, -0.0039), steel, 'metal'),
      paint(spine.translate(outer * (wide / 2 - 0.0012), top - long / 2, 0), steel, 'metal'),
      screw(0, 0.0026),
      screw(top - long + 0.006, 0.0018)
    ].map((part) => part.toNonIndexed())
  );
};

const blade = () => {
  const [teeth, pitch, from] = [22, 0.0036, -0.0145];
  const points: [number, number][] = [
    [-0.0095, 0.004],
    [0.0095, 0.004],
    [0.0095, -0.008],
    [0.0105, -0.0125]
  ];
  range(teeth, (i) => {
    const y = from - i * pitch;
    const reach = i ? 0.0105 : 0.0112;
    points.push([reach, y], [reach, y - 0.0019], [-0.0035, y - 0.0021], [-0.0035, y - pitch]);
  });
  const end = from - teeth * pitch;
  points.push([0.006, end - 0.0008], [-0.004, end - 0.0035], [-0.0105, end + 0.002]);
  points.push([-0.0105, -0.0125], [-0.0095, -0.008]);
  const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  return paint(slab(shape, 0.0018, 0.0002), dark, 'metal');
};

export const flipComb = (coat: THREE.Material) => {
  const group = new THREE.Group();
  group.name = 'Balisong comb';
  const mesh = (geometry: THREE.BufferGeometry, home: THREE.Object3D, x: number) => {
    const part = new THREE.Mesh(geometry, coat);
    part.position.x = x;
    part.castShadow = part.receiveShadow = true;
    home.add(part);
  };
  const [swing, tail] = [new THREE.Group(), new THREE.Group()];
  swing.position.x = -apart;
  tail.position.x = apart * 2;
  mesh(handle(-1), group, -apart);
  mesh(blade(), swing, apart);
  mesh(handle(1), tail, 0);
  swing.add(tail);
  group.add(swing);
  return {
    group,
    open(blade: number, bite: number) {
      swing.rotation.z = blade * Math.PI;
      tail.rotation.z = (bite * 2 - blade) * Math.PI;
    }
  };
};
