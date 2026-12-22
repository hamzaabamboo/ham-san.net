import * as THREE from 'three';

const vertexHead = `
  #include <common>
  attribute vec3 glyph;
  varying vec3 point, worldPoint, surface, sight;
  varying vec2 legend;
`;

const vertexBody = `
  vec3 transformed = position + vec3(sign(position.x) * glyph.z, 0., 0.);
  point = transformed;
  legend = glyph.xy;
  worldPoint = (instanceMatrix * vec4(point, 1.)).xyz;
  surface = mat3(instanceMatrix) * normal;
  sight = transpose(mat3(modelMatrix)) * (cameraPosition - (modelMatrix * vec4(worldPoint, 1.)).xyz);
`;

const studio = `
  #include <common>
  varying vec3 point, worldPoint, surface, sight;
  varying vec2 legend;
  uniform sampler2D labels;
  uniform float night, time, pressure, macro;

  const vec3 tungsten = vec3(1., .445, .113);
  const vec3 silver = vec3(.68, .828, 1.);
  const vec3 ice = vec3(.21, .51, 1.);

  float speck(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * .1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }

  float box(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r;
  }

  float line(float d, float width) {
    return 1. - smoothstep(0., width, abs(d));
  }

  float panel(vec3 r, vec2 centre, vec2 span, float falloff) {
    return 1. - smoothstep(0., falloff, box(r.xy - centre, span, .02));
  }

  vec3 lightTent(vec3 r, float blur) {
    float t = sin(time * .52) * .11;
    vec3 c = mix(vec3(.008, .014, .028), vec3(.14, .19, .25), max(r.y, 0.));
    c += silver * panel(r, vec2(.29 + t, .69), vec2(.58, .05), blur) * 3.6;
    c += ice * panel(r, vec2(.12 + t, .53), vec2(.61, .012), blur) * 2.;
    c += silver * panel(r, vec2(.78, .06), vec2(.024, .48), blur) * 2.6;
    c += tungsten * panel(r, vec2(-.75 + t * .3, .31), vec2(.08, .58), blur) * 3.6;
    c += vec3(1., .88, .57) * panel(r, vec2(-.56, .22), vec2(.006, .42), blur) * 4.1;
    c += ice * panel(r, vec2(.28, -.58), vec2(.43, .07), blur) * .88;
    c += tungsten * panel(r, vec2(-.28, -.2), vec2(.5, .02), blur) * 1.6;
    return c;
  }

  float lettering() {
    vec2 cell = legend + clamp(point.xz * 2.56 + .5, .01, .99);
    float ink = texture2D(labels, cell / vec2(16., 6.)).a;
    return ink * step(0., legend.x) * smoothstep(.31, .36, point.y);
  }
`;

const polymer = `
  vec3 closeUp() {
    vec3 v = normalize(sight);
    float pores = speck(floor((point.xz + vec2(.64, .38) * point.y) * 430.)) - .5;
    vec3 n = normalize(surface + vec3(pores * .014, 0., pores * .021));
    vec3 r = reflect(-v, n);
    float top = smoothstep(.31, .36, point.y);
    float edge = pow(1. - max(0., dot(v, n)), 3.);
    float d = length(worldPoint.xz);
    float distanceLight = exp(-max(0., d - .51) * 4.);
    float sheen = pow(max(dot(n, normalize(vec3(.36, .78, -.59))), 0.), 4.);
    float fill = .12 + .88 * smoothstep(-.05, .39, point.y);
    float pool = .35 + .65 * exp(-.36 * length(worldPoint.xz - vec2(1.5, -1.3)));
    vec3 c = mix(vec3(.008, .013, .018), vec3(.015, .017, .026), top);
    c += silver * sheen * .086 + ice * max(0., n.x) * .042;
    c += lightTent(r, .27) * (.018 + edge * .12);
    c *= .83 * pool * fill * (1.06 - .28 * night + pores * .26);
    c += tungsten * distanceLight * (.031 + .25 * max(0., dot(n, normalize(vec3(-worldPoint.x, .25, -worldPoint.z))))) * (1. + pressure * 2.);
    c += mix(vec3(.64, .72, .8), vec3(1., .87, .7), distanceLight) * lettering() * (.28 + .23 * pool);
    return max(vec3(0.), c);
  }
`;

