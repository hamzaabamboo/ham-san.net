import type { Tutorial } from './types';

export const yt = (
  id: string,
  by: string,
  title: string,
  seconds: number,
  show?: [number, number]
): Tutorial => ({ url: `https://www.youtube.com/watch?v=${id}`, by, title, seconds, show });
export const tricks = (id: string, title: string, seconds: number, show?: [number, number]) =>
  yt(id, 'YoTricks', title, seconds, show);
export const expert = (id: string, title: string, seconds: number, show?: [number, number]) =>
  yt(id, 'YoYoExpert', title, seconds, show);
/** Read, but not timed: the length of the video is not known here. */
export const film = (
  id: string,
  by: string,
  title: string,
  show?: [number, number],
  lang?: 'ja'
): Tutorial => ({ url: `https://www.youtube.com/watch?v=${id}`, by, title, show, lang });
export const rewind = (id: string, title: string, show?: [number, number]) =>
  film(id, 'Yo-Yo Store REWIND', title, show, 'ja');
