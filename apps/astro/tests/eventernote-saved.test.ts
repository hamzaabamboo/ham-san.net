import { afterAll, beforeAll, describe, expect, test } from 'bun:test';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const day = 86_400_000;
const dateOf = (time: number) => new Date(time + 9 * 3_600_000).toISOString().slice(0, 10);

const row = (id: number) =>
  `<li><div class="date"><p>2026-05-0${id}</p></div><div class="event"><h4><a href="/events/${id}">Example ${id}</a></h4><div class="place"><a href="/places/1">Example hall</a></div><div class="actor"><ul><li><a href="/actors/a/1">Example artist</a></li></ul></div></div></li>`;
const list = (ids: number[], total = ids.length) =>
  `<html><head><title>参加イベント一覧 (${total})</title></head><body><a href="/users/HamP_punipuni/events/?year=2026&amp;month=5">${total}</a><div class="gb_event_list"><ul>${ids.map(row).join('')}</ul></div></body></html>`;
const profile = (artist: string, href: string) =>
  `<div class="gb_users_side_profile"><h2 class="name1">Example</h2><h3 class="name2">Example</h3></div><div class="gb_score_table">${'<p class="number"><a>1</a></p>'.repeat(3)}</div><ul class="gb_actors_list"><li class="c1"><a href="${href}">${artist}</a></li></ul>`;

