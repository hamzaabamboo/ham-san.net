import * as THREE from 'three';

const [left, right, back, front] = [-1.9, 3.39, -2.05, 1.95];
const spread = 1.6;
const scale = 90;

const soft = () => {
  const canvas = document.createElement('canvas');
  const [wide, deep] = [right - left, front - back];
  canvas.width = (wide + spread * 2) * scale;
  canvas.height = (deep + spread * 2) * scale;
  const pen = canvas.getContext('2d')!;
  const far = 9000;
  for (const [blur, dark, drop] of [
    [0.9, 0.34, 0.3],
    [0.22, 0.42, 0.06]
  ]) {
    pen.shadowColor = `rgb(70 28 4 / ${dark})`;
    pen.shadowBlur = blur * scale * 2;
    pen.shadowOffsetX = far + drop * scale * 0.4;
    pen.shadowOffsetY = drop * scale;
    pen.fillRect(spread * scale - far, spread * scale, wide * scale, deep * scale);
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
};

export const ground = () => {
  const root = new THREE.Group();
  root.name = 'Ground';
  root.visible = false;
  const lay = (mesh: THREE.Mesh, y: number) => {
    mesh.geometry.rotateX(-Math.PI / 2);
    mesh.position.set((left + right) / 2, y, (back + front) / 2);
    mesh.raycast = () => {};
    root.add(mesh);
  };
  const cast = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 14),
    new THREE.ShadowMaterial({ color: 0x4a1d02, opacity: 0.34, depthWrite: false })
  );
  cast.receiveShadow = true;
  lay(cast, -0.172);
  lay(
    new THREE.Mesh(
      new THREE.PlaneGeometry(right - left + spread * 2, front - back + spread * 2),
      new THREE.MeshBasicMaterial({ map: soft(), transparent: true, depthWrite: false })
    ),
    -0.174
  );
  return root;
};
