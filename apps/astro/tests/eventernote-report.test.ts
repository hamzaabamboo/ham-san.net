import { describe, expect, spyOn, test } from 'bun:test';
import {
  EVENTERNOTE_PROFILE_URL,
  buildEventernoteReport,
  fetchFavoriteArtistEvents,
  getEventernoteReport,
  getEventernoteSummary,
  parseEventDates,
  parseEventernoteEvents,
  parseEventernoteProfile,
  reportDeadline
} from '../src/utils/eventernote-report';
import { reportForYear } from '../src/utils/eventernote-view';

const profileHtml = `
  <div class="gb_users_side_profile clearfix">
    <div class="thumb"><p><img width="50" height="50" alt="HamP_punipuni" src="https://eventernote.example/icon.jpg"></p></div>
    <div class="desc">
      <h2 class="name1">HamP_punipuni</h2>
      <h3 class="name2">ハムP</h3>
    </div>
    <div class="text"><p>タイ人らしい、イベント行きすぎました</p></div>
  </div>
  <div class="gb_score_table">
    <table>
      <tr>
        <td><p class="number"><a href="/users/HamP_punipuni/following">29</a></p></td>
        <td><p class="number"><a href="/users/HamP_punipuni/follower">21</a></p></td>
        <td><p class="number"><a href="/users/HamP_punipuni/events">453</a></p></td>
      </tr>
    </table>
  </div>
  <ul class="gb_actors_list">
    <li class="c3"><a href="/actors/a/1">Aqours</a></li>
    <li class="c1"><a href="/actors/b/2">Liella!</a></li>
  </ul>
`;

const eventsHtml = `
  <div class="gb_event_list clearfix">
    <ul>
      <li class="clearfix">
        <div class="date"><p class="day6">2026-11-14 (<span>土</span>)</p></div>
        <div class="event">
          <h4><a href="/events/464371">Future Live Day.1</a></h4>
          <div class="place">会場: <a href="/places/8">Nagoya Dome</a></div>
          <div class="actor">
            <ul>
              <li>出演者:</li>
              <li><a href="/actors/a/1">Aqours</a></li>
              <li><a href="/actors/b/2">Liella!</a></li>
            </ul>
          </div>
        </div>
      </li>
      <li class="clearfix">
        <div class="date"><p class="day0">2026-05-01 (<span>金</span>)</p></div>
        <div class="event">
          <h4><a href="/events/100">Past Live</a></h4>
          <div class="place">会場: <a href="/places/10">Tokyo Hall</a></div>
          <div class="actor">
            <ul>
              <li>出演者:</li>
              <li><a href="/actors/a/1">Aqours</a></li>
            </ul>
          </div>
        </div>
      </li>
    </ul>
  </div>
`;

