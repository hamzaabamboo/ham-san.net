import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { pause } from './parts';
import { unify } from './unify';
import type { Motes } from './motes';

type Program = { isReady: () => boolean; getUniforms: () => void; getAttributes: () => void };

const lensShader = `
  varying vec2 coord;
  uniform sampler2D colour, depth;
  uniform vec2 size, clipping;
  uniform float focus, aperture, exposure, open, lift, dim;

  float viewDepth(vec2 p) {
    float z = texture2D(depth, p).r;
    return clipping.x * clipping.y / (clipping.y - z * (clipping.y - clipping.x));
  }

  float crease(vec2 uv, float z, float reach, float spin) {
    vec2 stepSize = vec2(size.y / size.x, 1.) * clamp(reach * lift / z, .001, .16);
    vec2 axis = vec2(cos(spin), sin(spin));
    float occlusion = 0.;
    for (int i = 0; i < 6; ++i) {
      axis = mat2(-.73737, .67549, -.67549, -.73737) * axis;
      vec2 offset = axis * stepSize * (.12 + .176 * float(i));
      float a = z - viewDepth(uv + offset);
      float b = z - viewDepth(uv - offset);
      float angle = clamp((a + b - .09 * reach) / (.22 * reach + abs(a) + abs(b)), 0., 1.);
      occlusion += angle * (1. - smoothstep(reach, 3.2 * reach, max(abs(a), abs(b))));
    }
    return occlusion / 6.;
  }

  float contact(vec2 uv, float z) {
    float spin = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.283;
    float close = crease(uv, z, .045, spin);
    float broad = crease(uv, z, .24, spin + 1.7);
    return (1. - .72 * close) * (1. - .62 * broad);
  }

  vec3 lens(vec2 uv, float z) {
    float defocus = abs(z - focus) / max(z, .002);
    float radius = min(.018, defocus * .015);
    float coc = radius * aperture;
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
    if (z < 6. || open > 0.) {
      float shade = contact(coord, z);
      float lit = smoothstep(1.1, 2.4, max(c.r, max(c.g, c.b)));
      c *= mix(mix(vec3(shade), vec3(1.), .1 * vec3(1., .55, .3)), vec3(1.), lit);
    }
    float baseLevel = log2(size.y / 900.);
    vec3 bloom = halo(coord, 3. + baseLevel) * .11 + halo(coord, 5. + baseLevel) * .155 +
      halo(coord, 6.6 + baseLevel) * .17;
    float a = open > 0. ? textureLod(colour, coord, 0.).a : 1.;
    c = max(vec3(0.), c + bloom * (1. - open)) / max(a, .004);
    c *= vec3(.985, 1., 1.03) * exposure;
    c = clamp((c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14), 0., 1.);
    c = pow(c, vec3(mix(.514, .4818, open)));
    c = clamp(mix(vec3(dot(c, vec3(.299, .587, .114))), c, 1. + .13 * open), 0., 1.);
    vec2 p = coord - .5;
    float grain = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
    c *= 1. - dim * smoothstep(focus + .16, focus + .55, z);
    c = c * (1. - .77 * dot(p, p) * (1. - open)) + (grain - .5) * .012 * (1. - open);
    gl_FragColor = vec4(c * a, a);
  }
`;

