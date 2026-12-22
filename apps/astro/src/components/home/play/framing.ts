import * as THREE from 'three';
import { roomRoot } from './stage';
import type { PlayContext, PlayPose } from './types';

export type Area = { left: number; right: number; top: number; bottom: number };

export const fit = (
  aspect: number,
  area: Area,
  width: number,
  height: number,
  distance: number
) => {
  const tall = Math.max(
    height / (area.bottom - area.top),
    width / ((area.right - area.left) * aspect)
  );
  return {
    tall,
    fov: THREE.MathUtils.radToDeg(2 * Math.atan(tall / 2 / distance)),
    x: ((area.left + area.right) / 2 - 0.5) * tall * aspect,
    y: (0.5 - (area.top + area.bottom) / 2) * tall
  };
};

export const openArea = (
  stage: { width: number; height: number },
  header: number,
  hud: { left: number; top: number; width: number; height: number },
  clear = false
): Area => {
  const top = Math.min(0.2, header / stage.height);
  if (hud.width > stage.width * 0.6)
    return { left: 0, right: 1, top, bottom: Math.max(top + 0.25, hud.top / stage.height) };
  const beside = (hud.left + hud.width) / stage.width;
  const tight = clear || hud.height > stage.height * 0.5;
  return { left: tight ? beside : beside * 0.5, right: 1, top, bottom: 1 };
};

type Subject = {
  center: THREE.Vector3;
  direction: THREE.Vector3;
  width: number;
  height: number;
  distance: number;
  aperture?: number;
  clear?: boolean;
};

export const createFraming = (context: PlayContext, subject: Subject) => {
  const { camera, stats } = context;
  const root = roomRoot(stats);
  const hud = stats.closest<HTMLElement>('[data-room-play]');
  const header = root.querySelector<HTMLElement>('.room-header');
  const stage = root.querySelector<HTMLElement>('[data-room-stage]');
  const forward = subject.direction.clone().normalize();
  const right = new THREE.Vector3().crossVectors(forward, camera.up).normalize();
  const up = new THREE.Vector3().crossVectors(right, forward).normalize();
  let goal: Area | undefined;
  let area: Area | undefined;
  let stale = true;
  const measure = () => {
    stale = false;
    if (!stage || !hud) return { left: 0, right: 1, top: 0, bottom: 1 };
    return openArea(
      { width: Math.max(1, stage.clientWidth), height: Math.max(1, stage.clientHeight) },
      header?.offsetHeight ?? 0,
      {
        left: hud.offsetLeft,
        top: hud.offsetTop,
        width: hud.offsetWidth,
        height: hud.offsetHeight
      },
      subject.clear
    );
  };
  const observer = new ResizeObserver(() => {
    stale = true;
  });
  if (stage) observer.observe(stage);
  if (hud) observer.observe(hud);
  const current = () => {
    if (stale || !goal) goal = measure();
    const known = hud?.offsetWidth ? (area ??= { ...goal }) : (area ?? goal);
    return fit(camera.aspect, known, subject.width, subject.height, subject.distance);
  };
  return {
    forward,
    right,
    up,
    subject,
    get pose(): PlayPose {
      const { fov, x, y } = current();
      const lookAt = subject.center.clone().addScaledVector(right, -x).addScaledVector(up, -y);
      return {
        position: lookAt.clone().addScaledVector(forward, -subject.distance),
        lookAt,
        fov,
        aperture: subject.aperture
      };
    },
    tick(dt: number) {
      current();
      if (!area || !goal) return;
      const t = 1 - Math.exp(-7 * dt);
      for (const side of ['left', 'right', 'top', 'bottom'] as const)
        area[side] += (goal[side] - area[side]) * t;
    },
    place(x: number, y: number, depth: number) {
      const { tall } = current();
      const half = (tall / 2) * (depth / subject.distance);
      const { left, right: end, top, bottom } = area ?? goal!;
      return this.pose.position
        .clone()
        .addScaledVector(forward, depth)
        .addScaledVector(right, (THREE.MathUtils.lerp(left, end, x) * 2 - 1) * half * camera.aspect)
        .addScaledVector(up, (1 - THREE.MathUtils.lerp(top, bottom, y) * 2) * half);
    },
    dispose: () => observer.disconnect()
  };
};

export type Framing = ReturnType<typeof createFraming>;
