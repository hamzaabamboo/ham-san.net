import { languages } from '../i18n/ui';
import {
  Enum_Tag_Type,
  type FetchProjectsQuery,
  type ProjectFragment,
  type ProjectPreviewFragment
} from './generated/client';

const fields = [
  'title',
  'description',
  'slug',
  'isActive',
  'effort',
  'workDays',
  'locale',
  'date',
  'finishedDate'
] as const;
const picture = ['name', 'alternativeText', 'url', 'width', 'height', 'size', 'formats'] as const;
const relations = {
  banner: picture,
  media: picture,
  category: ['name'],
  links: ['title', 'url', 'type'],
  tags: ['title', 'slug', 'type']
} as const;

type Published = Omit<ProjectPreviewFragment, 'tags'> & {
  documentId: string;
  content?: string | null;
  publishedAt: string | null;
  tags: Array<{ title: string | null; slug: string | null; type: string | null } | null>;
};
type Entry = Published & { localizations: Published[] };
type Catalog = {
  data: Entry[];
  meta: { pagination: { page: number; total: number } };
};
export type ProjectSnapshot = {
  list: FetchProjectsQuery;
  details?: Map<string, ProjectFragment & { id: string }>;
};

const select = <T extends object, K extends keyof T>(row: T, keys: readonly K[]) => {
  const result = {} as Pick<T, K>;
  for (const key of keys) {
    if (!Object.hasOwn(row, key)) throw new Error('Incomplete project fields');
    result[key] = row[key];
  }
  return result;
};

const types = new Set<string>(Object.values(Enum_Tag_Type));
const order = Object.keys(languages);
const relationLimit = 10;
const galleryLimit = 100;
const pictures = (files: Published['media'], limit: number) =>
  files.slice(0, limit).map((file) => file && select(file, picture));

const preview = (row: Published) => {
  if (!row.documentId || !row.publishedAt || !row.locale || !Object.hasOwn(languages, row.locale))
    throw new Error('Invalid project record');
  const { category, banner, media, links, tags } = select(row, [
    'category',
    'banner',
    'media',
    'links',
    'tags'
  ]);
  return {
    id: row.documentId,
    ...select(row, fields),
    category: category && select(category, relations.category),
    banner: banner && select(banner, picture),
    media: pictures(media, relationLimit),
    links: links?.map((link) => link && select(link, relations.links)) ?? null,
    tags: tags.slice(0, relationLimit).map((tag) => {
      if (!tag) return null;
      const type = tag.type?.replaceAll(' ', '_') ?? null;
      if (type !== null && !types.has(type)) throw new Error('Unknown tag type');
      return { ...select(tag, relations.tags), type: type as Enum_Tag_Type | null };
    })
  };
};

export const projectCatalog = ({ data, meta }: Catalog, limit: number, locale?: string | null) => {
  const { page, total } = meta.pagination;
  if (page !== 1 || !Number.isInteger(total) || data.length !== Math.min(total, limit))
    throw new Error('Incomplete project list');
  const seen = new Set<string>();
  const primary = locale ?? data[0]?.locale;
  const projects = data.map((row) => {
    if (seen.has(row.documentId) || row.locale !== primary) throw new Error('Invalid project list');
    seen.add(row.documentId);
    const translated = new Map<string, ReturnType<typeof preview>>();
    for (const item of row.localizations) {
      if (!item.publishedAt) continue;
      if (
        !item.locale ||
        item.locale === primary ||
        row.documentId !== item.documentId ||
        translated.has(item.locale)
      )
        throw new Error('Invalid project translation');
      translated.set(item.locale, preview(item));
    }
    const localizations = order.flatMap((lang) => translated.get(lang) ?? []);
    return { ...preview(row), localizations };
  });
  return { projects };
};

export const projectSnapshot = (source: Catalog, limit: number, locale?: string | null) => {
  const list = projectCatalog(source, limit, locale);
  const details: NonNullable<ProjectSnapshot['details']> = new Map();
  for (const [index, { localizations, ...primary }] of list.projects.entries()) {
    const row = source.data[index];
    const versions = [primary, ...localizations];
    for (const version of versions) {
      if (!version.slug) continue;
      const { content, media } =
        version === primary
          ? row
          : row.localizations.find((item) => item.publishedAt && item.locale === version.locale)!;
      if (content !== null && typeof content !== 'string') continue;
      const key = `${version.locale}:${version.slug}`;
      if (details.has(key)) throw new Error('Duplicate project slug');
      details.set(key, {
        ...version,
        content,
        media: media.length > relationLimit ? pictures(media, galleryLimit) : version.media,
        localizations: versions
          .filter((item) => item !== version)
          .map(({ locale, slug }) => ({ locale, slug }))
      });
    }
  }
  return { list, details };
};

export const readCatalog = async (
  base: string,
  limit: number,
  locale: string | null | undefined,
  deadline: AbortSignal
) => {
  const url = new URL(base.replace(/\/+$/, '') + '/api/projects');
  const query = url.searchParams;
  const list = (key: string, names: readonly string[]) =>
    names.forEach((name, index) => query.set(`${key}[${index}]`, name));
  query.set('status', 'published');
  query.set('pagination[pageSize]', String(limit));
  if (locale) query.set('locale', locale);
  list('sort', ['isFeatured:desc', 'date:desc']);
  for (const nested of [false, true]) {
    list(nested ? 'populate[localizations][fields]' : 'fields', [
      ...fields,
      'publishedAt',
      'content'
    ]);
    const prefix = nested ? 'populate[localizations][populate]' : 'populate';
    for (const [key, names] of Object.entries(relations)) list(`${prefix}[${key}][fields]`, names);
  }
  const headers = new AbortController();
  const timeout = setTimeout(() => headers.abort(), 7000);
  const response = await fetch(url, {
    signal: AbortSignal.any([deadline, headers.signal])
  }).finally(() => clearTimeout(timeout));
  if (!response.ok) {
    await response.body?.cancel();
    throw new Error(`Project list failed with HTTP ${response.status}`);
  }
  const body = await response.json();
  deadline.throwIfAborted();
  return projectSnapshot(body, limit, locale);
};
