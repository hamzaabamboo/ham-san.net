import { Fragment } from 'react';
import { css, cx } from 'styled-system/css';
import type { Hobby } from '../data/types';
import { coverOf, isClosed, isCovered, taskId } from '../exams';
import type { Exam, Grade, Task } from '../exams/types';
import { setLearned, useLog } from '../log/log';
import { amount } from './LogPanel';
import {
  Back,
  BackToHobby,
  dim,
  fullDay,
  heading,
  inked,
  Page,
  Percent,
  press,
  Title,
  title
} from './parts';
import { examShort, gradeName, gradeOf, joint, place, t, taskName } from './place';
import { useMarks } from './progress';
import { href, link } from './route';
import { Said, Words } from './Words';

const row = css({
  display: 'grid',
  alignItems: 'center',
  gridTemplateColumns: 'minmax(0, 1fr) auto',
  columnGap: '14px',
  borderTop: '1px solid var(--rule)',
  minHeight: '56px',
  py: '8px'
});

const unitOf = (unit: string) =>
  ({
    transfers: t('skills.unit-transfers'),
    catches: t('skills.unit-catches'),
    'net keystrokes': t('skills.unit-net-keystrokes'),
    'net characters': t('skills.unit-net-characters'),
    characters: t('skills.unit-characters'),
    rating: t('skills.unit-rating')
  })[unit] ?? unit;

/** The numbers of a task as one short line. */
export const wanted = (
  task: Task,
  /** The misses are counted over the whole exam. */ shared = false
) => {
  if (task.kind === 'tries' && shared) return undefined;
  if (task.kind === 'tries') return t('skills.need-of', { need: task.need, tries: task.tries });
  if (task.kind === 'count')
    return [
      t('skills.in-one-run', { count: task.count, unit: unitOf(task.unit) }),
      task.perMinute && t('skills.per-minute', { n: task.perMinute }),
      task.tries > 1 && !shared && t('skills.runs', { count: task.tries })
    ]
      .filter(Boolean)
      .join(joint(','));
  if (task.kind === 'clock')
    return `${t('skills.within', { n: task.seconds })}${joint(',')}${t('skills.runs', { count: task.tries })}`;
  if (task.kind === 'run') return t('skills.in-a-row');
  if (task.kind === 'score') {
    const limit = {
      n:
        task.unit === 'seconds'
          ? amount(task.score, { unit: 'seconds' })
          : task.score.toLocaleString(place.lang),
      unit: task.unit === 'seconds' ? '' : unitOf(task.unit)
    };
    return (task.less ? t('skills.at-most', limit) : t('skills.at-least', limit)).trim();
  }
  return t('skills.judged');
};

export const Rules = ({ exam }: { exam: Exam }) => (
  <>
    <h2 className={heading}>{t('skills.rules')}</h2>
    <ul className={css({ display: 'grid', gap: '4px', pl: '1.2em', listStyle: 'disc' })}>
      {exam.rules.map((rule) => (
        <li key={rule}>
          <Said>{rule}</Said>
        </li>
      ))}
    </ul>
  </>
);

const Closed = ({ closed }: { closed: Exam['closed'] }) =>
  closed && (
    <p
      className={css({
        borderLeft: '4px solid currentColor',
        my: '14px',
        pl: '12px',
        fontWeight: 800
      })}
    >
      {isClosed(closed) && `${t('skills.closed')}${joint('.')}`}
      <Said>{closed.text}</Said>{' '}
      <a
        href={closed.url}
        target="_blank"
        rel="noreferrer"
        className={css({ textDecoration: 'underline' })}
      >
        {t('skills.official')}
      </a>
    </p>
  );

const Take = ({ exam }: { exam: Exam }) => (
  <>
    <h2 className={heading}>{t('skills.take-it')}</h2>
    <p>
      <Said>{exam.take.text}</Said>
    </p>
    <a href={exam.take.url} target="_blank" rel="noreferrer" className={inked}>
      {t('skills.official')}
    </a>
    <p className={cx(dim, css({ mt: '14px' }))}>
      {t('skills.read-on', { day: fullDay(exam.read) })}{' '}
      {exam.sources.map(({ title: name, url }, index) => (
        <span key={url}>
          {index > 0 && ', '}
          <a
            href={url}
            lang="en"
            target="_blank"
            rel="noreferrer"
            className={css({
              display: 'inline-flex',
              alignItems: 'center',
              minHeight: '44px',
              textDecoration: 'underline'
            })}
          >
            <Words>{name}</Words>
          </a>
        </span>
      ))}
    </p>
  </>
);