const crystal = `
  float mark(vec2 p) {
    float uprights = box(vec2(abs(p.x) - .075, p.y), vec2(.03, .12), .003);
    float bar = box(p, vec2(.09, .03), .003);
    return min(uprights, bar);
  }

  float finder(vec2 p) {
    if (p.x > 0.) p *= -1.;
    return min(box(p + vec2(.1425, .195), vec2(.0675, .015), .003),
               box(p + vec2(.195, .1425), vec2(.015, .0675), .003));
  }

  vec3 inside(vec3 dir) {
    float travel = max(.0, point.y + .01) / max(.14, -dir.y);
    vec2 p = point.xz + dir.xz * travel;
    vec2 q = abs(mod(p + .398, 1.592) - .796) - .398;
    float rim = box(q, vec2(.356), .088);
    float inset = box(q, vec2(.25), .039);
    float metal = box(q, vec2(.195), .03);
    float glow = line(rim, .008) * 2.2 + line(rim, .026) * .16 + line(rim + .025, .003);
    glow += line(inset, .008) * .61 + line(metal, .018) * .36;
    vec3 c = mix(vec3(.021, .034, .052), vec3(.21, .096, .021), smoothstep(.08, .46, length(q)));
    c += tungsten * glow * (1. + pressure);
    c += tungsten * (1. - smoothstep(.29, .4, abs(q.y))) * line(abs(q.x) - .304, .006) * .9;
    c += lightTent(vec3(normalize(vec2(1., .45) * q + .0001), dir.y), .21) * .06;
    c += silver * pow(max(0., q.x * 2. + .25), 6.) * .23;
    return c;
  }

  vec3 closeUp() {
    vec3 v = normalize(sight);
    vec3 n = normalize(surface);
    vec3 r = reflect(-v, n);
    float facing = max(dot(v, n), 0.);
    float fresnel = .046 + .954 * pow(1. - facing, 4.);
    vec3 ray = refract(-v, n, .672);
    vec3 c = inside(ray);
    c.r = inside(refract(-v, n, .68)).r;
    c.b = inside(refract(-v, n, .659)).b;
    float lid = smoothstep(.92, .995, n.y);
    vec3 reflections = lightTent(r, .042);
    vec3 sky = lightTent(r, .45);
    c = mix(c, c * vec3(.25, .44, .72) + vec3(.008, .014, .025), lid);
    c += ice * max(0., n.x) * .055;
    c += tungsten * (1. - smoothstep(.0, .16, point.y)) * (.75 + pressure);
    c += (sky * .049 + reflections * (.083 + fresnel * 1.45)) * (1. - .94 * lid);
    c += silver * pow(1. - facing, 8.) * 2.5;
    float slope = smoothstep(.02, .09, point.y) * (1. - smoothstep(.25, .337, point.y));
    c += tungsten * slope * pow(1. - abs(n.y), 8.) * .16;
    c += tungsten * line(point.y - .038, .003) * 2.8;
    c += silver * line(point.y - .051, .0015) * .6;
    float outline = box(point.xz, vec2(.334), .064);
    c += lid * line(outline, .003) * (.32 + .24 * sin(point.x * 16.)) * silver;
    float h = mark(point.xz);
    float frame = finder(point.xz);
    float pixel = max(fwidth(h), .0006);
    float bright = 1. + pressure + .055 * sin(time * 1.4);
    c += lid * (vec3(1., .976, .834) * 2.9 * (1. - smoothstep(-pixel, pixel, h))
        + tungsten * 2.45 * (1. - smoothstep(-pixel, pixel, frame))
        + tungsten * exp(-43. * abs(frame)) * .42 + silver * exp(-38. * abs(h)) * .3) * bright;
    return max(vec3(0.), c);
  }
`;

export const createKeyLight = () => {
  const uniforms = {
    time: { value: 0 },
    night: { value: 0 },
    pressure: { value: 0 },
    macro: { value: 1 },
    labels: { value: null as THREE.Texture | null }
  };
  const material = (name: string, look: string) => {
    const surface = new THREE.MeshStandardMaterial({ roughness: 0.44 });
    surface.customProgramCacheKey = () => name;
    surface.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', vertexHead)
        .replace('#include <begin_vertex>', vertexBody);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', studio + look)
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62, .67, .72), lettering() * .85);`
        )
        .replace(
          '#include <opaque_fragment>',
          `#include <opaque_fragment>
          if (macro > 0.) gl_FragColor.rgb = mix(gl_FragColor.rgb, closeUp(), macro);`
        );
    };
    return surface;
  };
  return {
    uniforms,
    keys: material('key-polymer', polymer),
    glass: material('key-crystal', crystal)
  };
};
