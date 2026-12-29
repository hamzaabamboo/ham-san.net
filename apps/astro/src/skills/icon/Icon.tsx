import { objectOf, type Subject } from './objects';

export type State = 'locked' | 'open' | 'learning' | 'learned';
export const stateOf = (mark: 'learning' | 'learned' | undefined, ready = true): State =>
  mark ?? (ready ? 'open' : 'locked');

const INK = 'var(--atelier-fg)';
const STAMP = 'var(--atelier-blue, #1f4fb4)';
const PAPER = 'var(--atelier-surface)';

type Art = Subject & {
  state: State;
  size: number;
  /** Stands in the ring when there is no picture yet. */ number?: number;
  /** Just stamped: the postmark comes down. */ fresh?: boolean;
  /** Another stamp is touched: the picture steps back, the ring keeps its state. */ back?: boolean;
};
/** No two stamps sit at the same angle, and each keeps its own. */
const tilt = (text = '') =>
  ([...text].reduce((sum, sign) => sum * 31 + sign.charCodeAt(0), 7) % 50) - 25;

/** The picture in its place on the card, in a square from -50 to 50: an empty place is dashed, a learned one has the postmark. */
export const IconArt = ({ hobby, skill, state, size, number, fresh, back }: Art) => {
  const drawn = objectOf({ hobby, skill });
  return (
    <>
      {state !== 'learned' && (
        <circle
          r="47"
          fill="none"
          stroke={INK}
          strokeOpacity={state === 'locked' ? 0.4 : 0.9}
          strokeWidth={size < 30 ? 3 : 2}
          strokeDasharray="5 5"
        />
      )}
      {state === 'learning' && (
        <path d="M0-47A47 47 0 0 1 0 47" fill="none" stroke={STAMP} strokeWidth="7" />
      )}
      <g
        style={{
          opacity: !drawn ? 1 : back ? 0.22 : state === 'locked' ? 0.4 : 1,
          transition: 'opacity .16s'
        }}
      >
        {drawn ?? (
          <text
            y={size < 30 ? 16 : 13}
            textAnchor="middle"
            style={{ fontFamily: 'var(--font-body)', fontWeight: 'var(--weight-display, 800)' }}
            fontSize={size < 30 ? 46 : 38}
            letterSpacing="-1.5"
            fill={state === 'learned' || state === 'learning' ? STAMP : INK}
            fillOpacity={state === 'locked' ? 0.62 : 1}
            stroke="none"
          >
            {number}
          </text>
        )}
      </g>
      {state === 'learned' && (
        <g style={fresh ? { animation: 'stampDown .15s cubic-bezier(.3,0,.2,1) both' } : undefined}>
          <g
            fill="none"
            stroke={STAMP}
            transform={`rotate(${tilt(skill)})`}
            style={{ mixBlendMode: 'multiply' }}
          >
            <circle r="47" strokeWidth={size < 30 ? 6 : 4} />
            {size >= 30 && <circle r="40.5" strokeWidth="1.8" />}
          </g>
          {size > 26 && (
            <g transform="translate(34 34)">
              <circle r="14" fill={PAPER} />
              <path d="M-7 .5L-2 5.5L7.5-6" fill="none" stroke={STAMP} strokeWidth="5" />
            </g>
          )}
        </g>
      )}
    </>
  );
};

export const Icon = (props: Art) => (
  <svg
    viewBox="-50 -50 100 100"
    width={props.size}
    height={props.size}
    style={{ flexShrink: 0, overflow: 'visible' }}
    aria-hidden
  >
    <IconArt {...props} />
  </svg>
);

/** The picture alone, as large as its square. */
export const Picture = ({ size, ...subject }: Subject & { size: number }) => (
  <svg viewBox="-36 -36 72 72" width={size} height={size} style={{ flexShrink: 0 }} aria-hidden>
    {objectOf(subject)}
  </svg>
);

const ROUND = 2 * Math.PI * 45;
/** The level of a hobby: one segment for each level, all around the object. */
export const LevelBadge = ({
  hobby,
  level,
  of,
  size = 56
}: {
  hobby: string;
  level: number;
  of: number;
  size?: number;
}) => {
  const step = ROUND / of;
  const gap = size < 50 ? 7 : 5;
  return (
    <svg
      viewBox="-50 -50 100 100"
      width={size}
      height={size}
      style={{ flexShrink: 0, overflow: 'visible' }}
      aria-hidden
      data-badge={hobby}
    >
      <circle r="49" fill={PAPER} />
      {objectOf({ hobby })}
      <g fill="none" strokeWidth="9" transform="rotate(-90)">
        {Array.from({ length: of }, (_, index) => (
          <circle
            key={index}
            r="45"
            stroke={STAMP}
            strokeOpacity={index < level ? 1 : 0.22}
            strokeDasharray={`${step - gap} ${ROUND}`}
            strokeDashoffset={-index * step - gap / 2}
          />
        ))}
      </g>
    </svg>
  );
};
