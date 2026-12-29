import { recentEntry, withFreshLastGoodState, within, withinLastGood } from './cms-cache';
import {
  calendarRetryDelay,
  fetchEventernoteCalendar,
  type EventernoteCalendar
} from './eventernote-calendar';
import { readSavedEvents } from './eventernote-saved';
import {
  EVENTERNOTE_PROFILE_URL,
  fetchEventernoteHtml,
  fetchFavoriteArtistEvents,
  parseEventernoteProfile
} from './eventernote-source';
import {
  rankItems,
  rankMonths,
  rankYears,
  rankDailyActivity,
  calculateWeekendStats,
  calculateMultiEventDayStats,
  calculateFavoriteArtistAttendance,
  rankDateWindows,
  rankCumulativeFavoriteArtists,
  calculateStreaks,
  weekdayName,
  monthName,
  orderWeekdays,
  orderMonths,
  isWeekend,
  toJstDateKey,
  buildDateRange,
  countDaysInRange
} from './eventernote-stats';
import type { EventernoteEvent, EventernoteProfile, EventernoteReport } from './eventernote-types';

export {
  EVENTERNOTE_PROFILE_URL,
  EVENTERNOTE_USERNAME,
  fetchEventernoteHtml,
  fetchFavoriteArtistEvents,
  parseEventDates,
  parseEventernoteEvents,
  parseEventernoteProfile
} from './eventernote-source';
export type * from './eventernote-types';

const startOfDay = (time: number) => Date.parse(`${toJstDateKey(time)}T00:00:00+09:00`);
const tomorrow = (time: number) => startOfDay(time) + 86_400_000;
const retryDelay = 60_000;

const fromBuild = readSavedEvents();
let cachedReport: EventernoteReport | undefined = fromBuild && {
  ...buildEventernoteReport(fromBuild.profile, fromBuild.calendar.events),
  fetchedAt: new Date(fromBuild.savedAt).toISOString(),
  calendarRetryDelay: retryDelay
};
let initialReport: EventernoteReport | undefined;
let pendingReport: Promise<EventernoteReport> | undefined;
let nextReportAttempt = 0;

const recount = (report: EventernoteReport, now: number) => {
  if (now >= report.countedAt && now < report.nextChange) return report;
  const { events, profile, fetchedAt } = report;
  return {
    ...buildEventernoteReport(profile, events, now),
    fetchedAt,
    calendarIncomplete: report.calendarIncomplete,
    calendarRetryDelay: report.calendarRetryDelay
  };
};

export async function getEventernoteReport() {
  const now = Date.now();
  if (cachedReport) cachedReport = recount(cachedReport, now);
  if (!pendingReport && now >= nextReportAttempt) {
    pendingReport = loadEventernoteReport(cachedReport)
      .catch((error) => {
        nextReportAttempt = Date.now() + retryDelay;
        throw error;
      })
      .finally(() => {
        pendingReport = undefined;
        initialReport = undefined;
      });
  }
  if (cachedReport) {
    pendingReport?.catch(() => undefined);
    return { ...cachedReport, cached: true };
  }
  if (!pendingReport) throw new Error('Eventernote report unavailable');
  return pendingReport;
}

export const reportDeadline = (report: EventernoteReport, now = Date.now()) => {
  const stale = now >= tomorrow(Date.parse(report.fetchedAt));
  return Math.min(
    report.nextChange,
    now +
      (stale || report.attendanceIncomplete
        ? retryDelay
        : (report.calendarRetryDelay ?? (report.calendarIncomplete ? retryDelay : 3_600_000)))
  );
};

const calendarKey = 'events:calendar';
let nextCalendarAttempt = 0;
let savedCalendar: EventernoteCalendar | undefined = fromBuild?.calendar;
let incompleteCalendarReads = 0;
const readCalendar = async () => {
  const fetchedAt = Date.now();
  if (fetchedAt < nextCalendarAttempt) throw new Error('Eventernote calendar unavailable');
  try {
    savedCalendar = await fetchEventernoteCalendar(savedCalendar);
    incompleteCalendarReads = savedCalendar.complete ? 0 : incompleteCalendarReads + 1;
    return { ...savedCalendar, fetchedAt };
  } catch (error) {
    incompleteCalendarReads += 1;
    nextCalendarAttempt =
      Date.now() + Math.max(5 * 60_000, calendarRetryDelay(incompleteCalendarReads));
    throw error;
  }
};

const calendar = () => {
  const now = Date.now();
  return withFreshLastGoodState(
    calendarKey,
    readCalendar,
    savedCalendar?.complete === false
      ? calendarRetryDelay(incompleteCalendarReads)
      : now - startOfDay(now) + 1
  );
};

let previous:
  | { events: EventernoteEvent[]; countedAt: number; summary: ReturnType<typeof summarize> }
  | undefined;

export async function getEventernoteSummary() {
  const read = calendar().then(({ value }) => value);
  const known = !recentEntry(calendarKey, Infinity) && savedCalendar;
  if (known) {
    read.catch(() => undefined);
    return calendarSummary((await within(read, 50).catch(() => known)).events);
  }
  return calendarSummary((await withinLastGood(calendarKey, read, 13000)).events);
}

