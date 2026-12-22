import type { Corner } from './corners';

export const siteLinks = [
  { key: 'common.projects', path: '/projects', corner: 'projects' },
  { key: 'common.note', path: '/notes', corner: 'notes' },
  { key: 'common.hobbies', path: '/hobbies', corner: 'hobbies' },
  { key: 'common.event', path: '/events', corner: 'events' },
  { key: 'common.photos', path: '/photos', corner: 'photos' },
  { key: 'common.room', path: '/room', corner: 'room' },
  { key: 'common.about-me', path: '/about', corner: 'about' },
  { key: 'common.contact', path: '/contact', corner: 'contact' }
] as const satisfies readonly { key: string; path: string; corner: Corner }[];

export const isCurrentPath = (pathname: string, locale: string, path: string) =>
  pathname === `/${locale}${path}` || pathname.startsWith(`/${locale}${path}/`);
