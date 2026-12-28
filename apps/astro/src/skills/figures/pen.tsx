import { css } from 'styled-system/css';
import { t } from '../app/place';

/** Where a trick starts and where the pen is caught, as written in its notation. */
const routes: Record<string, [start: string, caught: string]> = {
  pass: ['23', '12'],
  charge: ['12', '12'],
  'charge-rev': ['12', '12'],
  sonic: ['23', '12'],
  'sonic-rev': ['12', '23'],
  twisted: ['23', '12'],
  warped: ['12', '23'],
  'inverse-sonic': ['23', '12'],
  'demon-sonic': ['34', '12'],
  shadow: ['12', '12'],
  neosonic: ['12', 'T1'],
  indexaround: ['12', '12'],
  'indexaround-rev': ['12', '12'],
  bakfall: ['12', '34'],
  'mirrored-powerpass': ['34', 'T1'],
  'twisted-bust': ['23', '12']
};
export const hasRoute = (id: string) => id === 'slots' || id in routes;

const names = ['T', '1', '2', '3', '4'];
const x = (index: number) => 26 + index * 46;
const gap = (slot: string) => x(names.indexOf(slot[0])) + 23;

const Tips = () =>
  names.map((name, index) => (
    <g key={name}>
      <circle cx={x(index)} cy="44" r="17" fill="var(--soft)" stroke="var(--ink)" strokeWidth="2" />
      <text
        x={x(index)}
        y="50"
        textAnchor="middle"
        fontSize="17"
        fontWeight="800"
        fill="var(--ink)"
      >
        {name}
      </text>
    </g>
  ));

/** Fingertips seen from the front, thumb first: which gap holds the pen at the start (outline) and at the catch (solid). */
export const PenFigure = ({ id }: { id: string }) => {
  const [start, caught] = routes[id] ?? [];
  const word = { textAnchor: 'middle' as const, fontSize: 13, fontWeight: 800, fill: 'var(--ink)' };
  if (!start) {
    return (
      <svg
        viewBox="0 0 236 66"
        className={css({ display: 'block', width: '100%', maxWidth: '360px' })}
        role="img"
        aria-label="Fingers: T is the thumb, 1 to 4 are index to little finger. A slot is the gap between two."
      >
        <Tips />
        {['T1', '12', '23', '34'].map((slot) => (
          <text key={slot} {...word} x={gap(slot)} y="16">
            {slot}
          </text>
        ))}
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 236 76"
      className={css({ display: 'block', width: '100%', maxWidth: '360px' })}
      role="img"
      aria-label={`Starts in slot ${start}, caught in slot ${caught}`}
    >
      <Tips />
      {start !== caught && (
        <rect
          x={gap(start) - 4}
          y="19"
          width="8"
          height="50"
          rx="4"
          fill="var(--paper)"
          stroke="var(--ink)"
          strokeWidth="2"
          strokeDasharray="4 3"
        />
      )}
      <rect
        x={gap(caught) - 4.5}
        y="18"
        width="9"
        height="52"
        rx="4.5"
        fill="var(--accent)"
        stroke="var(--ink)"
        strokeWidth="2"
      />
      {start === caught ? (
        <text {...word} x={gap(start)} y="12">
          {t('skills.start-catch')}
        </text>
      ) : (
        <>
          <text {...word} x={gap(start)} y="12">
            {t('skills.start')}
          </text>
          <text {...word} x={gap(caught)} y="12">
            {t('skills.catch')}
          </text>
        </>
      )}
    </svg>
  );
};
