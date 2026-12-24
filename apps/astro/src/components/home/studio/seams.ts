import * as THREE from 'three';
import { acceleratedRaycast, computeBoundsTree } from 'three-mesh-bvh';
import { mergeGeometries as fuse } from 'three/addons/utils/BufferGeometryUtils.js';

const panels = 6;
const steps = 46;

export const sewBeanbag = (item: THREE.Object3D) => {
  const meshes: THREE.Mesh[] = [];
  item.traverse((object) => object instanceof THREE.Mesh && meshes.push(object));
  const [body] = meshes;
  if (!body) return;
  item.updateMatrixWorld(true);
  const { geometry } = body;
  computeBoundsTree.call(geometry, { indirect: true });
  const raycast = body.raycast;
  body.raycast = acceleratedRaycast;
  const box = new THREE.Box3().setFromObject(body);
  const middle = box.getCenter(new THREE.Vector3());
  middle.y = THREE.MathUtils.lerp(box.min.y, box.max.y, 0.42);
  const ray = new THREE.Raycaster();
  const inverse = body.matrixWorld.clone().invert();
  const size = body.getWorldScale(new THREE.Vector3()).x;
  const surface = (way: THREE.Vector3) => {
    ray.set(middle, way);
    const hit = ray.intersectObject(body, false).at(-1);
    return hit?.point.addScaledVector(way, 0.0012).applyMatrix4(inverse);
  };
  const tubes: THREE.BufferGeometry[] = [];
  const stitch = (points: (THREE.Vector3 | undefined)[], closed: boolean) => {
    const path = points.filter((point): point is THREE.Vector3 => Boolean(point));
    if (path.length < 6) return;
    const calm = path.map((point, i) => {
      const [a, b] = [path[Math.max(0, i - 1)], path[Math.min(path.length - 1, i + 1)]];
      return point.clone().multiplyScalar(2).add(a).add(b).multiplyScalar(0.25);
    });
    const curve = new THREE.CatmullRomCurve3(calm, closed, 'centripetal');
    tubes.push(new THREE.TubeGeometry(curve, path.length * 3, 0.0032 / size, 6, closed));
  };
  for (let panel = 0; panel < panels; panel++) {
    const turn = (panel / panels) * Math.PI * 2 + 0.35;
    stitch(
      Array.from({ length: steps }, (_, i) => {
        const lift = THREE.MathUtils.lerp(1.16, -0.78, i / (steps - 1));
        const swirl = turn + Math.sin(i / steps) * 0.18;
        return surface(
          new THREE.Vector3(
            Math.cos(swirl) * Math.cos(lift),
            Math.sin(lift),
            Math.sin(swirl) * Math.cos(lift)
          )
        );
      }),
      false
    );
  }
  stitch(
    Array.from({ length: 60 }, (_, i) => {
      const turn = (i / 60) * Math.PI * 2;
      return surface(
        new THREE.Vector3(
          Math.cos(turn) * Math.cos(1.16),
          Math.sin(1.16),
          Math.sin(turn) * Math.cos(1.16)
        )
      );
    }),
    true
  );
  body.raycast = raycast;
  geometry.boundsTree = undefined;
  if (!tubes.length) return;
  const piping = new THREE.Mesh(
    fuse(tubes),
    new THREE.MeshStandardMaterial({ color: 0xcfa583, roughness: 0.85 })
  );
  piping.name = 'Beanbag seams';
  piping.castShadow = piping.receiveShadow = true;
  body.add(piping);
};
