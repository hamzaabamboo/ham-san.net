import { cleanText } from './eventernote-source';
import type {
  EventernoteEvent,
  RankedItem,
  MonthlyItem,
  YearlyItem,
  EventernoteProfile,
  DateWindowItem,
  DailyActivityItem,
  CumulativeArtistItem,
  WeekendStats,
  MultiEventDayStats,
  StreakItem,
  FavoriteArtistAttendanceItem
} from './eventernote-types';

export function rankItems(items: string[]): RankedItem[] {
  const counts = new Map<string, number>();

  for (const item of items) {
    const key = cleanText(item);
    if (key) counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  return Array.from(counts, ([name, count]) => ({ name, count })).sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name)
  );
}

export function rankMonths(events: EventernoteEvent[]): MonthlyItem[] {
  const counts = new Map<string, number>();

  for (const event of events) {
    const month = event.dateKey.slice(0, 7);
    counts.set(month, (counts.get(month) ?? 0) + 1);
  }

  const months = [...counts.keys()].sort();
  if (!months.length) return [];

  const result: MonthlyItem[] = [];
  let [year, month] = months[0].split('-').map(Number);
  let key = months[0];

  while (key <= months[months.length - 1]) {
    result.push({ month: key, count: counts.get(key) ?? 0 });
    month++;
    if (month > 12) {
      month = 1;
      year++;
    }
    key = `${year}-${String(month).padStart(2, '0')}`;
  }

  return result;
}

export function rankYears(events: EventernoteEvent[]): YearlyItem[] {
  const counts = new Map<string, number>();

  for (const event of events) {
    const year = event.dateKey.slice(0, 4);
    counts.set(year, (counts.get(year) ?? 0) + 1);
  }

  const years = [...counts.keys()].sort();
  if (!years.length) return [];

  const result: YearlyItem[] = [];
  let cumulative = 0;

  for (let year = Number(years[0]); year <= Number(years[years.length - 1]); year++) {
    const count = counts.get(String(year)) ?? 0;
    cumulative += count;
    result.push({ year: String(year), count, cumulative });
  }

  return result;
}

