import { describe, expect, spyOn, test } from 'bun:test';
import { withFreshLastGoodState } from '../src/utils/cms-cache';
import { fetchEventernoteCalendar, uniqueEvents } from '../src/utils/eventernote-calendar';
import {
  buildEventernoteReport,
  getEventernoteSummary,
  parseEventernoteEvents
} from '../src/utils/eventernote-report';
import type { EventernoteProfile } from '../src/utils/eventernote-types';

const rows = Array.from({ length: 540 }, (_, index) => {
  const date = new Date(Date.UTC(2026, 5, 1 - index)).toISOString().slice(0, 10);
  return `<li><div class="date"><p>${date}</p></div><div class="event">
    <h4><a href="/events/${100000 + index}">Example concert ${index}</a></h4>
    <div class="place"><a href="/places/1">Example hall</a></div>
    <div class="actor"><ul><li><a href="/actors/1">Example artist</a></li></ul></div>
  </div></li>`;
});
const page = (items: string[]) => `<div class="gb_event_list"><ul>${items.join('')}</ul></div>`;
const complete = page(rows);
const brokenA = page([
  ...rows.filter((_, index) => ![0, 1, 2].includes(index)),
  ...rows.slice(100, 103)
]);
const brokenB = page([
  ...rows.filter((_, index) => ![0, 3].includes(index)),
  ...rows.slice(200, 202)
]);
const removed = page(rows.slice(1));
const profile: EventernoteProfile = {
  username: 'example',
  displayName: 'Example',
  bio: '',
  following: 0,
  followers: 0,
  profileEventCount: 540,
  favoriteArtists: [],
  avatarUrl: undefined
};

describe('Eventernote calendar completeness', () => {
  test('counts event IDs once even when duplicate rows are out of order', () => {
    const eventsA = parseEventernoteEvents(brokenA);
    const eventsB = parseEventernoteEvents(brokenB);
    expect(parseEventernoteEvents(complete)).toHaveLength(540);
    expect(eventsA).toHaveLength(540);
    expect(eventsB).toHaveLength(540);
    expect(uniqueEvents(eventsA)).toHaveLength(537);
    expect(uniqueEvents(eventsB)).toHaveLength(538);
    expect(uniqueEvents([...eventsA, ...eventsB])).toHaveLength(539);
    const report = buildEventernoteReport(
      profile,
      eventsA,
      Date.parse('2026-12-29T00:00:00+09:00')
    );
    expect(report.totalEvents).toBe(537);
    expect(report.events).toHaveLength(537);
    expect(report.yearlyBreakdown.reduce((sum, item) => sum + item.count, 0)).toBe(537);
    expect(report.monthlyBreakdown.reduce((sum, item) => sum + item.count, 0)).toBe(537);
    expect(report.totalArtistAppearances).toBe(537);
  });

  test('retries incomplete answers gently and stops at a complete answer', async () => {
    const answers = [brokenA, brokenB, complete];
    const requestedAt: number[] = [];
    const fetchSpy = spyOn(globalThis, 'fetch').mockImplementation(async () => {
      requestedAt.push(performance.now());
      return new Response(answers.shift()!);
    });
    try {
      expect(await fetchEventernoteCalendar()).toHaveLength(540);
      expect(fetchSpy).toHaveBeenCalledTimes(3);
      expect(requestedAt[1] - requestedAt[0]).toBeGreaterThanOrEqual(950);
      expect(requestedAt[2] - requestedAt[1]).toBeGreaterThanOrEqual(950);
      fetchSpy.mockResolvedValue(new Response(complete));
      expect(await fetchEventernoteCalendar()).toHaveLength(540);
      expect(fetchSpy).toHaveBeenCalledTimes(4);
    } finally {
      fetchSpy.mockRestore();
    }
  });

  test('keeps a complete saved calendar after broken answers and accepts a real removal', async () => {
    const key = 'test:eventernote-calendar-completeness';
    const answers = [complete, brokenA, brokenB, brokenA, removed];
    const fetchSpy = spyOn(globalThis, 'fetch').mockImplementation(
      async () => new Response(answers.shift()!)
    );
    try {
      const first = await withFreshLastGoodState(key, fetchEventernoteCalendar, 0);
      expect(first.fromCache).toBe(false);
      expect(first.value).toHaveLength(540);
      const retained = await withFreshLastGoodState(key, fetchEventernoteCalendar, 0);
      expect(retained.fromCache).toBe(true);
      expect(retained.value).toBe(first.value);
      expect(fetchSpy).toHaveBeenCalledTimes(4);
      const updated = await withFreshLastGoodState(key, fetchEventernoteCalendar, 0);
      expect(updated.fromCache).toBe(false);
      expect(updated.value).toHaveLength(539);
      expect(updated.value.some((event) => event.id === '100000')).toBe(false);
      expect(fetchSpy).toHaveBeenCalledTimes(5);
    } finally {
      fetchSpy.mockRestore();
    }
  });

  test('does not turn repeated incomplete answers into a cold empty calendar', async () => {
    const fetchSpy = spyOn(globalThis, 'fetch').mockImplementation(
      async () => new Response(brokenA)
    );
    try {
      await expect(fetchEventernoteCalendar()).rejects.toThrow('Incomplete Eventernote calendar');
      expect(fetchSpy).toHaveBeenCalledTimes(3);
    } finally {
      fetchSpy.mockRestore();
    }
  });

  test('uses completeness retries through the production summary', async () => {
    const clock = spyOn(Date, 'now').mockReturnValue(Date.parse('2030-06-01T12:00:00+09:00'));
    const answers = [brokenA, brokenB, complete];
    const fetchSpy = spyOn(globalThis, 'fetch').mockImplementation(
      async () => new Response(answers.shift()!)
    );
    try {
      const summary = getEventernoteSummary();
      await withFreshLastGoodState(
        'events:calendar',
        async () => {
          throw new Error('Expected the production calendar request to be in flight');
        },
        0
      );
      await summary;
      const updated = await getEventernoteSummary();
      expect(updated.totalEvents).toBe(540);
      expect(updated.events).toHaveLength(540);
      expect(fetchSpy).toHaveBeenCalledTimes(3);
    } finally {
      clock.mockRestore();
      fetchSpy.mockRestore();
    }
  });
});
