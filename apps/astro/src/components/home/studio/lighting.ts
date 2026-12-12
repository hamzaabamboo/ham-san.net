import * as THREE from 'three';
import { createDust, createWindowBeam } from '../room-atmosphere';

const studioMap = (renderer: THREE.WebGLRenderer) => {
  const width = 512;
  const height = 256;
  const data = new Float32Array(width * height * 4);
  const sources = [
    [0.77, 0.52, 0.117, 0.155, 3.3, 5.1, 8.4],
    [0.46, 0.69, 0.086, 0.012, 14, 8.1, 3.6],
    [0.02, 0.59, 0.062, 0.19, 2.5, 3.3, 5],
    [0.34, 0.54, 0.007, 0.25, 3.4, 1.6, 0.46],
    [0.18, 0.47, 0.06, 0.006, 7.4, 3.2, 1.12],
    [0.82, 0.32, 0.13, 0.003, 1.5, 1.88, 2.8],
    [0.12, 0.84, 0.54, 0.054, 1.1, 1.24, 1.59]
  ];
  for (let y = 0; y < height; y++) {
    const v = y / height;
    for (let x = 0; x < width; x++) {
      const u = x / width;
      const at = (y * width + x) * 4;
      data[at] = 0.028 + 0.038 * v;
      data[at + 1] = 0.024 + 0.046 * v;
      data[at + 2] = 0.028 + 0.061 * v;
      data[at + 3] = 1;
      for (const [cx, cy, sx, sy, r, g, b] of sources) {
        const dx = Math.abs(u - cx);
        const dy = Math.abs(v - cy);
        if (Math.min(dx, 1 - dx) > sx || dy > sy) continue;
        data[at] += r;
        data[at + 1] += g;
        data[at + 2] += b;
      }
    }
  }
  const map = new THREE.DataTexture(data, width, height, THREE.RGBAFormat, THREE.FloatType);
  map.mapping = THREE.EquirectangularReflectionMapping;
  map.needsUpdate = true;
  const filter = new THREE.PMREMGenerator(renderer);
  const environment = filter.fromEquirectangular(map);
  map.dispose();
  filter.dispose();
  return environment;
};

export const illuminate = (
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  fixtures: THREE.MeshBasicMaterial[],
  mobile: boolean
) => {
  const environment = studioMap(renderer);
  scene.environment = environment.texture;
  scene.fog = new THREE.FogExp2(0x3f4e68, 0.045);
  const ambient = new THREE.HemisphereLight(0xbbd9ff, 0xb38462, 0.27);
  const daylight = new THREE.DirectionalLight(0xffe3bc, 3);
  daylight.position.set(-1.85, 3.35, -4.91);
  daylight.target.position.set(0.64, 0, 0.08);
  daylight.castShadow = true;
  daylight.shadow.mapSize.setScalar(mobile ? 1024 : 2048);
  Object.assign(daylight.shadow.camera, {
    left: -3.55,
    right: 3.55,
    bottom: -2.8,
    top: 2.8,
    near: 0.5,
    far: 12
  });
  daylight.shadow.camera.updateProjectionMatrix();
  daylight.shadow.normalBias = 0.003;
  daylight.shadow.bias = -0.00012;
  daylight.shadow.radius = 2.5;
  scene.add(ambient, daylight, daylight.target);
  const downlight = (x: number, z: number) => {
    const spot = new THREE.SpotLight(0xffb876, 0, 4.6, 1.18, 0.84, 2);
    spot.position.set(x, 2.244, z);
    spot.target.position.set(x, 0, z);
    scene.add(spot, spot.target);
    return spot;
  };
  const lamps = [downlight(-0.55, -0.55), downlight(1.95, -0.1)];
  const practical = (
    color: number,
    intensity: number,
    distance: number,
    x: number,
    y: number,
    z: number
  ) => {
    const source = new THREE.PointLight(color, intensity, distance, 2);
    source.position.set(x, y, z);
    scene.add(source);
    return source;
  };
  const desk = practical(0x8ac9ff, 0.32, 1.82, -1.472, 1.21, -0.838);
  const shelf = practical(0xffbc76, 0.74, 2.41, 2.51, 1.71, -0.479);
  practical(0xffbd76, 0.27, 1.21, 0.76, 1.803, -1.459);
  practical(0x9bcaff, 0.53, 1.94, 0.41, 1.206, 1.257);
  practical(0xa1cdff, 0.38, 1.25, 2.918, 1.701, 1.116);
  const dust = createDust(mobile ? 95 : 270);
  const beam = createWindowBeam();
  scene.add(dust.points, beam.mesh);
  const set = (night: boolean, left: boolean, right: boolean, open: boolean) => {
    scene.environmentIntensity = night ? 0.29 : 0.51;
    ambient.intensity = night ? 0.14 : 0.31;
    daylight.color.set(night ? 0x7bafff : 0xffdbac);
    daylight.intensity = (night ? 0.65 : 4.75) * (open ? 1 : 0.13);
    lamps.forEach((lamp, index) => {
      const on = index ? right : left;
      lamp.intensity = on ? 5.4 : 0;
      if (on) fixtures[index].color.setRGB(6, 3.9, 2.1);
      else fixtures[index].color.setRGB(0.36, 0.33, 0.27);
    });
    desk.intensity = night ? 0.27 : 0.36;
    shelf.intensity = night ? 0.55 : 0.74;
    beam.material.uniforms.strength.value = night || !open ? 0 : 0.36;
    dust.material.uniforms.strength.value = night ? 0.43 : 0.71;
    renderer.shadowMap.needsUpdate = true;
  };
  return {
    set,
    tick(seconds: number) {
      dust.material.uniforms.time.value = seconds;
      beam.material.uniforms.time.value = seconds;
    },
    dispose() {
      environment.dispose();
      daylight.shadow.dispose();
      scene.environment = null;
    }
  };
};
