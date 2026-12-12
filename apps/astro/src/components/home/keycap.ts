import * as THREE from 'three';

const capProfile = [
  [0.39, -0.018, 0.071],
  [0.443, -0.018, 0.085],
  [0.463, -0.011, 0.104],
  [0.471, 0.002, 0.112],
  [0.472, 0.022, 0.113],
  [0.466, 0.06, 0.112],
  [0.404, 0.318, 0.095],
  [0.399, 0.336, 0.093],
  [0.394, 0.35, 0.09],
  [0.385, 0.363, 0.083],
  [0.372, 0.374, 0.075],
  [0.353, 0.379, 0.06],
  [0.334, 0.379, 0.054],
  [0.31, 0.376, 0.052],
  [0.26, 0.369, 0.046],
  [0.2, 0.362, 0.036],
  [0.135, 0.356, 0.024],
  [0.07, 0.353, 0.012],
  [0.001, 0.352, 0.0001]
];

export const createKeycap = (width = 1) => {
  const positions: number[] = [];
  const indices: number[] = [];
  const arcSteps = 10;
  const sideSteps = 12;
  const cornerSteps = arcSteps + sideSteps;
  const perimeter = 4 * cornerSteps;
  capProfile.forEach(([half, y, radius], ring) => {
    for (let corner = 0; corner < 4; corner += 1) {
      const signX = corner === 0 || corner === 3 ? 1 : -1;
      const signZ = corner < 2 ? 1 : -1;
      const halfX = half - radius + (width - 1) / 2;
      const halfZ = half - radius;
      for (let step = 0; step < cornerSteps; step += 1) {
        const theta = (corner + Math.min(1, step / arcSteps)) * Math.PI * 0.5;
        const side = Math.max(0, step - arcSteps) / sideSteps;
        const x = signX * halfX * (corner % 2 ? 1 : 1 - side * 2) + radius * Math.cos(theta);
        const z = signZ * halfZ * (corner % 2 ? 1 - side * 2 : 1) + radius * Math.sin(theta);
        const u = width === 1 ? x : 0;
        const height = 0.352 + 0.143 * (u * u + 0.5 * z * z);
        positions.push(x, ring >= 12 ? height : y, z);
        if (!ring) continue;
        const i = corner * cornerSteps + step;
        const a = ring * perimeter + i;
        const b = ring * perimeter + ((i + 1) % perimeter);
        indices.push(a - perimeter, a, b, a - perimeter, b, b - perimeter);
      }
    }
  });
  const last = (capProfile.length - 1) * perimeter;
  for (let i = 1; i < perimeter - 1; i += 1) indices.push(last, last + i + 1, last + i);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  const texels = new Float32Array((positions.length / 3) * 2);
  for (let i = 0; i < positions.length / 3; i++) {
    texels[2 * i] = 0.5 + positions[3 * i] / width;
    texels[2 * i + 1] = 0.5 + positions[3 * i + 2];
  }
  geometry.setAttribute('uv', new THREE.BufferAttribute(texels, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const normals = geometry.getAttribute('normal');
  for (let i = 13 * perimeter; i < normals.count; i += 1) {
    normals.setXYZ(
      i,
      width === 1 ? -0.286 * positions[i * 3] : 0,
      1,
      -0.143 * positions[i * 3 + 2]
    );
  }
  return geometry;
};

const rows = [
  { letters: '1234567890-=', x: -5.75, z: -2 },
  { letters: 'QWERTYUIOP[]', x: -5.25, z: -1 },
  { letters: "ASDFGHJKL;'", x: -5, z: 0 },
  { letters: 'ZXCVBNM,./', x: -4.5, z: 1 }
];

export const createBoard = (material: THREE.ShaderMaterial) => {
  const atlas = document.createElement('canvas');
  atlas.width = 2048;
  atlas.height = 512;
  const ctx = atlas.getContext('2d')!;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'white';
  ctx.font = '500 76px Arial, sans-serif';
  const keys = rows
    .flatMap(({ letters, x, z }, row) =>
      Array.from(letters, (letter, col) => {
        ctx.fillText(letter, col * 128 + 64, row * 128 + 67);
        return { x: x + col, z, col, row, letter };
      })
    )
    .filter(({ letter }) => letter !== 'H');
  const labels = new THREE.CanvasTexture(atlas);
  labels.flipY = false;
  labels.anisotropy = 4;
  material.uniforms.labels.value = labels;
  const cap = createKeycap();
  const board = new THREE.InstancedMesh(cap, material, keys.length);
  const glyphs = new Float32Array(keys.length * 2);
  keys.forEach(({ x, z, col, row }, i) => {
    const transform = new THREE.Matrix4().makeRotationX(z * 0.035);
    transform.setPosition(x, 0.026 * z * z, z);
    board.setMatrixAt(i, transform);
    glyphs.set([col, row], i * 2);
  });
  cap.setAttribute('glyph', new THREE.InstancedBufferAttribute(glyphs, 2));
  const space = new THREE.Mesh(createKeycap(6.25), material);
  space.position.set(-0.8, 0.08, 2);
  const plate = new THREE.Mesh(new THREE.BoxGeometry(14.9, 0.22, 5.35), material);
  plate.position.set(0, -0.21, 0);
  const offsets = new Float32Array(keys.length);
  const transform = new THREE.Matrix4();
  const press = (held: Set<string>, delta: number) => {
    let changed = false;
    space.position.y = THREE.MathUtils.damp(
      space.position.y,
      held.has(' ') ? -0.05 : 0.08,
      28,
      delta
    );
    keys.forEach(({ letter, z }, i) => {
      const offset = THREE.MathUtils.damp(offsets[i], held.has(letter) ? 0.16 : 0, 28, delta);
      if (Math.abs(offsets[i] - offset) < 0.0001) return;
      offsets[i] = offset;
      board.getMatrixAt(i, transform);
      transform.elements[13] = 0.026 * z * z - offset;
      board.setMatrixAt(i, transform);
      changed = true;
    });
    if (changed) board.instanceMatrix.needsUpdate = true;
  };
  return { board, space, plate, labels, press };
};
