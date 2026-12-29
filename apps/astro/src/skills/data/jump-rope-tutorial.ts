import type { Tutorial } from './types';

export const yt = (
  id: string,
  by: string,
  title: string,
  seconds: number,
  show?: [number, number]
): Tutorial => ({ url: `https://www.youtube.com/watch?v=${id}`, by, title, seconds, show });
export const ja = (
  id: string,
  by: string,
  title: string,
  seconds: number,
  show?: [number, number]
): Tutorial => ({ ...yt(id, by, title, seconds, show), lang: 'ja' });
export const fukkun = (id: string, title: string, seconds: number, show?: [number, number]) =>
  ja(
    id,
    'ナワトビライドチャンネル(なわとび技研究科ふっくん・第二チャンネル)',
    title,
    seconds,
    show
  );
export const takkun = (id: string, title: string, seconds: number, show?: [number, number]) =>
  ja(id, 'たっくんフレンズ', title, seconds, show);
export const nate = (id: string, title: string, seconds: number, show?: [number, number]) =>
  yt(id, 'Nate K-G', title, seconds, show);
