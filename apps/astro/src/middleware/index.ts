import { defineMiddleware } from 'astro:middleware';
import { validateLocale } from '~/i18n/utils';
import { pageMemory } from './page-memory';
import { getLocaleRedirect } from './redirect';

const fromMemory = pageMemory();

export const onRequest = defineMiddleware(({ url, request, preferredLocale, redirect }, next) => {
  const locale = validateLocale(preferredLocale) ? preferredLocale : 'en';
  const target = getLocaleRedirect(url.pathname, url.search, locale);

  if (target) return redirect(target);
  return import.meta.env.DEV ? next() : fromMemory(request, next);
});