function calendarSummary(events: EventernoteEvent[]) {
  const now = Date.now();
  if (
    previous?.events !== events ||
    now < previous.countedAt ||
    now >= previous.summary.nextChange
  ) {
    previous = { events, countedAt: now, summary: summarize(events, now) };
  }
  return previous.summary;
}

export async function getEventernotePage() {
  if (cachedReport) return { history: await getEventernoteReport(), pending: false };
  if (!pendingReport) {
    const request = getEventernoteReport().catch(() => undefined);
    const history = await within(request, 550).catch(() => undefined);
    if (history) return { history, pending: false };
  }
  const now = Date.now();
  if (initialReport) return { history: recount(initialReport, now), pending: true };
  const saved = recentEntry<Awaited<ReturnType<typeof readCalendar>>>(
    calendarKey,
    now - startOfDay(now) + 1
  );
  return {
    summary: saved && calendarSummary(saved.value.events),
    pending: Boolean(pendingReport)
  };
}

async function readProfile(saved?: EventernoteProfile) {
  if (saved?.favoriteArtists.every((artist) => artist.href)) return saved;
  const profile = parseEventernoteProfile(await fetchEventernoteHtml(EVENTERNOTE_PROFILE_URL));
  if (!saved) return profile;
  const histories = new Map(saved.favoriteArtists.map((artist) => [artist.href, artist]));
  profile.favoriteArtists = profile.favoriteArtists.map((artist) => {
    const previous = artist.href ? histories.get(artist.href) : undefined;
    return previous?.eventDates
      ? { ...artist, eventDates: previous.eventDates, totalEvents: previous.totalEvents }
      : artist;
  });
  return profile;
}

/** Artists whose latest answer failed. Their earlier dates stay on the page until the next try. */
let outdated = new Set<string>();

async function loadEventernoteReport(saved?: EventernoteReport) {
  const history = await calendar();
  if (history.fromCache) throw new Error('Eventernote calendar unavailable');
  const { events, fetchedAt } = history.value;
  const profile = await readProfile(
    saved && Date.parse(saved.fetchedAt) === fetchedAt ? saved.profile : undefined
  );
  // A profile page that comes without its artists does not empty the table.
  if (!profile.favoriteArtists.length && saved)
    profile.favoriteArtists = saved.profile.favoriteArtists.map((artist) => ({
      ...artist,
      eventDates: undefined,
      totalEvents: undefined
    }));
  const missing = profile.favoriteArtists.filter(
    (artist) => !artist.eventDates || outdated.has(artist.name)
  );
  if (!saved && missing.length) {
    initialReport = buildEventernoteReport(profile, events);
    initialReport.fetchedAt = new Date(fetchedAt).toISOString();
    initialReport.calendarIncomplete = !history.value.complete;
    initialReport.calendarRetryDelay = history.value.complete
      ? undefined
      : calendarRetryDelay(incompleteCalendarReads);
  }
  const favoriteArtistEvents = await fetchFavoriteArtistEvents(missing);
  const earlier = new Map(saved?.profile.favoriteArtists.map((artist) => [artist.href, artist]));
  outdated = new Set();
  const hydratedProfile = {
    ...profile,
    favoriteArtists: profile.favoriteArtists.map((artist) => {
      const eventData = favoriteArtistEvents.get(artist.name);
      if (eventData) return { ...artist, ...eventData };
      const { eventDates, totalEvents } = (artist.href && earlier.get(artist.href)) || {};
      if (!eventDates || !missing.includes(artist)) return artist;
      outdated.add(artist.name);
      return { ...artist, eventDates, totalEvents };
    })
  };
  const now = Date.now();
  const report = buildEventernoteReport(hydratedProfile, events, now);
  report.fetchedAt = new Date(fetchedAt).toISOString();
  report.calendarIncomplete = !history.value.complete;
  if (outdated.size) report.calendarRetryDelay = retryDelay;
  else if (!history.value.complete)
    report.calendarRetryDelay = calendarRetryDelay(incompleteCalendarReads);
  const midnight = tomorrow(now);
  nextReportAttempt =
    report.attendanceIncomplete || report.calendarIncomplete || outdated.size
      ? Math.min(
          midnight,
          now +
            (report.attendanceIncomplete || outdated.size
              ? retryDelay
              : (report.calendarRetryDelay ?? retryDelay))
        )
      : midnight;
  cachedReport = report;
  return report;
}

