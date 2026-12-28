import { balisong } from './balisong';
import { jumpRope } from './jump-rope';
import { juggling } from './juggling';
import { kendama } from './kendama';
import { penSpinning } from './pen-spinning';
import { shogi } from './shogi';
import { yoyo } from './yoyo';
import type { Hobby } from './types';

export const hobbies: Hobby[] = [shogi, kendama, yoyo, penSpinning, jumpRope, juggling, balisong];
export const hobbyById = (id: string) => hobbies.find((hobby) => hobby.id === id);
