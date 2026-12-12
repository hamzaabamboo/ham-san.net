import * as THREE from 'three';

const grain = (stretch: number, strength: number) => {
  const size = 256;
  const pixels = new Uint8Array(size * size * 4);
  let state = 1941;
  const random = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  for (let y = 0; y < size; y++) {
    const line = random() * strength;
    for (let x = 0; x < size; x++) {
      const index = (y * size + x) * 4;
      const fiber = Math.sin(y * 0.78 + Math.sin((x / size) * 6.283) * 0.45) * strength * 0.22;
      const shade = 225 + (random() - 0.5) * 27 - line + fiber;
      pixels[index] = pixels[index + 1] = pixels[index + 2] = shade;
      pixels[index + 3] = 255;
    }
  }
  const map = new THREE.DataTexture(pixels, size, size);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(1, stretch);
  map.anisotropy = 4;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.magFilter = THREE.LinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
};

export const finishes = () => {
  const brushed = grain(2, 10);
  const veneer = grain(1.8, 53);
  const fabric = grain(3, 28);
  const finish = (color: number, metalness: number, roughness: number, map?: THREE.Texture) =>
    new THREE.MeshStandardMaterial({ color, metalness, roughness, ...(map && { map }) });
  const glow = (r: number, g: number, b: number) =>
    new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b) });
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0x88bed6,
    metalness: 0.4,
    roughness: 0.09,
    transparent: true,
    opacity: 0.16,
    clearcoat: 1,
    depthWrite: false,
    reflectivity: 1,
    envMapIntensity: 2.5
  });
  return {
    glass,
    aluminium: finish(0xb9c1ca, 0.85, 0.26, brushed),
    brass: finish(0xdca15c, 0.84, 0.26, brushed),
    gunmetal: finish(0x455165, 0.8, 0.29, brushed),
    obsidian: finish(0x151a23, 0.36, 0.22, brushed),
    satin: finish(0x313b49, 0.43, 0.42, brushed),
    porcelain: finish(0xe2ddd1, 0.16, 0.3),
    lacquer: finish(0x100e13, 0.28, 0.14),
    paper: finish(0xe8debd, 0.02, 0.71, fabric),
    chalk: finish(0xc1c0bc, 0.02, 0.73, fabric),
    walnut: finish(0x57372d, 0.12, 0.41, veneer),
    wood: finish(0x76503a, 0.08, 0.51, veneer),
    midnight: finish(0x152036, 0.08, 0.56, fabric),
    felt: finish(0x252635, 0.02, 0.8, fabric),
    wall: finish(0x414858, 0.11, 0.68, fabric),
    ceiling: finish(0x88868c, 0.13, 0.59, fabric),
    amber: glow(5.8, 2.17, 0.42),
    honey: glow(1.85, 0.65, 0.12),
    polar: glow(1.11, 2.57, 4.6),
    pearl: glow(2.18, 2.28, 2.48),
    ice: glow(0.26, 0.61, 0.97),
    void: glow(0.002, 0.003, 0.007)
  };
};

export type Finishes = ReturnType<typeof finishes>;
