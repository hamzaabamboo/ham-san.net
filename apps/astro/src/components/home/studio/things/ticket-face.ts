import type { RoomTicket } from '~/utils/room-things';
import { blue, cream, face, fitted, ink, wrap, type Pen } from './paper';

export type Year = { year: string; count: number };
export const stubs = ['#ff8fb8', '#fff4e2', '#7fe0c8', '#c3a6ff', '#ffd84d'];

const stub = (pen: Pen, w: number, h: number, colour: string, words: string) => {
  const u = h / 100;
  pen.fillStyle = colour;
  pen.fillRect(0, 0, w, h);
  pen.fillStyle = 'rgb(23 19 10 / .12)';
  pen.fillRect(0, 0, w, u * 1.2);
  pen.fillRect(0, h - u * 1.2, w, u * 1.2);
  pen.fillStyle = ink;
  for (let y = 4; y < 100; y += 9) pen.fillRect(w - 52 * u, y * u, 1.6 * u, 5 * u);
  pen.save();
  pen.translate(w - 24 * u, h / 2);
  pen.rotate(Math.PI / 2);
  pen.textAlign = 'center';
  face(pen, 24 * u);
  pen.fillText(words, 0, 9 * u, 92 * u);
  pen.restore();
};

export const paintTicket = (
  pen: Pen,
  { date, title, venue }: RoomTicket,
  order: number,
  w: number,
  h: number,
  link?: string
) => {
  const u = h / 100;
  pen.clearRect(0, 0, w, h);
  stub(pen, w, h, stubs[Number(date.slice(0, 4)) % stubs.length], String(order));
  face(pen, 17 * u);
  pen.fillText(date.replaceAll('-', '.'), 9 * u, 24 * u);
  const { rows, size, step } = fitted(pen, title, {
    width: w - 72 * u,
    height: 45 * u,
    from: 19 * u,
    to: 8 * u
  });
  rows.forEach((row, k) => pen.fillText(row, 9 * u, 29 * u + size * 0.95 + k * step));
  face(pen, (link ? 9 : 12) * u, 700);
  pen.fillText(venue, 9 * u, (link ? 84 : 90) * u, w - 72 * u);
  if (!link) return;
  face(pen, 6 * u, 700);
  pen.fillText(link, 9 * u, 94 * u);
  pen.fillRect(9 * u, 95.4 * u, pen.measureText(link).width, 0.6 * u);
};

export const paintBlank = (pen: Pen, colour: string, w: number, h: number) => {
  const u = h / 100;
  stub(pen, w, h, colour, '');
  for (const [y, tall, wide] of [
    [10, 13, 0.3],
    [33, 10, 0.68],
    [50, 10, 0.54],
    [80, 7, 0.4]
  ])
    pen.fillRect(9 * u, y * u, w * wide, tall * u);
};

export const paintYear = (pen: Pen, { year, count }: Year, w: number, h: number) => {
  const u = h / 100;
  stub(pen, w, h, '#f6e7cc', String(count));
  face(pen, 62 * u, 800, 0.05);
  pen.fillText(year, 9 * u, 72 * u, w - 72 * u);
};

export const paintTab = (pen: Pen, { year }: Year, w: number, h: number) => {
  pen.fillStyle = '#f6e7cc';
  pen.fillRect(0, 0, w, h);
  pen.fillStyle = ink;
  face(pen, h * 0.66, 800, 0.03);
  pen.textAlign = 'center';
  pen.fillText(year, w / 2, h * 0.74, w * 0.9);
  pen.textAlign = 'left';
};

export const paintSign = (
  pen: Pen,
  [w, h]: [number, number],
  big: string,
  small: string,
  strip = h
) => {
  pen.fillStyle = blue;
  pen.fillRect(0, 0, w, h);
  pen.fillStyle = cream;
  const edge = strip * 0.2;
  let size = strip * 0.74;
  do face(pen, size, 800, 0.05);
  while (pen.measureText(big).width > w * 0.56 && (size *= 0.95) > strip * 0.2);
  const line = strip / 2 + size * 0.36;
  pen.fillText(big, edge * 0.8, line);
  const x = edge * 1.6 + pen.measureText(big).width;
  const room = w - x - edge * 0.7;
  let text = Math.min(strip * 0.27, size * 0.46);
  let rows: string[];
  do {
    face(pen, text, 700, 0.01);
    rows = wrap(pen, small, room, 9);
  } while (rows.length > (text > strip * 0.21 ? 2 : 3) && (text *= 0.94) > strip * 0.17);
  if (rows.length > 3) rows = wrap(pen, small, room, 3);
  const middle = strip / 2 + text * 0.36;
  rows.forEach((row, i) =>
    pen.fillText(row, x, middle + (i - (rows.length - 1) / 2) * text * 1.14, room)
  );
};