export const createLens = (
  renderer: THREE.WebGLRenderer,
  camera: THREE.PerspectiveCamera,
  samples: number,
  dust: Motes
) => {
  const hdr = renderer.extensions.has('EXT_color_buffer_float');
  const target = new THREE.WebGLRenderTarget(1, 1, {
    type: hdr ? THREE.HalfFloatType : THREE.UnsignedByteType,
    samples,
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
    open: { value: 0 },
    dim: { value: 0 },
    lift: { value: 1 }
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
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).deleteAttribute('normal'), post);
  const plateCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const uploaded = new WeakSet<THREE.Texture>();
  let disposed = false;
  let prepared = false;
  const met = new WeakSet<Program>();
  const rest = (time: number) => new Promise((resolve) => setTimeout(resolve, time));
  const drained = async () => {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    const mark = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (!mark) return;
    gl.flush();
    do await rest(4);
    while (!disposed && gl.clientWaitSync(mark, 0, 0) === gl.TIMEOUT_EXPIRED);
    gl.deleteSync(mark);
  };
  return {
    async compile(object: THREE.Object3D, scene: THREE.Scene, unseen = false) {
      const drawn: THREE.Object3D[] = [];
      const visit = (part: THREE.Object3D) => {
        if (!(part instanceof THREE.Mesh || part instanceof THREE.Points)) return;
        if (part instanceof THREE.Mesh) unify(part);
        drawn.push(part);
      };
      if (unseen) object.traverse(visit);
      else object.traverseVisible(visit);
      for (const mesh of drawn as THREE.Mesh[])
        for (const material of [mesh.material].flat())
          for (const value of Object.values(material)) {
            if (!(value instanceof THREE.Texture) || uploaded.has(value)) continue;
            uploaded.add(value);
            renderer.initTexture(value);
            await pause();
            if (disposed) return;
          }
      const asked = new Set<THREE.Material>();
      const ask = (part: THREE.Object3D, from: THREE.Camera, into?: THREE.Scene) =>
        renderer.compile(part, from, into).forEach((material) => asked.add(material));
      if (!prepared) {
        prepared = true;
        ask(plate, plateCamera);
        renderer.setRenderTarget(target);
        ask(scene, camera);
        renderer.setRenderTarget(null);
      }
      if (unseen) ask(dust.air, camera);
      const batch = new THREE.Group();
      for (let i = 0; i < drawn.length; i += 60) {
        batch.children = drawn.slice(i, i + 60);
        renderer.setRenderTarget(target);
        ask(batch, camera, scene);
        renderer.setRenderTarget(null);
        await pause();
        if (disposed) return;
      }
      const programs = new Set<Program>();
      for (const material of asked) {
        const { currentProgram } = renderer.properties.get(material) as {
          currentProgram?: Program;
        };
        if (currentProgram && !met.has(currentProgram)) programs.add(currentProgram);
      }
      if (!programs.size) return;
      for (const program of programs) while (!disposed && !program.isReady()) await rest(6);
      if (disposed) return;
      await drained();
      if (disposed) return;
      for (const program of programs) {
        if (met.has(program)) continue;
        met.add(program);
        program.getUniforms();
        program.getAttributes();
        await pause();
        if (disposed) return;
      }
    },
    prime(scene: THREE.Scene, preview: THREE.PerspectiveCamera) {
      target.scissorTest = true;
      target.scissor.set(0, 0, 1, 1);
      renderer.setRenderTarget(target);
      renderer.render(scene, preview);
      renderer.setRenderTarget(null);
      target.scissorTest = false;
    },
    render(
      scene: THREE.Scene,
      view: {
        focus: number;
        aperture: number;
        night: boolean;
        seconds: number;
        open: number;
        dim?: number;
      }
    ) {
      const { width, height } = renderer.domElement;
      if (!width || !height) return;
      if (width !== target.width || height !== target.height) target.setSize(width, height);
      uniforms.size.value.set(width, height);
      uniforms.clipping.value.set(camera.near, camera.far);
      uniforms.focus.value = view.focus;
      uniforms.aperture.value = view.aperture;
      uniforms.open.value = view.open;
      uniforms.dim.value = view.dim ?? 0;
      uniforms.lift.value = view.open
        ? 0.577 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
        : 1;
      uniforms.exposure.value = view.night ? 0.86 : 0.78;
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      quad.render(renderer);
      if (target.depthTexture && !view.open) dust.draw(renderer, camera, target.depthTexture, view);
    },
    async stop() {
      disposed = true;
    },
    dispose() {
      target.dispose();
      post.dispose();
      quad.dispose();
      plate.geometry.dispose();
    }
  };
};
