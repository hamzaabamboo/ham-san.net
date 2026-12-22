import type { useTranslations } from '~/i18n/utils';

export type Translate = ReturnType<typeof useTranslations>;
export type EventFormat = ReturnType<typeof createEventFormat>;

const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const jst = { timeZone: 'Asia/Tokyo', calendar: 'gregory' } as const;
const dayOf = (key: string) => new Date(`${key}T00:00:00+09:00`);

export const createEventFormat = (locale: string, t: Translate) => {
  const numbers = new Intl.NumberFormat(locale);
  const decimals = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1
  });
  const dates = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', ...jst });
  const times = new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
    ...jst
  });
  const monthYears = new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'short', ...jst });
  const years = new Intl.DateTimeFormat(locale, { year: 'numeric', ...jst });
  const shortMonths = new Intl.DateTimeFormat(locale, { month: 'short', timeZone: 'UTC' });
  const shortDays = new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' });
  const longDays = new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' });
  const plurals = new Intl.PluralRules(locale);

  const number = (value: number) => numbers.format(value);
  const decimal = (value: number) => decimals.format(value);
  const weekdayDate = (name: string) => new Date(Date.UTC(2024, 0, 1 + weekdays.indexOf(name)));

  return {
    t,
    nameLang: locale === 'ja' ? undefined : 'ja',
    number,
    decimal,
    percent: (value: number) => `${decimal(value)}%`,
    part: (value: number, total: number) => `${number(value)} / ${number(total)}`,
    events: (count: number) =>
      (plurals.select(count) === 'one' ? t('events.count-one') : t('events.count-other')).replace(
        '{n}',
        number(count)
      ),
    days: (count: number) =>
      (plurals.select(count) === 'one'
        ? t('common.events-report-day-count')
        : t('common.events-report-days-count')
      ).replace('{n}', number(count)),
    date: (key?: string) => (key ? dates.format(dayOf(key)) : '-'),
    dateRange: (start?: string, end?: string) =>
      start && end ? dates.formatRange(dayOf(start), dayOf(end)) : '-',
    time: (value: string) => times.format(new Date(value)),
    month: (key?: string) => (key ? monthYears.format(dayOf(`${key}-01`)) : '-'),
    monthShort: (name: string) =>
      shortMonths.format(new Date(Date.UTC(2024, months.indexOf(name), 1))),
    monthNumberShort: (key: string) =>
      shortMonths.format(new Date(Date.UTC(2024, Number(key.slice(5, 7)) - 1, 1))),
    year: (year: string) =>
      years.formatToParts(dayOf(`${year}-01-01`)).find((part) => part.type === 'year')?.value ??
      year,
    weekday: (name?: string) => (name ? longDays.format(weekdayDate(name)) : '-'),
    weekdayShort: (name: string) => shortDays.format(weekdayDate(name))
  };
};
