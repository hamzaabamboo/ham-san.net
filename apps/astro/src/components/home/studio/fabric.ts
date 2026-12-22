import * as THREE from 'three';
import { coarse } from './workings';

type Region = [number, number, number, number];

export const fabrics = {
  tartan: [0, 0, 256, 384],
  coral: [256, 0, 256, 384],
  petals: [512, 0, 256, 384],
  happi: [768, 0, 256, 384],
  encore: [0, 384, 256, 384],
  waves: [256, 384, 256, 384],
  burst: [512, 384, 256, 384],
  skyline: [768, 384, 256, 384],
  plain: [0, 768, 256, 256],
  rib: [256, 768, 256, 256],
  twill: [512, 768, 256, 256],
  stripe: [768, 768, 256, 256]
} satisfies Record<string, Region>;

export type Fabric = keyof typeof fabrics;
type Brush = CanvasRenderingContext2D;

const dice = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

const flower = (paint: Brush, x: number, y: number, r: number, tint: string, heart: string) => {
  paint.fillStyle = tint;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + x;
    paint.beginPath();
    paint.ellipse(
      x + Math.cos(a) * r * 0.55,
      y + Math.sin(a) * r * 0.55,
      r * 0.5,
      r * 0.36,
      a,
      0,
      7
    );
    paint.fill();
  }
  paint.fillStyle = heart;
  paint.beginPath();
  paint.arc(x, y, r * 0.2, 0, 7);
  paint.fill();
};

const garden = (paint: Brush, ground: string, tints: string[], count: number, size: number) => {
  paint.fillStyle = ground;
  paint.fillRect(0, 0, 256, 384);
  const roll = dice(count * 31);
  for (let i = 0; i < count; i++) {
    const spot = [roll() * 256, ((i + roll()) / count) * 384];
    flower(
      paint,
      spot[0],
      spot[1],
      size * (0.6 + roll() * 0.7),
      tints[i % tints.length],
      '#f0c25a'
    );
  }
};

const bars = (paint: Brush, x: number, y: number, rows: number, tint: string) => {
  paint.fillStyle = tint;
  for (let i = 0; i < rows; i++) {
    const wide = 34 + ((i * 37) % 41);
    paint.beginPath();
    paint.roundRect(x - wide / 2, y + i * 11, wide, 4.5, 2.2);
    paint.fill();
  }
};

