import type { APIRoute } from 'astro';
import { readProjects } from '~/graphql';
import { useTranslations, validateLocale } from '~/i18n/utils';
import { withQuickLastGood } from '~/utils/cms-cache';
import { pickLocale } from '~/utils/fallbackLocale';
import { finderPages, type FinderHit as Hit } from '~/utils/finder-pages';
import { fetchHobbyList } from '~/utils/hobby-list';
import { outlineClient } from '~/utils/outline-api';
import { requireOutlineOk } from '~/utils/outline-response';

export const prerender = false;

export const GET: APIRoute = async ({ params }) => {
  const { locale } = params;
  if (!validateLocale(locale)) return new Response(null, { status: 404 });
  const t = useTranslations(locale);
  const root = `/${locale}`;

  const pages = finderPages(locale);

  let stale = false;
  const projects = readProjects().then((data): Hit[] => {
    stale = data.stale;
    return (data.projects ?? [])
      .map((project) => pickLocale(project, locale))
      .filter((project: any) => !!project)
      .map((project: any) => ({
        group: t('common.projects'),
        title: project.title,
        detail: [project.category?.name, project.date?.slice(0, 4)].filter(Boolean).join(', '),
        href: `${root}/projects/${project.slug}`,
        words: (project.tags ?? []).map((tag: any) => tag?.title).join(' ')
      }));
  });

  const notes = withQuickLastGood('home:notes', async () => {
    const response = requireOutlineOk(
      await outlineClient.POST('/shares.list', {
        body: { sort: 'createdAt', direction: 'DESC', limit: 100, offset: 0 },
        headers: { Authorization: undefined as unknown as 'Bearer hoge' }
      }),
      'shares.list'
    );
    return response.data?.data ?? [];
  }).then((value): Hit[] =>
    value.map((share: any) => ({
      group: t('common.note'),
      title: share.documentTitle ?? t('note.untitled'),
      detail: share.collectionName ?? undefined,
      href: `${root}/notes/${share.id}`
    }))
  );

  const hobbies = fetchHobbyList(locale, String(t('hobbies.untitled'))).then((list): Hit[] =>
    list.flatMap((hobby) => [
      { group: t('common.hobbies'), title: hobby.title, href: `${root}/hobbies/${hobby.id}` },
      ...hobby.childPages.map((child: { id: string; title: string }) => ({
        group: t('common.hobbies'),
        title: child.title,
        detail: hobby.title,
        href: `${root}/hobbies/${hobby.id}/doc/${child.id}`
      }))
    ])
  );

  const settled = await Promise.allSettled([projects, notes, hobbies]);
  const partial = settled.some(({ status }) => status === 'rejected');
  const cacheable = !stale && !partial;
  const pending = settled[0].status === 'rejected' && settled[0].reason?.name === 'TimeoutError';
  const hits = settled.flatMap((result) => (result.status === 'fulfilled' ? result.value : []));

  return new Response(JSON.stringify([...pages, ...hits]), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...(partial && { 'X-Finder-Partial': '1' }),
      ...(pending && { 'Retry-After': '3' }),
      'Cache-Control': cacheable ? 'public, max-age=60' : 'no-store',
      'CDN-Cache-Control': cacheable ? 'public, max-age=60, must-revalidate' : 'no-store'
    }
  });
};
