import type { Languages } from '~/i18n/ui';
import { useTranslations } from '~/i18n/utils';
import { withLastGoodState, withQuickLastGood } from './cms-cache';
import { getEventernoteReport } from './eventernote-report';
import { readListen } from './listens';

export type NowTile = {
  id: 'typing' | 'coding' | 'github' | 'shows';
  count: number;
  unit?: string;
  label: string;
  detail?: string;
  href: string;
  away: boolean;
};
export type NowMusic = {
  playing: boolean;
  state: string;
  track: string;
  artist: string;
  cover?: string;
  total?: string;
  href: string;
};
export type RoomNow = { music?: NowMusic; tiles: NowTile[] };

const accounts = {
  monkeytype: 'qYa4abrv0XTBiaDQVkbFZo31Wqp1',
  typeracer: 'hamzaabamboo',
  wakapi: 'https://wakatime.ham-san.net/api/compat/shields/v1/hamzaabamboo/interval:',
  github: 'hamzaabamboo',
  lastfm: 'Betcrg'
};
const minute = 60_000;

const request = async (url: string) => {
  const response = await fetch(url, { signal: AbortSignal.timeout(6000) });
  if (!response.ok) throw new Error(`${new URL(url).host} answered ${response.status}`);
  return response;
};

export const hoursIn = (text: string) => {
  const [, hours, minutes] = /^([\d,]+) hrs? (\d+) mins?$/.exec(text.trim()) ?? [];
  if (!hours) throw new Error('Coding time has an unknown format');
  return Math.round(Number(hours.replaceAll(',', '')) + Number(minutes) / 60);
};

export const contributionsIn = (page: string) => {
  const [, count] = /([\d,]+)\s+contributions?\s+in the last year/.exec(page) ?? [];
  if (!count) throw new Error('GitHub contributions have an unknown format');
  return Number(count.replaceAll(',', ''));
};

const readTyping = async () => {
  const [profile, races] = await Promise.all([
    request(`https://api.monkeytype.com/users/${accounts.monkeytype}/profile?isUid=true`),
    request(`https://data.typeracer.com/users?id=tr:${accounts.typeracer}&universe=play`).then(
      (response) => response.json(),
      () => undefined
    )
  ]);
  const { data } = await profile.json();
  const bests = Object.values<{ wpm: number }[]>(data?.personalBests?.time ?? {}).flat();
  if (!bests.length) throw new Error('Monkeytype has no records');
  const wins: unknown = races?.tstats?.gamesWon;
  return {
    best: Math.round(Math.max(...bests.map(({ wpm }) => wpm))),
    wins: typeof wins === 'number' ? wins : undefined
  };
};

const readCoding = async () => {
  const [all, month] = await Promise.all(
    ['all_time', 'last_30_days'].map(async (span) =>
      hoursIn((await (await request(accounts.wakapi + span)).json()).message)
    )
  );
  return { all, month };
};

const readGithub = async () =>
  contributionsIn(
    await (await request(`https://github.com/users/${accounts.github}/contributions`)).text()
  );

const readShows = async () => {
  const { value } = await withLastGoodState('home:events', () => getEventernoteReport());
  const { currentStreak, isActive } = value.streaks.weekly;
  return {
    year: value.dateWindows.find(({ label }) => label === 'this-year')?.count ?? 0,
    weeks: isActive ? currentStreak : 0
  };
};

const resting = new Map<string, number>();

export const readFigure = <T>(key: string, read: () => Promise<T>, maxAge: number) =>
  withQuickLastGood(
    `now:${key}`,
    async () => {
      if (Date.now() < (resting.get(key) ?? 0)) throw new Error(`${key} failed a moment ago`);
      try {
        return await read();
      } catch (error) {
        resting.set(key, Date.now() + 5 * minute);
        console.warn('Live stats:', (error as Error).message);
        throw error;
      }
    },
    undefined,
    maxAge
  ).catch(() => undefined);

export const readNow = async (locale: Languages): Promise<RoomNow> => {
  const t = useTranslations(locale);
  const number = new Intl.NumberFormat(locale);
  const [typing, coding, github, shows, music] = await Promise.all([
    readFigure('typing', readTyping, 360 * minute),
    readFigure('coding', readCoding, 30 * minute),
    readFigure('github', readGithub, 60 * minute),
    readFigure('shows', readShows, 30 * minute),
    readFigure('music', () => readListen(request, accounts.lastfm), minute / 3)
  ]);
  const tiles: (NowTile | false | undefined)[] = [
    typing && {
      id: 'typing',
      count: typing.best,
      unit: 'wpm',
      label: t('home.now-typing'),
      detail: typing.wins
        ? t('home.now-typing-more').replace('{count}', number.format(typing.wins))
        : undefined,
      href: `https://monkeytype.com/profile/${accounts.monkeytype}?isUid`,
      away: true
    },
    coding && {
      id: 'coding',
      count: coding.all,
      unit: t('home.now-hours'),
      label: t('home.now-coding'),
      detail: t('home.now-coding-more').replace('{count}', number.format(coding.month)),
      href: `/${locale}/projects`,
      away: false
    },
    github !== undefined && {
      id: 'github',
      count: github,
      label: t('home.now-github'),
      detail: t('home.now-github-more'),
      href: `https://github.com/${accounts.github}`,
      away: true
    },
    shows &&
      shows.year > 0 && {
        id: 'shows',
        count: shows.year,
        label: t('home.now-shows'),
        detail:
          shows.weeks > 1
            ? t('home.now-shows-more').replace('{count}', number.format(shows.weeks))
            : undefined,
        href: `/${locale}/events`,
        away: false
      }
  ];
  return {
    music: music && {
      ...music,
      state: music.playing ? t('home.now-playing') : t('home.now-played'),
      total: music.total
        ? t('home.now-songs').replace('{count}', number.format(music.total))
        : undefined
    },
    tiles: tiles.filter((tile) => !!tile)
  };
};
