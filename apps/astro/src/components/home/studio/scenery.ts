import * as THREE from 'three';
import { air } from './sky';
import { ground } from './mason';

export const shadowArea = { x: -36, z: -40, width: 72, depth: 36 };
export type Lamp = [number, number, number, number];
export const lampCount = 6;

const vertexShader = `
  attribute vec4 tint, trait;
  varying vec3 at, facing, paint;
  varying vec2 cell;
  varying float shade;
  flat varying vec4 kind;
  uniform float time, night;

  void main() {
    vec3 p = position;
    facing = normal;
    float seed = trait.z;
    if (trait.y == 1.) {
      float free = trait.w / 255.;
      float breeze = .6 + .4 * sin(time * .23 + p.x * .2);
      p.z += free * (.05 + .13 * sin(time * 1.25 + seed * 1.7 + p.x * 1.6)) * breeze;
      p.x += free * .035 * sin(time * .9 + seed);
    } else if (trait.y == 2.) {
      p.x += mix(230., -230., min(1., fract(time / 84. + .3) * 84. / 21.));
    } else if (trait.y >= 3.) {
      float turn = time * (.055 + seed * .012) + seed * 2.4;
      float glide = smoothstep(-.2, .5, sin(time * .37 + seed * 2.));
      if (trait.y == 4.) p.y += abs(p.x) * (.22 + .75 * sin(time * 8.5 + seed) * glide);
      vec2 heading = normalize(vec2(-sin(turn) * 26., cos(turn) * 10.));
      p *= 1. - night;
      p.xz = vec2(p.x * heading.y - p.z * heading.x, -p.x * heading.x - p.z * heading.y);
      p += vec3(cos(turn) * 26. - 3., 5.2 + seed * 1.6 + sin(time * .21 + seed), sin(turn) * 10. - 33.);
    }
    at = p;
    cell = uv;
    paint = pow(tint.rgb, vec3(2.2));
    shade = tint.a;
    kind = trait;
    vec4 view = modelViewMatrix * vec4(p, 1.);
    gl_Position = projectionMatrix * view;
    float a = projectionMatrix[2][2], b = projectionMatrix[3][2];
    float limit = .98 * b / (a + 1.), hold = .16 * b / (a + 1.);
    gl_Position.z = (b / limit - a) * -view.z + b * (1. - hold / limit);
  }
`;

