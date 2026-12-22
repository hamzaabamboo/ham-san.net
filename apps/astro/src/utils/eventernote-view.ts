import { buildEventernoteReport } from './eventernote-report';
import type { EventFormat } from './eventernote-format';
import type { EventernoteReport } from './eventernote-types';

export type ReportFigure = { label: string; value: string; detail?: string };
export type ReportRecord = ReportFigure & { name?: boolean };
export type ChartBar = { label: string; note?: string; count: number; reading: string };

const minimumRateEvents = 20;
const heatmapWindow = 210;
const recentMonths = 18;

export const reportForYear = (report: EventernoteReport, year: string) => {
  const events = report.events.filter((event) => event.dateKey.startsWith(year));
  if (!events.length) return undefined;
  return {
    ...buildEventernoteReport(
      report.profile,
      events,
      new Date(report.fetchedAt).getTime(),
      `${year}-12-31`,
      `${year}-01-01`
    ),
    fetchedAt: report.fetchedAt,
    cached: report.cached
  };
};

export const headlineFigures = (report: EventernoteReport, f: EventFormat): ReportFigure[] => {
  const [start, end] = report.dateRange?.split(' - ') ?? [];
  return [
    {
      label: f.t('common.events-report-total-events'),
      value: f.number(report.totalEvents),
      detail: start ? f.dateRange(start, end) : undefined
    },
    {
      label: f.t('common.events-report-unique-venues-full'),
      value: f.number(report.uniqueVenues)
    },
    {
      label: f.t('common.events-report-unique-artists-full'),
      value: f.number(report.uniqueArtists),
      detail: f
        .t('common.events-report-appearances')
        .replace('{n}', f.number(report.totalArtistAppearances))
    },
    {
      label: f.t('common.events-report-avg-month'),
      value: f.decimal(report.avgEventsPerMonth)
    }
  ];
};

export const figureGroups = (report: EventernoteReport, f: EventFormat, wholeHistory: boolean) => {
  const { weekendStats: weekend, multiEventDayStats: multi, streaks } = report;
  const run = (streak: typeof streaks.daily) => ({
    value: f.number(streak.currentStreak),
    detail: streak.isActive
      ? `${f.t('common.events-report-since')} ${f.date(streak.currentStreakStartDate)}`
      : f.t('common.events-report-streak-inactive')
  });
  const longest = (streak: typeof streaks.daily) => ({
    value: f.number(streak.longestStreak),
    detail: f.dateRange(streak.longestStreakStartDate, streak.longestStreakEndDate)
  });
  const windowLabels: Record<string, string> = {
    'this-year': f.t('common.events-report-window-this-year'),
    'last-30-days': f.t('common.events-report-window-last-30-days'),
    'last-6-months': f.t('common.events-report-window-last-6-months'),
    'last-year': f.t('common.events-report-window-last-year'),
    'last-2-years': f.t('common.events-report-window-last-2-years'),
    'last-3-years': f.t('common.events-report-window-last-3-years'),
    'all-time': f.t('common.events-report-window-all-time')
  };
  const groups: { title: string; figures: ReportFigure[] }[] = [
    {
      title: f.t('common.events-report-activity-group'),
      figures: [
        {
          label: f.t('common.events-report-days-active'),
          value: f.percent(report.daysSpentPercentage),
          detail: f.part(report.activeDays, report.totalDaysInRange)
        },
        {
          label: f.t('common.events-report-most-active-day'),
          value: f.weekday(report.favoriteDay?.name),
          detail: f.events(report.favoriteDay?.count ?? 0)
        },
        {
          label: f.t('common.events-report-busiest-month'),
          value: f.month(report.busiestMonth?.month),
          detail: f.events(report.busiestMonth?.count ?? 0)
        },
        {
          label: f.t('common.events-report-weekend-active'),
          value: f.percent(weekend.weekendPercentage),
          detail: f.part(weekend.weekendsWithEvents, weekend.totalWeekends)
        },
        {
          label: f.t('common.events-report-weekend-events'),
          value: f.percent(weekend.weekendEventPercentage),
          detail: f.part(weekend.weekendEventCount, report.totalEvents)
        },
        {
          label: f.t('common.events-report-weekday-events'),
          value: f.percent(weekend.weekdayEventPercentage),
          detail: f.part(weekend.weekdayEventCount, report.totalEvents)
        },
        {
          label: f.t('common.events-report-without-favorites'),
          value: f.percent(report.eventsWithoutFavoritesPercentage),
          detail: f.part(report.eventsWithoutFavorites, report.totalEvents)
        }
      ]
    },
    {
      title: f.t('common.events-report-multi-event-days-group'),
      figures: [
        {
          label: f.t('common.events-report-multi-event-days'),
          value: f.percent(multi.daysWithMultipleEventsPercentage),
          detail: f.part(multi.daysWithMultipleEvents, multi.totalDaysWithEvents)
        },
        {
          label: f.t('common.events-report-multi-venue-days'),
          value: f.percent(multi.daysWithMultipleVenuesPercentage),
          detail: f.part(multi.daysWithMultipleVenues, multi.totalDaysWithEvents)
        },
        {
          label: f.t('common.events-report-max-events-day'),
          value: f.number(multi.maxEventsInDay),
          detail: f.date(multi.maxEventsInDayDate)
        },
        {
          label: f.t('common.events-report-max-venues-day-short'),
          value: f.number(multi.maxVenuesInDay),
          detail: f.date(multi.maxVenuesInDayDate)
        }
      ]
    },
    {
      title: f.t('common.events-report-streaks'),
      figures: [
        { label: f.t('common.events-report-current-daily'), ...run(streaks.daily) },
        { label: f.t('common.events-report-current-weekly'), ...run(streaks.weekly) },
        { label: f.t('common.events-report-longest-daily'), ...longest(streaks.daily) },
        { label: f.t('common.events-report-longest-weekly'), ...longest(streaks.weekly) }
      ]
    }
  ];
  if (wholeHistory)
    groups.push({
      title: f.t('events.recent-periods'),
      figures: report.dateWindows.map((window) => ({
        label: windowLabels[window.label] ?? window.label,
        value: f.number(window.count)
      }))
    });
  return groups;
};

