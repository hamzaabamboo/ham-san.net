import * as THREE from 'three';

export const { clamp, lerp, smootherstep, degToRad, radToDeg } = THREE.MathUtils;
export const ink = '#17130a';
export const orange = '#ffb063';
export const blue = '#2f5bb7';
export const cream = '#fff4e2';
export const white = '#fffdf8';
const faces =
  "Manrope, 'Hiragino Sans', 'Yu Gothic', 'Noto Sans CJK JP', 'Noto Sans Thai', sans-serif";

export type Pen = CanvasRenderingContext2D;
export type Cell = { width: number; height: number; draw: (pen: Pen) => void };
export type Rect = [number, number, number, number];
export type Card = {
  key: string;
  map: THREE.Texture;
  width: number;
  height: number;
  thick: number;
  from: THREE.Matrix4;
  href: string;
  away: boolean;
  hide: (on: boolean) => void;
};

export const face = (pen: Pen, size: number, weight = 800, tight = 0) => {
  pen.font = `${weight} ${size}px ${faces}`;
  pen.letterSpacing = `${-size * tight}px`;
};

export const readyFaces = () =>
  Promise.all([500, 700, 800].map((weight) => document.fonts.load(`${weight} 20px Manrope`))).catch(
    () => []
  );

export const dice = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const overshoot = (t: number) => (t >= 1 ? 1 : 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2);

export const toward = (value: number, on: boolean, delta: number, time: number) =>
  clamp(value + (on ? delta / time : -delta / (time * 0.6)), 0, 1);

const texture = (canvas: HTMLCanvasElement) => {
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 16;
  return map;
};

export const sheet = (width: number, height: number, draw: (pen: Pen) => void) => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const pen = canvas.getContext('2d')!;
  pen.imageSmoothingQuality = 'high';
  draw(pen);
  return texture(canvas);
};

const inside = (pen: Pen, [x, y]: number[], { width, height, draw }: Cell) => {
  pen.save();
  pen.translate(x, y);
  pen.beginPath();
  pen.rect(0, 0, width, height);
  pen.clip();
  draw(pen);
  pen.restore();
};

export const atlas = async (cells: Cell[], width: number, rest?: () => Promise<void>) => {
  const order = cells.map((_, i) => i).sort((a, b) => cells[b].height - cells[a].height);
  const at: [number, number][] = [];
  let [x, y, tall] = [0, 0, 0];
  for (const i of order) {
    const cell = cells[i];
    if (x + cell.width > width) [x, y, tall] = [0, y + tall + 2, 0];
    at[i] = [x, y];
    x += cell.width + 2;
    tall = Math.max(tall, cell.height);
  }
  const height = y + tall;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const pen = canvas.getContext('2d')!;
  pen.imageSmoothingQuality = 'high';
  for (const [i, cell] of cells.entries()) {
    inside(pen, at[i], cell);
    await rest?.();
  }
  const rects = cells.map(
    (cell, i): Rect => [
      (at[i][0] + 0.5) / width,
      1 - (at[i][1] + cell.height - 0.5) / height,
      (at[i][0] + cell.width - 0.5) / width,
      1 - (at[i][1] + 0.5) / height
    ]
  );
  return { map: texture(canvas), rects };
};

export const printed = (map: THREE.Texture, rects: Rect[], floor = false) => {
  const geometry = new THREE.PlaneGeometry(1, 1);
  if (floor) geometry.rotateX(-Math.PI / 2);
  geometry.setAttribute(
    'rect',
    new THREE.InstancedBufferAttribute(new Float32Array(rects.flat()), 4)
  );
  const look = new THREE.MeshStandardMaterial({
    map,
    roughness: 0.72,
    side: THREE.DoubleSide,
    emissive: 0xffffff,
    emissiveMap: map,
    emissiveIntensity: 0.2
  });
  look.onBeforeCompile = (shader) => {
    shader.vertexShader = `attribute vec4 rect;\n${shader.vertexShader}`.replace(
      '#include <uv_vertex>',
      '#include <uv_vertex>\nvMapUv = mix(rect.xy, rect.zw, uv);\nvEmissiveMapUv = vMapUv;'
    );
  };
  look.customProgramCacheKey = () => 'printed';
  const mesh = new THREE.InstancedMesh(geometry, look, rects.length);
  mesh.frustumCulled = false;
  mesh.receiveShadow = true;
  return mesh;
};

export const plain = (map: THREE.Texture) =>
  new THREE.MeshStandardMaterial({ map, roughness: 0.7, side: THREE.DoubleSide });

export const lightLevel = { value: 0.78 };
export const steady = (map: THREE.Texture) =>
  new THREE.ShaderMaterial({
    name: 'steady',
    uniforms: { map: { value: map }, level: lightLevel },
    side: THREE.DoubleSide,
    vertexShader: `
      varying vec2 at;
      void main() {
        at = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      uniform sampler2D map;
      uniform float level;
      varying vec2 at;
      void main() {
        vec3 c = pow(texture2D(map, at).rgb, vec3(.4545));
        c = clamp(mix(vec3(dot(c, vec3(.299, .587, .114))), c, .885), 0., 1.);
        vec3 y = min(pow(c, vec3(2.0756)), .955);
        vec3 a = 2.43 * y - 2.51;
        vec3 b = .59 * y - .03;
        gl_FragColor = vec4((-b - sqrt(max(b * b - .56 * a * y, 0.))) / (2. * a) / level, 1.);
      }`
  });

const words = 'Segmenter' in Intl ? new Intl.Segmenter('th', { granularity: 'word' }) : undefined;
const pieces = (text: string) => {
  const parts: string[] = [];
  const segments = words
    ? Array.from(words.segment(text), ({ segment }) => segment)
    : text.split(/(?<=\s)/);
  for (const segment of segments) {
    if (parts.length && /^[\s\p{P}\p{M}ๆฯー]+$/u.test(segment) && !/^[(「『“‘【]/.test(segment))
      parts[parts.length - 1] += segment;
    else parts.push(segment);
  }
  return parts;
};

export const wrap = (pen: Pen, text: string, width: number, most: number) => {
  const out: string[] = [];
  let line = '';
  for (const part of pieces(text)) {
    if (line && pen.measureText((line + part).trimEnd()).width > width) {
      out.push(line.trimEnd());
      line = '';
      if (out.length === most) {
        out[most - 1] = `${out[most - 1].slice(0, -1).trimEnd()}…`;
        return out;
      }
    }
    line += part;
  }
  if (line) out.push(line.trimEnd());
  return out;
};

export const fitted = (
  pen: Pen,
  text: string,
  { width, height, from, to, tight = 0.02, leading = 1.1 }: Record<string, number>
) => {
  let size = from;
  let rows: string[];
  do {
    face(pen, size, 800, tight);
    rows = wrap(pen, text, width, 40);
    if (
      rows.length * size * leading <= height &&
      rows.every((row) => pen.measureText(row).width <= width * 1.01)
    )
      break;
    size *= 0.94;
  } while (size > to);
  const most = Math.max(1, Math.floor(height / (size * leading)));
  if (rows.length > most) rows = wrap(pen, text, width, most);
  return { rows, size, step: size * leading };
};

const pictureTimeout = 15_000;
export const fetchPicture = async (src: string, signal: AbortSignal) => {
  const late = AbortSignal.timeout(pictureTimeout);
  const response = await fetch(src, {
    mode: 'cors',
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    signal: 'any' in AbortSignal ? AbortSignal.any([signal, late]) : signal
  });
  if (!response.ok) throw new Error(`Picture answered ${response.status}`);
  return createImageBitmap(await response.blob());
};
