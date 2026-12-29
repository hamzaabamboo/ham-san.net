import { defineKeyframes } from '@pandacss/dev';

export const keyframes = defineKeyframes({
  fill: {
    from: { clipPath: 'circle(0% at 50% 50%)' },
    to: { clipPath: 'circle(75% at 50% 50%)' }
  },
  done: {
    from: { transform: 'scale(0.9)', opacity: '1' },
    to: { transform: 'scale(1.15)', opacity: '0' }
  },
  place: {
    from: { transform: 'translateY(-14px) scale(1.25)', opacity: '0' },
    to: { transform: 'none', opacity: '1' }
  },
  ring: {
    from: { strokeDasharray: '0 277' }
  },
  fade: {
    from: { opacity: '0' }
  },
  stampDown: {
    from: { transform: 'scale(1.15)', opacity: '0' }
  },
  levelUp: {
    from: { transform: 'translateY(-24px)', opacity: '0' }
  },
  rise: {
    from: { transform: 'translateY(40px)', opacity: '0' }
  },
  'fade-in': {
    from: { opacity: '0' },
    to: { opacity: '1' }
  },
  'fade-out': {
    from: { opacity: '1' },
    to: { opacity: '0' }
  },
  'slide-in': {
    '0%': { opacity: '0', transform: 'translateY(64px)' },
    '100%': { opacity: '1', transform: 'translateY(0)' }
  },
  'slide-out': {
    '0%': { opacity: '1', transform: 'translateY(0)' },
    '100%': { opacity: '0', transform: 'translateY(64px)' }
  },
  'slide-in-left': {
    '0%': { transform: 'translateX(-100%)' },
    '100%': { transform: 'translateX(0%)' }
  },
  'slide-out-left': {
    '0%': { transform: 'translateX(0%)' },
    '100%': { transform: 'translateX(-100%)' }
  },
  'slide-in-right': {
    '0%': { transform: 'translateX(100%)' },
    '100%': { transform: 'translateX(0%)' }
  },
  'slide-out-right': {
    '0%': { transform: 'translateX(0%)' },
    '100%': { transform: 'translateX(100%)' }
  },
  'collapse-in': {
    '0%': { height: '0' },
    '100%': { height: 'var(--height)' }
  },
  'collapse-out': {
    '0%': { height: 'var(--height)' },
    '100%': { height: '0' }
  },
  fadeIn: {
    '0%': { opacity: '0', transform: 'translateY(-4px)' },
    '100%': { opacity: '1', transform: 'translateY(0)' }
  },
  fadeOut: {
    '0%': { opacity: '1', transform: 'translateY(0)' },
    '100%': { opacity: '0', transform: 'translateY(-4px)' }
  },
  'skeleton-pulse': {
    '50%': { opacity: '0.5' }
  },
  spin: {
    '0%': { transform: 'rotate(0deg)' },
    '100%': { transform: 'rotate(360deg)' }
  }
});