const reportStyle = (report: EventernoteReport, { t }: EventFormat): ReportRecord => {
  const label = t('common.events-report-your-style');
  if (report.multiEventDayStats.maxEventsInDay >= 10)
    return {
      label,
      value: t('common.events-report-style-machine'),
      detail: t('common.events-report-style-machine-sub')
    };
  if (report.avgEventsPerMonth >= 20)
    return {
      label,
      value: t('common.events-report-style-full-time'),
      detail: t('common.events-report-style-full-time-sub')
    };
  if (report.weekendStats.weekendEventPercentage >= 80)
    return {
      label,
      value: t('common.events-report-style-weekend'),
      detail: t('common.events-report-style-weekend-sub')
    };
  return {
    label,
    value: t('common.events-report-style-balanced'),
    detail: t('common.events-report-style-balanced-sub')
  };
};

export const reportRecords = (report: EventernoteReport, f: EventFormat): ReportRecord[] => {
  const artist = report.topArtists[0];
  const venue = report.topVenues[0];
  const weeks = report.streaks.weekly.longestStreak;
  const best = [...report.favoriteArtistAttendance]
    .filter((item) => item.total >= minimumRateEvents && item.attended > 0)
    .sort((a, b) => b.pct - a.pct || b.attended - a.attended || a.name.localeCompare(b.name))[0];
  return [
    {
      label: f.t('common.events-report-most-seen-artist'),
      value: artist?.name ?? '-',
      detail: f
        .t('common.events-report-events-together')
        .replace('{n}', f.number(artist?.count ?? 0)),
      name: true
    },
    {
      label: f.t('common.events-report-home-venue'),
      value: venue?.name ?? '-',
      detail: f.t('common.events-report-visits').replace('{n}', f.number(venue?.count ?? 0)),
      name: true
    },
    ...(best
      ? [
          {
            label: f.t('events.highest-rate'),
            value: best.name,
            detail: f
              .t('events.highest-rate-sub')
              .replace('{rate}', f.percent(best.pct))
              .replace('{went}', f.number(best.attended))
              .replace('{total}', f.number(best.total))
              .replace('{min}', f.number(minimumRateEvents)),
            name: true
          }
        ]
      : []),
    {
      label: f.t('common.events-report-longest-streak'),
      value: f.days(report.streaks.daily.longestStreak),
      detail: (weeks === 1
        ? f.t('common.events-report-weekly-best-one')
        : f.t('common.events-report-weekly-best')
      ).replace('{n}', f.number(weeks))
    },
    reportStyle(report, f)
  ];
};

export const monthBars = (report: EventernoteReport, f: EventFormat): ChartBar[] =>
  report.monthlyBreakdown.slice(-recentMonths).map(({ month, count }, index) => ({
    label: f.monthNumberShort(month),
    note: index === 0 || month.endsWith('-01') ? f.year(month.slice(0, 4)) : undefined,
    count,
    reading: `${f.month(month)}: ${f.events(count)}`
  }));

