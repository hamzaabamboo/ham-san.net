const noteNames = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];

const chordShapes: [string, number[]][] = [
  ['', [0, 4, 7]],
  ['m', [0, 3, 7]],
  ['dim', [0, 3, 6]],
  ['aug', [0, 4, 8]],
  ['sus2', [0, 2, 7]],
  ['sus4', [0, 5, 7]],
  ['5', [0, 7]],
  ['7', [0, 4, 7, 10]],
  ['maj7', [0, 4, 7, 11]],
  ['m7', [0, 3, 7, 10]],
  ['mMaj7', [0, 3, 7, 11]],
  ['m7b5', [0, 3, 6, 10]],
  ['dim7', [0, 3, 6, 9]],
  ['6', [0, 4, 7, 9]],
  ['m6', [0, 3, 7, 9]],
  ['add9', [0, 2, 4, 7]],
  ['m(add9)', [0, 2, 3, 7]],
  ['9', [0, 2, 4, 7, 10]],
  ['maj9', [0, 2, 4, 7, 11]],
  ['m9', [0, 2, 3, 7, 10]],
  ['7sus4', [0, 5, 7, 10]]
];

export const chordName = (notes: number[]) => {
  if (!notes.length) return '';
  const sorted = [...notes].sort((a, b) => a - b);
  const classes = [...new Set(sorted.map((note) => note % 12))];
  const bass = sorted[0] % 12;
  if (classes.length === 1) return noteNames[bass];
  const roots = [bass, ...classes.filter((note) => note !== bass)];
  for (const root of roots) {
    const intervals = classes.map((note) => (note - root + 12) % 12).sort((a, b) => a - b);
    const match = chordShapes.find(
      ([, shape]) =>
        shape.length === intervals.length &&
        shape.every((value, index) => value === intervals[index])
    );
    if (match) return `${noteNames[root]}${match[0]}${root === bass ? '' : `/${noteNames[bass]}`}`;
  }
  return sorted.map((note) => noteNames[note % 12]).join(' ');
};

export const trackerKeys: Record<string, number> = {
  z: 0,
  s: 1,
  x: 2,
  d: 3,
  c: 4,
  v: 5,
  g: 6,
  b: 7,
  h: 8,
  n: 9,
  j: 10,
  m: 11,
  ',': 12,
  l: 13,
  '.': 14,
  ';': 15,
  '/': 16,
  q: 12,
  '2': 13,
  w: 14,
  '3': 15,
  e: 16,
  r: 17,
  '5': 18,
  t: 19,
  '6': 20,
  y: 21,
  '7': 22,
  u: 23,
  i: 24,
  '9': 25,
  o: 26,
  '0': 27,
  p: 28,
  '[': 29,
  '=': 30,
  ']': 31
};

export const chordPads: [string, number[]][] = [
  ['C', [48, 52, 55, 60]],
  ['Am', [45, 52, 57, 60]],
  ['F', [41, 53, 57, 60]],
  ['G', [43, 55, 59, 62]],
  ['Em', [40, 52, 55, 59]],
  ['Dm7', [50, 53, 57, 60]],
  ['Fmaj7', [41, 52, 57, 60]],
  ['G7', [43, 53, 59, 62]]
];
