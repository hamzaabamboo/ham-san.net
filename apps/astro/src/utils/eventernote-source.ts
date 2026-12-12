import { parseHTML } from 'linkedom';
import type { EventernoteEvent, RankedItem, EventernoteProfile } from './eventernote-types';

const BASE_URL = 'https://www.eventernote.com';
const REQUEST_TIMEOUT_MS = 12000;

export const EVENTERNOTE_USERNAME = 'HamP_punipuni';
export const EVENTERNOTE_PROFILE_URL = `${BASE_URL}/users/${EVENTERNOTE_USERNAME}`;

export async function fetchEventernoteHtml(url: string) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'user-agent': 'HamSanNet/1.0 (Eventernote report)'
      }
    });

    if (!response.ok) {
      throw new Error(`Eventernote responded with ${response.status}`);
    }

    return await response.text();
  } finally {
    clearTimeout(timeout);
  }
}

export async function fetchFavoriteArtistEvents(artists: RankedItem[]) {
  const result = new Map<string, { totalEvents: number; eventDates: string[] }>();
  const artistsWithHref = artists.filter((artist) => artist.href);
  const batchSize = 3;

  for (let index = 0; index < artistsWithHref.length; index += batchSize) {
    const batch = artistsWithHref.slice(index, index + batchSize);
    const batchResults = await Promise.all(
      batch.map(async (artist) => {
        try {
          const html = await fetchEventernoteHtml(`${BASE_URL}${artist.href}/events?limit=10000`);
          const eventDates = parseEventDates(html);
          return [artist.name, { totalEvents: eventDates.length, eventDates }] as const;
        } catch {
          return undefined;
        }
      })
    );

    for (const item of batchResults) {
      if (item) result.set(item[0], item[1]);
    }

    if (index + batchSize < artistsWithHref.length) {
      await new Promise((resolve) => setTimeout(resolve, 300));
    }
  }

  return result;
}

export function parseEventernoteEvents(html: string): EventernoteEvent[] {
  const { document } = parseHTML(html);
  if (!document.querySelector('.gb_event_list > ul')) {
    const empty = Array.from(document.querySelectorAll('.span8.page > p.t2')).some(
      (node) => cleanText(node.textContent) === 'イベントはありません'
    );
    if (empty) return [];
    throw new Error('Invalid Eventernote event list');
  }
  const nodes = Array.from(document.querySelectorAll('.gb_event_list > ul > li'));

  const events = nodes
    .map((node) => {
      const eventLink = node.querySelector('.event h4 a');
      const title = cleanText(eventLink?.textContent);
      const href = eventLink?.getAttribute('href') ?? '';
      const id = href.match(/\/events\/([^/?#]+)/)?.[1] ?? title;
      const dateText = cleanText(node.querySelector('.date p')?.textContent);
      const dateKey = parseDateKey(dateText);
      const venueLink = node.querySelector('.event .place a');
      const venue = cleanVenueName(venueLink?.textContent);
      const venueHref = venueLink?.getAttribute('href') ?? undefined;
      const artists = Array.from(node.querySelectorAll('.actor li a'))
        .map((artist) => cleanText(artist.textContent))
        .filter(Boolean);

      if (!title || !href || !dateKey) return undefined;

      return {
        id,
        title,
        url: toAbsoluteUrl(href),
        dateText,
        dateKey,
        venue,
        venueUrl: venueHref ? toAbsoluteUrl(venueHref) : undefined,
        artists
      };
    })
    .filter((event): event is EventernoteEvent => Boolean(event));

  if (events.length !== nodes.length) throw new Error('Invalid Eventernote event data');
  return events;
}

export function parseEventDates(html: string) {
  const { document } = parseHTML(html);
  if (!document.querySelector('.gb_event_list > ul')) {
    const empty = Array.from(document.querySelectorAll('.span8.page > p.t2')).some(
      (node) => cleanText(node.textContent) === 'イベントはありません'
    );
    const emptyArtist = Array.from(document.querySelectorAll('.span8.page > h2 + p')).some(
      (node) => cleanText(node.textContent) === 'イベント情報はありません。'
    );
    if (empty || emptyArtist) return [];
    throw new Error('Invalid Eventernote event list');
  }

  const nodes = Array.from(document.querySelectorAll('.gb_event_list > ul > li'));
  const dates = nodes.map((node) =>
    parseDateKey(cleanText(node.querySelector('.date p')?.textContent))
  );
  if (dates.some((date) => !date)) throw new Error('Invalid Eventernote event date');
  return dates;
}

export function parseEventernoteProfile(html: string): EventernoteProfile {
  const { document } = parseHTML(html);
  const profile = document.querySelector('.gb_users_side_profile');
  if (!cleanText(profile?.querySelector('.name1')?.textContent))
    throw new Error('Invalid Eventernote profile');
  const scores = Array.from(document.querySelectorAll('.gb_score_table .number a')).map((node) =>
    parseNumber(node.textContent)
  );
  if (scores.length !== 3) throw new Error('Invalid Eventernote profile scores');
  const favoriteArtists = Array.from(document.querySelectorAll('ul.gb_actors_list li'))
    .map((node): RankedItem | undefined => {
      const link = node.querySelector('a');
      const count = node.getAttribute('class')?.match(/c(\d+)/)?.[1];
      const name = cleanText(link?.textContent);

      if (!name) return undefined;

      const href = link?.getAttribute('href') ?? undefined;

      return {
        name,
        count: count ? Number.parseInt(count, 10) : 0,
        ...(href ? { href } : {})
      };
    })
    .filter((artist): artist is RankedItem => Boolean(artist));

  return {
    username: cleanText(profile?.querySelector('.name1')?.textContent) || EVENTERNOTE_USERNAME,
    displayName: cleanText(profile?.querySelector('.name2')?.textContent) || EVENTERNOTE_USERNAME,
    bio: cleanText(profile?.querySelector('.text')?.textContent),
    following: scores[0] ?? 0,
    followers: scores[1] ?? 0,
    profileEventCount: scores[2] ?? 0,
    favoriteArtists,
    avatarUrl: profile?.querySelector('img')?.getAttribute('src') ?? undefined
  };
}

export function cleanText(value?: string | null) {
  return (value ?? '').replace(/\s+/g, ' ').trim();
}

function cleanVenueName(value?: string | null) {
  return cleanText(value).replace(/^!_+/, '');
}

function parseNumber(value?: string | null) {
  const text = cleanText(value);
  if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(text))
    throw new Error('Invalid Eventernote profile score');
  const parsed = Number.parseInt(text.replace(/,/g, ''), 10);
  if (!Number.isSafeInteger(parsed)) throw new Error('Invalid Eventernote profile score');
  return parsed;
}

function parseDateKey(value: string) {
  const key = value.match(/\d{4}-\d{2}-\d{2}/)?.[0] ?? '';
  const date = new Date(`${key}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === key ? key : '';
}

function toAbsoluteUrl(href: string) {
  return new URL(href, BASE_URL).toString();
}
