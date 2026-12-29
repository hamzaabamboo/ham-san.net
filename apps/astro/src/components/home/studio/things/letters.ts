import * as THREE from 'three';
import { pause } from '../parts';
import type { Model } from '../turn';
import { unify } from '../unify';
import { letterSpots, phoneDesk, phoneShift } from './letter-spots';
import { face, ink as dark, sheet, sky, steady } from './paper';
import { inside, traceWords } from './trace';

const thick = 0.172;
const stagger = 0.045;
const pop = 0.5;
const dip = 0.8;

const spring = (t: number) => {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  return 1 - Math.exp(-6.5 * t) * Math.cos(9 * t);
};

const keyed = (t: number) => (t < 0.2 ? 1 - 3.6 * t : 0.28 + 0.72 * spring((t - 0.2) / 0.8));

const sign = (words: string) => {
  const [tall, inset] = [96, 34];
  const probe = document.createElement('canvas').getContext('2d')!;
  face(probe, 50, 800, 0.02);
  const wide = Math.ceil(probe.measureText(words).width) + inset * 2;
  const map = sheet(wide, tall, (pen) => {
    pen.fillStyle = sky;
    pen.fillRect(0, 0, wide, tall);
    pen.fillStyle = dark;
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

export type Perch = { glyph: THREE.Group; at: THREE.Vector3 };

const standsOn = (shapes: THREE.Shape[], lane: number, scale: number) => {
  const parts = shapes.map((shape) => ({
    edge: shape.getPoints(4),
    holes: shape.holes.map((hole) => hole.getPoints(4))
  }));
  const box = new THREE.Box2().setFromPoints(parts.flatMap(({ edge }) => edge));
  const size = box.getSize(new THREE.Vector2());
  const solid = (spot: THREE.Vector2) =>
    parts.some(
      ({ edge, holes }) => inside(spot, edge) && !holes.some((hole) => inside(spot, hole))
    );
  const at = (across: number, up: number) =>
    new THREE.Vector2(across, up).multiply(size).add(box.min);
  const margin = 0.05 / scale;
  const around = [-margin, margin].flatMap((by) => [
    new THREE.Vector2(by, 0),
    new THREE.Vector2(0, by)
  ]);
  const spots = Array.from({ length: 63 }, (_, i) =>
    at(0.1 + 0.1 * Math.floor(i / 7), 0.14 + 0.12 * (i % 7))
  ).filter((spot) => around.every((by) => solid(spot.clone().add(by))));
  return (size.x * scale > 0.5 ? [0.18, 0.82] : [0.5]).flatMap((part) => {
    const goal = at(part, lane);
    const [best] = spots.sort((a, b) => a.distanceTo(goal) - b.distanceTo(goal));
    return best ? [best.clone()] : [];
  });
};

export const pageNames = (names: Record<string, string>) =>
  [
    {
      heroHome: names.home,
      heroProjects: names.projects,
      heroNotes: names.notes,
      heroHobbies: names.hobbies,
      heroPhotos: names.photos,
      heroAbout: names.about,
      heroContact: names.contact,
      heroTags: names.tags
    },
    {
      heroProjects: names.openProjects,
      heroNotes: names.openNotes,
      heroPhotos: names.openPhotos,
      heroEvents: names.openEvents
    }
  ] as const;

export const letters = (
  names: Partial<Record<Model, string>>,
  links: Partial<Record<Model, string>>,
  changed: () => void
) => {
  const ink = new THREE.MeshStandardMaterial({ color: 0x1a140b, roughness: 0.42 });
  const edge = new THREE.MeshStandardMaterial({ color: 0x46adff, roughness: 0.6 });
  const top = new THREE.MeshStandardMaterial({
    color: 0x74c4ff,
    emissive: 0x3aa6ff,
    emissiveIntensity: 0.3,
    roughness: 0.5
  });
  const side = new THREE.MeshStandardMaterial({
    color: 0x2b95ea,
    emissive: 0x1f86e0,
    emissiveIntensity: 0.28,
    roughness: 0.6
  });
  const laid = new THREE.Matrix4().makeBasis(
    new THREE.Vector3(0, 0, 1),
    new THREE.Vector3(1, 0, 0),
    new THREE.Vector3(0, 1, 0)
  );
  const made = new Map<
    Model,
    {
      word: THREE.Group;
      glyphs: THREE.Group[];
      shapes: THREE.Shape[][];
      stands: Map<string, THREE.Vector2[]>;
      plate?: THREE.Mesh;
      setPortrait?: (phone: boolean) => void;
    }
  >();
  const root = new THREE.Group();
  root.name = 'Page names';
  const label = new THREE.Box3();
  const letter = new THREE.Box3();
  const inverse = new THREE.Matrix4();
  const local = new THREE.Ray();
  let shown: Model | undefined;
  let age = 0;
  let upright = false;
  let typed = 0;
  let ready = document.documentElement.dataset.flow === 'hero';
  const pressed = new Map<THREE.Group, { since: number; deep: number }>();

  const make = (model: Model) => {
    const spot = letterSpots[model];
    const name = names[model];
    if (!spot || (!name && !links[model])) return undefined;
    const { glyphs, width } = traceWords(name ?? '');
    const scale = width ? Math.min(spot.tall / 0.74, spot.wide / width) : 0;
    const indent = width ? (spot.wide - width * scale) / 2 : 0;
    const word = new THREE.Group();
    word.position.set(...spot.at);
    if (spot.flat) word.quaternion.setFromRotationMatrix(laid);
    else word.rotation.y = spot.turn;
    const letterGroups = glyphs.map(({ shapes, left }) => {
      const holder = new THREE.Group();
      holder.position.x = indent + left * scale;
      const geometry = new THREE.ExtrudeGeometry(shapes, {
        depth: spot.flat || spot.floor ? 0.16 : 0.12,
        bevelEnabled: true,
        bevelThickness: 0.012,
        bevelSize: 0.005,
        bevelSegments: 1,
        curveSegments: 4
      });
      const mesh = new THREE.Mesh(geometry, spot.flat ? [top, side] : [ink, edge]);
      unify(mesh);
      mesh.scale.setScalar(scale);
      mesh.castShadow = mesh.receiveShadow = true;
      holder.add(mesh);
      word.add(holder);
      return holder;
    });
    word.visible = false;
    root.add(word);
    const words = links[model];
    const tag = words ? sign(words) : undefined;
    let setPortrait: ((phone: boolean) => void) | undefined;
    if (tag) {
      const drop = width ? 0.2 * scale + tag.height * 0.75 : 0;
      if (spot.floor) tag.plate.position.set(indent + tag.long / 2, tag.height / 2, 0.36);
      else tag.plate.position.set(indent + tag.long / 2, -drop, spot.sign ?? 0.02);
      const portraitLayout =
        model === 'heroProjects'
          ? phoneDesk
          : model === 'heroPhotos'
            ? { at: spot.at, scale: 1, signScale: 2.8, gap: 0.025 }
            : undefined;
      if (portraitLayout) {
        const origin = tag.plate.position.clone();
        const margin = (portraitLayout.signScale - 1) / 2;
        const offset = new THREE.Vector3(
          model === 'heroPhotos' ? (spot.wide - tag.long) / 2 - indent : tag.long * margin,
          -tag.height * margin - portraitLayout.gap,
          0
        );
        let portrait = false;
        setPortrait = (phone) => {
          if (portrait === phone) return;
          portrait = phone;
          word.position.fromArray(phone ? portraitLayout.at : spot.at);
          word.scale.setScalar(phone ? portraitLayout.scale : 1);
          tag.plate.position.copy(origin);
          if (phone) tag.plate.position.add(offset);
          tag.plate.scale.setScalar(phone ? portraitLayout.signScale : 1);
        };
      }
      word.add(tag.plate);
    }
    const entry = {
      word,
      glyphs: letterGroups,
      shapes: glyphs.map(({ shapes }) => shapes),
      stands: new Map<string, THREE.Vector2[]>(),
      setPortrait,
      plate: tag?.plate
    };
    made.set(model, entry);
    return entry;
  };

  return {
    root,
    get grounded() {
      return Boolean(made.get('heroHome')?.word.visible);
    },
    stand(tall: boolean, act: number) {
      upright = tall;
      if (typed !== act) changed();
      typed = act;
    },
    hits(ray: THREE.Raycaster) {
      const active = shown && made.get(shown);
      if (!active?.word.visible) return false;
      if (active.plate?.visible && ray.intersectObject(active.plate, false).length) return true;
      label.makeEmpty();
      for (const glyph of active.glyphs) {
        if (!glyph.visible) continue;
        const mesh = glyph.children[0] as THREE.Mesh;
        if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
        letter
          .copy(mesh.geometry.boundingBox!)
          .applyMatrix4(mesh.matrix)
          .applyMatrix4(glyph.matrix);
        label.union(letter);
      }
      if (label.isEmpty()) return false;
      inverse.copy(active.word.matrixWorld).invert();
      return local.copy(ray.ray).applyMatrix4(inverse).intersectsBox(label);
    },
    under(ray: THREE.Raycaster) {
      const home = made.get('heroHome');
      if (!home?.word.visible) return;
      return home.glyphs.find((glyph) => glyph.visible && ray.intersectObject(glyph, true).length);
    },
    perches(lane: number): Perch[] {
      const entry = made.get('heroHome');
      if (!entry?.word.visible) return [];
      const { x, y, z } = entry.word.position;
      return entry.glyphs.flatMap((glyph, i) => {
        const { scale } = glyph.children[0];
        const known = entry.stands.get(`${i} ${lane}`) ?? standsOn(entry.shapes[i], lane, scale.x);
        entry.stands.set(`${i} ${lane}`, known);
        return known.map((spot) => ({
          glyph,
          at: new THREE.Vector3(
            x + spot.y * scale.x,
            y + thick * scale.x,
            z + glyph.position.x + spot.x * scale.x
          )
        }));
      });
    },
    press(glyph: THREE.Group, deep = 1) {
      pressed.set(glyph, { since: 0, deep });
      changed();
    },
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
      delta: number,
      reduced: boolean,
      signed: boolean,
      outside: boolean
    ) {
      if (model !== shown) {
        shown = model;
        age = ready && model === 'heroHome' ? 9 : 0;
        ready = false;
      }
      const active = model && (made.get(model) ?? make(model));
      if (!active) {
        made.forEach(({ word }, name) => {
          word.visible &&= outside && Boolean(letterSpots[name]?.flat);
        });
        return false;
      }
      const spot = letterSpots[model]!;
      age += delta;
      const count = active.glyphs.length;
      if (active.plate) active.plate.visible = signed;
      active.setPortrait?.(upright && signed);
      if (spot.flat) active.word.position.z = spot.at[2] + (upright ? phoneShift : 0);
      pressed.forEach((push, glyph) => {
        if (reduced || push.since > dip) pressed.delete(glyph);
        else push.since += delta;
      });
      const done = (reduced || age > count * stagger + pop + 0.1) && !pressed.size;
      made.forEach(({ word }) => (word.visible = word === active.word));
      active.glyphs.forEach((glyph, i) => {
        const grown = done ? 1 : spring((age - 0.25 - i * stagger) / pop);
        glyph.visible = grown > 0;
        if (spot.flat) {
          const push = pressed.get(glyph);
          const struck = THREE.MathUtils.clamp((typed - 0.06 - i * 0.26) / 0.34, 0, 1);
          const pushed = 1 - 0.74 * Math.sin(Math.PI * struck);
          const squash = push ? 1 - (1 - keyed(push.since / dip)) * push.deep : pushed;
          glyph.scale.z = Math.max(0.01, grown * squash);
        } else {
          const away = spot.floor
            ? THREE.MathUtils.smootherstep(typed, 0.09 + i * 0.006, 0.14 + i * 0.006)
            : 0;
          glyph.scale.set(1, Math.max(0.01, grown * (1 - away)), 1);
          glyph.visible &&= away < 1;
        }
      });
      if (!done) changed();
      return !done;
    }
  };
};
export type Letters = ReturnType<typeof letters>;