export const rhythmBars = (
  items: { name: string; count: number }[],
  total: number,
  short: (name: string) => string,
  long: (name: string) => string,
  f: EventFormat
): ChartBar[] =>
  items.map(({ name, count }) => ({
    label: short(name),
    count,
    reading: `${long(name)}: ${f.events(count)}, ${f.percent(total ? (count / total) * 100 : 0)}`
  }));

export const cumulativeArtists = (report: EventernoteReport, f: EventFormat, year?: string) => {
  const all = report.cumulativeFavoriteArtists;
  const first = all.findIndex((month) => month.values.some((item) => item.count > 0));
  const months = first > 0 ? all.slice(first) : all;
  const names = months.at(-1)?.values.map((item) => item.name) ?? [];
  const maximum = Math.max(1, ...(months.at(-1)?.values.map((item) => item.count) ?? []));
  const at = (index: number) => (months.length > 1 ? (index / (months.length - 1)) * 100 : 0);
  const marks = months
    .map(({ month }, index) => ({ month, index }))
    .filter(({ month, index }) => year || month.endsWith('-01') || index === 0)
    .filter(
      ({ index }, place, list) => place > 0 || !list[1] || list[1].index - index >= 4 || year
    );
  const step = Math.max(1, Math.ceil(marks.length / 6));
  return {
    maximum,
    months: months.map(({ month }) => f.month(month)),
    marks: marks
      .filter((_, place) => (marks.length - 1 - place) % step === 0)
      .map(({ month, index }) => ({
        at: at(index),
        label: year ? f.monthNumberShort(month) : f.year(month.slice(0, 4))
      })),
    series: names.map((name) => {
      const counts = months.map(
        (month) => month.values.find((item) => item.name === name)?.count ?? 0
      );
      return {
        name,
        counts,
        points: counts
          .map(
            (count, index) =>
              `${at(index).toFixed(2)},${(100 - (count / maximum) * 100).toFixed(2)}`
          )
          .join(' ')
      };
    })
  };
};

export const activityDays = (report: EventernoteReport, f: EventFormat, wholeRange: boolean) => {
  const activity = report.dailyActivity;
  const first = activity[0]?.date;
  const last = activity.at(-1)?.date;
  if (!first || !last) return undefined;
  const titles = new Map<string, string[]>();
  for (const event of report.attendedEvents)
    titles.set(event.dateKey, [...(titles.get(event.dateKey) ?? []), event.title]);
  const cursor = new Date(`${last}T00:00:00Z`);
  if (!wholeRange) cursor.setUTCDate(cursor.getUTCDate() - heatmapWindow + 1);
  const start = new Date(`${first}T00:00:00Z`);
  if (wholeRange || cursor < start) cursor.setTime(start.getTime());
  const days: {
    date: string;
    count: number;
    weekday: number;
    week: number;
    label: string;
    titles: string;
  }[] = [];
  let week = 0;
  for (; ; cursor.setUTCDate(cursor.getUTCDate() + 1)) {
    const date = cursor.toISOString().slice(0, 10);
    if (date > last) break;
    const weekday = cursor.getUTCDay();
    if (days.length && weekday === 0) week += 1;
    const names = titles.get(date) ?? [];
    days.push({
      date,
      count: names.length,
      weekday,
      week,
      label: `${f.date(date)}: ${f.events(names.length)}`,
      titles: names.join(' / ')
    });
  }
  const marks = days
    .filter(({ date }, index) => !index || date.slice(0, 7) !== days[index - 1].date.slice(0, 7))
    .reduce<{ week: number; label: string }[]>((list, { week, date }) => {
      const previous = list.at(-1);
      if (previous && week - previous.week < 2) list.pop();
      return [...list, { week, label: f.monthNumberShort(date) }];
    }, []);
  const peak = days.reduce((best, day) => (day.count > best.count ? day : best), days[0]);
  const range = f.dateRange(days[0].date, last);
  const summary = [
    f
      .t('events.heatmap-summary')
      .replace('{days}', f.number(days.filter(({ count }) => count > 0).length))
      .replace('{events}', f.number(days.reduce((sum, { count }) => sum + count, 0)))
      .replace('{range}', range),
    f
      .t('events.heatmap-peak')
      .replace('{date}', f.date(peak.date))
      .replace('{n}', f.number(peak.count))
  ].join(' ');
  return { days, marks, peak, summary, weeks: week + 1 };
};
