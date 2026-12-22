import * as THREE from 'three';

const count = 34;
const sides = 6;

export const createRope = (material: THREE.Material, length: number, radius: number) => {
  const nodes = Array.from({ length: count }, () => new THREE.Vector3());
  const previous = nodes.map((node) => node.clone());
  const link = length / (count - 1);
  const geometry = new THREE.BufferGeometry();
  const position = new THREE.BufferAttribute(new Float32Array(count * sides * 3), 3);
  const normal = new THREE.BufferAttribute(new Float32Array(count * sides * 3), 3);
  const index: number[] = [];
  for (let ring = 0; ring < count - 1; ring++)
    for (let side = 0; side < sides; side++) {
      const a = ring * sides + side;
      const b = ring * sides + ((side + 1) % sides);
      index.push(a, b, a + sides, b, b + sides, a + sides);
    }
  geometry.setAttribute('position', position);
  geometry.setAttribute('normal', normal);
  geometry.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * sides * 2), 2));
  geometry.setIndex(index);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  const toward = new THREE.Vector3(0, 0, 1);
  const tangent = new THREE.Vector3();
  const across = new THREE.Vector3();
  const over = new THREE.Vector3();
  const offset = new THREE.Vector3();

  const reset = (start: THREE.Vector3, end: THREE.Vector3) =>
    nodes.forEach((node, i) => {
      const t = i / (count - 1);
      node.lerpVectors(start, end, t);
      node.y -= Math.sin(t * Math.PI) * 0.02;
      previous[i].copy(node);
    });

  const settle = (
    dt: number,
    start: THREE.Vector3,
    end: THREE.Vector3,
    ball: THREE.Vector3,
    clearance: number
  ) => {
    const steps = Math.max(1, Math.ceil(dt * 120));
    const h = dt / steps;
    for (let step = 0; step < steps; step++) {
      nodes.forEach((node, i) => {
        offset.subVectors(node, previous[i]).multiplyScalar(0.982);
        previous[i].copy(node);
        node.add(offset);
        node.y -= 5.4 * h * h;
      });
      for (let pass = 0; pass < 22; pass++) {
        nodes[0].copy(start);
        nodes[count - 1].copy(end);
        for (let i = 0; i < count - 1; i++) {
          offset.subVectors(nodes[i + 1], nodes[i]);
          const span = offset.length();
          if (span <= link) continue;
          const first = i === 0 ? 0 : i === count - 2 ? 1 : 0.5;
          offset.multiplyScalar((span - link) / span);
          nodes[i].addScaledVector(offset, first);
          nodes[i + 1].addScaledVector(offset, first - 1);
        }
        for (let i = 1; i < count - 1; i++)
          nodes[i].lerp(offset.addVectors(nodes[i - 1], nodes[i + 1]).multiplyScalar(0.5), 0.06);
        for (let i = 1; i < count - 2; i++) {
          offset.subVectors(nodes[i], ball);
          const span = offset.length();
          if (span < clearance && span > 1e-6)
            nodes[i].addScaledVector(offset, clearance / span - 1);
        }
      }
      nodes[0].copy(start);
      nodes[count - 1].copy(end);
    }
  };

  const draw = () => {
    for (let ring = 0; ring < count; ring++) {
      tangent
        .subVectors(nodes[Math.min(count - 1, ring + 1)], nodes[Math.max(0, ring - 1)])
        .normalize();
      across.crossVectors(tangent, toward);
      if (across.lengthSq() < 1e-5) across.set(1, 0, 0);
      across.normalize();
      over.crossVectors(across, tangent).normalize();
      for (let side = 0; side < sides; side++) {
        const angle = (side / sides) * Math.PI * 2;
        offset.copy(across).multiplyScalar(Math.cos(angle)).addScaledVector(over, Math.sin(angle));
        normal.setXYZ(ring * sides + side, offset.x, offset.y, offset.z);
        offset.multiplyScalar(radius).add(nodes[ring]);
        position.setXYZ(ring * sides + side, offset.x, offset.y, offset.z);
      }
    }
    position.needsUpdate = normal.needsUpdate = true;
  };

  return { mesh, nodes, reset, settle, draw, dispose: () => geometry.dispose() };
};
