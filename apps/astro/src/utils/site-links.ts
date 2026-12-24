import type { RoomModelName } from './corners';

export const photosPath = '/hobbies/photography';

export const siteLinks = [
  { key: 'common.projects', path: '/projects', corner: 'projects' },
  { key: 'common.note', path: '/notes', corner: 'notes' },
  { key: 'common.hobbies', path: '/hobbies', corner: 'hobbies' },
  { key: 'common.event', path: '/events', corner: 'events' },
  { key: 'common.room', path: '/room', corner: 'room' },
  { key: 'common.about-me', path: '/about', corner: 'about' },
  { key: 'common.contact', path: '/contact', corner: 'contact' }
] as const satisfies readonly { key: string; path: string; corner: RoomModelName | 'room' }[];

export const isCurrentPath = (pathname: string, locale: string, path: string) =>
  pathname === `/${locale}${path}` || pathname.startsWith(`/${locale}${path}/`);