const event = (id: number, dateKey = `2026-05-0${id}`) => ({
  id: String(id),
  title: `Example ${id}`,
  url: `https://www.eventernote.com/events/${id}`,
  dateText: dateKey,
  dateKey,
  venue: 'Example hall',
  artists: ['Example artist']
});
const file = {
  format: 1,
  savedAt: Date.now() - 300_000,
  calendar: { complete: true, events: [1, 2, 3, 4].map((id) => event(id)) },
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

const withoutArtists = profile('', '').replace(/<ul class="gb_actors_list">.*<\/ul>/, '');
const noEvents =
  '<html><body><div class="span8 page"><p class="t2">イベントはありません</p></div></body></html>';

/** What Eventernote answers. An answer left out means that it cannot be reached. */
type Answers = { calendar?: string; month?: string; profile?: string; artist?: string };
const complete: Answers = {
  calendar: list([1, 2, 3, 4]),
  profile: profile('Example artist', '/actors/a/1'),
  artist: list([1, 2])
};
type Seen = {
  ids: string[];
  past: number;
  coming: number;
  artists: [name: string, dates: number | null][];
  notice: boolean;
  fetchedAt: string;
};

/** Every start needs its own process: the calendar lives in the memory of the server. */
const start = async (path: string, answers: Answers) => {
  const code = `
    const answers = ${JSON.stringify(answers)};
    globalThis.fetch = async (input) => {
      const url = new URL(String(input));
      const kind = !url.pathname.endsWith('/events') && !url.pathname.endsWith('/events/') ? 'profile' : url.pathname.startsWith('/actors') ? 'artist' : url.searchParams.has('year') ? 'month' : 'calendar';
      if (!answers[kind]) throw new Error('down');
      return new Response(answers[kind]);
    };
    const { getEventernotePage, getEventernoteReport, getEventernoteSummary, reportDeadline } = await import('./src/utils/eventernote-report');
    const seen = (report) => report && {
      ids: report.events.map(({ id }) => id).sort(),
      past: report.totalEvents,
      coming: report.nextEvents.length,
      artists: report.profile.favoriteArtists.map(({ name, eventDates }) => [name, eventDates?.length ?? null]),
      notice: Boolean(report.calendarIncomplete || report.attendanceIncomplete),
      fetchedAt: report.fetchedAt
    };
    const pages = await Promise.all([1, 2, 3].map(() => getEventernotePage()));
    const summary = await getEventernoteSummary().catch(() => undefined);
    const until = pages[0].history && reportDeadline(pages[0].history) - Date.now();
    await new Promise((resolve) => setTimeout(resolve, 1300));
    const later = await getEventernoteReport().catch(() => undefined);
    console.log(JSON.stringify({ pages: pages.map(({ history, pending }) => ({ ...seen(history), pending })), summary: summary?.events.length, until, later: seen(later), again: later && reportDeadline(later) - Date.now() }));
    process.exit(0);`;
  const run = Bun.spawn([process.execPath, '-e', code], {
    cwd: join(import.meta.dir, '..'),
    env: { ...process.env, EVENTS_FILE: path },
    stdout: 'pipe',
    stderr: 'pipe'
  });
  const [out, error] = await Promise.all([
    new Response(run.stdout).text(),
    new Response(run.stderr).text()
  ]);
  if (await run.exited) throw new Error(error);
  return JSON.parse(out.trim().split('\n').at(-1)!) as {
    pages: (Partial<Seen> & { pending: boolean })[];
    summary?: number;
    until?: number;
    again?: number;
    later?: Seen;
  };
};

describe('the calendar from the build', () => {
  let folder = '';
  const save = async (name: string, content: unknown) => {
    const path = join(folder, name);
    await writeFile(path, typeof content === 'string' ? content : JSON.stringify(content));
    return path;
  };
  let good = '';
  beforeAll(async () => {
    folder = await mkdtemp(join(tmpdir(), 'events-'));
    good = await save('good.json', file);
  });
  afterAll(() => rm(folder, { recursive: true, force: true }));

  test('fills the first pages, artists included, and gives way to the first own read', async () => {
    const { pages, summary, until, later } = await start(good, complete);
    for (const page of pages)
      expect(page).toMatchObject({
        ids: ['1', '2', '3', '4'],
        artists: [['Example artist', 1]],
        notice: false,
        pending: false,
        fetchedAt: new Date(file.savedAt).toISOString()
      });
    expect(summary).toBe(4);
    expect(until).toBeLessThanOrEqual(60_000);
    expect(later).toMatchObject({ ids: ['1', '2', '3', '4'], artists: [['Example artist', 2]] });
    expect(Date.parse(later!.fetchedAt)).toBeGreaterThan(file.savedAt);
  });

  test('fills in an event that the first read leaves out', async () => {
    const { later } = await start(good, { ...complete, calendar: list([1, 2, 3, 3], 4) });
    expect(later).toMatchObject({ ids: ['1', '2', '3', '4'], notice: false });
  });

  test('loses an event that was taken off, also when the first read is incomplete', async () => {
    const incomplete = { ...complete, calendar: list([1, 2, 2], 3) };
    const recovered = await start(good, { ...incomplete, month: list([1, 2, 3]) });
    expect(recovered.later).toMatchObject({ ids: ['1', '2', '3'], notice: false });
    const { later } = await start(good, incomplete);
    expect(later).toMatchObject({ ids: ['1', '2'], notice: true });
  });

  test('takes in a new event', async () => {
    const { later } = await start(good, { ...complete, calendar: list([1, 2, 3, 4, 5]) });
    expect(later?.ids).toEqual(['1', '2', '3', '4', '5']);
  });

  test('counts an event as past that has passed since the build', async () => {
    const now = Date.now();
    const events = [event(1, dateOf(now - 2 * day)), event(2, dateOf(now + 2 * day))];
    const path = await save('passed.json', {
      ...file,
      savedAt: now - 4 * day,
      calendar: { complete: true, events }
    });
    const { pages } = await start(path, {});
    expect(pages[0]).toMatchObject({ past: 1, coming: 1 });
  });

  test('is used with an artist that has no address', async () => {
    const favoriteArtists = [...file.profile.favoriteArtists, { name: 'No address', count: 1 }];
    const path = await save('address.json', {
      ...file,
      profile: { ...file.profile, favoriteArtists }
    });
    expect((await start(path, {})).pages[0].ids).toEqual(['1', '2', '3', '4']);
  });

  test('stays with its own date while Eventernote is down, even after three weeks', async () => {
    const savedAt = Date.now() - 21 * day;
    const path = await save('old.json', { ...file, savedAt });
    const { pages, summary, until, later } = await start(path, {});
    expect(pages[0]).toMatchObject({
      ids: ['1', '2', '3', '4'],
      fetchedAt: new Date(savedAt).toISOString()
    });
    expect(summary).toBe(4);
    expect(until).toBeLessThanOrEqual(60_000);
    expect(later).toMatchObject({ ids: ['1', '2', '3', '4'], artists: [['Example artist', 1]] });
  });

  test('follows a change of the favourite artists', async () => {
    const other = { ...complete, profile: profile('Another artist', '/actors/b/2') };
    expect((await start(good, other)).later?.artists).toEqual([['Another artist', 2]]);
    const { later } = await start(good, { ...other, artist: undefined });
    expect(later).toMatchObject({ artists: [['Another artist', null]], notice: true });
  });

  test('keeps the dates of an artist whose answer fails and asks again soon', async () => {
    const { later, again } = await start(good, { ...complete, artist: undefined });
    expect(later).toMatchObject({ artists: [['Example artist', 1]], notice: false });
    expect(again).toBeLessThanOrEqual(60_000);
  });

  test('keeps the artists when the profile page comes without them, and still takes in new events', async () => {
    const { later } = await start(good, {
      ...complete,
      calendar: list([1, 2, 3, 4, 5]),
      profile: withoutArtists
    });
    expect(later).toMatchObject({
      ids: ['1', '2', '3', '4', '5'],
      artists: [['Example artist', 2]],
      notice: false
    });
  });

  test('keeps the events when Eventernote says that there are none', async () => {
    const { later, again } = await start(good, { ...complete, calendar: noEvents });
    expect(later).toMatchObject({
      ids: ['1', '2', '3', '4'],
      artists: [['Example artist', 1]],
      fetchedAt: new Date(file.savedAt).toISOString()
    });
    expect(again).toBeLessThanOrEqual(60_000);
  });

  test.each([
    ['missing', undefined],
    ['broken', '{"format":1,'],
    ['of another format', { ...file, format: 2 }],
    ['incomplete', { ...file, calendar: { ...file.calendar, complete: false } }],
    ['without artists', { ...file, profile: { ...file.profile, favoriteArtists: [] } }],
    [
      'without the dates of an artist',
      {
        ...file,
        profile: {
          ...file.profile,
          favoriteArtists: [{ name: 'Example artist', count: 1, href: '/actors/a/1' }]
        }
      }
    ]
  ])('counts as none when it is %s', async (name, content) => {
    const path = content ? await save(`${name}.json`, content) : join(folder, 'nothing.json');
    expect((await start(path, complete)).later).toMatchObject({ ids: ['1', '2', '3', '4'] });
    const down = await start(path, {});
    expect(down.pages[0].ids).toBeUndefined();
    expect(down.later).toBeUndefined();
  });
});

describe('saving the calendar in the build', () => {
  /** The first answers hold for 300 ms, the second try comes after 600 ms and gets the next ones. */
  const collect = async (rounds: Answers[]) => {
    const code = `
      const rounds = ${JSON.stringify(rounds)};
      let round = 0;
      const asked = [];
      globalThis.fetch = async (input) => {
        const url = new URL(String(input));
        const kind = !url.pathname.endsWith('/events') && !url.pathname.endsWith('/events/') ? 'profile' : url.pathname.startsWith('/actors') ? 'artist' : url.searchParams.has('year') ? 'month' : 'calendar';
        if (kind === 'calendar') asked.push(Date.now());
        const answer = rounds[Math.min(round, rounds.length - 1)][kind];
        if (!answer) throw new Error('down');
        return new Response(answer);
      };
      const { collectEvents } = await import('./src/utils/eventernote-saved');
      setTimeout(() => { round = 1; }, 300);
      const saved = await collectEvents(2, 600);
      console.log(JSON.stringify({ artists: saved?.profile.favoriteArtists.map(({ name }) => name), late: saved && saved.savedAt - asked[0], asked: asked.length }));
      process.exit(0);`;
    const run = Bun.spawn([process.execPath, '-e', code], {
      cwd: join(import.meta.dir, '..'),
      stdout: 'pipe',
      stderr: 'pipe'
    });
    const [out, error] = await Promise.all([
      new Response(run.stdout).text(),
      new Response(run.stderr).text()
    ]);
    if (await run.exited) throw new Error(error);
    return JSON.parse(out.trim().split('\n').at(-1)!) as {
      artists?: string[];
      late?: number;
      asked: number;
    };
  };

  test('asks again for a profile without artists and keeps the time of the calendar', async () => {
    const saved = await collect([{ ...complete, profile: withoutArtists }, complete]);
    expect(saved).toMatchObject({ artists: ['Example artist'], asked: 1 });
    expect(saved.late).toBeLessThan(300);
  });

  test('saves nothing without artists', async () => {
    expect((await collect([{ ...complete, profile: withoutArtists }])).artists).toBeUndefined();
  });
});
