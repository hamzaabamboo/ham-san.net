import { useEffect, useState, type ReactNode } from 'react';
import { hobbyIds, loadHobby } from '../data/load';
import { speak } from '../exams/said';
import { keepForOffline } from './offline';
import { standAt, type Words } from './place';

type Props = { hobby: string; lang: string; base: string; assets: string; words: Words };

/** One tree on a page of its own, as ham-san.net shows it. The server draws nothing: the tree needs the size of the window. */
export const SkillTree = ({ hobby: id, lang, base, assets, words }: Props) => {
  const [tree, setTree] = useState<ReactNode>();
  useEffect(() => {
    standAt({ lang, base, assets, words });
    const open = async () => {
      const [hobby, { Tree }, { account }] = await Promise.all([
        loadHobby(id, lang),
        import('./Tree'),
        import('./account')
      ]);
      speak(hobby.said, lang);
      if (!(await account?.open().catch(() => false))) setTree(<Tree hobby={hobby} />);
    };
    void open();
    keepForOffline(hobbyIds);
  }, [id, lang, base, assets, words]);
  return tree;
};
