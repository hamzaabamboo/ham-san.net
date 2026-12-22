import * as THREE from 'three';

const cache = new WeakMap<object, Map<string, THREE.MeshStandardMaterial>>();
let owner: object = {};

export const freshMattes = () => {
  owner = {};
  cache.set(owner, new Map());
};

export const matte = (color: number, roughness = 0.62, double = false) => {
  const shades = cache.get(owner) ?? new Map<string, THREE.MeshStandardMaterial>();
  cache.set(owner, shades);
  const key = `${color}-${roughness}-${double}`;
  const existing = shades.get(key);
  if (existing) return existing;
  const material = new THREE.MeshStandardMaterial({
    color,
    roughness,
    side: double ? THREE.DoubleSide : THREE.FrontSide
  });
  shades.set(key, material);
  return material;
};

export const clear = (color = 0xeaf2f5, opacity = 0.24) => {
  const material = matte(color, 0.08 + opacity / 1000);
  material.transparent = true;
  material.opacity = opacity;
  material.depthWrite = false;
  return material;
};
