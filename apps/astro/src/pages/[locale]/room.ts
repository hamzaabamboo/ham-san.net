import type { APIRoute } from 'astro';
import { validateLocale } from '~/i18n/utils';

export const prerender = false;

export const GET: APIRoute = ({ params: { locale }, redirect }) =>
  redirect(validateLocale(locale) ? `/${locale}#room` : '/404');
