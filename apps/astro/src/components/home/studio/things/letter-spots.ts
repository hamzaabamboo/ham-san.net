import type { Model } from '../turn';

export type Spot = {
  at: [number, number, number];
  turn: number;
  tall: number;
  wide: number;
  floor?: boolean;
  sign?: number;
  flat?: boolean;
};

const quarter = Math.PI / 2;
export const phoneShift = 1.5;
export const phoneDesk = {
  at: [-1.79, 1.96, 0.78] as const,
  scale: 0.815,
  signScale: 2.4,
  gap: 0.033
};

export const letterSpots: Partial<Record<Model, Spot>> = {
  heroHome: { at: [-3.16, -0.17, -2.2], turn: 0, tall: 1.6, wide: 3.05, flat: true },
  heroProjects: { at: [-1.79, 1.44, 1.66], turn: quarter, tall: 0.4, wide: 1.36 },
  heroNotes: { at: [1.68, 0.902, -1.885], turn: 0, tall: 0.37, wide: 0.86, sign: 0.092 },
  heroTags: { at: [1.2, 0, -0.62], turn: -quarter, tall: 0.46, wide: 1.2, floor: true },
  heroHobbies: { at: [0.32, 0, -1.22], turn: -0.5, tall: 0.46, wide: 1.28, floor: true },
  heroPhotos: { at: [2.42, 0.62, 1.735], turn: quarter * 2, tall: 0.2, wide: 0.98 },
  heroAbout: { at: [-0.5, 0, -0.5], turn: -0.3, tall: 0.4, wide: 1.4, floor: true },
  heroContact: { at: [-1.79, 1.2, 1.43], turn: quarter, tall: 0.32, wide: 1.1 },
  heroEvents: { at: [3.17, 1.42, 0.84], turn: -quarter, tall: 0, wide: 0.5 }
};

export const middleOf = (model: Model): [number, number] | undefined => {
  const spot = letterSpots[model];
  if (!spot || spot.flat) return undefined;
  const half = spot.wide / 2;
  return [spot.at[0] + Math.cos(spot.turn) * half, spot.at[2] - Math.sin(spot.turn) * half];
};

export const places: Partial<Record<Model, string>> = {
  heroProjects: 'projects',
  heroNow: 'projects',
  heroNotes: 'notes',
  heroHobbies: 'hobbies',
  heroEvents: 'events',
  heroPhotos: 'hobbies/photography'
};
