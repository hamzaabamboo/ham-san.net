import type { Languages } from '~/i18n/ui';
import { useTranslations } from '~/i18n/utils';
import { withLastGoodState, withQuickLastGood } from './cms-cache';
import { getEventernoteReport } from './eventernote-report';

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
const emptyCover = '2a96cbd8b46e442fc41c2b86b821562f';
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

type LastfmTrack = {
  name?: string;
  artist?: { '#text'?: string; name?: string };
  image?: { '#text'?: string; size?: string }[];
  '@attr'?: { nowplaying?: string };
};
export const latestTrack = (answer: {
  recenttracks?: { track?: LastfmTrack | LastfmTrack[]; '@attr'?: { total?: string } };
}) => {
  const [latest] = [answer.recenttracks?.track ?? []].flat();
  if (!latest?.name) throw new Error('Last.fm has no recent track');
  const cover = latest.image?.findLast((image) => image['#text'])?.['#text'];
  return {
    playing: latest['@attr']?.nowplaying === 'true',
    track: latest.name,
    artist: latest.artist?.['#text'] ?? latest.artist?.name ?? '',
    cover: cover && !cover.includes(emptyCover) ? cover : undefined,
    total: Number(answer.recenttracks?.['@attr']?.total) || undefined
  };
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

const readMusic = async () => {
  const key = process.env.LASTFM_API_KEY ?? import.meta.env.LASTFM_API_KEY;
  if (!key) return undefined;
  const query = new URLSearchParams({
    method: 'user.getrecenttracks',
    user: accounts.lastfm,
    api_key: key,
    format: 'json',
    limit: '1'
  });
  return latestTrack(await (await request(`https://ws.audioscrobbler.com/2.0/?${query}`)).json());
};

const settled = <T>(part: Promise<T>) =>
  part.catch((error: Error) => {
    console.warn('Live stats:', error.message);
    return undefined;
  });

export const readNow = async (locale: Languages): Promise<RoomNow> => {
  const t = useTranslations(locale);
  const number = new Intl.NumberFormat(locale);
  const [typing, coding, github, shows, music] = await Promise.all([
    settled(withQuickLastGood('now:typing', readTyping, undefined, 360 * minute)),
    settled(withQuickLastGood('now:coding', readCoding, undefined, 30 * minute)),
    settled(withQuickLastGood('now:github', readGithub, undefined, 60 * minute)),
    settled(withQuickLastGood('now:shows', readShows, undefined, 30 * minute)),
    settled(withQuickLastGood('now:music', readMusic, undefined, minute / 3))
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
        : undefined,
      href: `https://www.last.fm/user/${accounts.lastfm}`
    },
    tiles: tiles.filter((tile) => !!tile)
  };
};
