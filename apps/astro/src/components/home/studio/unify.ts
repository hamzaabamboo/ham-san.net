import * as THREE from 'three';

const pixel = <T extends THREE.DataTexture>(map: T) => {
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.needsUpdate = true;
  return map;
};
const white = pixel(new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1));
white.colorSpace = THREE.SRGBColorSpace;
const full = pixel(new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1));
const half = THREE.DataUtils.toHalfFloat;
const level = pixel(
  new THREE.DataTexture(
    new Uint16Array([half(0.5), half(0.5), half(1), half(1)]),
    1,
    1,
    THREE.RGBAFormat,
    THREE.HalfFloatType
  )
);
const everyVertex = 1 << 20;
const untinted = new THREE.InstancedBufferAttribute(
  new Float32Array([1, 1, 1]),
  3,
  false,
  everyVertex
);
const nowhere = new THREE.InstancedBufferAttribute(new Float32Array([0, 0]), 2, false, everyVertex);

const settle = (material: THREE.MeshStandardMaterial) => {
  const { userData } = material;
  if (userData.settled) return;
  userData.settled = true;
  userData.tinted = material.vertexColors;
  material.vertexColors = true;
  material.map ??= white;
  material.normalMap ??= level;
  if (material.emissiveMap || material.roughnessMap || material.metalnessMap) {
    material.emissiveMap ??= white;
    material.roughnessMap ??= full;
    material.metalnessMap ??= full;
  }
  if (material.transparent) material.forceSinglePass = true;
  else if (material.side === THREE.FrontSide) {
    material.shadowSide ??= THREE.BackSide;
    material.side = THREE.DoubleSide;
  }
};

export const unify = (mesh: THREE.Mesh) => {
  const materials = [mesh.material]
    .flat()
    .filter((material) => material instanceof THREE.MeshStandardMaterial);
  if (!materials.length) return;
  materials.forEach(settle);
  const { geometry } = mesh;
  const tinted = materials.some((material) => material.userData.tinted);
  if (!tinted || !geometry.attributes.color) geometry.setAttribute('color', untinted);
  if (!geometry.attributes.uv) geometry.setAttribute('uv', nowhere);
};

const swatch = new THREE.BoxGeometry(0.001, 0.001, 0.001);
const samples = (materials: THREE.Material[]) => {
  const group = new THREE.Group();
  materials.forEach((material) => group.add(new THREE.Mesh(swatch, material)));
  return group;
};
export const firstPaints = () =>
  samples([
    new THREE.MeshStandardMaterial(),
    new THREE.MeshStandardMaterial({ transparent: true }),
    new THREE.MeshDepthMaterial({ map: white, side: THREE.BackSide })
  ]);
export const laterPaints = () => {
  const group = samples([
    new THREE.MeshStandardMaterial({ emissiveMap: white }),
    new THREE.MeshPhysicalMaterial({ iridescence: 1 }),
    new THREE.MeshPhysicalMaterial({ iridescence: 1, transparent: true }),
    new THREE.MeshDepthMaterial({ map: white, side: THREE.DoubleSide, alphaTest: 0.5 }),
    new THREE.MeshStandardMaterial({
      alphaTest: 0.5,
      alphaToCoverage: true,
      side: THREE.DoubleSide
    })
  ]);
  const tickets = new THREE.MeshDepthMaterial({ map: white, side: THREE.DoubleSide });
  group.add(new THREE.InstancedMesh(swatch, tickets, 1));
  return group;
};