const fragmentShader = `
  varying vec3 at, facing, paint;
  varying vec2 cell;
  varying float shade;
  flat varying vec4 kind;
  uniform sampler2D shadows;
  uniform vec4 lamps[${lampCount}];
  ${air}

  float seam(float x, float width) {
    float w = fwidth(x);
    float d = abs(fract(x + .5) - .5);
    return (1. - smoothstep(width * .5, width * .5 + w, d)) * clamp(1.4 - 2.2 * w, 0., 1.);
  }
  float span(float x, float from, float to) {
    float w = fwidth(x) + .0001;
    return smoothstep(from - w, from + w, x) * (1. - smoothstep(to - w, to + w, x));
  }
  float lived(float id, float share) {
    float beat = time / (80. + 200. * hash(id)) + hash(id + 3.) * 9.;
    return step(hash(id * 1.7 + floor(beat) * 13.1), share);
  }
  vec3 homely(float id) {
    float mood = hash(id + 8.3);
    vec3 warm = mix(vec3(1.9, .86, .26), vec3(1.6, 1.08, .55), mood);
    return mix(warm, vec3(.85, 1.02, 1.12), step(.84, mood)) * (.5 + .6 * hash(id + 2.2));
  }

  void main() {
    int type = int(kind.x + .5);
    vec3 n = normalize(facing);
    vec3 albedo = paint;
    vec3 glow = vec3(0.);
    float shine = 0.;
    float direct = 1.;

    if (type == 1) {
      float id = kind.z * 256. + kind.w;
      float frame = 1. - span(cell.x, .045, .955) * span(cell.y, .045, .955);
      frame = max(frame, span(cell.x, .48, .52));
      float drawn = step(.28, hash(id + 5.));
      float width = .16 + .3 * hash(id + 6.);
      float cloth = drawn * max(1. - smoothstep(width, width + .02, cell.x),
        smoothstep(1. - width - .02, 1. - width, cell.x));
      vec3 inside = mix(vec3(.045, .07, .085), vec3(.78, .73, .63), cloth * .85);
      vec3 mirror = gradient(.05 + .3 * cell.y) * .72;
      float slant = smoothstep(.0, .05, fract(cell.x * .8 + cell.y * .6 + hash(id)) - .62);
      vec3 pane = mix(inside, mirror, .3 + .22 * slant);
      float on = lived(id, .46) * night;
      glow = homely(id) * (.55 + .45 * cell.y) * mix(1., .62, cloth) * on * (1. - frame);
      albedo = mix(pane, paint, frame);
      shine = (1. - frame) * (1. - night);
    } else if (type == 2) {
      float row = cell.y / .1;
      vec2 brick = vec2(cell.x / .24 + .5 * floor(row), row);
      float joint = max(seam(brick.x, .07), seam(brick.y, .16));
      float each = hash2(floor(brick)) - .5;
      float clear = clamp(1. - fwidth(brick.y) * .8, 0., 1.);
      albedo *= 1. + each * .26 * clear;
      albedo = mix(albedo, vec3(.62, .54, .46), joint * .55);
    } else if (type == 3) {
      float rib = abs(fract(cell.x / .3) - .5) * 2.;
      float clear = clamp(1.3 - fwidth(cell.x / .3) * 2.4, 0., 1.);
      albedo *= 1. + clear * (.24 * rib - .12);
      albedo *= 1. - .34 * seam(cell.y / .32, .14);
    } else if (type == 4) {
      albedo *= 1. - .16 * seam(cell.y / .26, .1);
    } else if (type == 5) {
      vec2 box = floor(cell), f = fract(cell);
      float id = box.x * 7. + box.y * 31. + kind.z * 53.;
      float window, band = 0.;
      if (kind.w < .5) window = span(f.x, .2, .8) * span(f.y, .32, .8);
      else if (kind.w < 1.5) {
        band = span(f.y, 0., .4);
        window = span(f.x, .1, .92) * span(f.y, .4, .9);
      } else window = span(f.x, .05, .95) * span(f.y, .1, .92);
      vec3 pane = mix(vec3(.07, .12, .17), gradient(.2) * .55, .3 + .3 * hash(id));
      albedo = mix(albedo * (kind.w > .5 && kind.w < 1.5 ? .74 : 1.), paint * 1.06, band);
      albedo = mix(albedo, pane, window);
      glow = homely(id) * window * lived(id, kind.w > 1.5 ? .26 : .34) * night * .8;
    } else if (type == 6) {
      glow = mix(vec3(.12), vec3(4.2, 3.1, 1.75), night);
    } else if (type == 7) {
      vec2 shelf = vec2(cell.x * 9., (cell.y - .42) * 7.4);
      float display = span(cell.x, .07, .93) * span(cell.y, .42, .95);
      vec2 can = fract(shelf);
      float goods = span(can.x, .2, .8) * span(can.y, .16, .84);
      float id = hash2(floor(shelf) + 4.);
      vec3 label = .5 + .42 * cos(6.283 * (id + vec3(0., .33, .67)));
      vec3 lit = mix(vec3(.9, .95, 1.), label, goods);
      albedo = mix(paint, lit, display);
      albedo = mix(albedo, vec3(.03), span(cell.x, .14, .7) * span(cell.y, .09, .2));
      albedo = mix(albedo, vec3(.5), span(cell.x, .78, .9) * span(cell.y, .24, .37));
      glow = lit * display * mix(.12, 1.25, night);
    } else if (type == 8) {
      float beat = smoothstep(-.1, .75, sin(time * 1.7 + kind.z));
      glow = vec3(3.4, .16, .1) * mix(.12, .2 + beat, night);
    } else if (type == 9) {
      float dapple = sin(at.x * 5.3 + sin(at.y * 4.1)) * sin(at.y * 6.1 + sin(at.z * 4.7));
      albedo *= 1. + .13 * smoothstep(-.1, .5, dapple);
    } else if (type == 10) {
      vec2 place = vec2((at.x - ${shadowArea.x.toFixed(1)}) / ${shadowArea.width.toFixed(1)},
        (at.z - ${shadowArea.z.toFixed(1)}) / ${shadowArea.depth.toFixed(1)});
      vec2 inner = step(0., place) * step(place, vec2(1.));
      direct = 1. - inner.x * inner.y * texture2D(shadows, place).r;
    } else if (type == 11) {
      float d = length(cell - vec2(.4, .5)) * 2.;
      float grille = 1. - smoothstep(.74, .78, d);
      albedo = mix(albedo, vec3(.1, .11, .12), grille * (.62 + .3 * seam(d * 5., .4)));
    }

    float sun = dot(n, normalize(vec3(-.8, 1., .08))) + .22 * max(0., n.z);
    float lit = smoothstep(-.12, .78, sun) * direct;
    vec3 daylight = mix(vec3(.7, .76, .9), vec3(1.72, 1.58, 1.32), lit);
    daylight *= mix(.74, 1., smoothstep(-1., .1, n.y));
    vec3 moonlight = vec3(.052, .066, .125) * (.7 + .5 * lit);
    if (night > .5)
      for (int i = 0; i < ${lampCount}; i++) {
        vec3 to = lamps[i].xyz - at;
        float d2 = dot(to, to);
        float cone = max(0., dot(n, to) / sqrt(d2) * .85 + .15);
        vec3 hue = lamps[i].w < 0. ? vec3(.62, .84, 1.) : vec3(1., .7, .38);
        moonlight += hue * abs(lamps[i].w) * cone / (4. + d2 * .16) * exp(-d2 * .005);
      }
    vec3 colour = albedo * mix(daylight, moonlight, night) * shade + glow;
    colour += shine * vec3(.05, .07, .09);

    float far = length(cameraPosition - at);
    float height = clamp((at.y - ${ground.toFixed(1)}) / 90., 0., 1.);
    float haze = (1. - exp(-max(0., far - 18.) / 215.)) * mix(1., .78, height);
    vec3 veil = gradient(.01 + height * .06);
    colour = mix(colour, veil * mix(.98, .9, night), haze * mix(.95, .82, night)) +
      glow * haze * .25;
    gl_FragColor = vec4(colour, 1.);
  }
`;

export const createScenery = (
  shared: Record<'time' | 'night', THREE.IUniform>,
  shadows: THREE.Texture,
  lamps: Lamp[]
) =>
  new THREE.ShaderMaterial({
    uniforms: {
      ...shared,
      shadows: { value: shadows },
      lamps: {
        value: Array.from(
          { length: lampCount },
          (_, i) => new THREE.Vector4(...(lamps[i] ?? [0, -900, 0, 0]))
        )
      }
    },
    vertexShader,
    fragmentShader,
    side: THREE.DoubleSide
  });
