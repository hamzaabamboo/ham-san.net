export type Print = { x: number; y: number; w: number; h: number; tilt: number };

const area = { x: 0.06, y: 0.06, w: 0.88, h: 0.765 };
const space = 0.028;
const splits: Record<number, number[][]> = {
  1: [[1]],
  2: [[2], [1, 1]],
  3: [[3], [1, 2], [2, 1]],
  4: [[4], [2, 2], [1, 3], [3, 1]]
};
const tilts = [-0.018, 0.014, 0.02, -0.012];
const total = (values: number[]) => values.reduce((sum, value) => sum + value, 0);

const place = (ratios: number[], groups: number[], down: boolean) => {
  const [along, across] = down ? [area.h, area.w] : [area.w, area.h];
  const shape = down ? ratios.map((ratio) => 1 / ratio) : ratios;
  let next = 0;
  const lines = groups.map((count) => {
    const items = shape.slice(next, (next += count));
    return { items, deep: (along - space * (count - 1)) / total(items) };
  });
  const free = across - space * (groups.length - 1);
  const scale = Math.min(1, free / total(lines.map(({ deep }) => deep)));
  const used = total(lines.map(({ deep }) => deep * scale)) + space * (groups.length - 1);
  let lane = (across - used) / 2;
  let order = 0;
  const prints = lines.flatMap(({ items, deep }) => {
    const size = deep * scale;
    const long = total(items) * size + space * (items.length - 1);
    let start = (along - long) / 2;
    const line = items.map((item) => {
      const [a, b] = [start, lane];
      start += item * size + space;
      const tilt = tilts[order++ % tilts.length];
      return down
        ? { x: area.x + b, y: area.y + a, w: size, h: item * size, tilt }
        : { x: area.x + a, y: area.y + b, w: item * size, h: size, tilt };
    });
    lane += size + space;
    return line;
  });
  return { prints, covered: total(prints.map(({ w, h }) => w * h)) };
};

export const arrange = (ratios: number[]): Print[] =>
  splits[ratios.length]
    .flatMap((groups) => [place(ratios, groups, false), place(ratios, groups, true)])
    .reduce((a, b) => (b.covered > a.covered ? b : a)).prints;
