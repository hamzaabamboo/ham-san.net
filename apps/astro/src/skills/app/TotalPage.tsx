import { useRef } from 'react';
import { css, cx } from 'styled-system/css';
import type { Hobby } from '../data/types';
import { coverOf, examsOf, nextGrade } from '../exams';
import { between, monthStart, weekStart, type Span } from '../log/history';
import { levelOf, standsOf } from '../log/level';
import { dayOf, useAllLogs } from '../log/log';
import { shift } from '../log/read';
import { LevelBadge } from '../icon/Icon';
import {
  BackToAll,
  dayName,
  heading,
  HobbyName,
  Page,
  Percent,
  press,
  Title,
  title
} from './parts';
import { gradeOf, joint, nameIn, place, t } from './place';
import { Words } from './Words';
import { useAllMarks } from './progress';
import { href } from './route';
import { drawTotal, share } from './share';

const WEEKS = 8;
const Figures = ({ name, span }: { name: string; span: Span }) => (
  <div className={css({ flex: '1', borderTop: '1px solid var(--rule)', pt: '8px' })}>
    <p>{name}</p>
    <p className={css({ fontSize: '20px', fontWeight: 800, lineHeight: '1.3' })}>
      {t('skills.tries', { count: span.tries })}
      <br />
      {t('skills.newly-learned', { count: span.learned })}
    </p>
  </div>
);

/** Every hobby at a glance, to look at or to show somebody. */
export const TotalPage = ({ hobbies }: { hobbies: Hobby[] }) => {
  const all = useAllMarks();
  const logs = useAllLogs(hobbies.map(({ id }) => id));
  const page = useRef<HTMLDivElement>(null);
  const today = dayOf();
  const list = Object.values(logs);
  const done = hobbies.reduce(
    (sum, { id }) => sum + Object.values(all[id] ?? {}).filter((mark) => mark === 'learned').length,
    0
  );
  const total = hobbies.reduce((sum, { skills }) => sum + skills.length, 0);
  const headline = t('skills.total-count', { done, all: total });
  const shown = hobbies.map((hobby) => {
    const stands = standsOf(hobby, all[hobby.id] ?? {});
    const level = levelOf(stands);
    return {
      hobby,
      number: level,
      name: nameIn(place.lang, hobby),
      level: level ? t('skills.level-n', { n: level }) : ''
    };
  });
  const weeks = Array.from({ length: WEEKS }, (_, index) => {
    const from = shift(weekStart(today), (index - WEEKS + 1) * 7);
    return { from, ...between(list, from, shift(from, 6)) };
  });
  const most = Math.max(20, ...weeks.map(({ tries }) => tries));
  const graded = hobbies
    .flatMap((hobby) =>
      examsOf(hobby.id).flatMap((exam) => {
        const log = logs[hobby.id]?.skills ?? {};
        const grade = nextGrade(exam, all[hobby.id] ?? {}, log);
        return grade
          ? [{ hobby, exam, grade, ...coverOf(exam, grade, all[hobby.id] ?? {}, log) }]
          : [];
      })
    )
    .filter(({ covered }) => covered);
  return (
    <Page
      head={
        <Title back={<BackToAll />}>
          <h1 className={cx(title, css({ fontSize: '34px!' }))}>{headline}</h1>
        </Title>
      }
    >
      <div ref={page}>
        <div
          className={css({
            display: 'flex',
            justifyContent: 'center',
            rowGap: '22px',
            mt: '22px',
            textAlign: 'center',
            flexWrap: 'wrap',
            '& > *': { width: '33%', _wide: { width: '25%' } }
          })}
        >
          {shown
            .filter(({ number }) => number)
            .map(({ hobby, number, level }) => (
              <a
                key={hobby.id}
                href={href(hobby.id, 'progress')}
                className={css({
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  lineHeight: '1.25'
                })}
              >
                <LevelBadge hobby={hobby.id} level={number} of={hobby.stages.length} size={84} />
                <b className={css({ mt: '6px', fontSize: '16px' })}>
                  <HobbyName hobby={hobby} />
                </b>
                <span className={css({ fontSize: '14px' })}>{level}</span>
              </a>
            ))}
        </div>
        <div
          className={css({
            display: 'flex',
            gap: '14px 18px',
            justifyContent: 'center',
            mt: '26px',
            flexWrap: 'wrap'
          })}
        >
          {shown
            .filter(({ number }) => !number)
            .map(({ hobby }) => (
              <a
                key={hobby.id}
                href={href(hobby.id)}
                className={css({
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  fontSize: '13px',
                  lineHeight: '1.3'
                })}
              >
                <LevelBadge hobby={hobby.id} level={0} of={hobby.stages.length} size={40} />
                <HobbyName hobby={hobby} />
              </a>
            ))}
        </div>
        <button
          className={cx(press({ main: true }), css({ width: '100%', mt: '26px' }))}
          onClick={() =>
            void drawTotal(page.current!, headline, shown).then((blob) => share(blob, headline))
          }
        >
          {t('skills.share')}
        </button>
        {graded.length > 0 && (
          <>
            <h2 className={heading}>{t('skills.exams')}</h2>
            {graded.map(({ hobby, exam, grade, covered, all: tasks }) => (
              <a
                key={exam.id}
                href={href(hobby.id, 'exam', exam.id, grade.id)}
                className={css({
                  display: 'flex',
                  gap: '12px',
                  justifyContent: 'space-between',
                  borderTop: '1px solid var(--rule)',
                  py: '10px'
                })}
              >
                <span>
                  <b>
                    <HobbyName hobby={hobby} />
                    {joint(',')}
                    <Words>{gradeOf(exam, grade)}</Words>
                  </b>
                  <br />
                  {t('skills.covers', { done: covered, all: tasks })}
                </span>
                <Percent value={Math.floor((covered / tasks) * 100)} />
              </a>
            ))}
          </>
        )}
        <h2 className={heading}>{t('skills.history')}</h2>
        <div className={css({ display: 'flex', gap: '18px', mt: '8px' })}>
          <Figures name={t('skills.this-week')} span={between(list, weekStart(today), today)} />
          <Figures name={t('skills.this-month')} span={between(list, monthStart(today), today)} />
        </div>
        {weeks.some(({ tries }) => tries) && (
          <ol
            className={css({
              display: 'grid',
              gap: '8px',
              alignItems: 'end',
              gridTemplateColumns: `repeat(${WEEKS}, minmax(0, 1fr))`,
              mt: '18px'
            })}
          >
            {weeks.map(({ from, tries }) => (
              <li
                key={from}
                className={css({
                  fontSize: '12.5px',
                  fontVariantNumeric: 'tabular-nums',
                  textAlign: 'center'
                })}
              >
                <span>{tries || ''}</span>
                <span
                  aria-hidden
                  className={css({ display: 'block', bg: 'var(--ink)' })}
                  style={{ height: Math.max(2, (tries / most) * 90) }}
                />
                <span>{dayName(from)}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </Page>
  );
};