/** All grades of one exam: how far am I. */
export const ExamPage = ({ hobby, exam }: { hobby: Hobby; exam: Exam }) => {
  const marks = useMarks(hobby.id);
  const log = useLog(hobby.id);
  const passed = (grade: Grade) =>
    Object.values(log.exams ?? {})
      .filter((mock) => mock.exam === exam.id && mock.grade === grade.id && mock.passed)
      .map(({ day }) => day)
      .sort()
      .at(-1);
  return (
    <Page
      head={
        <Title back={<BackToHobby hobby={hobby} />}>
          <h1 className={title} lang={taskName(exam).lang}>
            {taskName(exam).name}
          </h1>
          <p lang={taskName(exam).alsoLang} className={css({ mt: '4px' })}>
            {taskName(exam).also}
          </p>
        </Title>
      }
    >
      <Closed closed={exam.closed} />
      {exam.grades.map((grade) => {
        const { covered, all } = coverOf(exam, grade, marks, log.skills);
        const day = passed(grade);
        return (
          <a key={grade.id} {...link(href(hobby.id, 'exam', exam.id, grade.id))} className={row}>
            <span>
              <b lang={place.lang === 'th' ? 'en' : 'ja'} className={css({ fontSize: '19px' })}>
                {gradeName(grade)}
              </b>
              {grade.en && place.lang === 'en' && (
                <span lang="en" className={cx(dim, css({ ml: '8px' }))}>
                  <Words>{grade.en}</Words>
                </span>
              )}
              <br />
              {t('skills.covers', { done: covered, all })}
              {day && `${joint(',')}${t('skills.mock-passed')}${joint(',')}${fullDay(day)}`}
            </span>
            <Percent value={Math.floor((covered / all) * 100)} />
          </a>
        );
      })}
      <Rules exam={exam} />
      <Take exam={exam} />
    </Page>
  );
};

