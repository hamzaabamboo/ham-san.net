import { resolveMedia } from 'utils/media';
import { graphQLSdk } from '~/graphql';
import type { Languages } from '~/i18n/ui';
import { withLastGoodState, withQuickLastGood } from './cms-cache';
import { getEventernoteReport } from './eventernote-report';
import { makeExcerpt } from './excerpt';
import { mergeLocaleRecords, pickLocale } from './fallbackLocale';
import { readNow } from './live-stats';
import { fetchNoteList, noteDateOf } from './note-list';
import { getPhotoCatalog } from './photo-catalog';
import { PROJECT_LIMIT, requireProjects } from './project-groups';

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
  const { projects } = await withQuickLastGood('projects', async () =>
    requireProjects(await graphQLSdk.fetchProjects({ limit: PROJECT_LIMIT }))
  );
  return (projects ?? [])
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
  const { value } = await withLastGoodState('home:events', () => getEventernoteReport());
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
  const { notes } = await fetchNoteList();
  return notes.map(
    (note): RoomNote => ({
      id: note.id,
      title: note.documentTitle || untitled,
      date: dated(noteDateOf(note)),
      text: makeExcerpt(note.documentSummary, 420) ?? ''
    })
  );
};

const readJobs = async (locale: Languages) => {
  const cmsLocale = locale === 'ja' ? 'ja' : 'en';
  const about = await withQuickLastGood(`home:about:${cmsLocale}`, () =>
    graphQLSdk.fetchAboutMe({ locale: cmsLocale, includeFallback: cmsLocale === 'ja' })
  );
  const records: any[] =
    cmsLocale === 'ja'
      ? mergeLocaleRecords(about.experiences, about.fallbackExperiences)
      : (about.experiences ?? []);
  return records
    .map((record) => pickLocale(record, locale) ?? record)
    .filter((record) => record?.title && record.start)
    .sort((a, b) => String(b.start).localeCompare(String(a.start)))
    .map(
      (record): RoomJob => ({
        role: record.position ?? '',
        place: record.title,
        from: dated(record.start).slice(0, 4),
        to: record.end ? dated(record.end).slice(0, 4) : undefined
      })
    );
};

const readShelf = async (locale: Languages, untitled: string): Promise<RoomShelf> => {
  const [notes, jobs] = await Promise.allSettled([readNotes(untitled), readJobs(locale)]);
  if (notes.status === 'rejected') throw notes.reason;
  return { notes: notes.value, jobs: jobs.status === 'fulfilled' ? jobs.value : [] };
};

export const roomParts = {
  projects: readProjects,
  photos: readPhotos,
  events: readEvents,
  shelf: readShelf,
  now: readNow
};
