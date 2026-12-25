import * as THREE from 'three';

const [left, right, foot, head, behind] = [-1.72, 3.02, 0.02, 2.24, -2.03];

const fragmentShader = `
  varying vec2 at;
  uniform float time, night;
  float grain(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float soft(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3. - 2. * f);
    return mix(
      mix(grain(i), grain(i + vec2(1., 0.)), f.x),
      mix(grain(i + vec2(0., 1.)), grain(i + 1.), f.x), f.y);
  }
  void main() {
    vec2 p = at * vec2(1.5, 2.6) + vec2(time * .035, 0.);
    float puff = soft(p) * .55 + soft(p * 2.1 + 7.) * .28 + soft(p * 4.3 + 3.) * .17;
    float cloud = smoothstep(.5, .68, puff);
    float high = at.y / 2.24;
    vec3 day = mix(vec3(.66, .88, 1.), vec3(.24, .68, .98), high);
    vec3 dusk = mix(vec3(.26, .47, .76), vec3(.06, .14, .33), high);
    vec3 sky = mix(day, dusk, night);
    vec3 white = mix(vec3(1.), vec3(.42, .56, .8), night);
    gl_FragColor = vec4(mix(sky, white, cloud * mix(.94, .5, night)), 1.);
    #include <colorspace_fragment>
  }`;

export const windowSky = () => {
  const [wide, tall] = [right - left, head - foot];
  const time = { value: 0 };
  const night = { value: 0 };
  const material = new THREE.ShaderMaterial({
    name: 'steady',
    uniforms: { time, night },
    vertexShader: `
      varying vec2 at;
      void main() {
        at = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader,
    toneMapped: false
  });
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(wide, tall).translate(left + wide / 2, tall / 2, 0),
    material
  );
  mesh.name = 'Window sky';
  mesh.position.set(0, foot, behind);
  mesh.raycast = () => {};
  mesh.visible = false;
  return {
    mesh,
    show(on: boolean, dark: boolean, seconds: number, yaw: number) {
      const up = THREE.MathUtils.smootherstep(Math.cos(yaw), -0.12, 0.34);
      mesh.visible = on && up > 0.02;
      mesh.scale.y = Math.max(0.001, up);
      time.value = seconds;
      night.value = Number(dark);
    }
  };
};
