import type { RoomNow } from './live-stats';

export const playingWindow = 45_000;

export const playingFor = (until?: number, now = Date.now()) => {
  const remaining = (until ?? 0) - now;
  return Number.isFinite(remaining) && remaining > 0 ? Math.min(remaining, playingWindow) : 0;
};

export const receivedNow = (value: RoomNow, requestedAt: number): RoomNow => {
  const { music } = value;
  if (!music?.playing || music.sentAt === undefined) return value;
  const playingUntil = requestedAt + playingFor(music.playingUntil, music.sentAt);
  return { ...value, music: { ...music, playingUntil } };
};

export const currentNow = (value: RoomNow): RoomNow => {
  const { music } = value;
  if (!music?.playing || playingFor(music.playingUntil)) return value;
  return {
    ...value,
    music: { ...music, playing: false, state: music.played, playingUntil: undefined },
    pending: true
  };
};
