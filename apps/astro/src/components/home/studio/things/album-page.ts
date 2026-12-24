import type { RoomPhoto } from '~/utils/room-things';
import { cream, face, white, wrap, type Pen } from './paper';

export type Area = { x: number; y: number; w: number; h: number };
export type Print = Area & { tilt: number };
export type Post = { photos: RoomPhoto[] };
export type Page = { photos: RoomPhoto[]; prints: Print[]; words: 'all' | 'name' | 'date' };

export const pageArea = {
  upright: { x: 0.023, y: 0.019, w: 0.214, h: 0.287 },
  wide: { x: 0.018, y: 0.016, w: 0.324, h: 0.188 }
} satisfies Record<string, Area>;
const space = 0.009;
const splits: Record<number, number[][]> = {
  1: [[1]],
  2: [[2], [1, 1]],
  3: [[3], [1, 2], [2, 1]],
  4: [[4], [2, 2], [1, 3], [3, 1]]
};
const tilts = [-0.011, 0.009, 0.013, -0.008];
const total = (values: number[]) => values.reduce((sum, value) => sum + value, 0);

const place = (ratios: number[], area: Area, groups: number[], down: boolean) => {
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

const best = (ratios: number[], area: Area) =>
  splits[ratios.length]
    .flatMap((groups) => [place(ratios, area, groups, false), place(ratios, area, groups, true)])
    .reduce((a, b) => (b.covered > a.covered ? b : a));
export const arrange = (ratios: number[], area: Area): Print[] => best(ratios, area).prints;

const newest = 48;
const groupPosts = (photos: RoomPhoto[]) => {
  const posts: Post[] = [];
  for (const photo of photos) {
    const latest = posts.at(-1);
    if (latest?.photos[0].url === photo.url && latest.photos.length < 4) latest.photos.push(photo);
    else posts.push({ photos: [photo] });
  }
  return posts;
};

export const pick = (photos: RoomPhoto[], count: number) => {
  const posts = groupPosts(photos);
  const alone = posts.filter((post) => post.photos.length === 1).slice(0, 2);
  const others = posts.slice(0, newest).filter((post) => !alone.includes(post));
  return [...alone, ...mixed(others, count)];
};

const mixed = (posts: Post[], count: number) => {
  const seen = new Map<string, number>();
  const left = [...posts];
  const times = (key: string) => seen.get(key) ?? 0;
  return Array.from({ length: Math.min(count, posts.length) }, () => {
    const marks = left.map(({ photos: [{ name, event }] }) => times(name) + times(event));
    const [post] = left.splice(marks.indexOf(Math.min(...marks)), 1);
    const { name, event } = post.photos[0];
    seen.set(name, times(name) + 1).set(event, times(event) + 1);
    return post;
  });
};

const ratiosOf = (photos: RoomPhoto[]) => photos.map(({ ratio }) => ratio);
const whole = ({ photos }: Post, area: Area): Page => ({
  photos,
  prints: arrange(ratiosOf(photos), area),
  words: 'all'
});
const spread = ({ photos }: Post): [Page, Page] => {
  const area = pageArea.upright;
  const cuts = photos.slice(1).map((_, i) => {
    const sides = [photos.slice(0, i + 1), photos.slice(i + 1)];
    const laid = sides.map((side) => best(ratiosOf(side), area));
    return { sides, laid, covered: total(laid.map(({ covered }) => covered)) };
  });
  const { sides, laid } = cuts.reduce((a, b) => (b.covered > a.covered ? b : a));
  return [
    { photos: sides[0], prints: laid[0].prints, words: 'name' },
    { photos: sides[1], prints: laid[1].prints, words: 'date' }
  ];
};

export const deal = (posts: Post[], pages: number, turned: boolean): (Page | undefined)[] => {
  const several = posts
    .filter(({ photos }) => photos.length > 1)
    .sort((a, b) => (turned ? a.photos.length - b.photos.length : 0));
  if (turned)
    return [...several, ...posts.filter((post) => !several.includes(post))]
      .slice(0, pages)
      .map((post) => whole(post, pageArea.wide));
  const uneven = ({ photos }: Post) => Number(photos.length === 3);
  const pairs = several.sort((a, b) => uneven(a) - uneven(b));
  const spreads = pairs.slice(0, pages / 2 - 1);
  const [first, last, ...others] = posts
    .filter((post) => !spreads.includes(post))
    .map((post) => whole(post, pageArea.upright));
  const middle = [...spreads.flatMap(spread), ...others].slice(0, pages - 2);
  return [first, ...middle, last];
};

export const upright = (pen: Pen, turned: boolean, draw: () => void) => {
  pen.save();
  if (turned) {
    pen.translate(0, pen.canvas.height);
    pen.rotate(-Math.PI / 2);
  }
  draw();
  pen.restore();
};

const rim = 0.0038;
const mount = (pen: Pen, across: number, down: number, fine: number) => {
  const leg = 0.021 * fine;
  const out = 0.0018 * fine;
  for (let i = 0; i < 4; i++) {
    const [w, h] = i % 2 ? [down, across] : [across, down];
    pen.save();
    pen.rotate((i * Math.PI) / 2);
    pen.translate(-w / 2 - out, -h / 2 - out);
    pen.beginPath();
    pen.moveTo(0, 0);
    pen.lineTo(leg, 0);
    pen.lineTo(0, leg);
    pen.closePath();
    pen.shadowColor = 'rgb(0 0 0 / .45)';
    pen.shadowBlur = 0.0026 * fine;
    pen.shadowOffsetX = pen.shadowOffsetY = 0.0008 * fine;
    pen.fillStyle = '#e9c08a';
    pen.fill();
    pen.shadowColor = 'transparent';
    pen.strokeStyle = 'rgb(255 246 230 / .7)';
    pen.lineWidth = 0.0007 * fine;
    pen.beginPath();
    pen.moveTo(leg * 0.94, 0.0014 * fine);
    pen.lineTo(0.0014 * fine, leg * 0.94);
    pen.stroke();
    pen.restore();
  }
};

const shadeGutter = (pen: Pen, fine: number, back: boolean) => {
  const { width, height } = pen.canvas;
  const reach = 0.075 * fine;
  const shade = pen.createLinearGradient(back ? width : 0, 0, back ? width - reach : reach, 0);
  shade.addColorStop(0, 'rgb(0 0 0 / .62)');
  shade.addColorStop(0.16, 'rgb(0 0 0 / .24)');
  shade.addColorStop(0.3, 'rgb(255 236 210 / .1)');
  shade.addColorStop(1, 'rgb(255 236 210 / 0)');
  pen.fillStyle = shade;
  pen.fillRect(0, 0, width, height);
};

type Paint = {
  fine: number;
  turned: boolean;
  back: boolean;
  card: CanvasPattern;
  pictures: Map<number, ImageBitmap>;
  lifted: Set<number>;
};

export const paintPage = (
  pen: Pen,
  page: Page | undefined,
  { fine, turned, back, card, pictures, lifted }: Paint
) => {
  pen.fillStyle = card;
  pen.fillRect(0, 0, pen.canvas.width, pen.canvas.height);
  shadeGutter(pen, fine, back);
  if (!page) return;
  const { photos, prints, words } = page;
  upright(pen, turned, () => {
    prints.forEach(({ x, y, w, h, tilt }, i) => {
      const picture = pictures.get(i);
      const [across, down] = [w * fine, h * fine];
      pen.save();
      pen.translate((x + w / 2) * fine, (y + h / 2) * fine);
      pen.rotate(tilt);
      if (lifted.has(i) || !picture) {
        pen.fillStyle = 'rgb(255 244 226 / .05)';
        pen.fillRect(-across / 2, -down / 2, across, down);
      } else {
        pen.shadowColor = 'rgb(0 0 0 / .6)';
        pen.shadowBlur = 0.006 * fine;
        pen.shadowOffsetY = 0.0022 * fine;
        pen.fillStyle = white;
        pen.fillRect(-across / 2, -down / 2, across, down);
        pen.shadowColor = 'transparent';
        const { ratio } = photos[i];
        const wide = Math.min(across - rim * fine * 2, (down - rim * fine * 2) * ratio);
        pen.drawImage(picture, -wide / 2, -wide / ratio / 2, wide, wide / ratio);
      }
      mount(pen, across, down, fine);
      pen.restore();
    });
    const [{ name, event, date }] = photos;
    const { x, y, w, h } = turned ? pageArea.wide : pageArea.upright;
    const type = fine * (turned ? 1.32 : 1);
    const [left, inner] = [x * fine, w * fine];
    const line = (y + h) * fine + type * 0.0195;
    pen.fillStyle = cream;
    const day = date.replaceAll('-', '.');
    face(pen, type * 0.0105, 700, -0.02);
    const aside = words === 'name' ? 0 : pen.measureText(day).width;
    if (aside) {
      pen.textAlign = 'right';
      pen.fillText(day, left + inner, line);
      pen.textAlign = 'left';
    }
    if (words === 'date') return;
    face(pen, type * 0.0138, 800, 0.02);
    pen.fillText(name, left, line, inner - aside - type * 0.008);
    face(pen, type * 0.0088, 500);
    pen.fillStyle = 'rgb(255 244 226 / .78)';
    wrap(pen, event, inner, turned ? 1 : 2).forEach((row, i) =>
      pen.fillText(row, left, line + type * (0.0132 + i * 0.0118), inner)
    );
  });
};

export const paintGloss = (pen: Pen, page: Page | undefined, fine: number, turned: boolean) => {
  pen.fillStyle = '#fff';
  pen.fillRect(0, 0, pen.canvas.width, pen.canvas.height);
  if (!page) return;
  upright(pen, turned, () =>
    page.prints.forEach(({ x, y, w, h, tilt }) => {
      pen.save();
      pen.translate((x + w / 2) * fine, (y + h / 2) * fine);
      pen.rotate(tilt);
      pen.fillStyle = '#6a6a6a';
      pen.fillRect((-w / 2) * fine, (-h / 2) * fine, w * fine, h * fine);
      pen.restore();
    })
  );
};
