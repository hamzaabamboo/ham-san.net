import type { ReactNode } from 'react';

/** 0: not started, 1: learning, 2: learned. `lit`: can be started now or already has been. */
export type ToyProps = { level: 0 | 1 | 2; lit: boolean; color: string; track: number };

const line = (lit: boolean) => (lit ? '#fff' : 'none');

const Kendama = ({ level, lit, color }: ToyProps) => (
  <>
    <circle
      r="31"
      fill={lit ? '#f0cf98' : '#b99a72'}
      stroke={line(lit && !level)}
      strokeWidth="3"
    />
    {!level && (
      <path
        d="M-28-13Q0-4 28-14M-30 6Q0 14 30 4M-23 20Q0 27 23 19"
        fill="none"
        stroke="#8a6638"
        strokeOpacity=".4"
        strokeWidth="2"
      />
    )}
    {level === 1 && <path d="M-31 0A31 31 0 0 0 31 0Z" fill={color} transform="rotate(-6)" />}
    {level === 2 && <circle r="31" fill={color} />}
    {level === 2 && (
      <path d="M-30.6-5H30.6A31 31 0 0 1 30.6 5H-30.6A31 31 0 0 1-30.6-5Z" fill="#fff" />
    )}
    {level > 0 && (
      <path
        d="M-20-16Q-14-24-5-26"
        fill="none"
        stroke="#fff"
        strokeWidth="5"
        strokeLinecap="round"
      />
    )}
    <circle cy="-28" r="3" fill="#3b2a14" />
  </>
);

const Yoyo = ({ level, lit, color }: ToyProps) => (
  <>
    <circle
      r="31"
      fill={level === 2 ? color : lit ? '#dfe3ea' : '#9aa1ad'}
      stroke={line(lit && !level)}
      strokeWidth="3"
    />
    {level === 2 && (
      <path
        d="M0-31A31 31 0 0 1 26.8-15.5L10-6A12 12 0 0 0 0-12ZM0 31A31 31 0 0 1-26.8 15.5L-10 6A12 12 0 0 0 0 12Z"
        fill="#fff"
      />
    )}
    <circle r="20" fill="none" stroke="#1b1f29" strokeOpacity=".22" strokeWidth="2.5" />
    <circle
      r="12"
      fill={level ? color : '#1b1f29'}
      fillOpacity={level ? 1 : 0.28}
      stroke={level === 2 ? '#fff' : 'none'}
      strokeWidth="3"
    />
    <circle r="4" fill={level ? '#fff' : '#1b1f29'} fillOpacity={level ? 1 : 0.4} />
  </>
);

const Pen = ({ level, lit, color }: ToyProps) => (
  <>
    {level === 2 && (
      <path
        d="M-25 14A29 29 0 0 1 12-26"
        fill="none"
        stroke="#fff"
        strokeOpacity=".75"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeDasharray="16 8 9 8"
      />
    )}
    <g transform="rotate(38)" strokeLinejoin="round">
      <rect
        x="-7.5"
        y="-36"
        width="15"
        height="72"
        rx="7.5"
        fill={level === 2 ? color : lit ? '#f1f3f6' : '#a9aeb9'}
        stroke={line(lit && !level)}
        strokeWidth="3"
      />
      <path
        d="M-7.5-14H7.5V-28.5A7.5 7.5 0 0 0-7.5-28.5Z"
        fill={level ? color : '#1b1f29'}
        fillOpacity={level ? 1 : 0.25}
      />
      <path
        d="M-7.5 14H7.5V28.5A7.5 7.5 0 0 1-7.5 28.5Z"
        fill={level ? color : '#1b1f29'}
        fillOpacity={level ? 1 : 0.25}
      />
      {level === 2 && <path d="M-7.5-12H7.5M-7.5 12H7.5" stroke="#fff" strokeWidth="4" />}
    </g>
  </>
);