export function rankDailyActivity(events: EventernoteEvent[]): DailyActivityItem[] {
  return rankItems(events.map((event) => event.dateKey))
    .map(({ name, count }) => ({ date: name, count }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function calculateWeekendStats(events: EventernoteEvent[]): WeekendStats {
  if (!events.length) {
    return {
      totalWeekends: 0,
      weekendsWithEvents: 0,
      weekendPercentage: 0,
      weekendEventCount: 0,
      weekendEventPercentage: 0,
      weekdayEventCount: 0,
      weekdayEventPercentage: 0
    };
  }

  const keys = events.map((event) => event.dateKey).sort();
  const weekendKeys = new Set<string>();
  const cursor = parseJstDate(keys[0]);
  const last = parseJstDate(keys[keys.length - 1]);

  while (cursor.getTime() <= last.getTime()) {
    const day = cursor.getUTCDay();
    if (day === 0 || day === 6) weekendKeys.add(weekendKey(toJstDateKey(cursor.getTime())));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }

  const weekendsWithEvents = new Set<string>();
  let weekendEventCount = 0;

  for (const event of events) {
    if (!isWeekend(event.dateKey)) continue;
    weekendEventCount++;
    weekendsWithEvents.add(weekendKey(event.dateKey));
  }

  const weekdayEventCount = events.length - weekendEventCount;

  return {
    totalWeekends: weekendKeys.size,
    weekendsWithEvents: weekendsWithEvents.size,
    weekendPercentage: weekendKeys.size ? (weekendsWithEvents.size / weekendKeys.size) * 100 : 0,
    weekendEventCount,
    weekendEventPercentage: events.length ? (weekendEventCount / events.length) * 100 : 0,
    weekdayEventCount,
    weekdayEventPercentage: events.length ? (weekdayEventCount / events.length) * 100 : 0
  };
}

export function calculateMultiEventDayStats(events: EventernoteEvent[]): MultiEventDayStats {
  const byDate = new Map<string, EventernoteEvent[]>();

  for (const event of events) {
    byDate.set(event.dateKey, [...(byDate.get(event.dateKey) ?? []), event]);
  }

  let daysWithMultipleEvents = 0;
  let daysWithMultipleVenues = 0;
  let maxEventsInDay = 0;
  let maxEventsInDayDate: string | undefined;
  let maxVenuesInDay = 0;
  let maxVenuesInDayDate: string | undefined;

  for (const [date, dayEvents] of byDate) {
    const venueCount = new Set(dayEvents.map((event) => event.venue).filter(Boolean)).size;

    if (dayEvents.length > maxEventsInDay) {
      maxEventsInDay = dayEvents.length;
      maxEventsInDayDate = date;
    }

    if (venueCount > maxVenuesInDay) {
      maxVenuesInDay = venueCount;
      maxVenuesInDayDate = date;
    }

    if (dayEvents.length > 1) daysWithMultipleEvents++;
    if (venueCount > 1) daysWithMultipleVenues++;
  }

  return {
    daysWithMultipleEvents,
    daysWithMultipleEventsPercentage: byDate.size
      ? (daysWithMultipleEvents / byDate.size) * 100
      : 0,
    daysWithMultipleVenues,
    daysWithMultipleVenuesPercentage: byDate.size
      ? (daysWithMultipleVenues / byDate.size) * 100
      : 0,
    totalDaysWithEvents: byDate.size,
    maxEventsInDay,
    maxEventsInDayDate,
    maxVenuesInDay,
    maxVenuesInDayDate
  };
}

export function calculateFavoriteArtistAttendance(
  profile: EventernoteProfile,
  events: EventernoteEvent[],
  today: string,
  windowEnd?: string,
  windowStart?: string,
  upcoming: EventernoteEvent[] = []
): FavoriteArtistAttendanceItem[] {
  const counts = new Map<string, number>();
  const dateKeys = events.map((event) => event.dateKey).sort();
  const startDate = windowStart ?? dateKeys[0];
  const endDate = windowEnd && windowEnd < today ? windowEnd : today;

  for (const event of events) {
    for (const artist of event.artists) {
      counts.set(artist, (counts.get(artist) ?? 0) + 1);
    }
  }

  if (profile.favoriteArtists.some((artist) => artist.eventDates === undefined)) return [];

  const scheduled = upcoming.filter((event) => event.dateKey <= endDate);
  return profile.favoriteArtists
    .filter((artist) => artist.eventDates !== undefined)
    .map((artist) => {
      const attended = counts.get(artist.name) ?? 0;
      const pending = new Map<string, number>();
      for (const event of scheduled) {
        if (event.artists.includes(artist.name))
          pending.set(event.dateKey, (pending.get(event.dateKey) ?? 0) + 1);
      }
      const total = artist.eventDates!.filter((date) => {
        if (startDate && date < startDate) return false;
        if (endDate && date > endDate) return false;
        const waiting = pending.get(date);
        if (!waiting) return true;
        pending.set(date, waiting - 1);
        return false;
      }).length;
      const missed = Math.max(total - attended, 0);

      return {
        name: artist.name,
        attended,
        missed,
        total,
        pct: total ? Math.round((attended / total) * 1000) / 10 : 0
      };
    })
    .filter((artist) => artist.total > 0)
    .sort((a, b) => b.attended - a.attended || b.pct - a.pct || a.name.localeCompare(b.name));
}

export function rankDateWindows(events: EventernoteEvent[], today: string): DateWindowItem[] {
  const windows = [
    { label: 'this-year', start: `${today.slice(0, 4)}-01-01` },
    { label: 'last-30-days', start: shiftDate(today, -30) },
    { label: 'last-6-months', start: shiftDate(today, -183) },
    { label: 'last-year', start: shiftDate(today, -365) },
    { label: 'last-2-years', start: shiftDate(today, -730) },
    { label: 'last-3-years', start: shiftDate(today, -1095) },
    { label: 'all-time', start: '0000-00-00' }
  ];

  return windows.map(({ label, start }) => ({
    label,
    count: events.filter((event) => event.dateKey >= start && event.dateKey <= today).length
  }));
}

export function rankCumulativeFavoriteArtists(
  events: EventernoteEvent[],
  favoriteArtists: RankedItem[]
): CumulativeArtistItem[] {
  const tracked = favoriteArtists.slice(0, 5).map((artist) => artist.name);
  const cumulative = new Map(tracked.map((artist) => [artist, 0]));
  const byMonth = new Map<string, EventernoteEvent[]>();

  for (const event of events) {
    const month = event.dateKey.slice(0, 7);
    byMonth.set(month, [...(byMonth.get(month) ?? []), event]);
  }

  const months = [...byMonth.keys()].sort();
  if (!months.length) return [];

  const result: CumulativeArtistItem[] = [];
  let [year, month] = months[0].split('-').map(Number);
  let key = months[0];

  while (key <= months[months.length - 1]) {
    for (const event of byMonth.get(key) ?? []) {
      for (const artist of tracked) {
        if (event.artists.includes(artist))
          cumulative.set(artist, (cumulative.get(artist) ?? 0) + 1);
      }
    }

    result.push({
      month: key,
      values: tracked.map((artist) => ({
        name: artist,
        count: cumulative.get(artist) ?? 0
      }))
    });
    month++;
    if (month > 12) {
      month = 1;
      year++;
    }
    key = `${year}-${String(month).padStart(2, '0')}`;
  }

  return result;
}

export function calculateStreaks(events: EventernoteEvent[], today: string) {
  const dayKeys = [...new Set(events.map((event) => event.dateKey))].sort();
  const weekKeys = [...new Set(dayKeys.map(weekKey))].sort();

  return {
    daily: calculateSequentialStreaks(dayKeys, today, 1),
    weekly: calculateSequentialStreaks(weekKeys, weekKey(today), 7)
  };
}

function calculateSequentialStreaks(
  keys: string[],
  currentKey: string,
  stepDays: number
): StreakItem {
  if (!keys.length) {
    return {
      currentStreak: 0,
      longestStreak: 0,
      isActive: false
    };
  }

  let longestStreak = 1;
  let longestStart = keys[0];
  let longestEnd = keys[0];
  let activeStart = keys[0];
  let activeLength = 1;
  const ranges: { start: string; end: string; length: number }[] = [];

  for (let index = 1; index < keys.length; index++) {
    if (daysBetween(keys[index - 1], keys[index]) === stepDays) {
      activeLength++;
    } else {
      ranges.push({ start: activeStart, end: keys[index - 1], length: activeLength });
      activeStart = keys[index];
      activeLength = 1;
    }
  }

  ranges.push({ start: activeStart, end: keys[keys.length - 1], length: activeLength });

  for (const range of ranges) {
    if (range.length > longestStreak) {
      longestStreak = range.length;
      longestStart = range.start;
      longestEnd = range.end;
    }
  }

  const latestRange = ranges[ranges.length - 1];
  const currentGap = daysBetween(keys[keys.length - 1], currentKey);
  const isActive = currentGap <= stepDays;

  return {
    currentStreak: isActive ? latestRange.length : 0,
    longestStreak,
    currentStreakStartDate: isActive ? latestRange.start : undefined,
    currentStreakEndDate: isActive ? latestRange.end : undefined,
    longestStreakStartDate: longestStart,
    longestStreakEndDate: longestEnd,
    isActive
  };
}

// These formatters are called once per attended event and once per calendar day in the
// weekend scan, so constructing them per call dominated report build time.
const WEEKDAY_FORMATTER = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  timeZone: 'Asia/Tokyo'
});
const MONTH_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  timeZone: 'Asia/Tokyo'
});
const JST_DATE_KEY_FORMATTER = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Tokyo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit'
});

