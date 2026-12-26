import { cream, face, ink, sky, wrap, type Pen } from './paper';
import { upright } from './album-page';
import { cover } from './album-book';

type Art = { fine: number; turned: boolean };
type Front = Art & {
  threads: HTMLCanvasElement;
  count: string;
  caption: string;
  ratio?: number;
  picture?: ImageBitmap;
};
const tile = 0.1;

const threaded = (pen: Pen, threads: HTMLCanvasElement, fine: number, colour: string) => {
  const pattern = pen.createPattern(threads, 'repeat')!;
  pattern.setTransform(new DOMMatrix().scale((tile * fine) / threads.width));
  pen.fillStyle = pattern;
  pen.fillRect(0, 0, pen.canvas.width, pen.canvas.height);
  pen.globalCompositeOperation = 'multiply';
  pen.fillStyle = colour;
  pen.fillRect(0, 0, pen.canvas.width, pen.canvas.height);
  pen.globalCompositeOperation = 'source-over';
};

const stamped = (pen: Pen, fine: number, draw: () => void) => {
  pen.save();
  pen.shadowColor = 'rgb(255 255 255 / .5)';
  pen.shadowOffsetX = pen.shadowOffsetY = 0.0006 * fine;
  pen.shadowBlur = 0.0008 * fine;
  pen.fillStyle = ink;
  draw();
  pen.restore();
};

const inset = (pen: Pen, fine: number, [x, y, w, h]: number[], picture?: ImageBitmap) => {
  const lip = 0.0075;
  pen.fillStyle = 'rgb(6 14 40 / .42)';
  pen.fillRect((x - 0.0016) * fine, (y - 0.0016) * fine, (w + 0.0024) * fine, (h + 0.0024) * fine);
  pen.fillStyle = 'rgb(255 255 255 / .2)';
  pen.fillRect(x * fine, (y + h) * fine, (w + 0.001) * fine, 0.0012 * fine);
  pen.fillStyle = cream;
  pen.fillRect(x * fine, y * fine, w * fine, h * fine);
  if (!picture) return;
  const [left, top, wide, tall] = [x + lip, y + lip, w - lip * 2, h - lip * 2].map((n) => n * fine);
  pen.drawImage(picture, left, top, wide, tall);
  pen.save();
  pen.beginPath();
  pen.rect(x * fine, y * fine, w * fine, h * fine);
  pen.clip();
  pen.shadowColor = 'rgb(0 0 0 / .55)';
  pen.shadowBlur = 0.005 * fine;
  pen.shadowOffsetX = pen.shadowOffsetY = 0.0016 * fine;
  pen.lineWidth = 0.004 * fine;
  pen.strokeStyle = '#000';
  pen.strokeRect(
    (x - 0.0024) * fine,
    (y - 0.0024) * fine,
    (w + 0.0048) * fine,
    (h + 0.0048) * fine
  );
  pen.restore();
};

export const paintCover = (pen: Pen, art: Front) => {
  const { fine, turned, threads, count, caption, picture, ratio } = art;
  threaded(pen, threads, fine, sky);
  upright(pen, turned, () => {
    if (!picture || !ratio) {
      const [w, h] = turned ? [cover.along, cover.across] : [cover.across, cover.along];
      stamped(pen, fine, () => {
        pen.textAlign = 'center';
        pen.textBaseline = 'middle';
        const width = (w - 0.075) * fine;
        const x = ((w + (turned ? 0 : cover.linen)) * fine) / 2;
        const y = (h * fine) / 2;
        if (count) {
          face(pen, fine * 0.072, 800, 0.05);
          pen.fillText(count, x, y - 0.02 * fine, width);
        }
        face(pen, fine * 0.027, 800, 0.02);
        pen.fillText(caption, x, y + (count ? 0.036 * fine : 0), width);
      });
      return;
    }
    const lip = 0.015;
    if (turned) {
      const tall = 0.182;
      const wide = (tall - lip) * ratio + lip;
      inset(pen, fine, [0.03, 0.05, wide, tall], picture);
      const x = (0.03 + wide + 0.022) * fine;
      const room = cover.along * fine - x - 0.02 * fine;
      stamped(pen, fine, () => {
        face(pen, 0.092 * fine, 800, 0.055);
        pen.fillText(count, x - 0.004 * fine, 0.152 * fine, room);
        face(pen, 0.023 * fine, 800, 0.02);
        wrap(pen, caption, room, 2).forEach((line, i) =>
          pen.fillText(line, x, (0.188 + i * 0.027) * fine, room)
        );
      });
      return;
    }
    const wide = 0.158;
    const tall = (wide - lip) / ratio + lip;
    const left = cover.linen + (cover.across - cover.linen - wide) / 2;
    inset(pen, fine, [left, 0.028, wide, tall], picture);
    stamped(pen, fine, () => {
      const line = 0.028 + tall;
      face(pen, 0.074 * fine, 800, 0.055);
      pen.fillText(count, (left - 0.0035) * fine, (line + 0.066) * fine, wide * fine);
      face(pen, 0.0195 * fine, 800, 0.025);
      pen.fillText(caption, left * fine, (line + 0.092) * fine, wide * fine);
    });
  });
};

export const paintLining = (
  pen: Pen,
  { fine, turned, words, sign }: Art & { words: string[]; sign: boolean }
) => {
  pen.fillStyle = '#ff9d58';
  pen.fillRect(0, 0, pen.canvas.width, pen.canvas.height);
  upright(pen, turned, () => {
    const [w, h] = turned ? [cover.along, cover.across] : [cover.across, cover.along];
    pen.strokeStyle = 'rgb(150 52 0 / .32)';
    pen.lineWidth = 0.0011 * fine;
    const [cell, arm, half] = [0.0255, 0.0048, 0.0058];
    for (let row = 0; row * cell < h + cell; row++)
      for (let column = 0; column * cell < w + cell; column++) {
        const x = (column + (row % 2 ? 0.5 : 0)) * cell;
        const y = row * cell;
        pen.beginPath();
        for (const way of [-1, 1]) {
          pen.moveTo((x + way * (half - arm)) * fine, (y + way * half) * fine);
          pen.lineTo((x + way * half) * fine, (y + way * half) * fine);
          pen.lineTo((x + way * half) * fine, (y + way * (half - arm)) * fine);
        }
        pen.stroke();
      }
    if (!words.length) return;
    const size = sign ? 0.026 : 0.019;
    face(pen, size * fine, 800, 0.03);
    const room = (w - 0.07) * fine;
    const longest = Math.max(...words.map((line) => pen.measureText(line).width));
    const wide = Math.min(room, longest) + 0.036 * fine;
    const tall = (words.length * size * 1.32 + 0.028) * fine;
    const [x, y] = [(w * fine - wide) / 2, (h * fine - tall) / 2];
    pen.save();
    pen.shadowColor = 'rgb(70 30 0 / .4)';
    pen.shadowBlur = 0.004 * fine;
    pen.shadowOffsetY = 0.0014 * fine;
    pen.fillStyle = sign ? sky : cream;
    pen.fillRect(x, y, wide, tall);
    pen.restore();
    pen.fillStyle = ink;
    words.forEach((line, i) =>
      pen.fillText(
        line,
        x + 0.018 * fine,
        y + (0.014 + size * (0.98 + i * 1.32)) * fine,
        wide - 0.036 * fine
      )
    );
  });
};
