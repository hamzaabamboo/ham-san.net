import type { ReactNode } from 'react';
import { css } from 'styled-system/css';
import { textsOf } from '../data/texts';
import type { Hobby, Skill } from '../data/types';
import { Icon, stateOf } from '../icon/Icon';
import { numberOf } from '../icon/number';
import { alsoOf, t } from './place';
import type { Mark } from './progress';
import { href, link } from './route';
import { Words } from './Words';

const row = css({
  display: 'grid',
  gap: '12px',
  alignItems: 'center',
  gridTemplateColumns: '46px minmax(0, 1fr) auto',
  borderTop: '1px solid var(--rule)',
  minHeight: '64px',
  py: '9px',
  transition: 'padding .16s',
  _hover: { pl: '6px' }
});

/** One trick in a list: its toy shows the mark. */
export const SkillRow = ({
  hobby,
  skill,
  mark,
  side,
  what = true,
  plain
}: {
  hobby: Hobby;
  skill: Skill;
  mark?: Mark;
  side?: ReactNode;
  what?: boolean;
  /** A real page change, from the overview. */ plain?: boolean;
}) => {
  const to = href(hobby.id, skill.id);
  const also = alsoOf(skill);
  return (
    <a {...(plain ? { href: to } : link(to))} className={row} data-row={skill.id}>
      <Icon
        hobby={hobby.id}
        skill={skill.id}
        number={numberOf(hobby, skill.id)}
        state={stateOf(mark)}
        size={46}
      />
      <span className={css({ minWidth: 0 })}>
        <span
          className={css({
            display: 'block',
            fontSize: '17px',
            fontWeight: 800,
            lineHeight: '1.25'
          })}
        >
          <span lang={skill.called ?? 'en'}>
            <Words>{skill.name}</Words>
          </span>
          {also && (
            <span
              lang={also.lang}
              className={css({ ml: '8px', color: 'var(--dim)', fontSize: '14px', fontWeight: 500 })}
            >
              {also.text}
            </span>
          )}
        </span>
        {what && (
          <span
            lang={textsOf(skill).lang}
            className={css({
              display: 'block',
              mt: '1px',
              textWrap: 'pretty',
              fontSize: '14.5px',
              lineHeight: '1.35',
              '&:lang(ja)': { wordBreak: 'auto-phrase' }
            })}
          >
            <Words>{textsOf(skill).what}</Words>
          </span>
        )}
      </span>
      {side ??
        (mark === 'learning' ? (
          <span className={css({ fontSize: '14px', fontWeight: 800 })}>{t('skills.learning')}</span>
        ) : mark ? (
          <span className={css({ srOnly: true })}>{t('skills.stamped')}</span>
        ) : (
          <span />
        ))}
    </a>
  );
};
