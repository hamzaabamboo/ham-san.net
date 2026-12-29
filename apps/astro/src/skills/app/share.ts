import type { Hobby } from '../data/types';

export type Shown = { hobby: Hobby; number: number; name: string; level: string };
const [WIDTH, MARGIN, CELL, SMALL, PER_ROW] = [1080, 72, 312, 164, 5];

/** The badges as they stand on the page, with the colours worked out, because a picture knows no page styles. */
const picture = async (svg: SVGElement) => {
  const copy = svg.cloneNode(true) as SVGElement;
  const parts = [...svg.querySelectorAll<SVGElement>('*')];
  copy.querySelectorAll<SVGElement>('*').forEach((part, index) => {
    const style = getComputedStyle(parts[index]);
    for (const name of ['fill', 'stroke'] as const)
      if (part.hasAttribute(name)) part.setAttribute(name, style[name]);
  });
  // A picture inside a picture is only drawn when it brings its own data.
  await Promise.all(
    [...copy.querySelectorAll('image')].map(async (part) => {
      const blob = await (await fetch(part.getAttribute('href')!)).blob();
      part.setAttribute(
        'href',
        await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(reader.error);
          reader.readAsDataURL(blob);
        })
      );
    })
  );
  copy.setAttribute('width', '300');
  copy.setAttribute('height', '300');
  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
  await image.decode();
  return image;
};

/** Draws the total view on this device. Nothing is sent anywhere. */
export const drawTotal = async (root: HTMLElement, title: string, shown: Shown[]) => {
  const [main, rest] = [
    shown.filter(({ number }) => number),
    shown.filter(({ number }) => !number)
  ];
  const below = 240 + Math.ceil(main.length / 3) * CELL;
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = below + Math.ceil(rest.length / PER_ROW) * SMALL + 60;
  const pen = canvas.getContext('2d')!;
  const style = getComputedStyle(root);
  const face = getComputedStyle(document.body).getPropertyValue('--font-body') || style.fontFamily;
  pen.fillStyle = getComputedStyle(root.closest<HTMLElement>('[data-field]')!).backgroundColor;
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.fillStyle = style.getPropertyValue('--band');
  pen.fillRect(0, 0, WIDTH, 196);
  pen.fillStyle = style.color;
  for (let x = 6; x < WIDTH; x += 20) {
    pen.beginPath();
    pen.arc(x, 196, 5, 0, 7);
    pen.fill();
  }
  const fit = (text: string, size: number, room: number, x: number, y: number) => {
    let now = size;
    do {
      pen.font = `800 ${now}px ${face}`;
      now -= 1;
    } while (pen.measureText(text).width > room && now > 12);
    pen.fillText(text, x, y);
  };
  pen.textAlign = 'left';
  fit(title, 68, WIDTH - MARGIN * 2, MARGIN, 122);
  pen.textAlign = 'center';
  for (const [index, { hobby, name, level }] of main.entries()) {
    const across = Math.min(3, main.length - Math.floor(index / 3) * 3);
    const x = WIDTH / 2 + ((index % 3) - (across - 1) / 2) * CELL;
    const y = 230 + Math.floor(index / 3) * CELL;
    pen.drawImage(
      await picture(root.querySelector<SVGElement>(`[data-badge="${hobby.id}"]`)!),
      x - 85,
      y,
      170,
      170
    );
    fit(name, 34, CELL - 24, x, y + 214);
    fit(level, 26, CELL - 24, x, y + 250);
  }
  for (const [index, { hobby, name }] of rest.entries()) {
    const inRow = Math.min(PER_ROW, rest.length - Math.floor(index / PER_ROW) * PER_ROW);
    const x = WIDTH / 2 + ((index % PER_ROW) - (inRow - 1) / 2) * SMALL;
    const y = below + 10 + Math.floor(index / PER_ROW) * SMALL;
    pen.drawImage(
      await picture(root.querySelector<SVGElement>(`[data-badge="${hobby.id}"]`)!),
      x - 36,
      y,
      72,
      72
    );
    pen.font = `800 22px ${face}`;
    const words = name.split(' ');
    const lines =
      pen.measureText(name).width > SMALL - 16 && words.length > 1
        ? [
            words.slice(0, Math.ceil(words.length / 2)).join(' '),
            words.slice(Math.ceil(words.length / 2)).join(' ')
          ]
        : [name];
    lines.forEach((text, row) => fit(text, 22, SMALL - 16, x, y + 104 + row * 26));
  }
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('no picture'))), 'image/png')
  );
};

export const share = async (blob: Blob, title: string) => {
  const file = new File([blob], 'skill-trees.png', { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] }))
    return navigator.share({ files: [file], title }).catch(() => undefined);
  const address = URL.createObjectURL(blob);
  Object.assign(document.createElement('a'), { href: address, download: file.name }).click();
  setTimeout(() => URL.revokeObjectURL(address), 10_000);
};
