import { recentEntry, withFreshLastGoodState, within, withinLastGood } from './cms-cache';
import {
  EVENTERNOTE_PROFILE_URL,
  fetchEventernoteHtml,
  fetchFavoriteArtistEvents,
  parseEventernoteEvents,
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

let cachedReport: EventernoteReport | undefined;
let initialReport: EventernoteReport | undefined;
let pendingReport: Promise<EventernoteReport> | undefined;
let nextReportAttempt = 0;

export async function getEventernoteReport() {
  const now = Date.now();
  if (cachedReport && toJstDateKey(now) !== toJstDateKey(cachedReport.countedAt)) {
    const { events, profile, fetchedAt } = cachedReport;
    cachedReport = { ...buildEventernoteReport(profile, events, now), fetchedAt };
  }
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
    tomorrow(report.countedAt),
    now + (stale || report.attendanceIncomplete ? retryDelay : 3_600_000)
  );
};

const calendarKey = 'events:calendar';
let nextCalendarAttempt = 0;
const readCalendar = async () => {
  const fetchedAt = Date.now();
  if (fetchedAt < nextCalendarAttempt) throw new Error('Eventernote calendar unavailable');
  try {
    const html = await fetchEventernoteHtml(`${EVENTERNOTE_PROFILE_URL}/events?limit=10000`);
    return { events: parseEventernoteEvents(html), fetchedAt };
  } catch (error) {
    nextCalendarAttempt = Date.now() + 5 * 60_000;
    throw error;
  }
};

const calendar = () => {
  const now = Date.now();
  return withFreshLastGoodState(calendarKey, readCalendar, now - startOfDay(now) + 1);
};

let previous:
  | { events: EventernoteEvent[]; today: string; summary: ReturnType<typeof summarize> }
  | undefined;

export async function getEventernoteSummary() {
  const { events } = await withinLastGood(
    calendarKey,
    calendar().then(({ value }) => value),
    13000
  );
  return calendarSummary(events);
}

function calendarSummary(events: EventernoteEvent[]) {
  const today = toJstDateKey(Date.now());
  if (previous?.events !== events || previous.today !== today) {
    previous = { events, today, summary: summarize(events, today) };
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
  if (initialReport) return { history: initialReport, pending: true };
  const now = Date.now();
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

async function loadEventernoteReport(saved?: EventernoteReport) {
  const history = await calendar();
  if (history.fromCache) throw new Error('Eventernote calendar unavailable');
  const { events, fetchedAt } = history.value;
  const profile = await readProfile(
    saved && Date.parse(saved.fetchedAt) === fetchedAt ? saved.profile : undefined
  );
  const missing = profile.favoriteArtists.filter((artist) => !artist.eventDates);
  if (!saved && missing.length) {
    initialReport = buildEventernoteReport(profile, events);
    initialReport.fetchedAt = new Date(fetchedAt).toISOString();
  }
  const favoriteArtistEvents = await fetchFavoriteArtistEvents(missing);
  const hydratedProfile = {
    ...profile,
    favoriteArtists: profile.favoriteArtists.map((artist) => {
      const eventData = favoriteArtistEvents.get(artist.name);
      return eventData ? { ...artist, ...eventData } : artist;
    })
  };
  const now = Date.now();
  const report = buildEventernoteReport(hydratedProfile, events, now);
  report.fetchedAt = new Date(fetchedAt).toISOString();
  const midnight = tomorrow(fetchedAt);
  nextReportAttempt = report.attendanceIncomplete ? Math.min(midnight, now + retryDelay) : midnight;
  cachedReport = report;
  return report;
}

function summarize(events: EventernoteEvent[], today: string) {
  const sorted = [...events].sort((a, b) => b.dateKey.localeCompare(a.dateKey));
  const attendedEvents = sorted.filter((event) => event.dateKey <= today);
  const nextEvents = [...events]
    .filter((event) => event.dateKey >= today)
    .sort((a, b) => a.dateKey.localeCompare(b.dateKey));
  const rankedArtists = rankItems(attendedEvents.flatMap((event) => event.artists));
  const rankedVenues = rankItems(attendedEvents.map((event) => event.venue).filter(Boolean));
  const topArtists = rankedArtists.slice(0, 50);
  const multiEventDayStats = calculateMultiEventDayStats(attendedEvents);
  return {
    events: sorted,
    attendedEvents,
    nextEvents,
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
  const { rankedArtists, rankedVenues, ...summary } = summarize(events, today);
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
      attendanceWindowStart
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
