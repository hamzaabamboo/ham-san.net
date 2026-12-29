import { css, cx } from 'styled-system/css';
import type { Hobby } from '../data/types';
import { coverOf, examsOf, nextGrade, noExams } from '../exams';
import { said } from '../exams/said';
import { useLog } from '../log/log';
import { levelOf, percentOf, standsOf, type Stand } from '../log/level';
import { LevelBadge } from '../icon/Icon';
import {
  Back,
  Bar,
  dim,
  heading,
  HobbyName,
  inked,
  LevelName,
  Page,
  Percent,
  Title,
  title
} from './parts';
import { gradeOf, joint, t, taskName } from './place';
import { useMarks } from './progress';
import { href, link } from './route';
import { SkillRow } from './Row';
import { Words } from './Words';

const row = css({
  display: 'grid',
  alignItems: 'center',
  gridTemplateColumns: 'minmax(0, 1fr) 52px',
  columnGap: '14px',
  borderTop: '1px solid var(--rule)',
  py: '10px',
  '& > :last-child': { textAlign: 'right' }
});

/** What is missing for the next level, in words and as links. */
export const ToNext = ({ hobby, stand }: { hobby: Hobby; stand: Stand }) => (
  <section>
    <h2 className={heading}>
      <LevelName name={stand.name} lang={hobby.names}>
        {(name) => t('skills.to-next', { n: stand.stage + 1, name })}
      </LevelName>
    </h2>
    {stand.keysLeft.length > 0 && <p className={css({ mb: '4px' })}>{t('skills.keys-left')}</p>}
    {stand.keysLeft.map((skill) => (
      <SkillRow key={skill.id} hobby={hobby} skill={skill} what={false} />
    ))}
    {stand.moreLeft > 0 && (
      <p className={css({ py: '8px' })}>
        <a {...link(href(hobby.id, 'level', stand.stage + 1))} className={inked}>
          {t('skills.more-left', { count: stand.moreLeft })}
        </a>
      </p>
    )}
  </section>
);

export const ProgressPage = ({ hobby }: { hobby: Hobby }) => {
  const marks = useMarks(hobby.id);
  const log = useLog(hobby.id).skills;
  const stands = standsOf(hobby, marks);
  const level = levelOf(stands);
  const exams = examsOf(hobby.id);
  const without = noExams.find((entry) => entry.hobby === hobby.id);
  return (
    <Page
      head={
        <Title
          back={
            <Back to={href(hobby.id)}>
              <HobbyName hobby={hobby} />
            </Back>
          }
          badge={<LevelBadge hobby={hobby.id} level={level} of={hobby.stages.length} size={92} />}
        >
          <h1 className={title}>
            {level ? (
              <LevelName name={stands[level - 1].name} lang={hobby.names}>
                {(name) => t('skills.level', { n: level, name })}
              </LevelName>
            ) : (
              t('skills.level-none')
            )}
          </h1>
          <p>
            {t('skills.count', {
              done: hobby.skills.filter(({ id }) => marks[id] === 'learned').length,
              all: hobby.skills.length
            })}
            , <Percent value={percentOf(hobby.skills, marks)} />
          </p>
        </Title>
      }
    >
      {exams.length > 0 && <h2 className={heading}>{t('skills.exams')}</h2>}
      {exams.map((exam) => {
        const grade = nextGrade(exam, marks, log);
        const { covered, all } = grade ? coverOf(exam, grade, marks, log) : { covered: 0, all: 1 };
        return (
          <a key={exam.id} {...link(href(hobby.id, 'exam', exam.id))} className={row}>
            <span>
              <b lang={taskName(exam).lang}>{taskName(exam).name}</b>{' '}
              <span lang={taskName(exam).alsoLang} className={dim}>
                {taskName(exam).also}
              </span>
              <br />
              {grade ? (
                <>
                  <Words>{t('skills.next-grade', { grade: gradeOf(exam, grade) })}</Words>
                  {joint(',')}
                  {t('skills.covers', { done: covered, all })}
                </>
              ) : (
                t('skills.closed')
              )}
            </span>
            {grade ? <Percent value={Math.floor((covered / all) * 100)} /> : <span />}
          </a>
        );
      })}
      {!exams.length && (
        <p className={cx(dim, css({ mt: '16px' }))}>
          {without ? t('skills.no-exam', { why: said(without.why).text }) : t('skills.exam-soon')}
        </p>
      )}
      {level < stands.length ? (
        <ToNext hobby={hobby} stand={stands[level]} />
      ) : (
        <p className={heading}>{t('skills.all-levels')}</p>
      )}
      <h2 className={heading}>{t('skills.levels-title')}</h2>
      {stands.map((stand) => (
        <a key={stand.name} {...link(href(hobby.id, 'level', stand.stage + 1))} className={row}>
          <span className={css({ display: 'grid', gap: '6px' })}>
            <span lang={hobby.names ?? 'en'}>
              {stand.stage + 1}. {stand.name}
            </span>
            <Bar value={stand.percent} />
          </span>
          <Percent value={stand.percent} />
        </a>
      ))}
      <h2 className={heading}>{t('skills.branches')}</h2>
      {hobby.tracks.map(({ id, name }) => {
        const value = percentOf(
          hobby.skills.filter((skill) => skill.track === id),
          marks
        );
        return (
          <div key={id} className={row}>
            <span className={css({ display: 'grid', gap: '6px' })}>
              <span lang={hobby.names ?? 'en'}>{name}</span>
              <Bar value={value} />
            </span>
            <Percent value={value} />
          </div>
        );
      })}
      <p className={cx(dim, css({ mt: '20px' }))}>{t('skills.level-rule')}</p>
    </Page>
  );
};
