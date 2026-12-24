import * as THREE from 'three';

const handleName = 'Penlight handle ';
const bladeName = 'Penlight core ';
const intensity = 7;
const boardX = 3.236;

type Blade = THREE.MeshStandardMaterial;
export const bladeLevels = new Float32Array(12).fill(1);

const isBlade = (material: THREE.Material) => material.name.startsWith(bladeName);

const saturate = (handle: THREE.Color) => {
  const hsl = { h: 0, s: 0, l: 0 };
  handle.getHSL(hsl);
  const colour = new THREE.Color().setHSL(hsl.h, hsl.s, THREE.MathUtils.clamp(hsl.l, 0.46, 0.58));
  return colour.setRGB(colour.r ** 1.7, colour.g ** 1.7, colour.b ** 1.7);
};

const createHalos = (blades: Map<Blade, THREE.Box3>) => {
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    premultipliedAlpha: true,
    uniforms: { time: { value: 0 } },
    vertexShader: `
      varying vec2 at;
      varying vec3 tint;
      uniform float time;
      void main() {
        at = uv * 2. - 1.;
        tint = instanceColor * (1. + .24 * sin(time * 1.75 - float(gl_InstanceID) * .61));
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      varying vec2 at;
      varying vec3 tint;
      void main() {
        float falloff = max(0., 1. - length(vec2(at.x, sign(at.y) * max(0., abs(at.y) * 1.5 - .5))));
        gl_FragColor = vec4(tint * falloff * falloff * 1.1, 0.);
      }`
  });
  const halos = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), material, blades.size);
  const facing = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -Math.PI / 2);
  let index = 0;
  for (const [blade, bounds] of blades) {
    const center = bounds.getCenter(new THREE.Vector3()).setX(boardX);
    const scale = new THREE.Vector3(0.115, (bounds.max.y - bounds.min.y) * 1.34, 1);
    halos.setMatrixAt(index, new THREE.Matrix4().compose(center, facing, scale));
    halos.setColorAt(index, blade.emissive);
    index++;
  }
  halos.name = 'Penlight halos';
  halos.raycast = () => {};
  return { halos, time: material.uniforms.time };
};

export const lightBlades = (contents: THREE.Object3D) => {
  const handles = new Map<string, THREE.Color>();
  const blades = new Map<Blade, THREE.Box3>();
  contents.updateMatrixWorld(true);
  contents.traverse((object) => {
    if (!(object instanceof THREE.Mesh) || !(object.material instanceof THREE.MeshStandardMaterial))
      return;
    const { material } = object;
    if (material.name.startsWith(handleName))
      handles.set(material.name.slice(handleName.length), material.color);
    if (isBlade(material))
      blades.set(
        material,
        (blades.get(material) ?? new THREE.Box3()).union(new THREE.Box3().setFromObject(object))
      );
  });
  for (const blade of blades.keys()) {
    const handle = handles.get(blade.name.slice(bladeName.length));
    if (handle) blade.emissive.copy(saturate(handle));
    blade.color.copy(blade.emissive);
    blade.emissiveIntensity = intensity;
  }
  const { halos, time } = createHalos(blades);
  contents.add(halos);
  const shown = new Float32Array(blades.size).fill(1);
  const tint = new THREE.Color();
  return (seconds: number) => {
    time.value = seconds;
    let index = 0;
    for (const blade of blades.keys()) {
      const level = bladeLevels[index] ?? 1;
      blade.emissiveIntensity =
        intensity * level * (1 + 0.24 * Math.sin(seconds * 1.75 - index * 0.61));
      if (Math.abs(level - shown[index]) > 0.004) {
        shown[index] = level;
        halos.setColorAt(index, tint.copy(blade.emissive).multiplyScalar(level));
        halos.instanceColor!.needsUpdate = true;
      }
      index++;
    }
  };
};
