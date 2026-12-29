import { css } from 'styled-system/css';

/** The look of ham-san.net: one tangerine field, ink, cream paper to read on, sky blue for what can be pressed. `--narrow` is for the names in the whole view, where a column is about 54 px wide. */
export const theme = css({
  '--field': 'var(--atelier-bg)',
  '--on-field': 'var(--atelier-fg)',
  '--paper': 'var(--atelier-surface)',
  '--ink': 'var(--atelier-fg)',
  '--dim': 'var(--atelier-fg-muted)',
  '--accent': 'var(--atelier-signal)',
  '--on-accent': 'var(--atelier-on-signal)',
  '--soft': 'var(--atelier-surface-high)',
  '--display': 'var(--font-body)',
  '--text': 'var(--font-body)',
  '--narrow': "'Sofia Sans Extra Condensed', var(--font-body)"
});

const body = () => getComputedStyle(document.body).getPropertyValue('--font-body').trim();

/** The faces as names, to measure text before it is drawn. */
export const faces = () => ({ normal: body(), narrow: `'Sofia Sans Extra Condensed', ${body()}` });

/** Sheet beside the map: wide windows, and phones held sideways. The same query as `_wide` in the Panda config. */
export const isWide = () =>
  matchMedia('(min-width: 900px), (min-width: 600px) and (max-height: 500px)').matches;
