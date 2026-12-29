import type { Tutorial } from './types';

export const lib = (path: string, title: string): Tutorial => ({
  url: `https://libraryofjuggling.com/Tricks/${path}.html`,
  by: 'Library of Juggling, with animations',
  title
});
export const yt = (
  id: string,
  by: string,
  title: string,
  seconds: number,
  show?: [number, number]
): Tutorial => ({ url: `https://www.youtube.com/watch?v=${id}`, by, title, seconds, show });
export const goh = (entry: string, title: string): Tutorial => ({
  url: `https://juggling-gohcho.hateblo.jp/entry/${entry}`,
  by: '日々是ジャグリング',
  title,
  lang: 'ja'
});