const paints: Record<Fabric, (paint: Brush) => void> = {
  tartan(paint) {
    paint.fillStyle = '#8a333c';
    paint.fillRect(0, 0, 256, 384);
    const bands: [number, number, string][] = [
      [0, 26, 'rgba(24,34,74,.72)'],
      [34, 5, 'rgba(240,236,226,.7)'],
      [48, 9, 'rgba(24,34,74,.55)']
    ];
    for (const [at, wide, tint] of bands) {
      paint.fillStyle = tint;
      for (let k = 0; k < 7; k++) {
        paint.fillRect(k * 64 + at - 20, 0, wide, 384);
        paint.fillRect(0, k * 64 + at, 256, wide);
      }
    }
  },
  coral: (paint) => garden(paint, '#cf7a68', ['#f6ecdf', '#eab9ab', '#f6ecdf', '#b4585a'], 34, 25),
  petals: (paint) => garden(paint, '#20222b', ['#efe6da', '#d98a94', '#7f9bb5'], 46, 15),
  happi(paint) {
    paint.fillStyle = '#34486e';
    paint.fillRect(0, 0, 256, 384);
    paint.strokeStyle = '#eef1ee';
    paint.lineWidth = 5;
    for (let row = 0; row < 4; row++)
      for (let k = -1; k < 6; k++)
        for (const r of [24, 15, 6]) {
          paint.beginPath();
          paint.arc(k * 52 + (row % 2) * 26, 384 - row * 18, r, Math.PI, 0);
          paint.fillStyle = '#34486e';
          paint.fill();
          paint.stroke();
        }
    paint.fillStyle = '#eef1ee';
    paint.beginPath();
    paint.arc(128, 142, 52, 0, 7);
    paint.fill();
    paint.fillStyle = '#c8433c';
    paint.beginPath();
    paint.arc(128, 142, 40, 0, 7);
    paint.fill();
    flower(paint, 128, 142, 32, '#eef1ee', '#f0c25a');
  },
  encore(paint) {
    paint.fillStyle = '#202125';
    paint.fillRect(0, 0, 256, 384);
    for (const [r, tint] of [
      [58, '#eda531'],
      [46, '#e4683c'],
      [33, '#c33a55'],
      [19, '#f6e6c6']
    ] as [number, string][]) {
      paint.fillStyle = tint;
      paint.beginPath();
      paint.arc(128, 132, r, Math.PI, 0);
      paint.fill();
    }
    paint.fillStyle = '#f6e6c6';
    for (let i = 0; i < 5; i++) paint.fillRect(70 + i * 3, 138 + i * 9, 116 - i * 6, 5 - i * 0.6);
    bars(paint, 128, 196, 7, '#bfb8aa');
  },
  waves(paint) {
    paint.fillStyle = '#f0ede6';
    paint.fillRect(0, 0, 256, 384);
    paint.save();
    paint.beginPath();
    paint.roundRect(64, 76, 128, 128, 10);
    paint.clip();
    paint.fillStyle = '#f3b8c0';
    paint.fillRect(0, 0, 256, 384);
    ['#5ab6b4', '#2f6f95', '#f0c25a', '#e5705f'].forEach((tint, i) => {
      paint.fillStyle = tint;
      paint.beginPath();
      paint.moveTo(40, 300);
      for (let x = 40; x < 220; x += 6)
        paint.lineTo(x, 112 + i * 24 + 12 * Math.sin(x / 19 + i * 1.7));
      paint.lineTo(220, 300);
      paint.fill();
    });
    paint.restore();
    bars(paint, 128, 218, 2, '#2f6f95');
  },
  burst(paint) {
    paint.fillStyle = '#625a7c';
    paint.fillRect(0, 0, 256, 384);
    paint.translate(128, 138);
    for (let i = 0; i < 20; i++) {
      paint.rotate(Math.PI / 10);
      paint.fillStyle = i % 2 ? '#f3d06b' : '#f2a7bd';
      paint.beginPath();
      paint.moveTo(16, -4);
      paint.lineTo(i % 2 ? 62 : 48, 0);
      paint.lineTo(16, 4);
      paint.fill();
    }
    paint.fillStyle = '#f6eede';
    paint.beginPath();
    paint.arc(0, 0, 13, 0, 7);
    paint.fill();
    bars(paint, 0, 74, 3, '#f6eede');
  },
  skyline(paint) {
    paint.fillStyle = '#c99a45';
    paint.fillRect(0, 0, 256, 384);
    paint.fillStyle = '#26324e';
    [40, 66, 52, 88, 60, 74, 44].forEach((tall, i) =>
      paint.fillRect(58 + i * 20, 190 - tall, 17, tall)
    );
    paint.beginPath();
    paint.arc(168, 92, 15, 0, 7);
    paint.fill();
    paint.fillRect(58, 196, 137, 5);
  },
  plain(paint) {
    paint.fillStyle = '#fff';
    paint.fillRect(0, 0, 256, 256);
    const roll = dice(77);
    for (let i = 0; i < 1500; i++) {
      paint.fillStyle = `rgba(0,0,0,${0.015 + roll() * 0.035})`;
      paint.fillRect(roll() * 256, roll() * 256, 1.5, 3 + roll() * 9);
    }
  },
  rib(paint) {
    for (let x = 0; x < 256; x += 8) {
      const ridge = paint.createLinearGradient(x, 0, x + 8, 0);
      ridge.addColorStop(0, '#b9b9b9');
      ridge.addColorStop(0.5, '#fff');
      ridge.addColorStop(1, '#b9b9b9');
      paint.fillStyle = ridge;
      paint.fillRect(x, 0, 8, 256);
    }
  },
  twill(paint) {
    paint.fillStyle = '#fff';
    paint.fillRect(0, 0, 256, 256);
    paint.strokeStyle = 'rgba(0,0,0,.09)';
    paint.lineWidth = 4;
    for (let x = -256; x < 256; x += 11) {
      paint.beginPath();
      paint.moveTo(x, 256);
      paint.lineTo(x + 256, 0);
      paint.stroke();
    }
  },
  stripe(paint) {
    paint.fillStyle = '#f1ece0';
    paint.fillRect(0, 0, 256, 256);
    paint.fillStyle = '#2c3d5e';
    for (let y = 40; y < 256; y += 19) paint.fillRect(0, y, 256, 7);
  }
};

export const fabricAtlas = () => {
  const size = coarse() ? 512 : 1024;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const paint = canvas.getContext('2d');
  if (paint)
    for (const name of Object.keys(fabrics) as Fabric[]) {
      const [x, y, width, height] = fabrics[name];
      paint.setTransform(size / 1024, 0, 0, size / 1024, 0, 0);
      paint.save();
      paint.translate(x, y);
      paint.beginPath();
      paint.rect(0, 0, width, height);
      paint.clip();
      paints[name](paint);
      paint.restore();
    }
  const atlas = new THREE.CanvasTexture(canvas);
  atlas.colorSpace = THREE.SRGBColorSpace;
  atlas.anisotropy = 8;
  return atlas;
};

export const onFabric = (name: Fabric, across: number, down: number): [number, number] => {
  const [x, y, width, height] = fabrics[name];
  const inside = (n: number) => THREE.MathUtils.clamp(n, 0.035, 0.965);
  return [(x + inside(across) * width) / 1024, 1 - (y + inside(down) * height) / 1024];
};

export type Lamp = { glow: { value: number }; sway: { value: THREE.Vector2 } };

export const underLamp = <M extends THREE.MeshStandardMaterial>(
  material: M,
  lamp: Lamp,
  hangs = false
) => {
  material.defines = { ...material.defines, ...(hangs && { HANGS: '' }) };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, lamp);
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 spot, facing;
        #ifdef HANGS
          attribute vec2 hang;
          uniform vec2 sway;
        #endif`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        #ifdef HANGS
          float drift = hang.x * dot(sway, vec2(cos(hang.y), sin(hang.y)));
          transformed.x += drift;
          transformed.z += .3 * drift;
        #endif
        spot = transformed;
        facing = normal;`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 spot, facing;
        uniform float glow;`
      )
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
        vec3 ray = vec3(clamp(spot.x, 1.55, 3.08), 2.1, 1.84) - spot;
        float gap = length(ray);
        float square = dot(normalize(facing) * (gl_FrontFacing ? 1. : -1.), ray / gap);
        reflectedLight.directDiffuse += diffuseColor.rgb * vec3(1., .86, .68) *
          glow * (.3 + .7 * max(0., square)) / (.55 + gap * gap);`
      );
  };
  return material;
};
