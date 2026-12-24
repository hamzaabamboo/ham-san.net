import type { APIRoute } from 'astro';
import { validateLocale } from '~/i18n/utils';
import { photosPath } from '~/utils/site-links';

export const prerender = false;

export const GET: APIRoute = ({ params: { locale }, redirect, url }) =>
  validateLocale(locale) ? redirect(`/${locale}${photosPath}${url.search}`, 301) : redirect('/404');
