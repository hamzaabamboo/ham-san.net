import type { Tutorial } from './types';

export const yt = (
  id: string,
  by: string,
  title: string,
  seconds: number,
  show?: [number, number]
): Tutorial => ({ url: `https://www.youtube.com/watch?v=${id}`, by, title, seconds, show });
export const stock = (id: string, title: string, seconds: number, show?: [number, number]) =>
  yt(id, 'Pen Stock', title, seconds, show);
export const ja = (
  id: string,
  by: string,
  title: string,
  seconds: number,
  show?: [number, number]
): Tutorial => ({ ...yt(id, by, title, seconds, show), lang: 'ja' });
export const kay = (id: string, title: string, seconds: number, show?: [number, number]) =>
  ja(id, 'ペン回しのプロKay -ケイ-', title, seconds, show);
