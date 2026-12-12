import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

const lensShader = `
  varying vec2 coord;
  uniform sampler2D colour, depth;
  uniform vec2 size, clipping;
  uniform float focus, aperture, macro, exposure, moving;

  float viewDepth(vec2 p) {
    float z = texture2D(depth, p).r;
    return clipping.x * clipping.y / (clipping.y - z * (clipping.y - clipping.x));
  }

  float contact(vec2 uv, float z) {
    vec2 stepSize = vec2(size.y / size.x, 1.) * clamp(.052 / z, .003, .035);
    vec2 axis = vec2(.333, .9428);
    float occlusion = 0.;
    for (int i = 0; i < 5; ++i) {
      axis = mat2(-.73737, .67549, -.67549, -.73737) * axis;
      vec2 offset = axis * stepSize * (.15 + .21 * float(i));
      float a = z - viewDepth(uv + offset);
      float b = z - viewDepth(uv - offset);
      float angle = clamp((a + b - .002) / (.012 + abs(a) + abs(b)), 0., 1.);
      occlusion += angle * (1. - smoothstep(.055, .18, max(abs(a), abs(b))));
    }
    return 1. - min(.53, occlusion * .159);
  }

  vec3 lens(vec2 uv, float z) {
    float defocus = abs(z - focus) / max(z, .002);
    float radius = mix(min(.018, defocus * .015), smoothstep(.0035, .032, abs(z - focus)) * .009, macro);
    float coc = radius * aperture + .004 * moving;
    vec3 base = textureLod(colour, uv, 0.).rgb;
    if (coc * size.y < .65) return base;
    vec2 spread = vec2(size.y / size.x, 1.) * coc;
    float level = max(0., log2(coc * size.y) - 1.9);
    float weight = 1.;
    vec2 angle = vec2(0., 1.);
    for (int i = 0; i < 16; ++i) {
      angle = mat2(-.73737, .67549, -.67549, -.73737) * angle;
      vec2 offset = spread * angle * sqrt((float(i) + .5) / 16.);
      vec3 tap = textureLod(colour, uv + offset, level).rgb;
      float w = .95 + .36 * min(5., max(max(tap.r, tap.g), tap.b));
      base += tap * w;
      weight += w;
    }
    return base / weight;
  }

  vec3 halo(vec2 uv, float level) {
    vec3 energy = textureLod(colour, uv, level).rgb;
    return energy * smoothstep(.75, 2.6, max(energy.r, max(energy.g, energy.b)));
  }

  void main() {
    float z = viewDepth(coord);
    vec3 c = lens(coord, z);
    if (macro < .98 && z < 6.) c *= mix(contact(coord, z), 1., macro);
    float baseLevel = log2(size.y / 900.);
    vec3 bloom = halo(coord, 3. + baseLevel) * .11 + halo(coord, 5. + baseLevel) * .155 +
      halo(coord, 6.6 + baseLevel) * .17;
    c = max(vec3(0.), c + bloom * (1. - .63 * macro));
    c *= mix(vec3(.994, 1.015, 1.083) * exposure, vec3(1.), macro);
    c = clamp((c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14), 0., 1.);
    c = pow(c, vec3(mix(.514, .45455, macro)));
    vec2 p = coord - .5;
    float grain = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
    c = c * (1. - .77 * dot(p, p)) + (grain - .5) * .012;
    gl_FragColor = vec4(c, 1.);
  }
`;

export const createLens = (renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) => {
  const hdr = renderer.extensions.has('EXT_color_buffer_float');
  const target = new THREE.WebGLRenderTarget(1, 1, {
    type: hdr ? THREE.HalfFloatType : THREE.UnsignedByteType,
    depthTexture: new THREE.DepthTexture(1, 1),
    generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter
  });
  const uniforms = {
    colour: { value: target.texture },
    depth: { value: target.depthTexture },
    size: { value: new THREE.Vector2() },
    clipping: { value: new THREE.Vector2() },
    focus: { value: 1 },
    aperture: { value: 1 },
    exposure: { value: 1 },
    macro: { value: 0 },
    moving: { value: 0 }
  };
  const post = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `
      varying vec2 coord;
      void main() {
        coord = uv;
        gl_Position = vec4(position.xy, 0., 1.);
      }
    `,
    fragmentShader: lensShader,
    toneMapped: false,
    depthTest: false,
    depthWrite: false
  });
  const quad = new FullScreenQuad(post);
  return {
    render(
      scene: THREE.Scene,
      focus: number,
      aperture: number,
      macro: number,
      speed: number,
      night: boolean
    ) {
      const { width, height } = renderer.domElement;
      if (!width || !height) return;
      if (width !== target.width || height !== target.height) target.setSize(width, height);
      uniforms.size.value.set(width, height);
      uniforms.clipping.value.set(camera.near, camera.far);
      uniforms.focus.value = focus;
      uniforms.aperture.value = aperture;
      uniforms.macro.value = macro;
      uniforms.exposure.value = night ? 0.84 : 0.72;
      uniforms.moving.value = speed;
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      quad.render(renderer);
    },
    dispose() {
      target.dispose();
      post.dispose();
      quad.dispose();
    }
  };
};
