import type { Languages } from '~/i18n/ui';
import { useTranslations } from '~/i18n/utils';
import { photosPath, siteLinks } from '~/utils/site-links';

export type FinderHit = {
  group: string;
  title: string;
  detail?: string;
  href: string;
  words?: string;
};

export const finderPages = (locale: Languages): FinderHit[] => {
  const t = useTranslations(locale);
  const group = t('common.find-pages');
  const page = (title: string, path: string, words = path.slice(1)) => ({
    group,
    title,
    href: `/${locale}${path}`,
    words
  });
  return [
    ...siteLinks.map(({ key, path }) => page(t(key), path)),
    page(t('photos.title'), photosPath, 'photos photography'),
    page(t('common.tags'), '/tags')
  ];
};
