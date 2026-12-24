import type * as THREE from 'three';
import type { PlayCopy } from './copy';

export const playIds = [
  'darts',
  'rubik',
  'piano',
  'typing',
  'yoyo',
  'penlight',
  'cardistry',
  'penspinning',
  'kendama',
  'juggling',
  'photos',
  'dog',
  'namecard',
  'itabag',
  'photobag',
  'cheerfan'
] as const;

export type PlayId = (typeof playIds)[number];

export type PlayPose = {
  position: THREE.Vector3;
  lookAt: THREE.Vector3;
  fov?: number;
  aperture?: number;
  dim?: number;
};

export type PlayContext = {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  room: THREE.Object3D;
  stats: HTMLElement;
  controls: HTMLElement;
  copy: PlayCopy;
  later: (step: (delta: number) => boolean) => void;
};

export type PlaySession = {
  readonly pose: PlayPose;
  readonly cursor?: string;
  readonly casts?: boolean;
  readonly eager?: boolean;
  readonly page?: string;
  intro: string;
  update: (dt: number) => void;
  pointerDown: (ndc: THREE.Vector2) => void;
  pointerMove: (ndc: THREE.Vector2) => void;
  pointerUp: (ndc: THREE.Vector2) => void;
  keyDown: (event: KeyboardEvent) => boolean;
  keyUp: (event: KeyboardEvent) => boolean;
  dispose: () => void;
  drawn?: (canvas: HTMLCanvasElement) => void;
  probe?: () => unknown;
};
