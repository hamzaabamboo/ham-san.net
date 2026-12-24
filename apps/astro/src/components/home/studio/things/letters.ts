import * as THREE from 'three';
import { pause } from '../parts';
import type { Model } from '../turn';
import { letterSpots } from './letter-spots';
import { blue, face, sheet, steady, white } from './paper';
import { traceWords } from './trace';

const stagger = 0.045;
const pop = 0.5;

const spring = (t: number) => {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  return 1 - Math.exp(-6.5 * t) * Math.cos(9 * t);
};

const sign = (words: string) => {
  const [tall, inset] = [96, 34];
  const probe = document.createElement('canvas').getContext('2d')!;
  face(probe, 50, 800, 0.02);
  const wide = Math.ceil(probe.measureText(words).width) + inset * 2;
  const map = sheet(wide, tall, (pen) => {
    pen.fillStyle = blue;
    pen.fillRect(0, 0, wide, tall);
    pen.fillStyle = white;
    face(pen, 50, 800, 0.02);
    pen.textBaseline = 'middle';
    pen.fillText(words, inset, tall / 2 + 3);
  });
  const height = 0.085;
  const long = (height * wide) / tall;
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(long, height), steady(map));
  plate.name = 'Page sign';
  return { plate, long, height };
};

export const letters = (
  names: Partial<Record<Model, string>>,
  links: Partial<Record<Model, string>>,
  changed: () => void
) => {
  const ink = new THREE.MeshStandardMaterial({ color: 0x1a140b, roughness: 0.42 });
  const thread = new THREE.MeshStandardMaterial({ color: 0xd9cdb8, roughness: 0.9 });
  const made = new Map<Model, { word: THREE.Group; glyphs: THREE.Group[]; plate?: THREE.Mesh }>();
  const root = new THREE.Group();
  root.name = 'Page names';
  let shown: Model | undefined;
  let age = 0;

  const make = (model: Model) => {
    const spot = letterSpots[model];
    const name = names[model];
    if (!spot || (!name && !links[model])) return undefined;
    const { glyphs, width } = traceWords(name ?? '');
    const scale = width ? Math.min(spot.tall / 0.74, spot.wide / width) : 0;
    const indent = width ? (spot.wide - width * scale) / 2 : 0;
    const word = new THREE.Group();
    word.position.set(...spot.at);
    word.rotation.y = spot.turn;
    const letterGroups = glyphs.map(({ shapes, left }) => {
      const holder = new THREE.Group();
      holder.position.x = indent + left * scale;
      const geometry = new THREE.ExtrudeGeometry(shapes, {
        depth: spot.ceiling ? 0.13 : 0.1,
        bevelEnabled: true,
        bevelThickness: 0.012,
        bevelSize: 0.005,
        bevelSegments: 2,
        curveSegments: 4
      });
      const mesh = new THREE.Mesh(geometry, ink);
      mesh.scale.setScalar(scale);
      mesh.castShadow = mesh.receiveShadow = true;
      holder.add(mesh);
      if (spot.ceiling) {
        geometry.computeBoundingBox();
        const { min, max } = geometry.boundingBox!;
        const long = spot.ceiling - spot.at[1] - max.y * scale;
        for (const share of [0.28, 0.72]) {
          const line = new THREE.Mesh(new THREE.CylinderGeometry(0.0016, 0.0016, long, 6), thread);
          line.position.set(
            THREE.MathUtils.lerp(min.x, max.x, share) * scale,
            max.y * scale + long / 2 - 0.01,
            0.065 * scale
          );
          holder.add(line);
        }
      }
      word.add(holder);
      return holder;
    });
    word.visible = false;
    root.add(word);
    const words = links[model];
    const tag = words ? sign(words) : undefined;
    if (tag) {
      const drop = width ? 0.26 * scale + tag.height * 0.75 : 0;
      tag.plate.position.set(indent + tag.long / 2, -drop, spot.ceiling ? 0.06 : 0.02);
      word.add(tag.plate);
    }
    const entry = { word, glyphs: letterGroups, plate: tag?.plate };
    made.set(model, entry);
    return entry;
  };

  return {
    root,
    async prepare(ready: (group: THREE.Object3D) => Promise<unknown>) {
      for (const model of Object.keys(names) as Model[]) {
        await pause();
        const entry = made.get(model) ?? make(model);
        if (!entry || entry.word.visible) continue;
        await ready(entry.word);
      }
    },
    update(
      model: Model | undefined,
      seconds: number,
      delta: number,
      reduced: boolean,
      signed: boolean
    ) {
      if (model !== shown) {
        shown = model;
        age = 0;
      }
      const active = model && (made.get(model) ?? make(model));
      if (!active) {
        made.forEach(({ word }) => (word.visible = false));
        return false;
      }
      const spot = letterSpots[model]!;
      age += delta;
      const count = active.glyphs.length;
      if (active.plate) active.plate.visible = signed;
      const done = reduced || age > count * stagger + pop + 0.1;
      const calm = Math.exp(-age / 1.8);
      const resting = reduced || age > 9;
      made.forEach(({ word }) => (word.visible = word === active.word));
      active.glyphs.forEach((glyph, i) => {
        const grown = done ? 1 : spring((age - 0.25 - i * stagger) / pop);
        glyph.visible = grown > 0;
        if (spot.ceiling) {
          glyph.position.y = (1 - grown) * 0.9;
          glyph.rotation.y = resting ? 0 : Math.sin(seconds * 1.6 + i * 1.7) * 0.3 * calm;
        } else glyph.scale.set(1, Math.max(0.01, grown), 1);
      });
      if (!done || (spot.ceiling && !resting)) changed();
      return !done;
    }
  };
};
export type Letters = ReturnType<typeof letters>;
