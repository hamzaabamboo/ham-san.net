import { useEffect } from 'react';
import type { Hobby } from '../data/types';
import { useRoute } from './route';
import { TreePage } from './TreePage';

export const Tree = ({ hobby }: { hobby: Hobby }) => {
  const { skill } = useRoute();
  const open = hobby.skills.find((entry) => entry.id === skill);
  useEffect(() => {
    document.title = `${open ? `${open.name}, ` : ''}${hobby.name} | Ham`;
  }, [hobby, open]);
  return <TreePage hobby={hobby} open={open?.id} />;
};
