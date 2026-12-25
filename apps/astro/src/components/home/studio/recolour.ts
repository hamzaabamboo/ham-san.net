import * as THREE from 'three';

export const recolour = (source: THREE.Mesh, colour: number) => {
  const clone = source.clone();
  clone.geometry = source.geometry.clone();
  const { color } = clone.geometry.attributes;
  const base = new THREE.Color(0xf0b92e);
  const shell = new THREE.Color(colour);
  for (let i = 0; i < color.count; i++)
    if (Math.abs(color.getY(i) - base.g) > 0.02) color.setXYZ(i, shell.r, shell.g, shell.b);
  return clone;
};
