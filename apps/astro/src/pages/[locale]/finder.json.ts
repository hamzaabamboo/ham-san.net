import type { APIRoute } from 'astro';
import { graphQLSdk } from '~/graphql';
import { useTranslations, validateLocale } from '~/i18n/utils';
import { withQuickLastGood } from '~/utils/cms-cache';
import { pickLocale } from '~/utils/fallbackLocale';
import { fetchHobbyList } from '~/utils/hobby-list';
import { outlineClient } from '~/utils/outline-api';
import { requireOutlineOk } from '~/utils/outline-response';
import { PROJECT_LIMIT, requireProjects } from '~/utils/project-groups';
import { photosPath, siteLinks } from '~/utils/site-links';

export const prerender = false;

type Hit = { group: string; title: string; detail?: string; href: string; words?: string };

export const GET: APIRoute = async ({ params }) => {
  const { locale } = params;
  if (!validateLocale(locale)) return new Response(null, { status: 404 });
  const t = useTranslations(locale);
  const root = `/${locale}`;

  const pages: Hit[] = siteLinks.map(({ key, path }) => ({
    group: t('common.find-pages'),
    title: t(key),
    href: `${root}${path}`,
    words: path.slice(1)
  }));
  const others = [
    { title: t('photos.title'), href: `${root}${photosPath}`, words: 'photos photography' },
    { title: t('common.tags'), href: `${root}/tags`, words: 'tags' }
  ];
  pages.push(...others.map((page) => ({ group: pages[0].group, ...page })));

  const projects = withQuickLastGood('projects', async () =>
    requireProjects(await graphQLSdk.fetchProjects({ limit: PROJECT_LIMIT }))
  ).then((data): Hit[] =>
    (data.projects ?? [])
      .map((project) => pickLocale(project, locale))
      .filter((project: any) => !!project)
      .map((project: any) => ({
        group: t('common.projects'),
        title: project.title,
        detail: [project.category?.name, project.date?.slice(0, 4)].filter(Boolean).join(', '),
        href: `${root}/projects/${project.slug}`,
        words: (project.tags ?? []).map((tag: any) => tag?.title).join(' ')
      }))
  );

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
  const complete = settled.every(({ status }) => status === 'fulfilled');
  const hits = settled.flatMap((result) => (result.status === 'fulfilled' ? result.value : []));

  return new Response(JSON.stringify([...pages, ...hits]), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=60',
      'CDN-Cache-Control': complete ? 'public, max-age=60, must-revalidate' : 'no-store'
    }
  });
};
