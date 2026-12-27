import type { APIRoute } from 'astro';
import { jsonFeed } from '~/middleware/content-encoding';
import { useTranslations, validateLocale } from '~/i18n/utils';
import { roomParts } from '~/utils/room-things';
import { directoryCache } from '~/utils/directory-cache';

const unavailable = () =>
  new Response(null, {
    status: 503,
    headers: { 'Retry-After': '3', 'Cache-Control': 'no-store', 'CDN-Cache-Control': 'no-store' }
  });

const kept = {
  usual: ['public, max-age=60', 'public, max-age=300, stale-while-revalidate=86400'],
  now: ['public, max-age=20', 'public, max-age=20, must-revalidate']
};

export const prerender = false;

export const GET: APIRoute = async ({ params, request }) => {
  const { locale, part = '' } = params;
  if (!validateLocale(locale) || !Object.hasOwn(roomParts, part))
    return new Response(null, { status: 404 });
  const read = roomParts[part as keyof typeof roomParts];
  const untitled = String(useTranslations(locale)('note.untitled'));
  const result = await read(locale, untitled).catch(() => undefined);
  if (!result) return unavailable();
  const value =
    'projects' in result
      ? result.projects
      : 'shelf' in result
        ? result.shelf
        : 'events' in result
          ? result.events
          : result;
  const temporary =
    ('stale' in result && result.stale) ||
    ('tiles' in result && (result.pending || result.music?.playing));
  const cache = 'cacheUntil' in result && directoryCache(result.cacheUntil);
  const [browser, edge] = cache
    ? [cache.feed, cache.cdn]
    : temporary
      ? ['no-store', 'no-store']
      : kept[part === 'now' ? part : 'usual'];
  return jsonFeed(request, value, {
    'Cache-Control': browser,
    'CDN-Cache-Control': edge
  });
};
