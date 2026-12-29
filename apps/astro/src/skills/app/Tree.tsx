import { useEffect } from 'react';
import type { Hobby } from '../data/types';
import { nameIn, place, t } from './place';
import { useRoute } from './route';
import { HobbyPage } from './HobbyPage';
import { pageName } from './title';

export const Tree = ({ hobby }: { hobby: Hobby }) => {
  const { page, skill, rest } = useRoute();
  const at = [page ?? skill ?? '', ...rest].join('/');
  useEffect(() => {
    document.title = `${[pageName(hobby, at.split('/'), { progress: t('skills.progress'), mock: t('skills.mock') }, place.lang), nameIn(place.lang, hobby)].filter(Boolean).join(', ')} | Ham`;
    // The bar comes from the server and does not know what was opened since.
    document.querySelectorAll<HTMLAnchorElement>('a[hreflang]').forEach((other) => {
      other.pathname = location.pathname.replace(/^\/[^/]+/, `/${other.hreflang}`);
    });
  }, [hobby, at]);
  return <HobbyPage hobby={hobby} />;
};
