import { afterAll, beforeAll, describe, expect, test } from 'bun:test';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const row = (id: number) =>
  `<li><div class="date"><p>2026-05-0${id}</p></div><div class="event"><h4><a href="/events/${id}">Example ${id}</a></h4><div class="place"><a href="/places/1">Example hall</a></div><div class="actor"><ul><li><a href="/actors/1">Example artist</a></li></ul></div></div></li>`;
const calendarPage = (ids: number[], total: number) =>
  `<html><head><title>参加イベント一覧 (${total})</title></head><body><a href="/users/HamP_punipuni/events/?year=2026&amp;month=5">${total}</a><div class="gb_event_list"><ul>${ids.map(row).join('')}</ul></div></body></html>`;
const profilePage = `<div class="gb_users_side_profile"><h2 class="name1">Example</h2><h3 class="name2">Example</h3></div><div class="gb_score_table">${'<p class="number"><a>1</a></p>'.repeat(3)}</div><ul class="gb_actors_list"><li class="c1"><a href="/actors/a/1">Example artist</a></li></ul>`;

const event = (id: number) => ({
  id: String(id),
  title: `Example ${id}`,
  url: `https://www.eventernote.com/events/${id}`,
  dateText: `2026-05-0${id}`,
  dateKey: `2026-05-0${id}`,
  venue: 'Example hall',
  artists: ['Example artist']
});
const saved = {
  savedAt: Date.now() - 300_000,
  calendar: { complete: true, events: [1, 2, 3, 4].map(event) },
  profile: {
    username: 'Example',
    displayName: 'Example',
    bio: '',
    following: 1,
    followers: 1,
    profileEventCount: 4,
    favoriteArtists: [
      { name: 'Example artist', count: 1, href: '/actors/a/1', eventDates: ['2026-05-01'] }
    ]
  }
};

/** Every start needs its own process: the calendar lives in the memory of the server. */
const start = async (file: string, answer: 'down' | 'full' | 'one missing') => {
  const code = `
    const calendar = ${JSON.stringify({ full: calendarPage([1, 2, 3, 4], 4), 'one missing': calendarPage([1, 2, 3, 3], 4) })};
    globalThis.fetch = async (input) => {
      if (${JSON.stringify(answer)} === 'down') throw new Error('down');
      const path = new URL(String(input)).pathname;
      return new Response(path.endsWith('/events') ? calendar[path.startsWith('/users') ? ${JSON.stringify(answer)} : 'full'] : ${JSON.stringify(profilePage)});
    };
    const { getEventernotePage, getEventernoteReport, getEventernoteSummary, reportDeadline } = await import('./src/utils/eventernote-report');
    const first = await getEventernotePage();
    const summary = await getEventernoteSummary().catch(() => undefined);
    const until = first.history && reportDeadline(first.history) - Date.now();
    await new Promise((resolve) => setTimeout(resolve, 900));
    const later = await getEventernoteReport().catch(() => undefined);
    const seen = (report) => report && { events: report.events.length, notice: Boolean(report.calendarIncomplete || report.attendanceIncomplete), fetchedAt: report.fetchedAt };
    console.log(JSON.stringify({ first: seen(first.history), pending: first.pending, summary: summary?.events.length, until, later: seen(later) }));
    process.exit(0);`;
  const run = Bun.spawn([process.execPath, '-e', code], {
    cwd: join(import.meta.dir, '..'),
    env: { ...process.env, EVENTS_FILE: file },
    stdout: 'pipe',
    stderr: 'pipe'
  });
  const [out, error] = await Promise.all([
    new Response(run.stdout).text(),
    new Response(run.stderr).text()
  ]);
  if (await run.exited) throw new Error(error);
  return JSON.parse(out.trim().split('\n').at(-1)!);
};

describe('the calendar from the build', () => {
  let folder = '';
  const file = (name: string) => join(folder, name);
  beforeAll(async () => {
    folder = await mkdtemp(join(tmpdir(), 'events-'));
    await writeFile(file('good.json'), JSON.stringify(saved));
    await writeFile(file('broken.json'), '{"savedAt":');
    const partial = { ...saved, calendar: { ...saved.calendar, complete: false } };
    await writeFile(file('partial.json'), JSON.stringify(partial));
  });
  afterAll(() => rm(folder, { recursive: true, force: true }));

  test('is shown at once, with its own time, and replaced by the first read', async () => {
    const { first, pending, summary, until, later } = await start(file('good.json'), 'full');
    expect(first).toEqual({
      events: 4,
      notice: false,
      fetchedAt: new Date(saved.savedAt).toISOString()
    });
    expect(pending).toBe(false);
    expect(summary).toBe(4);
    expect(until).toBeLessThanOrEqual(60_000);
    expect(later).toMatchObject({ events: 4, notice: false });
    expect(Date.parse(later.fetchedAt)).toBeGreaterThan(saved.savedAt);
  });

  test('fills in an event that the first read leaves out', async () => {
    const { first, later } = await start(file('good.json'), 'one missing');
    expect(first.events).toBe(4);
    expect(later).toMatchObject({ events: 4, notice: false });
  });

  test('stays while Eventernote is down', async () => {
    const { first, summary, later } = await start(file('good.json'), 'down');
    expect(first.events).toBe(4);
    expect(summary).toBe(4);
    expect(later).toMatchObject({ events: 4, notice: false });
  });

  test.each(['missing.json', 'broken.json', 'partial.json'])(
    'without a usable file the server reads by itself: %s',
    async (name) => {
      const { first, later } = await start(file(name), 'full');
      expect(first ?? later).toMatchObject({ events: 4, notice: false });
      const down = await start(file(name), 'down');
      expect(down.first).toBeUndefined();
      expect(down.later).toBeUndefined();
    }
  );
});
