import * as THREE from 'three';
import { cameraBody, lugAt } from './camera-body';
import { cameraKit } from './camera-kit';
import { irisBlades, zoomLens } from './camera-lens';
import { bins, cameraFinishes, type Bins, type CameraFinishes } from './camera-tools';
import { sew } from './dye';
import { pause, type Parts, type Point } from './parts';
import { Mechanism } from './workings';

const shelf: Point = [0.43, 0.721, 1.63];
const seat = new THREE.Vector3(-34, 45, 58);
const heading = -0.8;

let fired = -Infinity;

export const shutter = () => {
  fired = performance.now() / 1000;
};

const fill = async (piece: Parts, looks: CameraFinishes, bin: Bins) => {
  for (const name of Object.keys(bin) as (keyof Bins)[]) {
    if (!bin[name].length) continue;
    bin[name].forEach((geometry) => {
      if (name === 'metal' || name === 'paint' || name === 'rubber')
        geometry.deleteAttribute('color');
    });
    piece.mesh(sew(bin[name]), looks[name], [0, 0, 0]);
    await pause();
  }
};

const burst = () => {
  const disc = new THREE.RingGeometry(0.1, 82, 32, 9);
  const { position } = disc.attributes;
  const glow = new Float32Array(position.count * 3);
  for (let i = 0; i < position.count; i++) {
    const fade = Math.max(0, 1 - Math.hypot(position.getX(i), position.getY(i)) / 82) ** 4.5;
    glow.set([fade, fade * 0.97, fade * 0.9], i * 3);
  }
  disc.setAttribute('color', new THREE.BufferAttribute(glow, 3));
  return new THREE.Mesh(
    disc.rotateY(Math.PI).translate(0, 54, -44),
    new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
};

export const buildCamera = async (rack: Parts) => {
  const looks = await cameraFinishes();
  await pause();
  const camera = rack.group('Camera', 'photos');
  const kit = rack.group('Camera kit', 'photos');
  for (const { root } of [camera, kit]) {
    root.position.set(...shelf);
    root.scale.setScalar(0.001);
  }
  const rest = seat.clone().multiplyScalar(0.001).add(camera.root.position);
  camera.root.position.copy(rest);
  camera.root.rotation.y = heading;

  const flash = burst();
  const iris = new THREE.Mesh(irisBlades(), looks.satin);
  flash.name = 'Flash';
  iris.name = 'Iris';
  flash.visible = iris.visible = false;
  rack.root.add(
    new Mechanism((now) => {
      const t = now - fired;
      const busy = t < 0.9;
      flash.visible = t > 0.03 && t < 0.42;
      iris.visible = t > 0.02 && t < 0.13;
      if (flash.visible)
        flash.material.color.setScalar(
          9 * Math.min(1, (t - 0.03) * 60) * Math.exp(-(t - 0.03) * 13)
        );
      const slap = busy ? Math.exp(-t * 13) * Math.sin(t * 78) : 0;
      camera.root.position.y = rest.y + 0.0011 * Math.abs(slap);
      camera.root.rotation.set(0.013 * slap, heading, 0.005 * slap);
    })
  );

  const solid = bins();
  for (const step of cameraBody) {
    step(solid);
    await pause();
  }
  const { coat, deep } = zoomLens(solid);
  await pause();
  await fill(camera, looks, solid);
  camera.mesh(deep, looks.deep, [0, 0, 0]);
  const glass = camera.mesh(coat, looks.coat, [0, 0, 0]);
  glass.renderOrder = 2;
  camera.root.add(iris, flash);

  const turn = new THREE.Euler(0, heading, 0);
  const [from, to] = [lugAt.grip, lugAt.far].map((lug) =>
    new THREE.Vector3(...lug).applyEuler(turn).add(seat).toArray()
  );
  const extras = bins();
  for (const step of cameraKit) {
    step(extras, from, to);
    await pause();
  }
  await fill(kit, looks, extras);
};
