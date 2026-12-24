import { defineSemanticTokens } from '@pandacss/dev';

export const amber = defineSemanticTokens.colors({
  '1': { value: { _light: '#fefdfb', _dark: 'var(--atelier-bg)' } },
  '2': { value: { _light: '#fefbe9', _dark: 'var(--atelier-surface-low)' } },
  '3': {
    value: {
      _light: '#fff7c2',
      _dark: 'color-mix(in srgb, var(--atelier-accent) 12%, transparent)'
    }
  },
  '4': {
    value: {
      _light: '#ffee9c',
      _dark: 'color-mix(in srgb, var(--atelier-accent) 18%, transparent)'
    }
  },
  '5': {
    value: {
      _light: '#fbe577',
      _dark: 'color-mix(in srgb, var(--atelier-accent) 24%, transparent)'
    }
  },
  '6': {
    value: {
      _light: '#f3d673',
      _dark: 'color-mix(in srgb, var(--atelier-accent) 32%, transparent)'
    }
  },
  '7': {
    value: {
      _light: '#e9c162',
      _dark: 'color-mix(in srgb, var(--atelier-accent) 42%, transparent)'
    }
  },
  '8': {
    value: {
      _light: '#e2a336',
      _dark: 'color-mix(in srgb, var(--atelier-accent) 56%, transparent)'
    }
  },
  '9': { value: { _light: '#ffb000', _dark: 'var(--atelier-accent)' } },
  '10': { value: { _light: '#ffba18', _dark: 'var(--atelier-accent-soft)' } },
  '11': { value: { _light: '#ab6400', _dark: 'var(--atelier-accent)' } },
  '12': { value: { _light: '#4f3422', _dark: 'var(--atelier-fg)' } },
  a1: {
    value: {
      _light: '#c0800004',
      _dark: 'color-mix(in srgb, var(--atelier-accent) 2%, transparent)'
    }
  },
  a2: {
    value: {
      _light: '#f4d10016',
      _dark: 'color-mix(in srgb, var(--atelier-accent) 5%, transparent)'
    }
  },
  a3: {
    value: {
      _light: '#ffde003d',
      _dark: 'color-mix(in srgb, var(--atelier-accent) 10%, transparent)'
    }
  },
  a4: {
    value: {
      _light: '#ffd40063',
      _dark: 'color-mix(in srgb, var(--atelier-accent) 16%, transparent)'
    }
  },
  a5: {
    value: {
      _light: '#f8cf0088',
      _dark: 'color-mix(in srgb, var(--atelier-accent) 22%, transparent)'
    }
  },
  a6: {
    value: {
      _light: '#eab5008c',
      _dark: 'color-mix(in srgb, var(--atelier-accent) 30%, transparent)'
    }
  },
  a7: {
    value: {
      _light: '#dc9b009d',
      _dark: 'color-mix(in srgb, var(--atelier-accent) 40%, transparent)'
    }
  },
  a8: {
    value: {
      _light: '#da8a00c9',
      _dark: 'color-mix(in srgb, var(--atelier-accent) 54%, transparent)'
    }
  },
  a9: { value: { _light: '#ffb300c2', _dark: 'var(--atelier-accent)' } },
  a10: { value: { _light: '#ffb300e7', _dark: 'var(--atelier-accent-soft)' } },
  a11: { value: { _light: '#ab6400', _dark: 'var(--atelier-accent)' } },
  a12: { value: { _light: '#341a00ee', _dark: 'var(--atelier-fg)' } },
  default: { value: { _light: '{colors.amber.9}', _dark: '{colors.amber.9}' } },
  solid: {
    bg: {
      DEFAULT: { value: { _light: '{colors.amber.9}', _dark: '{colors.amber.9}' } },
      hover: { value: { _light: '{colors.amber.10}', _dark: '{colors.amber.10}' } }
    },
    fg: { DEFAULT: { value: { _light: '{colors.gray.12}', _dark: '{colors.atelier.onAccent}' } } }
  },
  subtle: {
    bg: {
      DEFAULT: { value: { _light: '{colors.amber.a3}', _dark: '{colors.amber.a3}' } },
      hover: { value: { _light: '{colors.amber.a4}', _dark: '{colors.amber.a4}' } },
      active: { value: { _light: '{colors.amber.a5}', _dark: '{colors.amber.a5}' } }
    },
    fg: { DEFAULT: { value: { _light: '{colors.amber.a11}', _dark: '{colors.amber.a11}' } } }
  },
  surface: {
    bg: {
      DEFAULT: { value: { _light: '{colors.amber.a2}', _dark: '{colors.amber.a2}' } },
      active: { value: { _light: '{colors.amber.a3}', _dark: '{colors.amber.a3}' } }
    },
    border: {
      DEFAULT: { value: { _light: '{colors.amber.a6}', _dark: '{colors.amber.a6}' } },
      hover: { value: { _light: '{colors.amber.a7}', _dark: '{colors.amber.a7}' } }
    },
    fg: { DEFAULT: { value: { _light: '{colors.amber.a11}', _dark: '{colors.amber.a11}' } } }
  },
  outline: {
    bg: {
      hover: { value: { _light: '{colors.amber.a2}', _dark: '{colors.amber.a2}' } },
      active: { value: { _light: '{colors.amber.a3}', _dark: '{colors.amber.a3}' } }
    },
    border: { DEFAULT: { value: { _light: '{colors.amber.a7}', _dark: '{colors.amber.a7}' } } },
    fg: { DEFAULT: { value: { _light: '{colors.amber.a11}', _dark: '{colors.amber.a11}' } } }
  },
  plain: {
    bg: {
      hover: { value: { _light: '{colors.amber.a3}', _dark: '{colors.amber.a3}' } },
      active: { value: { _light: '{colors.amber.a4}', _dark: '{colors.amber.a4}' } }
    },
    fg: { DEFAULT: { value: { _light: '{colors.amber.a11}', _dark: '{colors.amber.a11}' } } }
  }
});
