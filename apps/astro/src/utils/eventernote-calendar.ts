import { parseHTML } from 'linkedom';
import {
  EVENTERNOTE_PROFILE_URL,
  fetchEventernoteHtml,
  parseEventernoteEvents
} from './eventernote-source';
import type { EventernoteEvent } from './eventernote-types';

export type EventernoteCalendar = { events: EventernoteEvent[]; complete: boolean };
type Month = { key: string; url: URL; count: number };

export const calendarRetryDelay = (attempts: number) => (attempts >= 5 ? 3_600_000 : 60_000);

const unique = (events: EventernoteEvent[]) => new Map(events.map((event) => [event.id, event]));

function calendarMonths(html: string) {
  const { document } = parseHTML(html);
  const total = Number(document.title.match(/参加イベント一覧 \((\d+)\)/)?.[1]);
  const profile = new URL(EVENTERNOTE_PROFILE_URL);
  const months = new Map<string, Month>();
  for (const link of document.querySelectorAll('a[href]')) {
    const href = link.getAttribute('href')!;
    if (!URL.canParse(href, profile)) continue;
    const url = new URL(href, profile);
    if (url.origin !== profile.origin || url.pathname !== `${profile.pathname}/events/`) continue;
    const year = url.searchParams.get('year');
    const month = url.searchParams.get('month');
    const count = Number(link.textContent?.trim().replaceAll(',', ''));
    if (!/^\d{4}$/.test(year ?? '') || !/^(?:[1-9]|1[0-2])$/.test(month ?? '')) continue;
    if (!Number.isSafeInteger(count) || count < 0) return;
    const key = `${year}-${month!.padStart(2, '0')}`;
    months.set(key, { key, url, count });
  }
  const result = [...months.values()];
  if (Number.isSafeInteger(total) && result.reduce((sum, month) => sum + month.count, 0) === total)
    return result;
}

const reconciles = (events: Map<string, EventernoteEvent>, months: Month[]) => {
  const counts = new Map<string, number>();
  for (const event of events.values()) {
    const key = event.dateKey.slice(0, 7);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return (
    months.every(({ key, count }) => (counts.get(key) ?? 0) === count) &&
    events.size === months.reduce((sum, month) => sum + month.count, 0)
  );
};

async function recoverMonth(month: Month, found: Map<string, EventernoteEvent>) {
  let remaining = 8;
  const read = async (start: number, size: number) => {
    if (remaining <= 0) return;
    remaining -= 1;
    await new Promise((resolve) => setTimeout(resolve, 300));
    const url = new URL(month.url);
    url.searchParams.set('limit', String(size));
    url.searchParams.set('page', String(start / size + 1));
    const events = unique(parseEventernoteEvents(await fetchEventernoteHtml(url.href)));
    if ([...events.values()].some((event) => !event.dateKey.startsWith(month.key)))
      throw new Error('Invalid Eventernote calendar month');
    for (const [id, event] of events) found.set(id, event);
    if (size === 1 || events.size >= Math.min(size, month.count - start)) return;
    const count = () =>
      [...found.values()].filter((event) => event.dateKey.startsWith(month.key)).length;
    await read(start, size / 2);
    if (start + size / 2 < month.count && count() < month.count)
      await read(start + size / 2, size / 2);
  };
  await read(0, 2 ** Math.ceil(Math.log2(Math.max(1, month.count))));
}

export async function fetchEventernoteCalendar(
  previous?: EventernoteCalendar
): Promise<EventernoteCalendar> {
  const html = await fetchEventernoteHtml(`${EVENTERNOTE_PROFILE_URL}/events?limit=10000`);
  const rows = parseEventernoteEvents(html);
  if (!rows.length && previous?.events.length) throw new Error('Eventernote calendar is empty');
  const events = unique(rows);
  const months = calendarMonths(html);
  const complete = months ? reconciles(events, months) : events.size === rows.length;
  if (complete) return { events: [...events.values()], complete: true };
  if (!previous) return { events: [...events.values()], complete: false };

  const found = unique([...previous.events, ...events.values()]);
  if (months) {
    const keys = new Set(months.map(({ key }) => key));
    for (const [id, event] of found) if (!keys.has(event.dateKey.slice(0, 7))) found.delete(id);
    for (const { key, count } of months) {
      const kept = [...found.values()].filter((event) => event.dateKey.startsWith(key));
      if (kept.length <= count) continue;
      for (const event of kept) found.delete(event.id);
      const current = [...events.values()].filter((event) => event.dateKey.startsWith(key));
      if (current.length <= count) for (const event of current) found.set(event.id, event);
    }
  }
  if (months && !reconciles(found, months)) {
    const month = months.find(
      ({ key, count }) =>
        [...found.values()].filter((event) => event.dateKey.startsWith(key)).length < count
    );
    if (month) await recoverMonth(month, found).catch(() => undefined);
  }
  return { events: [...found.values()], complete: months ? reconciles(found, months) : false };
}
