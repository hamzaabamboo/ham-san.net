import * as THREE from 'three';
import { roomBlob } from './files';
import { createDust, createWindowBeam } from '../room-atmosphere';

export const probe = new THREE.Vector3(0.75, 1.25, 0.1);
/** The stored light and the light of a switch share one size: another one would give every material a new program. */
const fineness = 32;
const glow = { width: 3 * Math.max(fineness, 16 * 7), height: 4 * fineness };
const readGlow = async (light: string) => {
  const lightMap = await roomBlob(`light-${light}.bin`);
  const open = lightMap.stream().pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(open).arrayBuffer());
};

export const illuminate = (
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  fixtures: THREE.MeshBasicMaterial[],
  ceiling: THREE.Object3D,
  mobile: boolean
) => {
  let filter: THREE.PMREMGenerator | undefined;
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
  rim.name = 'Rim light';
  rim.position.set(0.95, 1.32, 1.72);
  rim.target.position.set(0.38, 0.78, 1.72);
  scene.add(rim, rim.target);
  const dust = createDust(mobile ? 60 : 160);
  const beam = createWindowBeam();
  scene.add(dust.points, beam.mesh);

  const stored = new THREE.DataTexture(
    new Uint16Array(glow.width * glow.height * 4).fill(THREE.DataUtils.toHalfFloat(1)),
    glow.width,
    glow.height,
    THREE.RGBAFormat,
    THREE.HalfFloatType
  );
  stored.mapping = THREE.CubeUVReflectionMapping as THREE.AnyMapping;
  stored.minFilter = stored.magFilter = THREE.LinearFilter;
  stored.needsUpdate = true;
  scene.environment = stored;

  const levels = { environment: 0, ambient: 0, key: 0, sky: 0, lamps: [0, 0], beam: 0, dust: 0 };
  let disposed = false;
  let restored = false;
  let bounces = 0;
  let shown = true;
  const apply = () => {
    scene.environmentIntensity = levels.environment;
    ambient.intensity = levels.ambient;
    key.intensity = levels.key;
    skylight.intensity = levels.sky;
    lamps.forEach((lamp, index) => {
      lamp.intensity = levels.lamps[index];
      fixtures[index].color.setRGB(1, 0.9, 0.74).multiplyScalar(levels.lamps[index] ? 2.6 : 0.62);
    });
    beam.material.uniforms.strength.value = levels.beam;
    dust.material.uniforms.strength.value = levels.dust;
  };
  const look = (from: THREE.Scene) => {
    filter ??= new THREE.PMREMGenerator(renderer);
    return filter.fromScene(from, 0.035, 0.05, 12, { size: fineness, position: probe });
  };
  const capture = () => {
    dust.points.visible = beam.mesh.visible = false;
    const next = look(scene);
    scene.environment = next.texture;
    bounce?.dispose();
    bounce = next;
    dust.points.visible = beam.mesh.visible = true;
  };

  return {
    get restored() {
      return restored;
    },
    get settling() {
      return bounces > 0;
    },
    rehearse: () => look(new THREE.Scene()).dispose(),
    async restore(night: boolean) {
      const bytes = await readGlow(night ? 'night' : 'day').catch(() => undefined);
      const { data } = stored.image;
      if (disposed || !data || bytes?.length !== data.length) return;
      for (let i = 0; i < bytes.length; i += 4) {
        const scale = 2 ** (bytes[i + 3] - 136);
        for (let k = 0; k < 3; k++) data[i + k] = THREE.DataUtils.toHalfFloat(bytes[i + k] * scale);
      }
      stored.needsUpdate = true;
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
      apply();
      if (!bake) return;
      renderer.shadowMap.needsUpdate = true;
      bounces = restored ? 2 : 3;
      shown = false;
    },
    /** One bounce of the light for each picture, after the switch itself has been seen. */
    settle() {
      if (shown) {
        capture();
        bounces--;
        renderer.shadowMap.needsUpdate = true;
      }
      shown = true;
    },
    tick(seconds: number) {
      dust.material.uniforms.time.value = seconds;
      beam.material.uniforms.time.value = seconds;
    },
    dispose() {
      disposed = true;
      bounce?.dispose();
      stored.dispose();
      filter?.dispose();
      key.shadow.dispose();
      scene.environment = null;
    }
  };
};
