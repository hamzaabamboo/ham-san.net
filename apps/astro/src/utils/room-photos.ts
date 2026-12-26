import type { Languages } from '~/i18n/ui';
import type { KamekoEntry } from './kameko';

export type RoomPhoto = {
  src: string;
  ratio: number;
  name: string;
  event: string;
  date: string;
  url: string;
};
export type Post = { photos: RoomPhoto[] };
export const leaves = 8;

export const roomPhotos = (entries: KamekoEntry[], locale: Languages) => {
  const separator = locale === 'ja' ? '、' : ', ';
  return entries.flatMap(({ media, subjects, event, shotOn, url }) =>
    media.map(
      ({ url: src, width, height }): RoomPhoto => ({
        src,
        ratio: width && height ? Math.round((width / height) * 1000) / 1000 : 0.75,
        name: subjects.map(({ name }) => name).join(separator),
        event,
        date: shotOn.slice(0, 10),
        url
      })
    )
  );
};

const newest = 48;
const groupPosts = (photos: RoomPhoto[]) => {
  const posts: Post[] = [];
  for (const photo of photos) {
    const latest = posts.at(-1);
    if (latest?.photos[0].url === photo.url && latest.photos.length < 4) latest.photos.push(photo);
    else posts.push({ photos: [photo] });
  }
  return posts;
};

export const pick = (photos: RoomPhoto[], count: number) => {
  const posts = groupPosts(photos);
  const alone = posts.filter((post) => post.photos.length === 1).slice(0, 2);
  const others = posts.slice(0, newest).filter((post) => !alone.includes(post));
  return [...alone, ...mixed(others, count)];
};

const mixed = (posts: Post[], count: number) => {
  const seen = new Map<string, number>();
  const left = [...posts];
  const times = (key: string) => seen.get(key) ?? 0;
  return Array.from({ length: Math.min(count, posts.length) }, () => {
    const marks = left.map(({ photos: [{ name, event }] }) => times(name) + times(event));
    const [post] = left.splice(marks.indexOf(Math.min(...marks)), 1);
    const { name, event } = post.photos[0];
    seen.set(name, times(name) + 1).set(event, times(event) + 1);
    return post;
  });
};

export const selectAlbum = (photos: RoomPhoto[]) => {
  const years = [...new Set(photos.map(({ date }) => date.slice(0, 4)).filter(Boolean))].sort();
  const span = years.length > 1 ? `${years[0]}–${years.at(-1)}` : (years[0] ?? '');
  return { count: photos.length, span, posts: pick(photos, leaves * 2 + 1) };
};

export type RoomAlbum = ReturnType<typeof selectAlbum>;
