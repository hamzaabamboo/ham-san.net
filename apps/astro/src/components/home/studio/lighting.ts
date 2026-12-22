import * as THREE from 'three';
import { createDust, createWindowBeam } from '../room-atmosphere';

export const probe = new THREE.Vector3(0.75, 1.25, 0.1);
const glow = { width: 128, height: 64 };

export const illuminate = (
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  fixtures: THREE.MeshBasicMaterial[],
  ceiling: THREE.Object3D,
  mobile: boolean
) => {
  const filter = new THREE.PMREMGenerator(renderer);
  let bounce: THREE.WebGLRenderTarget | undefined;
  const ambient = new THREE.HemisphereLight(0xf4f8ff, 0xd8c4ae, 0.3);
  const key = new THREE.DirectionalLight(0xfff0d8, 3);
  key.target.position.set(0.64, 0, 0.08);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(mobile ? 1024 : 2048);
  Object.assign(key.shadow.camera, {
    left: -4,
    right: 4,
    bottom: -3.8,
    top: 3.8,
    near: 0.5,
    far: 12
  });
  key.shadow.normalBias = 0.006;
  key.shadow.bias = -0.00012;
  key.shadow.radius = 3;
  const skylight = new THREE.SpotLight(0xdce9f7, 0, 7, 1.2, 1, 1.4);
  skylight.position.set(-0.67, 1.7, -1.78);
  skylight.target.position.set(0.5, 0.7, 1.4);
  scene.add(ambient, key, key.target, skylight, skylight.target);
  const lamps = [
    [-0.55, -0.55],
    [1.95, -0.1]
  ].map(([x, z]) => {
    const lamp = new THREE.PointLight(0xffd9ae, 0, 6, 1.7);
    lamp.position.set(x, 2.12, z);
    scene.add(lamp);
    return lamp;
  });
  const screen = new THREE.PointLight(0x9fc6ff, 0, 1.7, 2);
  screen.position.set(-1.44, 1.16, -0.84);
  scene.add(screen);
  const rim = new THREE.SpotLight(0xcfe2ff, 0.7, 1.6, 0.6, 0.9, 1.6);
  rim.position.set(0.95, 1.32, 1.72);
  rim.target.position.set(0.38, 0.78, 1.72);
  scene.add(rim, rim.target);
  const dust = createDust(mobile ? 60 : 160);
  const beam = createWindowBeam();
  scene.add(dust.points, beam.mesh);

  const levels = { environment: 0, ambient: 0, key: 0, sky: 0, lamps: [0, 0], beam: 0, dust: 0 };
  let house = 1;
  let disposed = false;
  let restored = false;
  const apply = () => {
    scene.environmentIntensity = levels.environment * house;
    ambient.intensity = levels.ambient * house;
    key.intensity = levels.key * house;
    skylight.intensity = levels.sky * house;
    lamps.forEach((lamp, index) => {
      lamp.intensity = levels.lamps[index] * house;
      fixtures[index].color
        .setRGB(1, 0.9, 0.74)
        .multiplyScalar(levels.lamps[index] ? 0.5 + 2.1 * house : 0.62 * house);
    });
    beam.material.uniforms.strength.value = levels.beam * house;
    dust.material.uniforms.strength.value = levels.dust;
  };
  const capture = (bounces: number) => {
    const dimmed = house;
    house = 1;
    apply();
    dust.points.visible = beam.mesh.visible = false;
    for (let i = 0; i < bounces; i++) {
      const next = filter.fromScene(scene, 0.035, 0.05, 12, { size: 128, position: probe });
      scene.environment = next.texture;
      bounce?.dispose();
      bounce = next;
    }
    dust.points.visible = beam.mesh.visible = true;
    house = dimmed;
    apply();
  };

  return {
    get restored() {
      return restored;
    },
    async restore(night: boolean) {
      const response = await fetch(`/models/studio/light-${night ? 'night' : 'day'}.bin`).catch(
        () => undefined
      );
      const bytes = response?.ok ? new Uint8Array(await response.arrayBuffer()) : undefined;
      if (disposed || bytes?.length !== glow.width * glow.height * 4) return;
      const texels = new Uint16Array(bytes.length);
      for (let i = 0; i < bytes.length; i += 4) {
        const scale = 2 ** (bytes[i + 3] - 136);
        for (let k = 0; k < 3; k++)
          texels[i + k] = THREE.DataUtils.toHalfFloat(bytes[i + k] * scale);
        texels[i + 3] = THREE.DataUtils.toHalfFloat(1);
      }
      const map = new THREE.DataTexture(
        texels,
        glow.width,
        glow.height,
        THREE.RGBAFormat,
        THREE.HalfFloatType
      );
      map.mapping = THREE.EquirectangularReflectionMapping;
      map.minFilter = map.magFilter = THREE.LinearFilter;
      map.needsUpdate = true;
      bounce?.dispose();
      bounce = filter.fromEquirectangular(map);
      map.dispose();
      scene.environment = bounce.texture;
      restored = true;
    },
    set(night: boolean, left: boolean, right: boolean, open: boolean, bake: boolean) {
      const lit = Number(left) + Number(right);
      ceiling.castShadow = !night;
      if (night) key.position.set(0.3, 6, -0.7);
      else key.position.set(-2.1, 3.7, -4.9);
      key.color.set(night ? 0xffdcb4 : 0xfff1dc);
      levels.key = night ? 0.42 * lit : 4.6 * (open ? 1 : 0.06);
      levels.sky = night ? 0 : open ? 9 : 1;
      levels.lamps = [left ? 3.4 : 0, right ? 3 : 0];
      levels.ambient = night ? 0.05 + 0.11 * lit : open ? 0.85 : 0.35;
      levels.environment = night ? 0.95 : 1.15;
      levels.beam = night || !open ? 0 : 0.3;
      levels.dust = night ? 0.12 : 0.4;
      screen.intensity = night ? 0.32 : 0.12;
      if (!bake) return apply();
      renderer.shadowMap.needsUpdate = true;
      capture(scene.environment ? 2 : 3);
      renderer.shadowMap.needsUpdate = true;
    },
    dim(level: number) {
      if (Math.abs(level - house) < 0.001) return;
      house = level;
      apply();
    },
    tick(seconds: number) {
      dust.material.uniforms.time.value = seconds;
      beam.material.uniforms.time.value = seconds;
    },
    dispose() {
      disposed = true;
      bounce?.dispose();
      filter.dispose();
      key.shadow.dispose();
      scene.environment = null;
    }
  };
};
