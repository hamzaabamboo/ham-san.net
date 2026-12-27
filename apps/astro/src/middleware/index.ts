import { defineMiddleware } from 'astro:middleware';
import { validateLocale } from '~/i18n/utils';
import { pageMemory } from './page-memory';
import { getLocaleRedirect } from './redirect';
import { answerKind, tally, visitor } from './tally';

const fromMemory = pageMemory();

export const onRequest = defineMiddleware(
  async ({ url, request, preferredLocale, redirect }, next) => {
    const locale = validateLocale(preferredLocale) ? preferredLocale : 'en';
    const target = getLocaleRedirect(url.pathname, url.search, locale);

    if (target) return redirect(target);
    if (import.meta.env.DEV) return next();

    const started = performance.now();
    let rendered = false;
    const response = await fromMemory(request, (address) => {
      rendered = true;
      return next(address);
    });
    const who = visitor(request.headers.get('user-agent'));
    tally(`${who} ${answerKind(url, response.status, rendered, performance.now() - started)}`);
    return response;
  }
);
