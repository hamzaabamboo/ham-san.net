import { balisong } from './balisong';
import { cardistry } from './cardistry';
import { cube } from './cube';
import { darts } from './darts';
import { jumpRope } from './jump-rope';
import { juggling } from './juggling';
import { kendama } from './kendama';
import { penSpinning } from './pen-spinning';
import { piano } from './piano';
import { photography } from './photography';
import { shogi } from './shogi';
import { typing } from './typing';
import { yoyo } from './yoyo';
import type { Hobby } from './types';

export const hobbies: Hobby[] = [
  shogi,
  kendama,
  yoyo,
  penSpinning,
  jumpRope,
  juggling,
  balisong,
  cube,
  darts,
  typing,
  cardistry,
  piano,
  photography
];
export const hobbyById = (id: string) => hobbies.find((hobby) => hobby.id === id);
