import { defineMiddleware } from 'astro:middleware';
import { validateLocale } from '~/i18n/utils';
import { pageMemory } from './page-memory';
import { getLocaleRedirect } from './redirect';
import { tally, visitor } from './tally';

const fromMemory = pageMemory();

export const onRequest = defineMiddleware(
  async ({ url, request, preferredLocale, redirect }, next) => {
    const locale = validateLocale(preferredLocale) ? preferredLocale : 'en';
    const target = getLocaleRedirect(url.pathname, url.search, locale);

    if (target) return redirect(target);
    if (import.meta.env.DEV) return next();

    let kind = 'from memory';
    const response = await fromMemory(request, () => {
      kind = url.search ? 'rendered with a query' : 'rendered';
      return next();
    });
    const who = visitor(request.headers.get('user-agent'));
    tally(`${who} ${response.status === 200 ? kind : response.status}`);
    return response;
  }
);
