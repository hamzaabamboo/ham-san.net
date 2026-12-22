import * as THREE from 'three';
import { createBoard } from '../keycap';
import { createKeyLight } from '../key-light';
import type { Parts } from './parts';
import { slab, tile } from './sculpt';

export const keyCenter = new THREE.Vector3(-1.28, 0.736, -0.961);
export const keyPitch = 0.019;

const lead = [
  [-7.7, -0.42, -2.4],
  [-8.7, -0.46, -2.3],
  [-9.9, -0.72, -3.1],
  [-9.5, -0.72, -5],
  [-10.6, -0.72, -8],
  [-10, -0.72, -13]
].map(([x, y, z]) => new THREE.Vector3(x, y, z));

export const keyboard = (desk: Parts) => {
  const console = desk.group('Mechanical keyboard', 'typing');
  console.root.position.copy(keyCenter);
  console.root.rotation.y = Math.PI / 2;
  console.root.scale.setScalar(keyPitch);
  const light = createKeyLight();
  const { board, key, space, plate, labels, press } = createBoard(light);
  board.name = 'Keys';
  key.name = 'H';
  space.name = 'Space';
  plate.name = 'Plate';
  console.root.add(board, key, space, plate);
  const frame = tile(16.58, 6.58, 0.3);
  frame.holes.push(tile(16.14, 6.14, 0.12));
  const rim = slab(frame, 0.62, 0.05, 3).rotateX(-Math.PI / 2);
  const aluminium = new THREE.MeshStandardMaterial({
    color: 0x1d1f22,
    metalness: 0.3,
    roughness: 0.46
  });
  console.mesh(rim, aluminium, [0.75, -0.28, -0.5]).name = 'Keyboard frame';
  console.box('rubber', [0.75, -0.71, -0.5], [15.9, 0.26, 5.9], 0.12, 3);
  const cord = new THREE.MeshStandardMaterial({ color: 0xddd3ea, roughness: 0.6 });
  console.box(cord, [-7.95, -0.42, -2.4], [0.8, 0.3, 0.5], 0.1, 3);
  console.mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(lead), 80, 0.1, 10),
    cord,
    [0, 0, 0]
  );
  const approach = (_: unknown, __: unknown, camera: THREE.Camera) => {
    const distance = camera.position.distanceTo(keyCenter);
    light.uniforms.macro.value = 1 - THREE.MathUtils.smoothstep(distance, 0.19, 0.36);
  };
  for (const mesh of [board, key, space, plate]) mesh.onBeforeRender = approach;
  console.root.traverse((object) => object.layers.enable(1));
  const shade = new THREE.MeshBasicMaterial({ color: 0x14100d });
  const backing = console.mesh(new THREE.PlaneGeometry(60, 60), shade, [0, -0.84, 0]);
  backing.name = 'Close-up backing';
  backing.rotation.x = -Math.PI / 2;
  backing.layers.set(1);
  const held = new Set<string>();
  let pressure = 0;
  let lift = 1;
  let drop = 0;
  return {
    held,
    labels,
    update(time: number, delta: number, night: boolean, hover: boolean) {
      const { damp } = THREE.MathUtils;
      pressure = damp(pressure, Number(hover || held.has('KeyH')), 16, delta);
      lift = damp(lift, light.uniforms.macro.value, 16, delta);
      drop = damp(drop, held.has('KeyH') ? 0.2 : 0, 28, delta);
      key.position.y = lift * (0.15 + Math.sin(time * 1.2) * 0.014 - pressure * 0.15) - drop;
      light.uniforms.time.value = time;
      light.uniforms.night.value = Number(night);
      light.uniforms.pressure.value = pressure;
      press(held, delta);
    }
  };
};
