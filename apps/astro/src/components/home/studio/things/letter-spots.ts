import type { Model } from '../turn';

export type Spot = {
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
  heroTags: { at: [1.3, 1, -0.75], turn: -quarter, tall: 0.42, wide: 1.2, ceiling: 2.34 },
  heroHobbies: { at: [1.14, 0.98, -1.5], turn: -0.78, tall: 0.34, wide: 1.25, ceiling: 2.34 },
  heroPhotos: { at: [2.74, 1.26, 1.735], turn: quarter * 2, tall: 0.32, wide: 1.2 },
  heroAbout: { at: [-1.56, 1.38, -1.42], turn: -0.2, tall: 0.4, wide: 1.5, ceiling: 2.34 },
  heroContact: { at: [-1.79, 1.2, 1.34], turn: quarter, tall: 0.32, wide: 1.1 },
  heroEvents: { at: [3.17, 1.42, 0.84], turn: -quarter, tall: 0, wide: 0.5 }
};

export const middleOf = (model: Model): [number, number] | undefined => {
  const spot = letterSpots[model];
  if (!spot) return undefined;
  const half = spot.wide / 2;
  return [spot.at[0] + Math.cos(spot.turn) * half, spot.at[2] - Math.sin(spot.turn) * half];
};
