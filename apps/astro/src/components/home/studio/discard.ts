import * as THREE from 'three';

export const discard = (object: THREE.Object3D) => {
  const textures = new Set<THREE.Texture>();
  const materials = new Set<THREE.Material>();
  object.traverse((mesh) => {
    if (
      mesh instanceof THREE.Points ||
      mesh instanceof THREE.Mesh ||
      mesh instanceof THREE.Sprite
    ) {
      mesh.geometry?.dispose();
      for (const material of [mesh.material].flat()) materials.add(material);
    }
    if (mesh instanceof THREE.InstancedMesh) mesh.dispose();
  });
  for (const material of materials) {
    for (const texture of Object.values(material)) {
      if (texture instanceof THREE.Texture) textures.add(texture);
    }
    material.dispose();
  }
  for (const texture of textures) {
    texture.dispose();
    if (typeof ImageBitmap !== 'undefined' && texture.image instanceof ImageBitmap)
      texture.image.close();
  }
};
