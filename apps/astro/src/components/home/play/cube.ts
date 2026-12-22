export type Cell = [number, number, number];
export type Axis = 0 | 1 | 2;
export type Turn = { axis: Axis; layers: number[]; quarters: number };
export type Frame = [Cell, Cell, Cell];
export type Cubie = { home: Cell; cell: Cell; frame: Frame };

const upright: Frame = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1]
];

const faces: Record<string, [Axis, number]> = {
  U: [1, 1],
  D: [1, -1],
  F: [0, -1],
  B: [0, 1],
  R: [2, 1],
  L: [2, -1]
};

const wide: Record<string, [string, number[]]> = {
  M: ['L', [0]],
  E: ['D', [0]],
  S: ['F', [0]],
  u: ['U', [1, 0]],
  d: ['D', [1, 0]],
  f: ['F', [1, 0]],
  b: ['B', [1, 0]],
  r: ['R', [1, 0]],
  l: ['L', [1, 0]],
  x: ['R', [1, 0, -1]],
  y: ['U', [1, 0, -1]],
  z: ['F', [1, 0, -1]]
};

export const cstimerKeys: Record<string, string> = {
  j: 'U',
  f: "U'",
  h: 'F',
  g: "F'",
  i: 'R',
  k: "R'",
  d: 'L',
  e: "L'",
  s: 'D',
  l: "D'",
  w: 'B',
  o: "B'",
  ';': 'y',
  a: "y'",
  t: 'x',
  y: 'x',
  b: "x'",
  n: "x'",
  p: 'z',
  q: "z'",
  u: 'r',
  m: "r'",
  v: 'l',
  r: "l'",
  x: "M'",
  '.': "M'",
  '5': 'M',
  '6': 'M',
  z: 'd',
  '/': "d'",
  c: "u'",
  ',': 'u'
};

const clean = (value: number) => value + 0 || 0;

export const parseMove = (move: string): Turn | undefined => {
  const [face, layers] = wide[move[0]] ?? [move[0], [1]];
  const side = faces[face];
  if (!side) return;
  const [axis, sign] = side;
  const quarters = (move.includes('2') ? 2 : 1) * (move.includes("'") ? 1 : -1);
  return {
    axis,
    layers: layers.map((layer) => clean(layer * sign)),
    quarters: quarters * sign
  };
};

export const inverse = (turn: Turn): Turn => ({ ...turn, quarters: -turn.quarters });

export const isWhole = (turn: Turn) => turn.layers.length === 3;

export const spinCell = (cell: Cell, axis: Axis, quarters: number): Cell => {
  const next: Cell = [...cell];
  const a = (axis + 1) % 3;
  const b = (axis + 2) % 3;
  for (let i = ((quarters % 4) + 4) % 4; i > 0; i--)
    [next[a], next[b]] = [clean(-next[b]), next[a]];
  return next;
};

const spinFrame = (frame: Frame, axis: Axis, quarters: number) =>
  frame.map((image) => spinCell(image, axis, quarters)) as Frame;

const range = [-1, 0, 1];

export const newCube = (): Cubie[] =>
  range.flatMap((x) =>
    range.flatMap((y) =>
      range.map((z): Cubie => ({ home: [x, y, z], cell: [x, y, z], frame: upright }))
    )
  );

export const turnCube = (cube: Cubie[], { axis, layers, quarters }: Turn) =>
  cube.map((cubie) =>
    layers.includes(cubie.cell[axis])
      ? {
          home: cubie.home,
          cell: spinCell(cubie.cell, axis, quarters),
          frame: spinFrame(cubie.frame, axis, quarters)
        }
      : cubie
  );

export const isIntact = (cube: Cubie[]) =>
  cube.length === 27 &&
  cube.every(({ cell }) => cell.every((value) => range.includes(value))) &&
  new Set(cube.map(({ cell }) => cell.join())).size === 27;

export const isSolved = (cube: Cubie[]) => {
  const colours = new Map<string, string>();
  return cube.every(({ home, frame }) =>
    home.every((side, axis) => {
      if (!side) return true;
      const facing = frame[axis].map((value) => clean(value * side)).join();
      const colour = `${axis}${side}`;
      if (!colours.has(facing)) colours.set(facing, colour);
      return colours.get(facing) === colour;
    })
  );
};

const frames = (() => {
  const seen = new Map<string, Frame>([[upright.join(), upright]]);
  for (const frame of seen.values())
    for (const axis of [0, 1, 2] as Axis[]) {
      const next = spinFrame(frame, axis, 1);
      if (!seen.has(next.join())) seen.set(next.join(), next);
    }
  return [...seen.values()];
})();

export const nearestFrame = (axes: number[][]) =>
  frames.reduce(
    (best, frame) => {
      const match = frame
        .flat()
        .reduce((sum, value, i) => sum + value * axes[Math.floor(i / 3)][i % 3], 0);
      return match > best.match ? { frame, match } : best;
    },
    { frame: upright, match: -Infinity }
  ).frame;

export const turnWithin = (turn: Turn, frame: Frame): Turn => {
  const axis = frame[turn.axis].findIndex(Boolean) as Axis;
  const sign = frame[turn.axis][axis];
  return {
    axis,
    layers: turn.layers.map((layer) => clean(layer * sign)),
    quarters: turn.quarters * sign
  };
};

export const scrambleMoves = (length = 20, random = Math.random) => {
  const names = ['U', 'D', 'R', 'L', 'F', 'B'];
  const pair = (face: string) => Math.floor(names.indexOf(face) / 2);
  const moves: string[] = [];
  while (moves.length < length) {
    const face = names[Math.floor(random() * 6)];
    const last = moves.at(-1)?.[0];
    const before = moves.at(-2)?.[0];
    if (face === last) continue;
    if (last && before && pair(face) === pair(last) && pair(face) === pair(before)) continue;
    moves.push(`${face}${['', "'", '2'][Math.floor(random() * 3)]}`);
  }
  return moves;
};