export const GradePage = ({ hobby, exam, grade }: { hobby: Hobby; exam: Exam; grade: Grade }) => {
  const marks = useMarks(hobby.id);
  const log = useLog(hobby.id);
  const { covered, all, missing } = coverOf(exam, grade, marks, log.skills);
  const history = Object.entries(log.exams ?? {})
    .filter(([, mock]) => mock.exam === exam.id && mock.grade === grade.id)
    .sort((a, b) => (a[0] < b[0] ? 1 : -1));
  const sheet = (id?: string) => hobby.skills.find((skill) => skill.id === id);
  return (
    <Page
      head={
        <Title
          back={
            <Back to={href(hobby.id, 'exam', exam.id)}>
              <Words>{examShort(exam)}</Words>
            </Back>
          }
          tool={
            <button className={press()} onClick={() => window.print()}>
              {t('skills.print')}
            </button>
          }
        >
          <h1 className={title}>
            <Words>{gradeOf(exam, grade)}</Words>
          </h1>
          <p>
            {t('skills.covers', { done: covered, all })}
            {!missing.length && `${joint('.')}${t('skills.grade-covered')}`}
          </p>
        </Title>
      }
    >
      <Closed closed={grade.closed ?? exam.closed} />
      <ol>
        {[...grade.tasks]
          .sort((a, b) => Number(!!a.option) - Number(!!b.option))
          .map((task, index, all) => {
            const done = isCovered(exam, grade, task, marks, log.skills);
            const near = sheet(task.near);
            const exact = sheet(task.skill);
            const own =
              !task.skill &&
              task.kind !== 'count' &&
              task.kind !== 'score' &&
              (task.kind !== 'clock' || task.run.length === 1);
            const both = taskName(task);
            const name = (
              <>
                <b lang={both.lang} className={css({ fontSize: '17px' })}>
                  {both.name}
                </b>
                {both.also && (
                  <span lang={both.alsoLang} className={cx(dim, css({ ml: '8px' }))}>
                    {both.also}
                  </span>
                )}
              </>
            );
            return (
              <Fragment key={`${task.name}${index}`}>
                {task.option && !all[index - 1]?.option && (
                  <li className={css({ pt: '18px', pb: '6px', fontSize: '17px', fontWeight: 800 })}>
                    {t('skills.choose', { count: grade.choose! })}
                  </li>
                )}
                <li
                  className={css({
                    display: 'grid',
                    alignItems: 'start',
                    gridTemplateColumns: '28px minmax(0, 1fr) auto',
                    columnGap: '8px',
                    borderTop: '1px solid var(--rule)',
                    py: '10px',
                    breakInside: 'avoid'
                  })}
                >
                  <span className={css({ fontSize: '17px', fontWeight: 800 })}>{index + 1}</span>
                  <div>
                    {exact ? (
                      <a
                        {...link(href(hobby.id, exact.id))}
                        className={css({
                          display: 'inline-block',
                          minHeight: '44px',
                          textDecoration: 'underline',
                          textUnderlineOffset: '4px'
                        })}
                      >
                        {name}
                      </a>
                    ) : (
                      name
                    )}
                    <p>{wanted(task, !!grade.misses)}</p>
                    {task.note && (
                      <p className={dim}>
                        <Said>{task.note}</Said>
                      </p>
                    )}
                    {task.kind === 'run' && (
                      <p
                        lang="en"
                        className={css({ fontSize: '19px', fontWeight: 800, wordSpacing: '.35em' })}
                      >
                        {task.run.join(' ')}
                      </p>
                    )}
                    {task.kind === 'clock' && task.run.length > 1 && (
                      <ol className={css({ pl: '1.4em', fontSize: '15px', listStyle: 'decimal' })}>
                        {task.run.map((step) => (
                          <li key={step}>
                            <Said>{step}</Said>
                          </li>
                        ))}
                      </ol>
                    )}
                    {near && (
                      <a
                        {...link(href(hobby.id, near.id))}
                        className={cx(
                          dim,
                          css({
                            display: 'inline-flex',
                            alignItems: 'center',
                            minHeight: '44px',
                            textDecoration: 'underline',
                            '@media print': { display: 'none' }
                          })
                        )}
                      >
                        {t('skills.close-to', { skill: near.name })}
                      </a>
                    )}
                  </div>
                  {own ? (
                    <label
                      className={css({
                        cursor: 'pointer',
                        display: 'flex',
                        gap: '8px',
                        alignItems: 'center',
                        minHeight: '44px',
                        fontSize: '14px',
                        fontWeight: 800,
                        '@media print': { display: 'none' }
                      })}
                    >
                      <input
                        type="checkbox"
                        checked={done}
                        onChange={(event) =>
                          setLearned(hobby.id, taskId(exam, grade, task), event.target.checked)
                        }
                        className={css({
                          width: '22px',
                          height: '22px',
                          accentColor: 'var(--ink)'
                        })}
                      />
                      {t('skills.can-do')}
                    </label>
                  ) : (
                    done && (
                      <span
                        role="img"
                        aria-label={t('skills.learned')}
                        className={css({ fontSize: '20px', fontWeight: 800, lineHeight: '1.2' })}
                      >
                        ✓
                      </span>
                    )
                  )}
                </li>
              </Fragment>
            );
          })}
      </ol>
      {grade.misses && (
        <p className={css({ mt: '6px' })}>{t('skills.misses-allowed', { count: grade.misses })}</p>
      )}
      {exam.kind === 'exam' && !grade.tasks.every(({ kind }) => kind === 'judged') && (
        <a
          {...link(href(hobby.id, 'exam', exam.id, grade.id, 'try'))}
          className={cx(
            press({ main: true }),
            css({ width: '100%', minHeight: '60px!', mt: '12px' })
          )}
        >
          {t('skills.try-exam')}
        </a>
      )}
      {history.length > 0 && (
        <>
          <h2 className={heading}>{t('skills.history')}</h2>
          <ul>
            {history.map(([id, mock]) => (
              <li key={id} className={row}>
                <span>
                  {mock.passed ? t('skills.mock-passed') : t('skills.mock-failed')}
                  {!mock.passed &&
                    mock.at !== undefined &&
                    `${joint('.')}${t('skills.mock-ended', { task: taskName(grade.tasks[mock.at]).name })}`}
                </span>
                <span>{fullDay(mock.day)}</span>
              </li>
            ))}
          </ul>
        </>
      )}
      <Rules exam={exam} />
      {(grade.fee || grade.notes) && (
        <div className={css({ mt: '10px' })}>
          {grade.notes?.map((note) => (
            <p key={note}>
              <Said>{note}</Said>
            </p>
          ))}
          {grade.fee && <p>{t('skills.fee', { fee: grade.fee })}</p>}
        </div>
      )}
      <div className={css({ '@media print': { display: 'none' } })}>
        <Take exam={exam} />
      </div>
    </Page>
  );
};
