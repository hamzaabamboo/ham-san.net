import { describe, expect, spyOn, test } from 'bun:test';
import { fetchEventernoteCalendar } from '../src/utils/eventernote-calendar';
import { buildEventernoteReport, reportDeadline } from '../src/utils/eventernote-report';

const row = (id: number) =>
  `<li><div class="date"><p>2026-05-01</p></div><div class="event"><h4><a href="/events/${id}">Example ${id}</a></h4><div class="place"><a href="/places/1">Example hall</a></div><div class="actor"><ul><li><a href="/actors/1">Example artist</a></li></ul></div></div></li>`;
const page = (ids: number[], total = ids.length) =>
  `<title>参加イベント一覧 (${total})</title><a href="/users/HamP_punipuni/events/?year=2026&amp;month=5">${total}</a><div class="gb_event_list"><ul>${ids.map(row).join('')}</ul></div>`;
const ids = Array.from({ length: 540 }, (_, index) => index + 1);

describe('incomplete personal calendar', () => {
  test('shows the first deduplicated answer without requiring a later complete answer', async () => {
    const fetchSpy = spyOn(globalThis, 'fetch').mockImplementation(
      async () => new Response(page([...ids.slice(1), 2]))
    );
    try {
      const first = await fetchEventernoteCalendar();
      expect(first.events).toHaveLength(539);
      expect(first.complete).toBe(false);
      expect(fetchSpy).toHaveBeenCalledTimes(1);
      const again = await fetchEventernoteCalendar(first);
      expect(again.events).toHaveLength(539);
      expect(again.complete).toBe(false);
    } finally {
      fetchSpy.mockRestore();
    }
  });

  test('combines complementary duplicate answers without losing recovered events', async () => {
    const fetchSpy = spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response(page([...ids.slice(1), 2])))
      .mockResolvedValueOnce(new Response(page([...ids.filter((id) => id !== 2), 3])))
      .mockResolvedValueOnce(new Response(page([...ids.slice(1), 2])));
    try {
      const first = await fetchEventernoteCalendar();
      const second = await fetchEventernoteCalendar(first);
      expect(second.events).toHaveLength(540);
      expect(second.complete).toBe(true);
      const third = await fetchEventernoteCalendar(second);
      expect(third.events).toHaveLength(540);
      expect(third.complete).toBe(true);
      expect(fetchSpy).toHaveBeenCalledTimes(3);
    } finally {
      fetchSpy.mockRestore();
    }
  });

  test('recovers a missing event through smaller month pages on a later attempt', async () => {
    const reads: string[] = [];
    const fetchSpy = spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = new URL(String(input));
      reads.push(url.search);
      if (!url.searchParams.has('year')) return new Response(page([1, 2, 3, 3]));
      const size = Number(url.searchParams.get('limit'));
      const start = (Number(url.searchParams.get('page')) - 1) * size;
      const rows = [1, 2, 3, 4].slice(start, start + size);
      return new Response(page(rows.length > 1 ? rows.map((id) => (id === 4 ? 3 : id)) : rows, 4));
    });
    try {
      const first = await fetchEventernoteCalendar();
      expect(first.events).toHaveLength(3);
      expect(reads).toHaveLength(1);
      const recovered = await fetchEventernoteCalendar(first);
      expect(recovered.events.map(({ id }) => id).sort()).toEqual(['1', '2', '3', '4']);
      expect(recovered.complete).toBe(true);
      expect(reads).toContain('?year=2026&month=5&limit=1&page=4');
      expect(reads.length).toBeLessThanOrEqual(10);
    } finally {
      fetchSpy.mockRestore();
    }
  });

  test('keeps useful rows when month recovery fails and accepts a complete deletion', async () => {
    const fetchSpy = spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response(page([1, 2, 3, 3])))
      .mockResolvedValueOnce(new Response(page([1, 2, 3, 3])))
      .mockResolvedValueOnce(new Response('unavailable', { status: 503 }))
      .mockResolvedValueOnce(new Response(page([1, 2])));
    try {
      const first = await fetchEventernoteCalendar();
      const second = await fetchEventernoteCalendar(first);
      expect(second.events).toHaveLength(3);
      expect(second.complete).toBe(false);
      const deleted = await fetchEventernoteCalendar(second);
      expect(deleted.events).toHaveLength(2);
      expect(deleted.complete).toBe(true);
    } finally {
      fetchSpy.mockRestore();
    }
  });

  test('deduplicates every aggregate and retries incomplete reports in one minute', async () => {
    const fetchSpy = spyOn(globalThis, 'fetch').mockResolvedValue(new Response(page([1, 2, 2])));
    try {
      const calendar = await fetchEventernoteCalendar();
      const now = Date.parse('2026-05-06T12:00:00+09:00');
      const report = buildEventernoteReport(
        {
          username: 'Example',
          displayName: 'Example',
          bio: '',
          following: 0,
          followers: 0,
          profileEventCount: 3,
          favoriteArtists: [],
          avatarUrl: undefined
        },
        [...calendar.events, calendar.events[0]],
        now
      );
      expect(report.totalEvents).toBe(2);
      expect(report.yearlyBreakdown[0].count).toBe(2);
      expect(report.topArtists[0].count).toBe(2);
      expect(report.totalArtistAppearances).toBe(2);
      expect(reportDeadline({ ...report, calendarIncomplete: true }, now)).toBe(now + 60_000);
    } finally {
      fetchSpy.mockRestore();
    }
  });
});
