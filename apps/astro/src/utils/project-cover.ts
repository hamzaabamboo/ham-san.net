export type CoverLayout = 'row' | 'tile' | 'linked';

export const coverSizes = (first: boolean, eager = false, layout: CoverLayout = 'tile') => {
  const narrow = '(width < 19.75em) calc(100vw - 2.5em), ';
  const sizes =
    layout === 'row'
      ? `${narrow}(max-width: 760px) 7rem, 12rem`
      : layout === 'linked'
        ? `${narrow}(max-width: 720px) 7rem, (max-width: 1023px) 45vw, min(31vw, 23rem)`
        : `${first ? '' : narrow}(max-width: 599px) ${first ? '92vw' : '7rem'}, (max-width: 1023px) 45vw, min(30vw, 27rem)`;
  return eager ? sizes : `auto, ${sizes}`;
};
