import * as THREE from 'three';

export const createRing = (radius: number, tube: number, color: THREE.Color) => {
  const group = new THREE.Group();
  const look = (tint: THREE.ColorRepresentation, side: THREE.Side) =>
    new THREE.MeshBasicMaterial({ color: tint, side, transparent: true, depthWrite: false });
  const edge = new THREE.Mesh(
    new THREE.TorusGeometry(radius, tube * 1.75, 8, 56),
    look(0x1c1712, THREE.BackSide)
  );
  const band = new THREE.Mesh(
    new THREE.TorusGeometry(radius, tube, 8, 56),
    look(color, THREE.FrontSide)
  );
  edge.renderOrder = 14;
  band.renderOrder = 15;
  group.add(edge, band);
  return {
    group,
    fade(opacity: number) {
      group.visible = opacity > 0.01;
      band.material.opacity = opacity;
      edge.material.opacity = opacity * 0.75;
    },
    dispose() {
      group.removeFromParent();
      for (const mesh of [edge, band]) {
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
    }
  };
};

export type Ring = ReturnType<typeof createRing>;