describe('eventernote report', () => {
  test('shares the calendar and recounts at midnight in Tokyo even during an outage', async () => {
    const midnight = Date.parse('2027-01-01T00:00:00+09:00');
    const clock = spyOn(Date, 'now').mockReturnValue(midnight - 240_000);
    let unavailable = 'profile';
    const fetchSpy = spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      const profile = url === EVENTERNOTE_PROFILE_URL;
      if (
        (profile && unavailable === 'profile') ||
        (url.includes('/actors/b/') && unavailable === 'artist')
      )
        return new Response('unavailable', { status: 503 });
      if (!profile) return new Response(eventsHtml);
      return new Response(
        unavailable === 'link' ? profileHtml.replace('href="/actors/b/2"', '') : profileHtml
      );
    });
    try {
      const [first, second] = await Promise.all([getEventernoteSummary(), getEventernoteSummary()]);
      expect(fetchSpy).toHaveBeenCalledTimes(1);
      expect(String(fetchSpy.mock.calls[0][0])).toEndWith('/events?limit=10000');
      expect(first).toBe(second);
      await expect(getEventernoteReport()).rejects.toThrow();
      await expect(getEventernoteReport()).rejects.toThrow();
      expect(fetchSpy).toHaveBeenCalledTimes(2);
      clock.mockReturnValue(midnight - 180_000);
      unavailable = 'link';
      const unlinked = await getEventernoteReport();
      expect(unlinked.attendanceIncomplete).toBe(true);
      expect(fetchSpy).toHaveBeenCalledTimes(4);
      clock.mockReturnValue(midnight - 120_000);
      unavailable = 'artist';
      await Promise.all([getEventernoteReport(), getEventernoteReport()]);
      await Bun.sleep(0);
      const partial = await getEventernoteReport();
      expect(fetchSpy).toHaveBeenCalledTimes(6);
      expect(String(fetchSpy.mock.calls[4][0])).toBe(EVENTERNOTE_PROFILE_URL);
      expect(String(fetchSpy.mock.calls[5][0])).toEndWith('/actors/b/2/events?limit=10000');
      expect(partial.attendanceIncomplete).toBe(true);
      expect(reportDeadline(partial)).toBe(midnight - 60_000);
      unavailable = '';
      clock.mockReturnValue(midnight - 60_000);
      await Promise.all([getEventernoteReport(), getEventernoteReport()]);
      await Bun.sleep(0);
      const report = await getEventernoteReport();
      expect(report.attendanceIncomplete).toBe(false);
      expect(fetchSpy).toHaveBeenCalledTimes(7);
      expect(String(fetchSpy.mock.calls[6][0])).toEndWith('/actors/b/2/events?limit=10000');
      expect(reportDeadline(report)).toBe(midnight);
      expect(first.attendedEvents).toEqual(report.attendedEvents);
      expect(first.nextEvents).toEqual(report.nextEvents);
      expect(first.dateWindows).toEqual(report.dateWindows);
      expect(first.topArtists).toEqual(report.topArtists);
      expect(first.maxEventsInDay).toEqual(report.maxEventsInDay);
      expect(first.streaks).toEqual(report.streaks);
      const thisYear = (summary: Pick<typeof first, 'dateWindows'>) =>
        summary.dateWindows.find(({ label }) => label === 'this-year')?.count;
      expect(thisYear(first)).toBe(2);
      clock.mockReturnValue(midnight);
      const stalled = Promise.withResolvers<Response>();
      fetchSpy.mockReturnValueOnce(stalled.promise);
      const counted = await getEventernoteSummary();
      expect(thisYear(counted)).toBe(0);
      stalled.reject(new Error('down'));
      expect((await getEventernoteSummary()).attendedEvents).toEqual(first.attendedEvents);
      const recounted = await getEventernoteReport();
      expect(recounted.fetchedAt).toBe(report.fetchedAt);
      expect(thisYear(recounted)).toBe(0);
      expect(thisYear(reportForYear(recounted, '2026')!)).toBe(0);
      expect(reportDeadline(recounted)).toBe(midnight + 60_000);
      await Bun.sleep(0);
      expect(fetchSpy).toHaveBeenCalledTimes(8);
      clock.mockReturnValue(midnight + 300000);
      expect(thisYear(await getEventernoteSummary())).toBe(0);
      expect(fetchSpy).toHaveBeenCalledTimes(9);
    } finally {
      clock.mockRestore();
      fetchSpy.mockRestore();
    }
  });

  test('does not invent attendance totals when an artist request fails', async () => {
    const fetchSpy = spyOn(globalThis, 'fetch').mockRejectedValue(new Error('unavailable'));
    try {
      const profile = parseEventernoteProfile(profileHtml);
      const results = await fetchFavoriteArtistEvents([profile.favoriteArtists[0]]);
      expect(results.has('Aqours')).toBe(false);
      const report = buildEventernoteReport(
        profile,
        parseEventernoteEvents(eventsHtml),
        new Date('2026-05-06T00:00:00+09:00').getTime()
      );
      expect(report.favoriteArtistAttendance).toEqual([]);
      expect(report.attendanceIncomplete).toBe(true);
    } finally {
      fetchSpy.mockRestore();
    }
  });

  test('rejects invalid upstream pages without inventing empty reports', async () => {
    const invalidHtml = '<html><title>Service unavailable</title></html>';
    expect(() => parseEventernoteProfile(invalidHtml)).toThrow();
    expect(() => parseEventernoteEvents(invalidHtml)).toThrow();
    expect(() => parseEventDates(invalidHtml)).toThrow();
    const invalidList = '<div class="gb_event_list">Unavailable</div>';
    expect(() => parseEventernoteEvents(invalidList)).toThrow();
    expect(() => parseEventDates(invalidList)).toThrow();
    expect(() =>
      parseEventernoteProfile('<div class="gb_users_side_profile"><h2 class="name1"></h2></div>')
    ).toThrow();
    expect(() =>
      parseEventernoteProfile('<div class="gb_users_side_profile">Unavailable</div>')
    ).toThrow();
    const invalidRow = '<div class="gb_event_list"><ul><li>Unavailable</li></ul></div>';
    expect(() => parseEventernoteEvents(invalidRow)).toThrow();
    expect(() => parseEventDates(invalidRow)).toThrow();
    const truncated = eventsHtml.slice(0, eventsHtml.lastIndexOf('</ul>'));
    const nested = eventsHtml.replace('Past Live', eventsHtml);
    for (const html of [truncated, nested]) {
      expect(() => parseEventernoteEvents(html)).toThrow();
      expect(() => parseEventDates(html)).toThrow();
    }
    const emptyPage = '<div class="span8 page"><p class="t2">イベントはありません</p></div>';
    expect(parseEventernoteEvents(emptyPage)).toEqual([]);
    expect(parseEventDates(emptyPage)).toEqual([]);
    const emptyArtist =
      '<div class="span8 page"><h2>Artist</h2><p>イベント情報はありません。</p></div>';
    expect(parseEventDates(emptyArtist)).toEqual([]);
    expect(parseEventernoteEvents('<div class="gb_event_list"><ul></ul></div>')).toEqual([]);
    const fetchSpy = spyOn(globalThis, 'fetch').mockResolvedValue(new Response(invalidHtml));
    try {
      const results = await fetchFavoriteArtistEvents([
        { name: 'Aqours', count: 1, href: '/actors/a/1' }
      ]);
      expect(results.has('Aqours')).toBe(false);
    } finally {
      fetchSpy.mockRestore();
    }
  });

  test('reads only the links and dates inside each list row, including nested text', () => {
    const page = `
      <div class="actor">
        <div class="gb_event_list">
          <ul>
            <li>
              <a href="/other">Outside</a>
              <h4><span class="event"><a href="/other">Wrong order</a></span></h4>
              <div class="place"><a href="/other">Other venue</a></div>
              <div class="date"><p>2026-01-23 (<b>金</b>)</p></div>
              <section class="event">
                <h4><a href="/events/123?x=1&amp;y=2">Music <b>&amp;</b> More</a></h4>
                <div class="place"><a href="/places/42">!__The <em>hall</em></a></div>
                <div class="actor">
                  <ul>
                    <li><a href="/actors/1">One &amp; Two</a></li>
                    <li><a href="/actors/2"><strong>Three</strong></a></li>
                  </ul>
                </div>
              </section>
            </li>
          </ul>
        </div>
      </div>`;
    const combined = page + eventsHtml;
    expect(parseEventernoteEvents(combined)).toEqual([
      {
        id: '123',
        title: 'Music & More',
        url: 'https://www.eventernote.com/events/123?x=1&y=2',
        dateText: '2026-01-23 (金)',
        dateKey: '2026-01-23',
        venue: 'The hall',
        venueUrl: 'https://www.eventernote.com/places/42',
        artists: ['One & Two', 'Three']
      },
      ...parseEventernoteEvents(eventsHtml)
    ]);
    expect(parseEventDates(combined)).toEqual(['2026-01-23', '2026-11-14', '2026-05-01']);
    expect(() =>
      parseEventDates(page + '<div class="gb_event_list"><ul><li></li></ul></div>')
    ).toThrow();
  });

  test('rejects incomplete scores and impossible event dates', () => {
    expect(() =>
      parseEventernoteProfile(
        '<div class="gb_users_side_profile"><h2 class="name1">Known</h2></div>'
      )
    ).toThrow();
    expect(() => parseEventernoteProfile(profileHtml.replace('>29<', '>unavailable<'))).toThrow();
    expect(() =>
      parseEventernoteProfile(profileHtml.replace('>29<', '>9007199254740992<'))
    ).toThrow();
    expect(parseEventernoteProfile(profileHtml.replace('>29<', '>0<')).following).toBe(0);
    const invalidDate = eventsHtml.replace('2026-11-14', '2026-02-31');
    expect(() => parseEventernoteEvents(invalidDate)).toThrow();
    expect(() => parseEventDates(invalidDate)).toThrow();
    expect(parseEventDates(eventsHtml.replace('2026-11-14', '2024-02-29'))[0]).toBe('2024-02-29');
  });

  test('parses Eventernote profile and event list markup', () => {
    const profile = parseEventernoteProfile(profileHtml);
    const events = parseEventernoteEvents(eventsHtml);

    expect(profile).toMatchObject({
      username: 'HamP_punipuni',
      displayName: 'ハムP',
      following: 29,
      followers: 21,
      profileEventCount: 453
    });
    expect(events).toHaveLength(2);
    expect(events[0]).toMatchObject({
      title: 'Future Live Day.1',
      dateKey: '2026-11-14',
      venue: 'Nagoya Dome',
      artists: ['Aqours', 'Liella!']
    });
  });

  test('splits future and attended events from the fixed Japan date', () => {
    const report = buildEventernoteReport(
      parseEventernoteProfile(profileHtml),
      parseEventernoteEvents(eventsHtml),
      new Date('2026-05-06T00:00:00+09:00').getTime()
    );

    expect(report.totalEvents).toBe(1);
    expect(report.nextEvents.map((event) => event.title)).toEqual(['Future Live Day.1']);
    expect(report.topArtists[0]).toEqual({ name: 'Aqours', count: 1 });
    expect(report.uniqueVenues).toBe(1);
    expect(report.yearlyBreakdown).toEqual([{ year: '2026', count: 1, cumulative: 1 }]);
    expect(report.weekdayBreakdown.find((day) => day.name === 'Friday')).toEqual({
      name: 'Friday',
      count: 1
    });
  });

  test('orders shows by Tokyo start time and retires each one without a new calendar', () => {
    const events = parseEventernoteEvents(
      eventsHtml
        .replace('2026-11-14', '2026-05-01')
        .replace(
          'Nagoya Dome</a></div>',
          'Nagoya Dome</a></div><div class="place"><span class="s">開場 15:00 開演 16:30 終演 18:00</p></div>'
        )
        .replace(
          'Tokyo Hall</a></div>',
          'Tokyo Hall</a></div><div class="place"><span class="s">開場 - 開演 10:30 終演 12:00</p></div>'
        )
    );
    const firstStart = Date.parse('2026-05-01T10:30:00+09:00');
    const lastStart = Date.parse('2026-05-01T16:30:00+09:00');
    const profile = parseEventernoteProfile(profileHtml);
    profile.favoriteArtists = [
      { name: 'Aqours', count: 2, eventDates: ['2026-05-01', '2026-05-01'] }
    ];
    const at = (now: number) => buildEventernoteReport(profile, events, now);
    const before = at(firstStart - 1);
    expect(before.nextEvents.map((item) => item.id)).toEqual(['100', '464371']);
    expect(before.totalEvents).toBe(0);
    expect(reportDeadline(before, firstStart - 1)).toBe(firstStart);
    expect(at(firstStart).nextEvents.map((item) => item.id)).toEqual(['464371']);
    expect(at(firstStart).totalEvents).toBe(1);
    expect(at(firstStart).favoriteArtistAttendance[0]).toMatchObject({
      attended: 1,
      total: 1,
      missed: 0
    });
    expect(at(lastStart).favoriteArtistAttendance[0]).toMatchObject({
      attended: 2,
      total: 2,
      missed: 0
    });
    expect(at(lastStart).nextEvents).toEqual([]);
    expect(at(lastStart).attendedEvents.map((item) => item.id)).toEqual(['464371', '100']);
    expect(at(lastStart).nextChange).toBe(Date.parse('2026-05-02T00:00:00+09:00'));
    const untimed = parseEventernoteEvents(eventsHtml);
    const today = buildEventernoteReport(profile, untimed, firstStart);
    expect(today.nextEvents.map((item) => item.id)).toEqual(['100', '464371']);
    expect(today.attendedEvents).toEqual([]);
    const midnight = Date.parse('2026-05-02T00:00:00+09:00');
    expect(today.nextChange).toBe(midnight);
    expect(buildEventernoteReport(profile, untimed, midnight).nextEvents[0].id).toBe('464371');
  });

  test('builds parity analytics used by the Events dashboard', () => {
    const profile = parseEventernoteProfile(profileHtml);
    const events = [
      {
        id: '1',
        title: 'Friday favorite',
        url: 'https://example.com/events/1',
        dateText: '2026-05-01',
        dateKey: '2026-05-01',
        venue: 'Tokyo Hall',
        venueUrl: undefined,
        artists: ['Aqours']
      },
      {
        id: '2',
        title: 'Saturday first',
        url: 'https://example.com/events/2',
        dateText: '2026-05-02',
        dateKey: '2026-05-02',
        venue: 'Tokyo Hall',
        venueUrl: undefined,
        artists: ['Aqours']
      },
      {
        id: '3',
        title: 'Saturday second',
        url: 'https://example.com/events/3',
        dateText: '2026-05-02',
        dateKey: '2026-05-02',
        venue: 'Osaka Hall',
        venueUrl: undefined,
        artists: ['Original Artist']
      },
      {
        id: '4',
        title: 'Sunday favorite',
        url: 'https://example.com/events/4',
        dateText: '2026-05-03',
        dateKey: '2026-05-03',
        venue: 'Osaka Hall',
        venueUrl: undefined,
        artists: ['Liella!']
      }
    ];
    const report = buildEventernoteReport(
      {
        ...profile,
        favoriteArtists: profile.favoriteArtists.map((artist) =>
          artist.name === 'Aqours'
            ? {
                ...artist,
                totalEvents: 4,
                eventDates: ['2026-05-01', '2026-05-02', '2026-05-04', '2026-05-05']
              }
            : { ...artist, totalEvents: 2, eventDates: ['2026-05-03', '2026-05-05'] }
        )
      },
      events,
      new Date('2026-05-06T00:00:00+09:00').getTime()
    );

    expect(report.eventsWithoutFavorites).toBe(1);
    expect(report.eventsWithoutFavoritesPercentage).toBe(25);
    expect(report.avgEventsPerMonth).toBe(4);
    expect(report.weekendStats).toMatchObject({
      totalWeekends: 1,
      weekendsWithEvents: 1,
      weekendEventCount: 3,
      weekdayEventCount: 1
    });
    expect(report.multiEventDayStats).toMatchObject({
      daysWithMultipleEvents: 1,
      daysWithMultipleVenues: 1,
      totalDaysWithEvents: 3,
      maxEventsInDay: 2,
      maxEventsInDayDate: '2026-05-02',
      maxVenuesInDay: 2,
      maxVenuesInDayDate: '2026-05-02'
    });
    expect(report.streaks.daily.longestStreak).toBe(3);
    expect(report.favoriteArtistAttendance).toEqual([
      { name: 'Aqours', attended: 2, missed: 2, total: 4, pct: 50 },
      { name: 'Liella!', attended: 1, missed: 1, total: 2, pct: 50 }
    ]);
  });

  test('attendanceWindowEnd caps favorite-artist denominator to the selected period', () => {
    const profile = parseEventernoteProfile(profileHtml);
    const yearEvents = [
      {
        id: '1',
        title: 'Aqours 2021',
        url: 'https://example.com/events/1',
        dateText: '2021-05-01',
        dateKey: '2021-05-01',
        venue: 'Tokyo Hall',
        venueUrl: undefined,
        artists: ['Aqours']
      }
    ];
    const hydrated = {
      ...profile,
      favoriteArtists: profile.favoriteArtists.map((artist) =>
        artist.name === 'Aqours'
          ? {
              ...artist,
              totalEvents: 4,
              eventDates: ['2021-01-15', '2021-05-01', '2022-05-01', '2023-05-01']
            }
          : { ...artist, totalEvents: 0, eventDates: [] as string[] }
      )
    };
    const now = new Date('2026-05-06T00:00:00+09:00').getTime();

    const unbounded = buildEventernoteReport(
      hydrated,
      yearEvents,
      now
    ).favoriteArtistAttendance.find((item) => item.name === 'Aqours');
    expect(unbounded).toMatchObject({ attended: 1, total: 3, missed: 2, pct: expect.any(Number) });

    const boundedEnd = buildEventernoteReport(
      hydrated,
      yearEvents,
      now,
      '2021-12-31'
    ).favoriteArtistAttendance.find((item) => item.name === 'Aqours');
    expect(boundedEnd).toMatchObject({ attended: 1, total: 1, missed: 0, pct: 100 });

    const boundedYear = buildEventernoteReport(
      hydrated,
      yearEvents,
      now,
      '2021-12-31',
      '2021-01-01'
    ).favoriteArtistAttendance.find((item) => item.name === 'Aqours');
    expect(boundedYear).toMatchObject({ attended: 1, total: 2, missed: 1, pct: 50 });
  });
});
