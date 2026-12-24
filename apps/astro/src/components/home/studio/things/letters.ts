import * as THREE from 'three';
import { pause } from '../parts';
import type { Model } from '../turn';
import { traceWords } from './trace';

type Spot = {
  at: [number, number, number];
  turn: number;
  tall: number;
  wide: number;
  ceiling?: number;
};

const quarter = Math.PI / 2;
export const letterSpots: Partial<Record<Model, Spot>> = {
  heroProjects: { at: [-1.79, 1.44, 1.66], turn: quarter, tall: 0.4, wide: 1.36 },
  heroNotes: { at: [1.12, 1.42, -1.42], turn: -0.95, tall: 0.42, wide: 1.2, ceiling: 2.34 },
  heroHobbies: { at: [1.14, 0.98, -1.5], turn: -0.78, tall: 0.34, wide: 1.25, ceiling: 2.34 },
  heroPhotos: { at: [2.74, 1.26, 1.735], turn: quarter * 2, tall: 0.32, wide: 1.2 },
  heroAbout: { at: [-1.56, 1.38, -1.42], turn: -0.2, tall: 0.4, wide: 1.5, ceiling: 2.34 },
  heroContact: { at: [-1.79, 1.2, 1.24], turn: quarter, tall: 0.32, wide: 1.1 },
  heroTags: { at: [1.12, 1.42, -1.42], turn: -0.95, tall: 0.42, wide: 1.2, ceiling: 2.34 }
};

const stagger = 0.045;
const pop = 0.5;

const spring = (t: number) => {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  return 1 - Math.exp(-6.5 * t) * Math.cos(9 * t);
};

export const letters = (names: Partial<Record<Model, string>>, changed: () => void) => {
  const ink = new THREE.MeshStandardMaterial({ color: 0x1a140b, roughness: 0.42 });
  const thread = new THREE.MeshStandardMaterial({ color: 0xd9cdb8, roughness: 0.9 });
  const made = new Map<Model, { word: THREE.Group; glyphs: THREE.Group[] }>();
  const root = new THREE.Group();
  root.name = 'Page names';
  let shown: Model | undefined;
  let age = 0;

  const make = (model: Model) => {
    const spot = letterSpots[model];
    const name = names[model];
    if (!spot || !name) return undefined;
    const { glyphs, width } = traceWords(name);
    const scale = Math.min(spot.tall / 0.74, spot.wide / width);
    const word = new THREE.Group();
    word.position.set(...spot.at);
    word.rotation.y = spot.turn;
    const letterGroups = glyphs.map(({ shapes, left }) => {
      const holder = new THREE.Group();
      holder.position.x = left * scale;
      const geometry = new THREE.ExtrudeGeometry(shapes, {
        depth: spot.ceiling ? 0.13 : 0.1,
        bevelEnabled: true,
        bevelThickness: 0.012,
        bevelSize: 0.008,
        bevelOffset: -0.008,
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
    const entry = { word, glyphs: letterGroups };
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
    update(model: Model | undefined, seconds: number, delta: number, reduced: boolean) {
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
      const done = reduced || age > count * stagger + pop + 0.1;
      const calm = Math.exp(-age / 1.8);
      const resting = reduced || age > 9;
      made.forEach(({ word }) => (word.visible = word === active.word));
      active.glyphs.forEach((glyph, i) => {
        const grown = done ? 1 : spring((age - 0.25 - i * stagger) / pop);
        if (spot.ceiling) {
          glyph.position.y = (1 - grown) * 0.9;
          glyph.rotation.y = resting ? 0 : Math.sin(seconds * 1.6 + i * 1.7) * 0.3 * calm;
        } else glyph.scale.set(1, Math.max(0.001, grown), 1);
      });
      if (!done || (spot.ceiling && !resting)) changed();
      return !done;
    }
  };
};
export type Letters = ReturnType<typeof letters>;
