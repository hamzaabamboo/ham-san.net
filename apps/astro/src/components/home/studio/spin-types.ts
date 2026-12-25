import type * as THREE from 'three';
import type { RoomNow } from '~/utils/live-stats';
import type { RoomEvents, RoomPhoto, RoomProject, RoomShelf } from '~/utils/room-things';
import type { World } from './world';

export type SpinWords = {
  projects: string;
  photos: string;
  photoTag: string;
  allPhotos: string;
  shows: string;
  venues: string;
  next: string;
  favourite: string;
  shelf: string;
  allHobbies: string;
  present: string;
  onX: string;
  openNote: string;
  openJob: string;
  openTicket: string;
};
export type RoomFeed = {
  projects: Promise<RoomProject[] | undefined>;
  photos: Promise<RoomPhoto[] | undefined>;
  events: Promise<RoomEvents | undefined>;
  shelf: Promise<RoomShelf | undefined>;
  now: Promise<RoomNow | undefined>;
  latest: () => Promise<RoomNow | undefined>;
};
export type SpinSite = {
  root: HTMLElement;
  world: World;
  camera: THREE.PerspectiveCamera;
  canvas: HTMLCanvasElement;
  locale: string;
  words: SpinWords;
  names: Record<string, string>;
  mobile: boolean;
  signal: AbortSignal;
  enabled: () => boolean;
  go: (href: string, away: boolean) => void;
  touch: (event: PointerEvent, press: boolean) => boolean;
  redraw: () => void;
  shade: () => void;
};
