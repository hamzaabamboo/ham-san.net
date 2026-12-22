export type RoomPhase = 'day' | 'night';
export type DartsRing = 'bullseye' | 'outer' | 'single' | 'miss';

export const roomPhaseForTokyoHour = (hour: number, manualPhase?: RoomPhase): RoomPhase =>
  manualPhase ?? (hour < 6 || hour >= 18 ? 'night' : 'day');

export const dartsScoreForRing = (ring: DartsRing) =>
  ({ bullseye: 50, outer: 25, single: 10, miss: 0 })[ring];

export const tokyoTime = (now = Date.now()) =>
  new Date(now + 9 * 3_600_000).toISOString().slice(11, 16);
