import { css } from 'styled-system/css';

/** Printed matter: two inks, orange and blue, on paper. `--ground` is what a page or a part of it is printed on, `--ticket` the paper of a ticket lying on that ground. */
export const theme = css({
  '--band': 'var(--atelier-tangerine, var(--atelier-bg))',
  '--sky': 'var(--atelier-signal)',
  '--cream': 'var(--atelier-paper, var(--atelier-surface))',
  '--pale': 'var(--atelier-surface-sky, #dff2ff)',
  '--stamp': 'var(--atelier-blue, #1f4fb4)',
  '--dots': `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='24' fill='%2317130a'%3E%3Ccircle cx='24' cy='4' r='4'/%3E%3Ccircle cx='24' cy='20' r='4'/%3E%3C/svg%3E")`,
  '--field': 'var(--cream)',
  '--on-field': 'var(--atelier-fg)',
  '--paper': 'var(--cream)',
  '--ink': 'var(--atelier-fg)',
  '--dim': 'var(--atelier-fg-muted)',
  '--accent': 'var(--ink)',
  '--on-accent': 'var(--cream)',
  '--soft': 'var(--ticket)',
  '--ticket': 'var(--sky)',
  '--rule': 'color-mix(in srgb, var(--atelier-fg-muted) 32%, transparent)',
  /* Dark with a light gap, so that it shows on every ground and beside dark buttons. */
  '& :where(:focus-visible)': {
    outline: '3px solid var(--ink)',
    outlineOffset: '3px',
    boxShadow: '0 0 0 3px var(--cream)'
  },
  /* Beside an open sheet the page moves aside, as far as there is room. */
  '&:is([data-beside], [data-open])': {
    _wide: {
      '--column': 'clamp(420px, 100vw - 460px, 760px)',
      '--aside': 'clamp(0px, (100vw - var(--column)) / 2 - 15px, 220px)'
    }
  },
  '--display': 'var(--font-body)',
  '--text': 'var(--font-body)'
});

/** The face as a name, to measure text before it is drawn. */
export const face = () => getComputedStyle(document.body).getPropertyValue('--font-body').trim();

/** Sheet beside the card: wide windows, and phones held sideways. The same query as `_wide` in the Panda config. */
export const isWide = () =>
  matchMedia('(min-width: 900px), (min-width: 600px) and (max-height: 500px)').matches;
