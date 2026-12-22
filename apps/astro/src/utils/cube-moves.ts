type Point = readonly [x: number, y: number, z: number];
type Sticker = { column: number; row: number; at: Point };
export type CubeMove = { layer: string; wide: boolean; turn: 'clock' | 'back' | 'half' };

const faces: { column: number; row: number; at: (u: number, v: number) => Point }[] = [
  { column: 3, row: 0, at: (u, v) => [u, 1, -v] },
  { column: 0, row: 3, at: (u, v) => [-1, v, u] },
  { column: 3, row: 3, at: (u, v) => [u, v, 1] },
  { column: 6, row: 3, at: (u, v) => [1, v, -u] },
  { column: 9, row: 3, at: (u, v) => [-u, v, -1] },
  { column: 3, row: 6, at: (u, v) => [u, -1, v] }
];

export const cubeNet: Sticker[] = faces.flatMap(({ column, row, at }) =>
  Array.from({ length: 9 }, (_, index) => {
    const [c, r] = [index % 3, Math.floor(index / 3)];
    return { column: column + c, row: row + r, at: at(c - 1, 1 - r) };
  })
);

const depth: Record<string, (point: Point) => number> = {
  R: ([x]) => x,
  L: ([x]) => -x,
  U: ([, y]) => y,
  D: ([, y]) => -y,
  F: ([, , z]) => z,
  B: ([, , z]) => -z
};
const middle: Record<string, (point: Point) => boolean> = {
  M: ([x]) => x === 0,
  E: ([, y]) => y === 0,
  S: ([, , z]) => z === 0
};

export const readMove = (token: string): CubeMove | null => {
  const match = token
    .replace(/[()[\]]/g, '')
    .replace(/[’′]/g, "'")
    .match(/^([UDLRFBudlrfbMESxyz])(w)?(2'?|')?$/);
  if (!match) return null;
  const [, letter, w, suffix = ''] = match;
  const face = letter.toUpperCase();
  const turnsFace = face in depth;
  return {
    layer: turnsFace ? face : letter,
    wide: turnsFace && (!!w || letter !== face),
    turn: suffix.startsWith('2') ? 'half' : suffix === "'" ? 'back' : 'clock'
  };
};

export const isTurned = ({ layer, wide }: CubeMove, { at }: Sticker) =>
  layer in depth ? depth[layer](at) >= (wide ? 0 : 1) : (middle[layer]?.(at) ?? true);