function summarize(events: EventernoteEvent[], now: number) {
  const today = toJstDateKey(now);
  const calendar = [...new Map(events.map((event) => [event.id, event])).values()].map((event) => ({
    event,
    until: event.nextUntil ?? Date.parse(`${event.dateKey}T00:00:00+09:00`) + 86_400_000
  }));
  const sorted = calendar.sort((a, b) => b.until - a.until);
  const attendedEvents = sorted.filter(({ until }) => until <= now).map(({ event }) => event);
  const upcoming = calendar.filter(({ until }) => until > now).sort((a, b) => a.until - b.until);
  const nextEvents = upcoming.map(({ event }) => event);
  const nextChange = Math.min(tomorrow(now), upcoming[0]?.until ?? Infinity);
  const rankedArtists = rankItems(attendedEvents.flatMap((event) => event.artists));
  const rankedVenues = rankItems(attendedEvents.map((event) => event.venue).filter(Boolean));
  const topArtists = rankedArtists.slice(0, 50);
  const multiEventDayStats = calculateMultiEventDayStats(attendedEvents);
  return {
    events: sorted.map(({ event }) => event),
    attendedEvents,
    nextEvents,
    nextChange,
    topArtists,
    rankedArtists,
    rankedVenues,
    uniqueVenues: rankedVenues.length,
    dateWindows: rankDateWindows(attendedEvents, today),
    totalEvents: attendedEvents.length,
    dateRange: buildDateRange(attendedEvents),
    multiEventDayStats,
    maxEventsInDay: multiEventDayStats.maxEventsInDayDate
      ? { name: multiEventDayStats.maxEventsInDayDate, count: multiEventDayStats.maxEventsInDay }
      : undefined,
    streaks: calculateStreaks(attendedEvents, today)
  };
}

export function buildEventernoteReport(
  profile: EventernoteProfile,
  events: EventernoteEvent[],
  now = Date.now(),
  attendanceWindowEnd?: string,
  attendanceWindowStart?: string
): EventernoteReport {
  const today = toJstDateKey(now);
  const { rankedArtists, rankedVenues, ...summary } = summarize(events, now);
  const { attendedEvents, multiEventDayStats } = summary;
  const recentEvents = attendedEvents.slice(0, 8);
  const topVenues = rankedVenues.slice(0, 50);
  const monthlyBreakdown = rankMonths(attendedEvents);
  const yearlyBreakdown = rankYears(attendedEvents);
  const dayCounts = rankItems(attendedEvents.map((event) => weekdayName(event.dateKey)));
  const weekdayBreakdown = orderWeekdays(dayCounts);
  const monthOfYearBreakdown = orderMonths(
    rankItems(attendedEvents.map((event) => monthName(event.dateKey)))
  );
  const dateCounts = rankItems(attendedEvents.map((event) => event.dateKey));
  const totalDaysInRange = countDaysInRange(attendedEvents);
  const dailyActivity = rankDailyActivity(attendedEvents);
  const favoriteArtists = profile.favoriteArtists.length
    ? profile.favoriteArtists
    : rankedArtists.slice(0, 5);
  const cumulativeFavoriteArtists = rankCumulativeFavoriteArtists(attendedEvents, favoriteArtists);
  const weekendEvents = attendedEvents.filter((event) => isWeekend(event.dateKey)).length;
  const favoriteArtistNames = new Set(profile.favoriteArtists.map((artist) => artist.name));
  const eventsWithoutFavorites = favoriteArtistNames.size
    ? attendedEvents.filter(
        (event) => !event.artists.some((artist) => favoriteArtistNames.has(artist))
      ).length
    : 0;
  const weekendStats = calculateWeekendStats(attendedEvents);

  return {
    profile,
    ...summary,
    recentEvents,
    topVenues,
    monthlyBreakdown,
    yearlyBreakdown,
    weekdayBreakdown,
    monthOfYearBreakdown,
    dailyActivity,
    cumulativeFavoriteArtists,
    uniqueArtists: rankedArtists.length,
    totalArtistAppearances: attendedEvents.reduce((sum, event) => sum + event.artists.length, 0),
    activeDays: dateCounts.length,
    totalDaysInRange,
    daysSpentPercentage: totalDaysInRange ? (dateCounts.length / totalDaysInRange) * 100 : 0,
    avgEventsPerMonth: monthlyBreakdown.length
      ? attendedEvents.length / monthlyBreakdown.length
      : 0,
    eventsWithoutFavorites,
    eventsWithoutFavoritesPercentage: attendedEvents.length
      ? (eventsWithoutFavorites / attendedEvents.length) * 100
      : 0,
    multiEventDays: dateCounts.filter((item) => item.count > 1).length,
    maxVenuesInDay: multiEventDayStats.maxVenuesInDayDate
      ? { name: multiEventDayStats.maxVenuesInDayDate, count: multiEventDayStats.maxVenuesInDay }
      : undefined,
    weekendStats,
    favoriteArtistAttendance: calculateFavoriteArtistAttendance(
      profile,
      attendedEvents,
      today,
      attendanceWindowEnd,
      attendanceWindowStart,
      summary.nextEvents
    ),
    attendanceIncomplete: profile.favoriteArtists.some((artist) => artist.eventDates === undefined),
    weekendEvents,
    weekdayEvents: attendedEvents.length - weekendEvents,
    busiestMonth: [...monthlyBreakdown].sort((a, b) => b.count - a.count)[0],
    favoriteDay: [...weekdayBreakdown].sort((a, b) => b.count - a.count)[0],
    countedAt: now,
    fetchedAt: new Date(now).toISOString(),
    cached: false
  };
}
