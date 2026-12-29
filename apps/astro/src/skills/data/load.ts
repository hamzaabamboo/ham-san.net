import { translate } from './translate';
import type { Hobby } from './types';

/** One hobby at a time, so that a page only loads its own. */
const files: Record<string, () => Promise<Hobby>> = {
  shogi: () => import('./shogi').then(({ shogi }) => shogi),
  kendama: () => import('./kendama').then(({ kendama }) => kendama),
  yoyo: () => import('./yoyo').then(({ yoyo }) => yoyo),
  'pen-spinning': () => import('./pen-spinning').then(({ penSpinning }) => penSpinning),
  'jump-rope': () => import('./jump-rope').then(({ jumpRope }) => jumpRope),
  juggling: () => import('./juggling').then(({ juggling }) => juggling),
  balisong: () => import('./balisong').then(({ balisong }) => balisong),
  cube: () => import('./cube').then(({ cube }) => cube),
  darts: () => import('./darts').then(({ darts }) => darts),
  typing: () => import('./typing').then(({ typing }) => typing),
  cardistry: () => import('./cardistry').then(({ cardistry }) => cardistry),
  piano: () => import('./piano').then(({ piano }) => piano),
  photography: () => import('./photography').then(({ photography }) => photography)
};

export const loadHobby = async (id: string, lang: string) => translate(await files[id](), lang);
export const hobbyIds = Object.keys(files);
