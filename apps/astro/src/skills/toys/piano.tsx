import type { ToyProps } from '.';

export const Piano = ({ level, lit, color }: ToyProps) => (
  <>
    <rect
      x="-34"
      y="-25"
      width="68"
      height="50"
      rx="6"
      fill={level === 2 ? color : lit ? 'var(--toy-steel-6)' : 'var(--toy-steel-12)'}
      stroke={lit && !level ? 'var(--toy-white)' : 'none'}
      strokeWidth="3"
    />
    {level === 1 && <path d="M-28-25H0V25H-28Q-34 25-34 19V-19Q-34-25-28-25Z" fill={color} />}
    {Array.from({ length: 7 }, (_, index) => (
      <rect
        key={index}
        x={-28 + index * 8}
        y="-14"
        width="7"
        height="33"
        rx="1"
        fill={lit ? 'var(--toy-white)' : 'var(--toy-steel-5)'}
      />
    ))}
    {[1, 2, 4, 5, 6].map((index) => (
      <rect
        key={index}
        x={-31 + index * 8}
        y="-15"
        width="5"
        height="21"
        rx="1"
        fill="var(--toy-ink)"
      />
    ))}
    {level > 0 && (
      <path d={level === 2 ? 'M-27 13H-6M5 13H26' : 'M-27 13H-6'} stroke={color} strokeWidth="4" />
    )}
  </>
);
