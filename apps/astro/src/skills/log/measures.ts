/** Skills with a number of their own. Everything else is logged as landed or missed. */
export type Measure = {
  unit: string;
  /** A smaller number is better. */ less?: true;
  /** The published pass mark of the sheet as a number. */ goal?: number;
  /** Tests ask for this speed a minute, so the time can be logged too. */ paced?: number;
};

const each = (ids: string, measure: Measure) =>
  Object.fromEntries(ids.split(' ').map((id) => [id, measure]));

const measures: Record<string, Record<string, Measure>> = {
  kendama: {
    moshikame: { unit: 'transfers', goal: 50, paced: 135 },
    'multiple-juggles': { unit: 'juggles' }
  },
  yoyo: {
    sleeper: { unit: 'seconds', goal: 5 },
    'finger-spin': { unit: 'seconds' },
    'inside-loop': { unit: 'loops', goal: 5 },
    'outside-loop': { unit: 'loops', goal: 5 },
    'hop-the-fence': { unit: 'hops', goal: 5 },
    'two-handed-loops': { unit: 'loops', goal: 5 },
    'vertical-punches': { unit: 'punches', goal: 10 },
    'inside-outside': { unit: 'sets', goal: 10 },
    'eli-hops': { unit: 'hops', goal: 3 }
  },
  'pen-spinning': { infinity: { unit: 'turns' } },
  'jump-rope': {
    'front-jump': { unit: 'jumps', goal: 5 },
    'back-jump': { unit: 'jumps', goal: 5 },
    'jog-step': { unit: 'steps', goal: 10 },
    'speed-step': { unit: 'steps in 30 seconds', goal: 80 },
    aya: { unit: 'jumps', goal: 5 },
    'cross-hold': { unit: 'jumps', goal: 5 },
    'side-cross': { unit: 'jumps', goal: 5 },
    'back-aya': { unit: 'jumps', goal: 5 },
    'back-cross': { unit: 'jumps', goal: 5 },
    kaeshi: { unit: 'jumps', goal: 5 },
    'double-under': { unit: 'jumps', goal: 5 },
    hayabusa: { unit: 'jumps', goal: 3 },
    'back-double': { unit: 'jumps', goal: 3 },
    'cross-double': { unit: 'jumps', goal: 3 },
    'side-cross-double': { unit: 'jumps', goal: 5 },
    'back-hayabusa': { unit: 'jumps', goal: 5 },
    'triple-under': { unit: 'jumps', goal: 1 },
    quad: { unit: 'jumps' }
  },
  juggling: each(
    'cascade tennis backcrosses two-in-one half-shower claw reverse-cascade 441 shower 531 mills-mess windmill box overheads penguin fountain sync-fountain reverse-fountain 552 534 four-shower four-half-shower four-mills-mess five-cascade five-half-shower five-reverse five-shower six-fountain',
    { unit: 'catches' }
  ),
  cube: {
    ...each('twist-corners timing oh-grip bld-solve', { unit: 'seconds', less: true }),
    'fewest-moves': { unit: 'moves', less: true }
  },
  darts: {
    'on-board': { unit: 'of 30 darts', goal: 25 },
    'count-up': { unit: 'points', goal: 400 },
    bull: { unit: 'points', goal: 500 },
    'treble-20': { unit: 'points', goal: 300 },
    'cricket-count-up': { unit: 'points', goal: 250 },
    'jdc-challenge': { unit: 'points', goal: 450 },
    'bobs-27': { unit: 'points' },
    'shoot-out': { unit: 'points' },
    'rating-4': { unit: 'rating', goal: 4 },
    'flight-aa': { unit: 'rating', goal: 13 },
    'flight-sa': { unit: 'rating', goal: 16 },
    average: { unit: 'three-dart average' },
    ...each('round-the-clock double-clock leg-501', { unit: 'darts', less: true })
  },
  typing: {
    ...each('common-words rhythm stamina first-test speed-120 dvorak colemak thai steno', {
      unit: 'words a minute'
    }),
    accuracy: { unit: 'percent' },
    'speed-2kyu': { unit: 'net keystrokes in 10 minutes', goal: 1200 },
    'speed-1kyu': { unit: 'net keystrokes in 10 minutes', goal: 2000 },
    'speed-shodan': { unit: 'net keystrokes in 10 minutes', goal: 3000 },
    'speed-tokudan': { unit: 'net keystrokes in 10 minutes', goal: 4000 },
    keytouch: { unit: 'characters in 10 minutes', goal: 2000 },
    intersteno: { unit: 'characters a minute', goal: 240 },
    'sushida-3000': { unit: 'yen', goal: 3000 },
    'sushida-10000': { unit: 'yen', goal: 10000 },
    'etyping-s': { unit: 'points', goal: 260 },
    'nikken-jp': { unit: 'net characters in 10 minutes', goal: 1000 }
  }
};

export const measureOf = (hobby: string, skill: string): Measure | undefined =>
  measures[hobby]?.[skill];
export const measured = Object.fromEntries(
  Object.entries(measures).map(([hobby, skills]) => [hobby, Object.keys(skills)])
);
