import { useEffect } from 'react';
import type { Hobby } from '../data/types';
import { nameIn, place } from './place';
import { useRoute } from './route';
import { TreePage } from './TreePage';

export const Tree = ({ hobby }: { hobby: Hobby }) => {
  const { skill } = useRoute();
  const open = hobby.skills.find((entry) => entry.id === skill);
  useEffect(() => {
    document.title = `${open ? `${open.name}, ` : ''}${nameIn(place.lang, hobby)} | Ham`;
    // The bar comes from the server and does not know which skill is open.
    document.querySelectorAll<HTMLAnchorElement>('a[hreflang]').forEach((other) => {
      other.pathname = location.pathname.replace(/^\/[^/]+/, `/${other.hreflang}`);
    });
  }, [hobby, open]);
  return <TreePage hobby={hobby} open={open?.id} />;
};
