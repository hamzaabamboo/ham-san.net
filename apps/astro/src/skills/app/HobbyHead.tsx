import type { ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { css, cx } from 'styled-system/css';
import type { Hobby } from '../data/types';
import { coverOf, examsOf, nextGrade } from '../exams';
import { LevelBadge } from '../icon/Icon';
import { useLog } from '../log/log';
import { levelOf, percentOf, standsOf } from '../log/level';
import { BackToAll, band, grain, HobbyName, press, tile } from './parts';
import { gradeOf, joint, nameIn, place, t } from './place';
import { Words } from './Words';
import type { Marks } from './progress';
import { href, link, useRoute } from './route';
import { setView, ViewSwitch, type View } from './view';

/** The search is part of the list. The keyboard of a phone only comes when the field gets the focus within the touch. */
const search = () => {
  flushSync(() => setView('list'));
  document.querySelector<HTMLElement>('input[type=search]')?.focus();
};

/** The printed head of a hobby: how far it is, the next exam, and the three ways to look at it. */
export const HobbyHead = ({
  hobby,
  marks,
  view,
  tool
}: {
  hobby: Hobby;
  marks: Marks;
  view: View;
  /** One more button beside the views. */ tool?: ReactNode;
}) => {
  const log = useLog(hobby.id).skills;
  /** An open skill is what the page is about, so its name is the first heading then. */
  const Name = useRoute().skill ? 'p' : 'h1';
  const level = levelOf(standsOf(hobby, marks));
  const next = examsOf(hobby.id).flatMap((exam) => {
    const grade = nextGrade(exam, marks, log);
    return grade ? [{ exam, grade, ...coverOf(exam, grade, marks, log) }] : [];
  })[0];
  return (
    <header
      className={css({
        _short: { display: 'flex', '[data-beside] &, [data-open] &': { display: 'block' } }
      })}
    >
      <div
        className={cx(
          band,
          grain,
          css({
            borderBottom: 'none!',
            _short: {
              display: 'flex',
              flex: '1',
              alignItems: 'center',
              minWidth: 0,
              height: '56px',
              '& > *': { right: '0!', mx: '0!' }
            }
          })
        )}
      >
        <div
          className={css({
            height: '34px',
            _short: { flexShrink: 0, height: '44px', pr: '0!', '& > a': { mt: 0 } },
            '& > a': { mt: '-2px' }
          })}
        >
          <BackToAll />
        </div>
        <div
          className={css({
            display: 'flex',
            gap: '12px',
            alignItems: 'center',
            height: '86px',
            pb: '4px',
            _short: { flex: '1', minWidth: 0, height: '56px', pl: '14px!', pr: '10px!', pb: 0 }
          })}
        >
          <a
            {...link(href(hobby.id, 'progress'))}
            className={css({
              display: 'flex',
              flex: '1 0 auto',
              gap: '12px',
              alignItems: 'center',
              width: 'min-content',
              _short: { width: 'auto', '& > svg': { width: '44px', height: '44px' } }
            })}
          >
            <LevelBadge hobby={hobby.id} level={level} of={hobby.stages.length} size={74} />
            <span className={css({ minWidth: 0 })}>
              <Name
                className={css({
                  fontFamily: 'var(--display)',
                  fontSize: '29px',
                  fontWeight: 800,
                  letterSpacing: '-.05em',
                  lineHeight: '1.02',
                  overflowWrap: 'normal',
                  _short: { fontSize: '20px!', '&[data-long]': { fontSize: '17px!' } },
                  '&[data-long]': { fontSize: '24px' },
                  '&:lang(ja), &:lang(th)': {
                    fontSize: '20px',
                    letterSpacing: 0,
                    wordBreak: 'keep-all'
                  }
                })}
                data-long={nameIn(place.lang, hobby).length > 8 || undefined}
              >
                <HobbyName hobby={hobby} parts />
              </Name>
              <span
                className={css({
                  display: 'block',
                  mt: '4px',
                  fontSize: '15.5px',
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                  _short: { mt: 0, fontSize: '14px' }
                })}
              >
                {level > 0 && `${t('skills.level-n', { n: level })}, `}
                {t('skills.percent', { n: percentOf(hobby.skills, marks) })}
              </span>
            </span>
          </a>
          {next && (
            <a
              {...link(href(hobby.id, 'exam', next.exam.id, next.grade.id))}
              className={cx(
                press(),
                css({
                  flex: '0 1 auto',
                  minWidth: 0,
                  maxWidth: '158px',
                  minHeight: '54px!',
                  px: '13px!',
                  fontSize: '15px!',
                  fontWeight: '700!',
                  lineHeight: '1.15!',
                  textAlign: 'left!',
                  _short: {
                    minHeight: '44px!',
                    '[data-beside] &, [data-open] &': { display: 'none' },
                    '@media (max-width: 799px)': { display: 'none' }
                  }
                })
              )}
            >
              <span>
                {t('skills.exams-short')}
                <br />
                <Words>{`${gradeOf(next.exam, next.grade)}${joint(',')}${next.covered}/${next.all}`}</Words>
              </span>
            </a>
          )}
        </div>
      </div>
      <div
        className={cx(
          grain,
          css({
            borderBottom: '4px solid',
            bg: 'var(--cream)',
            borderImage: 'var(--dots) 8 16 round'
          })
        )}
      >
        <div
          className={css({
            display: 'flex',
            position: 'relative',
            right: 'var(--aside, 0px)',
            gap: '4px',
            alignItems: 'center',
            maxWidth: 'var(--column, 760px)',
            mx: 'auto',
            py: '6px',
            pl: '6px',
            pr: '14px',
            _short: { height: '52px', py: 0 }
          })}
        >
          <ViewSwitch view={view} />
          <span className={css({ flex: '1' })} />
          {tool}
          {view !== 'list' && (
            <button className={tile} aria-label={t('skills.find')} onClick={search}>
              <svg width="21" height="21" viewBox="0 0 20 20" aria-hidden>
                <circle
                  cx="8.5"
                  cy="8.5"
                  r="6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                />
                <path
                  d="M13 13l5 5"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
