import type { ToyProps } from '.';

export const Camera = ({ level, lit, color }: ToyProps) => (
  <>
    <path
      d="M-30-19H-15L-10-27H10L15-19H29Q34-19 34-14V22Q34 27 29 27H-29Q-34 27-34 22V-14Q-34-19-30-19Z"
      fill={level === 2 ? color : lit ? 'var(--toy-steel-6)' : 'var(--toy-steel-12)'}
      stroke={lit && !level ? 'var(--toy-white)' : 'none'}
      strokeWidth="3"
      strokeLinejoin="round"
    />
    {level === 1 && <path d="M-34 6H34V22Q34 27 29 27H-29Q-34 27-34 22Z" fill={color} />}
    <rect
      x="-27"
      y="-14"
      width="10"
      height="6"
      rx="1"
      fill={lit ? 'var(--toy-white)' : 'var(--toy-steel-5)'}
    />
    <circle
      cx="4"
      cy="5"
      r="19"
      fill="var(--toy-ink)"
      stroke={level ? 'var(--toy-white)' : 'var(--toy-steel-3)'}
      strokeWidth="4"
    />
    <circle cx="4" cy="5" r="11" fill={level ? color : 'var(--toy-steel-10)'} />
    {level === 2 && (
      <path
        d="M-1-2Q6-8 12 1"
        fill="none"
        stroke="var(--toy-white)"
        strokeWidth="3"
        strokeLinecap="round"
      />
    )}
    <path d="M-25-22H-18" stroke="var(--toy-ink)" strokeWidth="4" strokeLinecap="round" />
  </>
);
