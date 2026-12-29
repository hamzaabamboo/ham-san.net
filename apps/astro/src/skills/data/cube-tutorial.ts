import type { Tutorial } from './types';

export const yt = (
  id: string,
  by: string,
  title: string,
  seconds?: number,
  show?: [number, number]
): Tutorial => ({ url: `https://www.youtube.com/watch?v=${id}`, by, title, seconds, show });
export const jp = (id: string, title: string, seconds?: number, show?: [number, number]) =>
  yt(id, 'J Perm', title, seconds, show);
export const shi = (id: string, title: string, seconds: number, show?: [number, number]) =>
  yt(id, 'Mike Shi', title, seconds, show);
export const coach = (path: string, label: string) => ({
  url: `https://hamproductions.github.io/smartcube-coach/#/${path}`,
  label
});
export const beginner = (show: [number, number]) =>
  jp(
    '7Ron6MN45LY',
    "Learn How to Solve a Rubik's Cube in 10 Minutes (Beginner Tutorial)",
    603,
    show
  );
export const fingerTricks = (show: [number, number]) =>
  jp('wLuVF9Dk3AQ', "Rubik's Cube: Finger Tricks Tutorial (Beginner to Advanced)", 483, show);
export const intuitive = (show: [number, number]) =>
  jp('Ar_Zit1VLG0', 'Learn F2L in 6 minutes (Full Intuitive F2L Tutorial)', 509, show);
export const allPll = () =>
  jp('9r_HqG4zSbk', "[New] Rubik's Cube: All 21 PLL Algorithms & Finger Tricks", 482);
