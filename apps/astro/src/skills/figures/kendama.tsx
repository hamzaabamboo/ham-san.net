import { css } from 'styled-system/css';
import { place } from '../app/place';

type Rest =
  | 'big'
  | 'small'
  | 'base'
  | 'spike'
  | 'pan'
  | 'plane'
  | 'bird'
  | 'gale'
  | 'lighthouse'
  | 'lunar'
  | 'stilt'
  | 'handle'
  | 'under';

/** Where the ball or ken comes to rest, one after another. Stills from `render/kendama.ts`, checked against the tutorials. */
const stops: Record<string, Rest[]> = {
  'big-cup': ['big'],
  'small-cup': ['small'],
  'base-cup': ['base'],
  candlestick: ['base'],
  'around-the-block': ['small', 'big', 'base'],
  moshikame: ['big', 'base'],
  spike: ['spike'],
  'swing-spike': ['spike'],
  'cup-spike': ['big', 'spike'],
  'frying-pan': ['pan'],
  'slip-on-stick': ['pan', 'spike'],
  'around-japan': ['small', 'big', 'spike'],
  'around-the-world': ['small', 'big', 'base', 'spike'],
  'around-europe': ['big', 'spike', 'small', 'spike', 'base', 'spike'],
  airplane: ['plane'],
  'jumping-stick': ['plane'],
  lighthouse: ['lighthouse'],
  'trade-spike': ['lighthouse', 'spike'],
  'lighthouse-flip': ['lighthouse'],
  bird: ['bird'],
  nightingale: ['gale'],
  'bird-over-the-valley': ['bird', 'gale', 'spike'],
  lunar: ['lunar'],
  'lunar-flip': ['lunar'],
  stilt: ['stilt'],
  'stilt-flip': ['stilt'],
  handlestall: ['handle'],
  underbird: ['under'],
  spacewalk: ['plane'],
  'one-turn-airplane': ['plane'],
  'one-turn-lighthouse': ['lighthouse'],
  'juggle-bird': ['bird']
};
export const hasStops = (id: string) => id in stops;

const words: Record<Rest, string> = {
  big: 'in the big cup',
  small: 'in the small cup',
  base: 'on the base cup',
  spike: 'on the spike',
  pan: 'above the cups against the spike',
  plane: 'spike down in the ball',
  bird: 'on the big cup rim against the spike',
  gale: 'on the small cup rim against the spike',
  lighthouse: 'ken standing on the ball',
  lunar: 'big cup on the ball',
  stilt: 'ken upside down on the ball',
  handle: 'on the handle end',
  under: 'under the big cup against the handle'
};

export const KendamaFigure = ({ id }: { id: string }) => {
  const list = stops[id];
  return (
    <div
      className={css({ display: 'flex', justifyContent: 'space-around', alignItems: 'center' })}
      role="img"
      aria-label={`Ball or ken ends: ${list.map((stop) => words[stop]).join(', then ')}`}
    >
      {list.map((stop, index) => (
        <img
          key={index}
          src={`${place.assets}kendama/${stop}.webp`}
          alt=""
          style={{
            width: list.length > 1 ? `${Math.min(46, 100 / list.length)}%` : 230,
            aspectRatio: 1
          }}
        />
      ))}
    </div>
  );
};
