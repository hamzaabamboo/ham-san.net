import * as THREE from 'three';

export const air = `
  uniform float time, night;

  float hash(float n) { return fract(sin(n * 91.3458) * 47453.5453); }
  float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

  vec3 gradient(float up) {
    float h = max(up, 0.);
    vec3 day = mix(vec3(.7, .97, 1.2), vec3(.3, .68, 1.2), smoothstep(0., .3, h));
    day = mix(day, vec3(.14, .45, 1.06), smoothstep(.22, .95, h));
    vec3 dark = mix(vec3(.074, .085, .15), vec3(.02, .034, .085), smoothstep(0., .28, h));
    dark = mix(dark, vec3(.006, .012, .04), smoothstep(.2, .9, h));
    dark += vec3(.075, .04, .02) * exp(-h * 11.);
    return mix(day, dark, night);
  }
`;

const fragmentShader = `
  varying vec3 way;
  ${air}

  float grain(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3. - 2. * f);
    return mix(mix(hash2(i), hash2(i + vec2(1., 0.)), f.x),
      mix(hash2(i + vec2(0., 1.)), hash2(i + 1.), f.x), f.y);
  }

  float wisps(vec2 p) {
    float sum = 0., gain = .5;
    for (int i = 0; i < 4; i++) {
      sum += gain * grain(p);
      p = mat2(1.6, 1.1, -1.1, 1.6) * p + 3.7;
      gain *= .5;
    }
    return sum;
  }

  vec4 cumulus(vec2 p, float count, float seed, float rarity, vec3 sun) {
    float column = floor(p.x);
    vec3 normal = vec3(0.);
    float cover = 0., low = 1.;
    float soft = fwidth(p.y) * 1.5;
    for (int i = -1; i <= 1; i++) {
      float id = mod(column + float(i), count) + seed;
      if (hash(id) < rarity) continue;
      float size = .2 + .24 * hash(id + .37);
      float base = (hash(id + .71) - .5) * .34;
      float middle = column + float(i) + .5 + (hash(id + .13) - .5) * .4;
      for (int k = 0; k < 8; k++) {
        float s = float(k) / 3.5 - 1.;
        float jitter = hash(id * 3.1 + float(k) * 1.7);
        float r = size * (.2 + .3 * (1. - s * s)) * (.72 + .5 * jitter);
        vec2 q = p - vec2(middle + s * size, base + r * .5 + size * .34 * (1. - s * s) * jitter);
        float d = length(q) / r;
        if (d > 1.) continue;
        float height = sqrt(1. - d * d);
        float weight = pow(height * r, 2.5) + .00001;
        normal += vec3(q / r, height) * weight;
        cover = max(cover, 1. - smoothstep(1. - min(.5, soft / r) - .04, 1., d));
        low = min(low, smoothstep(base - .015, base + .035, p.y));
      }
    }
    if (cover <= 0.) return vec4(0.);
    float lit = smoothstep(-.55, .85, dot(normalize(normal), sun));
    vec3 day = mix(vec3(.82, 1., 1.26), vec3(1.95, 1.88, 1.76), lit);
    vec3 dark = mix(vec3(.035, .045, .085), vec3(.1, .115, .18), lit);
    return vec4(mix(day, dark, night), cover * low);
  }

  void main() {
    vec3 dir = normalize(way);
    float around = atan(dir.x, -dir.z) / 6.2831853 + .5;
    float up = asin(clamp(dir.y, -1., 1.));
    vec3 colour = gradient(dir.y);

    vec3 orb = night > .5 ? normalize(vec3(.5, .55, -1.)) : normalize(vec3(-.86, .66, -1.));
    float near = max(0., dot(dir, orb));
    float angle = acos(min(near, 1.));
    if (night > .5) {
      vec2 cell = vec2(around * 190., up * 34.);
      vec2 spot = floor(cell);
      float pick = hash2(spot);
      vec2 at = fract(cell) - .3 - .4 * vec2(hash2(spot + 7.), hash2(spot + 19.));
      float star = step(.86, pick) * (1. - smoothstep(.0, .075, length(at * vec2(cos(up), 1.))));
      colour += star * (pick - .8) * 2.4 * smoothstep(.06, .4, dir.y) * vec3(.8, .88, 1.);
      float disc = 1. - smoothstep(.0245, .0262, angle);
      vec2 face = (dir - orb * near).xy / .026;
      float seas = smoothstep(.42, .66, grain(face * 1.9 + 5.));
      colour = mix(colour, vec3(1.35, 1.28, 1.08) * (1. - .22 * seas), disc);
      colour += vec3(.16, .18, .24) * exp(-angle * 9.) + vec3(.2, .2, .2) * exp(-angle * 45.);
    } else {
      colour += vec3(1., .88, .66) * (.2 * exp(-angle * 4.2) + .55 * exp(-angle * 20.));
      colour = mix(colour, vec3(7., 6.2, 4.6), 1. - smoothstep(.026, .031, angle));
    }

    if (dir.y > .02) {
      vec2 high = dir.xz / (dir.y + .16);
      float veil = wisps(high * vec2(.8, 2.1) + vec2(time * .0035, 0.));
      float amount = smoothstep(.5, .86, veil) * smoothstep(.12, .5, dir.y) * .5;
      colour = mix(colour, mix(vec3(.95, .98, 1.), vec3(.06, .075, .12), night), amount);
    }
    if (up > -.03 && up < 1.1) {
      vec3 sun = normalize(vec3(night > .5 ? .5 : -.6, .72, .42));
      vec4 back = cumulus(
        vec2(around * 30. + time * .0022, (up - .085) * 4.8), 30., 11., .3, sun);
      colour = mix(colour, mix(back.rgb, gradient(0.), .42), back.a * .92);
      vec4 front = cumulus(
        vec2(around * 13. + time * .0032, (up - .34) * 2.1), 13., 57., .28, sun);
      colour = mix(colour, front.rgb, front.a * .97);
    }
    gl_FragColor = vec4(colour, 1.);
  }
`;

export const createSky = (shared: Record<'time' | 'night', THREE.IUniform>) => {
  const material = new THREE.ShaderMaterial({
    uniforms: shared,
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: `
      varying vec3 way;
      void main() {
        way = position;
        gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.);
        gl_Position.z = gl_Position.w * .999999;
      }`,
    fragmentShader
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(10, 24, 16), material);
  dome.name = 'Sky';
  dome.frustumCulled = false;
  dome.renderOrder = 2;
  dome.raycast = () => {};
  return dome;
};
