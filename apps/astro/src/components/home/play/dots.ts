import * as THREE from 'three';

export const createDots = (count: number, radius: number, color: THREE.Color, opacity: number) => {
  const mesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(radius, 10, 8),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false }),
    count
  );
  mesh.frustumCulled = false;
  const matrix = new THREE.Matrix4();
  for (let i = 0; i < count; i++) mesh.setMatrixAt(i, matrix.makeScale(0, 0, 0));
  return {
    mesh,
    set(index: number, at: THREE.Vector3, scale = 1) {
      mesh.setMatrixAt(index, matrix.makeScale(scale, scale, scale).setPosition(at));
      mesh.instanceMatrix.needsUpdate = true;
    },
    dispose() {
      mesh.removeFromParent();
      mesh.geometry.dispose();
      mesh.material.dispose();
      mesh.dispose();
    }
  };
};
