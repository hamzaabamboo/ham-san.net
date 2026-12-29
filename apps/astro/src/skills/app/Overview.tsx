import { useEffect, useState, type ReactNode } from 'react';
import { hobbies } from '../data';
import { theme } from '../tree/theme';
import { account } from './account';
import { HomePage } from './HomePage';
import { keepForOffline } from './offline';
import { grainOf } from './parts';
import { standAt, type Words } from './place';
import { TotalPage } from './TotalPage';

type Props = {
  page: 'home' | 'total';
  lang: string;
  base: string;
  assets: string;
  words: Words;
  /** What the server shows until the marks of this device are read. */ children?: ReactNode;
};

/** The overview and the total view as pages of ham-san.net. */
export const Overview = ({ page, lang, base, assets, words, children }: Props) => {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    standAt({ lang, base, assets, words });
    void Promise.resolve(account?.open())
      .catch(() => false)
      .then((leaving) => {
        if (!leaving) setReady(true);
      });
    keepForOffline(hobbies.map(({ id }) => id));
  }, [lang, base, assets, words]);
  if (!ready) return children;
  return page === 'home' ? (
    <div data-field className={theme} style={grainOf()}>
      <HomePage hobbies={hobbies} />
    </div>
  ) : (
    <TotalPage hobbies={hobbies} />
  );
};
