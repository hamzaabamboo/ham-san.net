import type { Tutorial } from './types';

export const yt = (
  id: string,
  by: string,
  title: string,
  seconds: number,
  show?: [number, number]
): Tutorial => ({ url: `https://www.youtube.com/watch?v=${id}`, by, title, seconds, show });
export const sweets = (id: string, title: string, seconds: number, show?: [number, number]) =>
  yt(id, 'Sweets Kendamas', title, seconds, show);
