import { defineGlobalStyles } from '@pandacss/dev';

export const globalCss = defineGlobalStyles({
  body: {
    background: 'bg.canvas',
    color: 'fg.default'
  },
  '*, *::before, *::after': {
    borderColor: 'border.subtle',
    borderStyle: 'solid',
    boxSizing: 'border-box'
  },
  '*::placeholder': {
    opacity: 1,
    color: 'fg.subtle'
  },
  '*::selection': {
    bg: 'var(--atelier-signal)',
    color: 'var(--atelier-on-signal)'
  },
  html: {
    colorPalette: 'amber'
  },
  mark: {
    bg: 'var(--atelier-accent)',
    color: 'var(--atelier-bg)'
  }
});
