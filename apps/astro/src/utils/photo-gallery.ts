import { fold } from '~/utils/fold';
import type { KamekoEntry } from '~/utils/kameko';

export type PhotoFacet = 'person' | 'event' | 'tag';
export type PhotoFilters = Record<PhotoFacet | 'q', string>;
export type PhotoOption = { value: string; name: string; count: number };
export type PhotoTile = {
  entry: KamekoEntry;
  media: KamekoEntry['media'][number];
  width: number;
  height: number;
  startsPost: boolean;
  place?: string;
  visible: boolean;
};

export const photoFacets: PhotoFacet[] = ['person', 'event', 'tag'];

const facetValue = (value: string) => value.replaceAll('|', '｜');
const optionsOf = (entry: KamekoEntry, facet: PhotoFacet) =>
  (facet === 'person'
    ? entry.subjects.map(({ name, handle }) => ({ value: handle ?? name, name }))
    : (facet === 'event' ? [entry.event] : entry.tags).map((name) => ({ value: name, name }))
  )
    .filter(({ value }) => value)
    .map(({ value, name }) => ({ value: facetValue(value), name }));

export const facetValues = (entry: KamekoEntry, facet: PhotoFacet) =>
  Array.from(new Set(optionsOf(entry, facet).map(({ value }) => value))).join('|');

export const photoWords = (entry: KamekoEntry) =>
  [
    entry.event,
    entry.caption,
    entry.shotOn,
    ...entry.tags,
    ...entry.subjects.flatMap(({ name, handle }) => [name, handle ?? ''])
  ]
    .filter(Boolean)
    .join(' ');

export const photoFilters = (
  params: URLSearchParams,
  values: (facet: PhotoFacet) => string[]
): PhotoFilters => {
  const canonical = (facet: PhotoFacet) => {
    const value = facetValue(params.get(facet)?.trim() ?? '');
    if (!value) return '';
    const known = values(facet);
    return (
      known.find((option) => option === value) ??
      known.find((option) => option.toLowerCase() === value.toLowerCase()) ??
      value
    );
  };
  return {
    person: canonical('person'),
    event: canonical('event'),
    tag: canonical('tag'),
    q: params.get('q')?.trim() ?? ''
  };
};

export const readPhotoFilters = (entries: KamekoEntry[], params: URLSearchParams) =>
  photoFilters(params, (facet) =>
    entries.flatMap((entry) => optionsOf(entry, facet).map((option) => option.value))
  );

export const photoAddress =
  (path: string, params: URLSearchParams) => (key: PhotoFacet, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    const search = next.toString();
    return search ? `${path}?${search}` : path;
  };

const entryMatcher = (filters: PhotoFilters) => {
  const terms = fold(filters.q).split(/\s+/).filter(Boolean);
  return (entry: KamekoEntry, skip?: PhotoFacet) => {
    const words = terms.length ? fold(photoWords(entry)) : '';
    return (
      terms.every((term) => words.includes(term)) &&
      photoFacets.every(
        (facet) =>
          facet === skip ||
          !filters[facet] ||
          optionsOf(entry, facet).some(({ value }) => value === filters[facet])
      )
    );
  };
};

export const photoTiles = (entries: KamekoEntry[], filters: PhotoFilters): PhotoTile[] => {
  const matches = entryMatcher(filters);
  return entries.flatMap((entry) =>
    entry.media.map((media, index) => ({
      entry,
      media,
      width: media.width || 2,
      height: media.height || 3,
      startsPost: index === 0,
      place: entry.media.length > 1 ? `${index + 1}/${entry.media.length}` : undefined,
      visible: matches(entry)
    }))
  );
};

export const photoOptions = (
  entries: KamekoEntry[],
  filters: PhotoFilters,
  facet: PhotoFacet
): { all: number; options: PhotoOption[] } => {
  const matches = entryMatcher(filters);
  const totals = new Map<string, PhotoOption & { total: number }>();
  let all = 0;
  for (const entry of entries) {
    const photos = entry.media.length;
    const count = matches(entry, facet) ? photos : 0;
    all += count;
    const options = new Map(optionsOf(entry, facet).map((option) => [option.value, option.name]));
    for (const [value, name] of options) {
      const current = totals.get(value);
      totals.set(value, {
        value,
        name,
        count: (current?.count ?? 0) + count,
        total: (current?.total ?? 0) + photos
      });
    }
  }
  const chosen = filters[facet];
  if (chosen && !totals.has(chosen))
    totals.set(chosen, { value: chosen, name: chosen, count: 0, total: 0 });
  return {
    all,
    options: Array.from(totals.values())
      .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name))
      .map(({ value, name, count }) => ({ value, name, count }))
  };
};
