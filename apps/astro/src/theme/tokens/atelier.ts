import { defineTokens } from '@pandacss/dev';

export const atelier = defineTokens.colors({
  bg: { value: 'var(--atelier-bg)' },
  fg: { value: 'var(--atelier-fg)' },
  fgMuted: { value: 'var(--atelier-fg-muted)' },
  surface: {
    lowest: { value: 'var(--atelier-surface-lowest)' },
    low: { value: 'var(--atelier-surface-low)' },
    DEFAULT: { value: 'var(--atelier-surface)' },
    high: { value: 'var(--atelier-surface-high)' },
    highest: { value: 'var(--atelier-surface-highest)' }
  },
  outline: { value: 'var(--atelier-outline)' },
  line: { value: 'var(--atelier-line)' },
  accent: { value: 'var(--atelier-accent)' },
  accentSoft: { value: 'var(--atelier-accent-soft)' },
  onAccent: { value: 'var(--atelier-on-accent)' },
  danger: { value: 'var(--atelier-danger)' },
  fieldDay: { value: 'var(--atelier-field-day)' },
  fieldNight: { value: 'var(--atelier-field-night)' },
  ink: { value: 'var(--atelier-ink)' },
  paper: { value: 'var(--atelier-paper)' },
  signal: { value: 'var(--atelier-signal)' },
  signalDeep: { value: 'var(--atelier-signal-deep)' },
  onSignal: { value: 'var(--atelier-on-signal)' }
});