const Rope = ({ level, lit, color }: ToyProps) => (
  <g fill="none" strokeLinecap="round">
    <path
      d="M-19 14C-40-46 40-46 19 14"
      stroke={level === 2 ? color : lit ? '#f1f3f6' : '#7d5a3c'}
      strokeWidth={level === 2 ? 7 : 4.5}
      strokeDasharray={level === 2 ? '9 3' : undefined}
      style={{ strokeLinecap: level === 2 ? 'butt' : 'round' }}
    />
    <path
      d="M-19 14L-15 30M19 14L15 30"
      stroke={level ? color : '#1b1f29'}
      strokeOpacity={level ? 1 : 0.45}
      strokeWidth="11"
    />
    <path
      d="M-19 14L-15 30M19 14L15 30"
      stroke={level ? '#fff' : lit ? '#fff' : 'none'}
      strokeWidth="3"
    />
  </g>
);

const pieces = [
  ['飛', '龍'],
  ['角', '馬'],
  ['銀', '全'],
  ['桂', '圭'],
  ['香', '杏'],
  ['歩', 'と']
];
const Shogi = ({ level, lit, track }: ToyProps) => (
  <>
    <path
      d="M0-34L20-26L28 32H-28L-20-26Z"
      fill={lit ? '#f3d49b' : '#b39468'}
      stroke={line(lit && !level)}
      strokeWidth="3"
      strokeLinejoin="round"
    />
    <path d="M-28 32H28L27 26H-27Z" fill="#8a6231" fillOpacity=".5" />
    {level > 0 && (
      <text
        lang="ja"
        textAnchor="middle"
        y="16"
        fontSize="36"
        fontWeight="800"
        fontFamily="'Hiragino Mincho ProN','Yu Mincho',serif"
        fill={level === 2 ? '#d3202c' : '#231708'}
      >
        {pieces[track % 6][level - 1]}
      </text>
    )}
  </>
);

const Juggling = ({ level, lit, color }: ToyProps) => {
  const base = lit ? '#efe9dc' : '#a8a294';
  return (
    <>
      <circle
        r="30"
        fill={level === 2 ? color : base}
        stroke={line(lit && !level)}
        strokeWidth="3"
      />
      <path d="M0-30C-20-14-20 14 0 30A30 30 0 0 1 0-30Z" fill={level ? color : base} />
      <path d="M0-30C22-14 22 14 0 30C-20 14-20-14 0-30Z" fill={level === 2 ? '#fff' : base} />
      <path
        d="M0-30C22-14 22 14 0 30C-20 14-20-14 0-30Z"
        fill="none"
        stroke="#1b1f29"
        strokeOpacity=".3"
        strokeWidth="2"
        strokeDasharray="4 3"
      />
    </>
  );
};

const Teeth = () => (
  <path
    d="M-5 2H5V-30H-5ZM5-28H12M5-23H12M5-18H12M5-13H12M5-8H12M5-3H12"
    fill="#fff"
    stroke="#fff"
    strokeWidth="2.4"
  />
);
const Comb = ({ level, lit, color }: ToyProps) => {
  if (!level) {
    return (
      <g transform="translate(-1 -23)" strokeLinejoin="round">
        <path
          d="M-5 0H2V50H-5ZM2 14H11M2 21H11M2 28H11M2 35H11M2 42H11"
          fill={lit ? '#fff' : '#c3c9d4'}
          stroke={lit ? '#fff' : '#c3c9d4'}
          strokeWidth="2.6"
        />
        <g fill={lit ? '#aeb6c6' : '#7e8799'} stroke={line(lit)} strokeWidth="2.5">
          <rect x="-10" y="-5" width="9" height="56" rx="4" transform="rotate(17 -5 0)" />
          <rect x="1" y="-5" width="9" height="56" rx="4" transform="rotate(-24 5 0)" />
        </g>
      </g>
    );
  }
  const open = level * 82;
  return (
    <g transform={level === 2 ? 'rotate(40)' : 'scale(.95)'} strokeLinejoin="round">
      <Teeth />
      <g stroke={line(false)} strokeWidth="3">
        <rect
          x="-10"
          y="0"
          width="9"
          height="36"
          rx="4"
          fill={color}
          transform={`rotate(${164 - open} -4 4)`}
          style={{ transform: level === 2 ? 'rotate(4deg)' : undefined }}
        />
        <rect
          x="1"
          y="0"
          width="9"
          height="36"
          rx="4"
          fill={color}
          transform={`rotate(${level === 1 ? -78 : -4} 5 4)`}
        />
      </g>
    </g>
  );
};

