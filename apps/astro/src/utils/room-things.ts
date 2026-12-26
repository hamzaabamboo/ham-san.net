import { resolveMedia } from 'utils/media';
import { readCareer } from '~/graphql/about-reader';
import { readProjects as readCatalog } from '~/graphql';
import type { Languages } from '~/i18n/ui';
import { getEventernoteSummary } from './eventernote-report';
import { makeExcerpt } from './excerpt';
import { pickLocale } from './fallbackLocale';
import { readNow } from './live-stats';
import { fetchNoteList, noteDateOf } from './note-list';
import { getPhotoCatalog } from './photo-catalog';

export type RoomProject = {
  slug: string;
  title: string;
  text: string;
  year: string;
  src?: string;
  thumb?: string;
};
export type RoomPhoto = {
  src: string;
  ratio: number;
  name: string;
  event: string;
  date: string;
  url: string;
};
export type RoomTicket = { date: string; title: string; venue: string; url: string };
export type RoomNote = { id: string; title: string; date: string; text: string };
export type RoomJob = { role: string; place: string; from: string; to?: string };
export type RoomEvents = {
  tickets: RoomTicket[];
  venues: number;
  upcoming: RoomTicket[];
  favourite?: { name: string; count: number };
};
export type RoomShelf = { notes: RoomNote[]; jobs: RoomJob[] };

const dated = (value?: string | null) => value?.slice(0, 10) ?? '';

const readProjects = async (locale: Languages) => {
  const { projects, stale } = await readCatalog();
  const items = (projects ?? [])
    .map((project) => pickLocale(project, locale))
    .filter((project) => project?.slug && project.title)
    .map((project): RoomProject => {
      const { slug, title, description, date, banner, media } = project!;
      const picture = (width: number) =>
        resolveMedia(banner ?? media?.[0], width, import.meta.env.PUBLIC_API_URL, 1)?.src;
      return {
        slug: slug!,
        title: title!,
        text: description ?? '',
        year: dated(date).slice(0, 4),
        src: picture(1000),
        thumb: picture(100)
      };
    });
  return { projects: items, stale };
};

const readPhotos = async (locale: Languages) => {
  const { entries } = await getPhotoCatalog();
  const separator = locale === 'ja' ? '、' : ', ';
  return entries.flatMap(({ media, subjects, event, shotOn, url }) =>
    media.map(
      ({ url: src, width, height }): RoomPhoto => ({
        src,
        ratio: width && height ? Math.round((width / height) * 1000) / 1000 : 0.75,
        name: subjects.map(({ name }) => name).join(separator),
        event,
        date: dated(shotOn),
        url
      })
    )
  );
};

const readEvents = async (): Promise<RoomEvents> => {
  const value = await getEventernoteSummary();
  const ticket = ({
    dateKey,
    title,
    venue,
    url
  }: (typeof value.attendedEvents)[number]): RoomTicket => ({ date: dateKey, title, venue, url });
  const newestFirst = (a: RoomTicket, b: RoomTicket) => b.date.localeCompare(a.date);
  return {
    tickets: value.attendedEvents.map(ticket).sort(newestFirst),
    upcoming: value.nextEvents.map(ticket).sort((a, b) => newestFirst(b, a)),
    venues: value.uniqueVenues,
    favourite: value.topArtists[0] && {
      name: value.topArtists[0].name,
      count: value.topArtists[0].count
    }
  };
};

const readNotes = async (untitled: string) => {
  const { notes, stale } = await fetchNoteList();
  const items = notes.map(
    (note): RoomNote => ({
      id: note.id,
      title: note.documentTitle?.trim() || untitled,
      date: dated(noteDateOf(note)),
      text: makeExcerpt(note.documentSummary, 420) ?? ''
    })
  );
  return { items, stale };
};

const readJobs = async (locale: Languages) => {
  const { experiences, cacheUntil } = await readCareer(locale);
  const records = experiences.flatMap((item) => {
    const record = pickLocale(item, locale);
    if (!record?.title || !record.start) return [];
    return [
      { place: record.title, role: record.position ?? '', start: record.start, end: record.end }
    ];
  });
  const jobs = records
    .sort((a, b) => b.start.localeCompare(a.start))
    .map(
      ({ role, place, start, end }): RoomJob => ({
        role,
        place,
        from: dated(start).slice(0, 4),
        to: end ? dated(end).slice(0, 4) : undefined
      })
    );
  return { jobs, cacheUntil };
};

const readShelf = async (locale: Languages, untitled: string) => {
  const [notes, career] = await Promise.allSettled([readNotes(untitled), readJobs(locale)]);
  if (notes.status === 'rejected') throw notes.reason;
  const jobs = career.status === 'fulfilled' ? career.value : undefined;
  const shelf: RoomShelf = { notes: notes.value.items, jobs: jobs?.jobs ?? [] };
  return { shelf, cacheUntil: notes.value.stale ? 0 : (jobs?.cacheUntil ?? 0) };
};

export const roomParts = {
  projects: readProjects,
  photos: readPhotos,
  events: readEvents,
  shelf: readShelf,
  now: readNow
};
