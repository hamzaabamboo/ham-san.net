import * as THREE from 'three';

const vertexShader = `
  attribute vec3 trait;
  uniform float time, focus, span, scale, fade, macro, softness;
  varying float glow, blur, warmth;
  varying float level;
  void main() {
    vec3 ahead = -vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]);
    vec3 centre = cameraPosition + ahead * span * .46;
    float t = time * (.4 + .6 * trait.x);
    vec3 drift = vec3(
      sin(t * .31 + trait.y * 40.) * .05 + sin(t * .13 + trait.z * 9.) * .07,
      t * mix(-.0035, .017, macro) + sin(t * .23 + trait.x * 17.) * .03,
      cos(t * .27 + trait.z * 31.) * .06
    );
    vec3 local = mod((position + drift) * span - centre, span) - span * .5;
    vec4 view = viewMatrix * vec4(centre + local, 1.);
    level = -view.z;
    vec3 edge = abs(local) / span * 2.;
    float rim = 1. - smoothstep(.72, 1., max(edge.x, max(edge.y, edge.z)));
    float depth = level / focus;
    blur = clamp((abs(1. - 1. / max(depth, .05)) * 1.1 - .1) * softness, 0., 1.);
    warmth = trait.y;
    glow = fade * rim * (.25 + .75 * trait.x * trait.x) * (.7 + .3 * sin(t * 1.3 + trait.x * 60.));
    glow *= mix(step(-1.86, centre.z + local.z), 1., macro) * mix(2.3, .72, blur) * smoothstep(.16, .42, depth);
    float grain = mix(2.6, 5., macro) + trait.z * trait.z * mix(2.4, 9., macro);
    gl_PointSize = scale * (grain + blur * blur * mix(16., 42., macro));
    gl_Position = projectionMatrix * view;
  }`;

const fragmentShader = `
  uniform sampler2D surface;
  uniform vec2 size, clipping;
  uniform float night, macro;
  varying float glow, blur, warmth, level;
  void main() {
    float z = texture2D(surface, gl_FragCoord.xy / size).r;
    float wall = clipping.x * clipping.y / (clipping.y - z * (clipping.y - clipping.x));
    if (wall < level) discard;
    float d = length(gl_PointCoord - .5) * 2.;
    float speck = exp(-d * d * 4.2);
    float disc = (1. - smoothstep(.82, 1., d)) * (.62 + .38 * smoothstep(.35, .95, d)) * .3;
    vec3 ember = mix(vec3(1., .68, .32), vec3(.72, .84, 1.), smoothstep(.62, .9, warmth));
    vec3 dust = mix(vec3(1., .96, .88), vec3(1., .82, .6), night);
    float body = mix(speck, disc, smoothstep(.05, .35, blur));
    gl_FragColor = vec4(mix(dust, ember, macro), body * glow);
  }`;

export const motes = () => {
  const count = 2600;
  let seed = 23;
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const geometry = new THREE.BufferGeometry();
  for (const name of ['position', 'trait'])
    geometry.setAttribute(
      name,
      new THREE.BufferAttribute(Float32Array.from({ length: count * 3 }, next), 3)
    );
  const uniforms = {
    time: { value: 0 },
    night: { value: 0 },
    focus: { value: 1 },
    span: { value: 1 },
    scale: { value: 1 },
    fade: { value: 0 },
    macro: { value: 1 },
    softness: { value: 1 },
    surface: { value: null as THREE.Texture | null },
    size: { value: new THREE.Vector2() },
    clipping: { value: new THREE.Vector2() }
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    blending: THREE.AdditiveBlending
  });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  points.layers.enableAll();
  const air = new THREE.Scene();
  air.add(points);
  return {
    air,
    draw(
      renderer: THREE.WebGLRenderer,
      camera: THREE.PerspectiveCamera,
      surface: THREE.Texture,
      view: { focus: number; macro: number; aperture: number; night: boolean; seconds: number }
    ) {
      const close = view.macro > 0.5;
      uniforms.time.value = view.seconds;
      uniforms.night.value = Number(view.night);
      uniforms.focus.value = view.focus;
      uniforms.macro.value = Number(close);
      uniforms.span.value = close ? view.focus * 2.3 : 3.2;
      uniforms.fade.value = close
        ? THREE.MathUtils.smoothstep(view.macro, 0.8, 1)
        : THREE.MathUtils.smoothstep(1 - view.macro, 0.8, 1) * (view.night ? 0.11 : 0.15);
      uniforms.softness.value = close ? 1 : Math.min(1, view.aperture + 0.25);
      uniforms.surface.value = surface;
      renderer.getDrawingBufferSize(uniforms.size.value);
      uniforms.scale.value = uniforms.size.value.y / 900;
      uniforms.clipping.value.set(camera.near, camera.far);
      if (!uniforms.fade.value) return;
      const { autoClear } = renderer;
      renderer.autoClear = false;
      renderer.render(air, camera);
      renderer.autoClear = autoClear;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    }
  };
};
export type Motes = ReturnType<typeof motes>;
