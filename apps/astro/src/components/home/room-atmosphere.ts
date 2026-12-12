import * as THREE from 'three';

export const createDust = (count: number) => {
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  for (let index = 0; index < count; index += 1) {
    positions[index * 3] = (((index * 73) % 997) / 997) * 5.4 - 2.7;
    positions[index * 3 + 1] = (((index * 41) % 601) / 601) * 2.3 + 0.25;
    positions[index * 3 + 2] = (((index * 97) % 887) / 887) * 6.8 - 3.5;
    seeds[index] = ((index * 59) % 409) / 409;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('seed', new THREE.BufferAttribute(seeds, 1));
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { time: { value: 0 }, strength: { value: 1 } },
    vertexShader: `attribute float seed; uniform float time; varying float vAlpha;
      void main() {
        vec3 p = position;
        float t = time * (0.12 + seed * 0.1);
        p.x += sin(t + seed * 40.0) * 0.24;
        p.y += sin(t * 0.7 + seed * 17.0) * 0.28;
        p.z += cos(t * 0.8 + seed * 23.0) * 0.2;
        vec4 view = modelViewMatrix * vec4(p, 1.0);
        vAlpha = smoothstep(0.2, 1.2, -view.z) * (1.0 - smoothstep(4.0, 7.0, -view.z)) * (0.35 + seed * 0.4);
        vAlpha *= 0.65 + 0.35 * sin(time * 0.8 + seed * 60.0);
        gl_PointSize = clamp((4.0 + seed * 4.0) / sqrt(max(-view.z, 0.2)), 1.0, 4.0);
        gl_Position = projectionMatrix * view;
      }`,
    fragmentShader: `uniform float strength; varying float vAlpha;
      void main() {
        float a = 1.0 - smoothstep(0.15, 0.5, length(gl_PointCoord - 0.5));
        gl_FragColor = vec4(vec3(1.0, 0.9, 0.68), a * vAlpha * strength * 0.4);
      }`
  });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  points.raycast = () => {};
  return { points, material, geometry };
};

export const createWindowBeam = () => {
  const origin = new THREE.Vector3(-0.4, 2.05, -1.55);
  const end = new THREE.Vector3(0.2, 0.12, 1.25);
  const direction = origin.clone().sub(end);
  const geometry = new THREE.CylinderGeometry(0.25, 1.05, direction.length(), 24, 1, true);
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      time: { value: 0 },
      strength: { value: 1 },
      tint: { value: new THREE.Color(1, 0.85, 0.58) }
    },
    vertexShader: `varying vec2 vUv; varying vec3 vNormal; varying vec3 vView;
      void main() {
        vUv = uv;
        vec4 view = modelViewMatrix * vec4(position, 1.0);
        vView = -view.xyz;
        vNormal = normalMatrix * normal;
        gl_Position = projectionMatrix * view;
      }`,
    fragmentShader: `uniform float time; uniform float strength; uniform vec3 tint;
      varying vec2 vUv; varying vec3 vNormal; varying vec3 vView;
      void main() {
        float edge = pow(abs(dot(normalize(vNormal), normalize(vView))), 2.0);
        float lengthFade = smoothstep(0.0, 0.25, vUv.y) * (1.0 - smoothstep(0.82, 1.0, vUv.y));
        float cloud = 0.78 + sin(time * 0.35 + vUv.y * 5.0) * 0.22;
        gl_FragColor = vec4(tint, edge * lengthFade * cloud * strength * 0.085);
      }`
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.copy(origin).add(end).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  mesh.raycast = () => {};
  return { mesh, geometry, material };
};
