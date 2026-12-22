import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const finger = (points: number[][], radius: number) => {
  const curve = new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point)));
  const ends = [curve.getPoint(0), curve.getPoint(1)].map((end) =>
    new THREE.SphereGeometry(radius, 14, 10).translate(end.x, end.y, end.z)
  );
  return [new THREE.TubeGeometry(curve, 10, radius, 12), ...ends];
};

export const createGlove = (side: 0 | 1) => {
  const thumb = side ? -1 : 1;
  const palm = new THREE.SphereGeometry(1, 28, 18).scale(0.037, 0.034, 0.014);
  const cuff = new THREE.TorusGeometry(0.021, 0.0075, 12, 28)
    .rotateX(Math.PI / 2)
    .scale(1, 1.2, 0.72)
    .translate(0, -0.037, -0.001);
  const fingers = [-0.027, -0.0095, 0.0095, 0.027].flatMap((x, i) => {
    const long = i === 1 || i === 2 ? 0.052 : 0.044;
    return finger(
      [
        [x * 0.8, 0.012, -0.002],
        [x * 1.12, long * 0.72, 0.001],
        [x * 1.2, long, 0.013]
      ],
      0.0086
    );
  });
  const parts = [
    palm,
    cuff,
    ...fingers,
    ...finger(
      [
        [thumb * 0.022, -0.012, 0.002],
        [thumb * 0.044, 0.004, 0.009],
        [thumb * 0.048, 0.02, 0.018]
      ],
      0.0092
    )
  ];
  const geometry = mergeGeometries(
    parts.map((part) => {
      const piece = part.toNonIndexed();
      const { r, g, b } = new THREE.Color(part === cuff ? 0xf2ede2 : 0x3f424d);
      const tint = Array.from({ length: piece.attributes.position.count }, () => [r, g, b]).flat();
      return piece.setAttribute('color', new THREE.Float32BufferAttribute(tint, 3));
    })
  );
  parts.forEach((part) => part.dispose());
  const glove = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62 })
  );
  return glove;
};