const suits = ['♠', '♥', '♦', '♣'];
const Card = ({ level, lit, color, track }: ToyProps) => (
  <g transform={`rotate(${level === 2 ? -8 : 0})`}>
    <rect
      x="-22"
      y="-31"
      width="44"
      height="62"
      rx="6"
      fill={level === 2 ? '#fff' : lit ? '#f4f5f8' : '#a4aab6'}
      stroke={line(lit && !level)}
      strokeWidth="3"
    />
    {level < 2 && (
      <rect
        x="-17"
        y="-26"
        width="34"
        height="52"
        rx="3"
        fill={level ? color : '#1b1f29'}
        fillOpacity={level ? 1 : 0.3}
      />
    )}
    {level < 2 && (
      <path
        d="M0-20L12 0L0 20L-12 0Z"
        fill="none"
        stroke="#fff"
        strokeWidth="3"
        strokeOpacity={level ? 1 : 0.6}
      />
    )}
    {level === 1 && <path d="M22 9V25A6 6 0 0 1 16 31H0Z" fill="#fff" />}
    {level === 2 && (
      <text
        textAnchor="middle"
        y="15"
        fontSize="42"
        fill={track % 4 === 1 || track % 4 === 2 ? '#d3202c' : '#1b1f29'}
      >
        {suits[track % 4]}
      </text>
    )}
  </g>
);

const Cube = ({ level, lit, color }: ToyProps) => (
  <>
    <rect
      x="-31"
      y="-31"
      width="62"
      height="62"
      rx="9"
      fill="#101114"
      stroke={line(lit && !level)}
      strokeWidth="3"
    />
    {Array.from({ length: 9 }, (_, index) => {
      const done = level === 2 || (level === 1 && index > 5);
      return (
        <rect
          key={index}
          x={-26.5 + (index % 3) * 18}
          y={-26.5 + Math.floor(index / 3) * 18}
          width="17"
          height="17"
          rx="4"
          fill={done ? color : lit ? '#c9ced8' : '#6d7480'}
        />
      );
    })}
  </>
);

const Dart = ({ level, lit, color }: ToyProps) => (
  <>
    <circle r="31" fill={lit ? '#f2ead8' : '#a39c8c'} stroke={line(lit)} strokeWidth="3" />
    <circle
      r="23"
      fill="none"
      stroke={level === 2 ? color : '#1b1f29'}
      strokeOpacity={level === 2 ? 1 : 0.35}
      strokeWidth="6"
    />
    <circle r="7" fill={level === 2 ? color : '#1b1f29'} fillOpacity={level === 2 ? 1 : 0.4} />
    {level > 0 && (
      <g transform={level === 2 ? undefined : 'translate(-17 14)'}>
        <path d="M0 0L15-15" stroke="#1b1f29" strokeWidth="4" strokeLinecap="round" />
        <path
          d="M13-13L18-28L32-32L28-18Z"
          fill={color}
          stroke="#fff"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      </g>
    )}
  </>
);

const Key = ({ level, lit, color, track }: ToyProps) => {
  const drop = level === 2 ? 5 : 0;
  return (
    <>
      <rect
        x="-31"
        y="-20"
        width="62"
        height="52"
        rx="10"
        fill={level === 2 ? '#fff' : lit ? '#a9b0bd' : '#5e6573'}
      />
      <rect
        x="-31"
        y={-31 + drop}
        width="62"
        height="54"
        rx="10"
        fill={level === 2 ? color : lit ? '#f1f3f6' : '#8f96a3'}
        stroke={line(lit && !level)}
        strokeWidth="3"
      />
      {level > 0 && (
        <text
          textAnchor="middle"
          y={7 + drop}
          fontSize="32"
          fontWeight="800"
          style={{ fontFamily: 'var(--font-body)' }}
          fill={level === 2 ? '#fff' : '#1b1f29'}
        >
          {'FJASDK'[track % 6]}
        </text>
      )}
    </>
  );
};

const toys: Record<string, (props: ToyProps) => ReactNode> = {
  kendama: Kendama,
  yoyo: Yoyo,
  'pen-spinning': Pen,
  'jump-rope': Rope,
  shogi: Shogi,
  juggling: Juggling,
  balisong: Comb,
  cardistry: Card,
  cube: Cube,
  darts: Dart,
  typing: Key
};

export const Toy = ({ hobby, ...props }: ToyProps & { hobby: string }) =>
  (toys[hobby] ?? Kendama)(props);
