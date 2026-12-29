import type { ReactNode } from 'react';
import { css } from 'styled-system/css';
import { textsOf } from '../data/texts';
import type { Skill } from '../data/types';
import { joint, t } from './place';
import { Words } from './Words';

const part = css({ mb: '6px', fontSize: '15px', fontWeight: 800 });
const list = css({
  display: 'grid',
  gap: '8px',
  fontSize: '16px',
  fontWeight: 500,
  lineHeight: '1.38'
});
const line = css({ display: 'grid', gridTemplateColumns: '26px minmax(0, 1fr)' });

type Group = { title?: ReactNode; from: number; moves: string[] };
const Moves = ({ groups, lang }: { groups: Group[]; lang: string }) => (
  <div className={css({ display: 'grid', gap: '16px' })}>
    {groups.map(({ title, from, moves }) => (
      <div key={from}>
        {title && <h2 className={part}>{title}</h2>}
        <ol lang={lang} start={from + 1} className={list}>
          {moves.map((step, place) => (
            <li key={place} className={line}>
              <b>{from + place + 1}</b>
              <span>
                <Words>{step}</Words>
              </span>
            </li>
          ))}
        </ol>
      </div>
    ))}
  </div>
);

/** One move per line. A long trick shows its few phases, and every move on a tap. `onPhase` plays the moment of a phase. */
export const Steps = ({
  skill,
  onPhase
}: {
  skill: Skill;
  onPhase?: (show: [number, number]) => void;
}) => {
  const { lang, steps, phases: names } = textsOf(skill);
  const { phases } = skill;
  if (phases && names) {
    const groups = phases.map(({ through }, index) => {
      const from = phases[index - 1]?.through ?? 0;
      return {
        title: <span lang={lang}>{names[index]}</span>,
        from,
        moves: steps.slice(from, through)
      };
    });
    return (
      <div className={css({ mt: '12px' })}>
        <ol lang={lang} className={list}>
          {phases.map(({ through, show }, index) => (
            <li key={through} className={line}>
              <b>{index + 1}</b>
              {show && onPhase ? (
                <button
                  onClick={() => onPhase(show)}
                  className={css({
                    cursor: 'pointer',
                    textDecoration: 'underline',
                    textAlign: 'left',
                    textUnderlineOffset: '4px'
                  })}
                >
                  {names[index]}
                </button>
              ) : (
                <span>{names[index]}</span>
              )}
            </li>
          ))}
        </ol>
        <details className={css({ mt: '8px' })}>
          <summary
            className={css({
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              minHeight: '44px',
              textDecoration: 'underline',
              fontWeight: 800,
              textUnderlineOffset: '4px'
            })}
          >
            {t('skills.every-move')}
            {joint(',')}
            {steps.length}
          </summary>
          <Moves lang={lang} groups={groups} />
        </details>
      </div>
    );
  }
  return (
    <div className={css({ mt: '12px' })}>
      <Moves lang={lang} groups={[{ from: 0, moves: steps }]} />
    </div>
  );
};
