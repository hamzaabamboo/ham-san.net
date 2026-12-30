import { ownSwipes, sideways } from '~/utils/own-swipes';

const markOf = (target: EventTarget | null) =>
  target instanceof Element ? target.closest<HTMLElement>('[data-mark]') : null;

const read = (chart: HTMLElement, mark: HTMLElement | null) => {
  const reading = chart.querySelector<HTMLElement>('[data-chart-reading]');
  const detail = chart.querySelector<HTMLElement>('[data-chart-detail]');
  chart
    .querySelectorAll('[data-mark][data-active]')
    .forEach((item) => item !== mark && item.removeAttribute('data-active'));
  mark?.setAttribute('data-active', '');
  if (reading)
    reading.textContent = mark?.getAttribute('aria-label') ?? reading.dataset.default ?? '';
  if (detail)
    detail.textContent = mark ? (mark.dataset.detail ?? '') : (detail.dataset.default ?? '');
};

const rest = (chart: HTMLElement) => {
  const focused = markOf(document.activeElement);
  read(chart, focused && chart.contains(focused) ? focused : null);
};

const under = (chart: HTMLElement, event: PointerEvent) => {
  const direct = markOf(document.elementFromPoint(event.clientX, event.clientY));
  if (direct && chart.contains(direct)) return direct;
  if (chart.hasAttribute('data-chart-grid')) return null;
  const marks = Array.from(chart.querySelectorAll<HTMLElement>('[data-mark]'));
  return marks.reduce<HTMLElement | null>((best, mark) => {
    const gap = (item: HTMLElement) => {
      const { left, width } = item.getBoundingClientRect();
      return Math.abs(left + width / 2 - event.clientX);
    };
    return !best || gap(mark) < gap(best) ? mark : best;
  }, null);
};

const moveMark = (chart: HTMLElement, mark: HTMLElement, key: string) => {
  const marks = Array.from(chart.querySelectorAll<HTMLElement>('[data-mark]'));
  const index = marks.indexOf(mark);
  const grid = chart.hasAttribute('data-chart-grid');
  const steps: Record<string, number> = grid
    ? { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 }
    : { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1 };
  const target =
    key === 'Home' ? 0 : key === 'End' ? marks.length - 1 : key in steps ? index + steps[key] : -1;
  const next = marks[target];
  if (key in steps || key === 'Home' || key === 'End') {
    if (next) {
      mark.tabIndex = -1;
      next.tabIndex = 0;
      next.focus({ preventScroll: true });
      next.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
    return true;
  }
  return false;
};

type Lines = { months: string[]; series: { name: string; counts: number[] }[] };
const lineData = new WeakMap<HTMLElement, Lines>();

const readLines = (figure: HTMLElement, index: number) => {
  let data = lineData.get(figure);
  if (!data) {
    data = JSON.parse(figure.dataset.lines ?? '{}') as Lines;
    lineData.set(figure, data);
  }
  const { months, series } = data;
  const area = figure.querySelector<HTMLElement>('[data-lines-area]')!;
  const last = months.length - 1;
  const place = Math.min(last, Math.max(0, index));
  const numbers = new Intl.NumberFormat(document.documentElement.lang);
  area.style.setProperty('--at', `${last ? (place / last) * 100 : 0}%`);
  area.setAttribute('aria-valuenow', String(place));
  area.setAttribute(
    'aria-valuetext',
    `${months[place]}: ${series.map(({ name, counts }) => `${name} ${numbers.format(counts[place])}`).join(', ')}`
  );
  figure.querySelector('[data-lines-month]')!.textContent = months[place];
  figure.querySelectorAll('[data-lines-value]').forEach((value, row) => {
    value.textContent = numbers.format(series[row].counts[place]);
  });
};

const lineAt = (area: HTMLElement, clientX: number) => {
  const { left, width } = area.getBoundingClientRect();
  const last = Number(area.getAttribute('aria-valuemax'));
  return Math.round(((clientX - left) / width) * last);
};

export const keepChartSwipes = (root: HTMLElement) =>
  root
    .querySelectorAll<HTMLElement>(
      '[data-chart]:not([data-chart-grid]) [data-chart-plot], [data-lines-area]'
    )
    .forEach((area) => ownSwipes(area, undefined, sideways));

export const connectCharts = (root: HTMLElement) => {
  keepChartSwipes(root);
  const follow = (event: PointerEvent) => {
    if (!(event.target instanceof Element)) return;
    const plot = event.target.closest<HTMLElement>('[data-chart-plot]');
    const chart = plot?.closest<HTMLElement>('[data-chart]');
    if (chart) {
      if (chart.hasAttribute('data-chart-grid') && event.pointerType !== 'mouse') return;
      const mark = under(chart, event);
      if (mark) read(chart, mark);
      return;
    }
    const area = event.target.closest<HTMLElement>('[data-lines-area]');
    const figure = area?.closest<HTMLElement>('[data-lines]');
    if (area && figure) {
      area.dataset.active = '';
      readLines(figure, lineAt(area, event.clientX));
    }
  };
  root.addEventListener('pointermove', follow, { passive: true });
  root.addEventListener('pointerdown', follow, { passive: true });
  root.addEventListener('pointerout', (event) => {
    if (event.pointerType !== 'mouse' || !(event.target instanceof Element)) return;
    const zone = event.target.closest<HTMLElement>('[data-chart-plot], [data-lines-area]');
    if (!zone || (event.relatedTarget instanceof Node && zone.contains(event.relatedTarget)))
      return;
    const chart = zone.closest<HTMLElement>('[data-chart]');
    if (chart) rest(chart);
    const figure = zone.closest<HTMLElement>('[data-lines]');
    if (figure && document.activeElement !== zone) {
      delete zone.dataset.active;
      readLines(figure, Infinity);
    }
  });
  root.addEventListener('click', (event) => {
    const mark = markOf(event.target);
    const chart = mark?.closest<HTMLElement>('[data-chart]');
    if (!mark || !chart) return;
    chart.querySelectorAll<HTMLElement>('[data-mark][tabindex="0"]').forEach((item) => {
      item.tabIndex = -1;
    });
    mark.tabIndex = 0;
    read(chart, mark);
  });
  root.addEventListener('focusin', (event) => {
    const mark = markOf(event.target);
    const chart = mark?.closest<HTMLElement>('[data-chart]');
    if (mark && chart) read(chart, mark);
  });
  root.addEventListener('focusout', (event) => {
    const chart = markOf(event.target)?.closest<HTMLElement>('[data-chart]');
    if (chart && !(event.relatedTarget instanceof Node && chart.contains(event.relatedTarget)))
      read(chart, null);
  });
  root.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const mark = markOf(event.target);
    const chart = mark?.closest<HTMLElement>('[data-chart]');
    if (mark && chart) {
      if (moveMark(chart, mark, event.key)) event.preventDefault();
      return;
    }
    const area = event.target instanceof HTMLElement ? event.target : null;
    const figure = area?.matches('[data-lines-area]')
      ? area.closest<HTMLElement>('[data-lines]')
      : null;
    if (!area || !figure) return;
    const now = Number(area.getAttribute('aria-valuenow'));
    const places: Record<string, number> = {
      ArrowLeft: now - 1,
      ArrowDown: now - 1,
      ArrowRight: now + 1,
      ArrowUp: now + 1,
      PageDown: now - 12,
      PageUp: now + 12,
      Home: 0,
      End: Infinity
    };
    if (!(event.key in places)) return;
    event.preventDefault();
    area.dataset.active = '';
    readLines(figure, places[event.key]);
  });
};