export function weekdayName(dateKey: string) {
  return WEEKDAY_FORMATTER.format(new Date(`${dateKey}T00:00:00+09:00`));
}

export function monthName(dateKey: string) {
  return MONTH_FORMATTER.format(new Date(`${dateKey}T00:00:00+09:00`));
}

export function orderWeekdays(items: RankedItem[]) {
  const order = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  return order.map((name) => items.find((item) => item.name === name) ?? { name, count: 0 });
}

export function orderMonths(items: RankedItem[]) {
  const order = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec'
  ];
  return order.map((name) => items.find((item) => item.name === name) ?? { name, count: 0 });
}

export function isWeekend(dateKey: string) {
  const day = weekdayName(dateKey);
  return day === 'Saturday' || day === 'Sunday';
}

function weekendKey(dateKey: string) {
  const date = parseJstDate(dateKey);
  const day = date.getUTCDay();
  if (day === 0) date.setUTCDate(date.getUTCDate() - 1);
  return toJstDateKey(date.getTime());
}

function weekKey(dateKey: string) {
  const date = parseJstDate(dateKey);
  const day = date.getUTCDay();
  const distanceFromMonday = day === 0 ? 6 : day - 1;
  date.setUTCDate(date.getUTCDate() - distanceFromMonday);
  return toJstDateKey(date.getTime());
}

function parseJstDate(dateKey: string) {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

function daysBetween(start: string, end: string) {
  return Math.round((parseJstDate(end).getTime() - parseJstDate(start).getTime()) / 86400000);
}

export function toJstDateKey(value: number) {
  return JST_DATE_KEY_FORMATTER.format(new Date(value));
}

function shiftDate(dateKey: string, days: number) {
  const date = new Date(`${dateKey}T00:00:00+09:00`);
  date.setUTCDate(date.getUTCDate() + days);
  return toJstDateKey(date.getTime());
}

export function buildDateRange(events: EventernoteEvent[]) {
  if (!events.length) return undefined;

  const keys = events.map((event) => event.dateKey).sort();
  return `${keys[0]} - ${keys[keys.length - 1]}`;
}

export function countDaysInRange(events: EventernoteEvent[]) {
  if (!events.length) return 0;

  const keys = events.map((event) => event.dateKey).sort();
  const first = new Date(`${keys[0]}T00:00:00+09:00`).getTime();
  const last = new Date(`${keys[keys.length - 1]}T00:00:00+09:00`).getTime();

  return Math.floor((last - first) / 86400000) + 1;
}
