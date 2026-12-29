import { useEffect, useRef, useState } from 'react';
import { css, cx } from 'styled-system/css';
import type { Hobby } from '../data/types';
import { reaches, slowest, stateOf, withChosen, type State, type Step } from '../exams/mock';
import { taskId } from '../exams';
import type { Exam, Grade, Task } from '../exams/types';
import { addMock, addResult, addTry, dayOf, dropMock, dropResult } from '../log/log';
import { wanted } from './ExamPage';
import { parseAmount } from '../log/amount';
import { Back, dim, inked, Page, pair, press, Title, title } from './parts';
import { t, taskName } from './place';
import { href, link } from './route';
import { Words } from './Words';

const big = css({ minHeight: '112px!', fontSize: '24px!' });
type Run = { landed: boolean; seconds?: number; late?: { seconds: number; limit: number } };
/** `result` is what the step wrote into the log, so that taking it back takes that along. */
type Taken = Step & { result?: { skill: string; id: string }; takeBack?: () => void };

/** A run against the clock: a number without a break, or a sequence. */
const Clock = ({
  task,
  onDone
}: {
  task: Extract<Task, { kind: 'count' | 'clock' }>;
  onDone: (run: Run) => void;
}) => {
  const [from, setFrom] = useState<number>();
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (from === undefined) return;
    const timer = setInterval(() => setNow(performance.now()), 100);
    return () => clearInterval(timer);
  }, [from]);
  const seconds = from === undefined ? 0 : Math.max(0, now - from) / 1000;
  const limit =
    task.kind === 'clock'
      ? task.seconds
      : task.perMinute
        ? slowest(task.count, task.perMinute)
        : undefined;
  useEffect(() => {
    if (from === undefined || limit === undefined || seconds <= limit) return;
    setFrom(undefined);
    onDone({
      landed: false,
      late: { seconds: Math.ceil(seconds * 10) / 10, limit: Math.floor(limit * 10) / 10 }
    });
  });
  const finish = () => {
    const took = (performance.now() - from!) / 1000;
    const late = limit !== undefined && took > limit;
    setFrom(undefined);
    onDone({
      landed: !late,
      seconds: took,
      late: late
        ? { seconds: Math.ceil(took * 10) / 10, limit: Math.floor(limit * 10) / 10 }
        : undefined
    });
  };
  if (from === undefined)
    return (
      <button
        className={cx(press({ main: true }), big, css({ width: '100%' }))}
        onClick={() => {
          setNow(performance.now());
          setFrom(performance.now());
        }}
      >
        {t('skills.start-clock')}
      </button>
    );
  return (
    <>
      <p
        role="timer"
        className={css({
          mb: '10px',
          fontSize: '64px',
          fontWeight: 800,
          fontVariantNumeric: 'tabular-nums',
          lineHeight: '1.1'
        })}
      >
        {Math.floor(seconds / 60)}:{String(Math.floor(seconds % 60)).padStart(2, '0')}
        {limit !== undefined && (
          <span className={css({ ml: '12px', fontSize: '20px' })}>
            {t('skills.within', { n: Math.floor(limit) })}
          </span>
        )}
      </p>
      <div className={pair}>
        {task.kind === 'count' && (
          <button
            className={cx(press(), big)}
            onClick={() => {
              setFrom(undefined);
              onDone({ landed: false });
            }}
          >
            {t('skills.dropped')}
          </button>
        )}
        <button className={cx(press({ main: true }), big)} onClick={finish}>
          {task.kind === 'count'
            ? t('skills.reached', { count: task.count })
            : t('skills.all-done')}
        </button>
      </div>
      {task.kind === 'clock' && (
        <button
          className={inked}
          onClick={() => {
            setFrom(undefined);
            onDone({ landed: false });
          }}
        >
          {t('skills.stop')}
        </button>
      )}
    </>
  );
};

/** A result that is measured somewhere else and typed in here. */
const Score = ({
  task,
  onDone
}: {
  task: Extract<Task, { kind: 'score' }>;
  onDone: (value: number) => void;
}) => {
  const [text, setText] = useState('');
  const value = parseAmount(text, task.unit === 'seconds');
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (value !== undefined) onDone(value);
      }}
    >
      <label htmlFor="score" className={css({ display: 'block', mb: '6px', fontWeight: 800 })}>
        {t('skills.your-result')}, <span lang="en">{task.unit}</span>
      </label>
      <div className={css({ display: 'flex', gap: '10px' })}>
        <input
          id="score"
          autoComplete="off"
          inputMode={task.unit === 'seconds' ? 'text' : 'decimal'}
          placeholder={task.unit === 'seconds' ? '1:23.4' : undefined}
          value={text}
          onChange={(event) => setText(event.target.value)}
          className={css({
            flex: '1',
            border: '1px solid var(--ink)',
            minWidth: 0,
            height: '64px',
            px: '16px',
            color: 'var(--ink)',
            fontFamily: 'var(--text)',
            fontSize: '26px',
            fontWeight: 800,
            bg: 'white'
          })}
        />
        <button
          className={cx(press({ main: true }), css({ height: '64px' }))}
          disabled={value === undefined}
          style={{ opacity: value === undefined ? 0.5 : 1 }}
        >
          {t('skills.save')}
        </button>
      </div>
    </form>
  );
};

/** Some exams let you choose part of the tricks. That comes before the first try. */
export const MockPage = (props: { hobby: Hobby; exam: Exam; grade: Grade }) => {
  const { grade, exam, hobby } = props;
  const [picked, setPicked] = useState<Task[]>([]);
  const [begun, setBegun] = useState(!grade.choose);
  if (begun) return <Mock {...props} full={grade} grade={withChosen(grade, picked)} />;
  const enough = picked.length === grade.choose;
  return (
    <Page
      head={
        <Title
          back={<Back to={href(hobby.id, 'exam', exam.id, grade.id)}>{t('skills.stop')}</Back>}
        >
          <h1 className={title}>{t('skills.choose', { count: grade.choose! })}</h1>
        </Title>
      }
    >
      <ul className={css({ my: '14px' })}>
        {grade.tasks
          .filter(({ option }) => option)
          .map((task) => {
            const on = picked.includes(task);
            return (
              <li key={task.name}>
                <label
                  className={css({
                    cursor: 'pointer',
                    display: 'grid',
                    gap: '12px',
                    alignItems: 'center',
                    gridTemplateColumns: '28px minmax(0, 1fr)',
                    borderTop: '1px solid var(--rule)',
                    minHeight: '60px',
                    py: '8px'
                  })}
                >
                  <input
                    type="checkbox"
                    checked={on}
                    disabled={!on && enough}
                    onChange={() =>
                      setPicked(on ? picked.filter((entry) => entry !== task) : [...picked, task])
                    }
                    className={css({ width: '24px', height: '24px', accentColor: 'var(--ink)' })}
                  />
                  <span>
                    <b lang={taskName(task).lang}>{taskName(task).name}</b>{' '}
                    <span lang={taskName(task).alsoLang} className={dim}>
                      {taskName(task).also}
                    </span>
                    <br />
                    {wanted(task, true)}{' '}
                    {task.note && (
                      <span lang="en">
                        <Words>{task.note}</Words>
                      </span>
                    )}
                  </span>
                </label>
              </li>
            );
          })}
      </ul>
      <button
        className={cx(press({ main: true }), css({ width: '100%' }))}
        disabled={!enough}
        style={{ opacity: enough ? 1 : 0.5 }}
        onClick={() => setBegun(true)}
      >
        {t('skills.begin')}
      </button>
    </Page>
  );
};

const Mock = ({
  hobby,
  exam,
  grade,
  full
}: {
  hobby: Hobby;
  exam: Exam;
  grade: Grade;
  full: Grade;
}) => {
  const [steps, setSteps] = useState<Taken[]>([]);
  const [over, setOver] = useState(false);
  const [began, setBegan] = useState(() => performance.now());
  const [clock, setClock] = useState(0);
  const [late, setLate] = useState<Run['late']>();
  const saved = useRef<string>(undefined);
  const played = stateOf(grade, steps);
  const state: State =
    over && !played.result
      ? { ...played, result: 'failed', per: [...played.per, played.landed] }
      : played;
  const task = grade.tasks[state.task];
  const back = href(hobby.id, 'exam', exam.id, grade.id);

  useEffect(() => {
    if (!state.result || saved.current) return;
    saved.current = addMock(hobby.id, {
      exam: exam.id,
      grade: grade.id,
      day: dayOf(),
      passed: state.result === 'passed',
      landed: state.per,
      ...(state.result === 'failed' ? { at: full.tasks.indexOf(grade.tasks[state.task]) } : {})
    });
  }, [state, hobby.id, exam.id, grade, full]);
  useEffect(() => {
    if (!('wakeLock' in navigator)) return;
    let lock: WakeLockSentinel | undefined;
    void navigator.wakeLock.request('screen').then(
      (held) => {
        lock = held;
      },
      () => undefined
    );
    return () => void lock?.release();
  }, []);

  const allowed = grade.minutes && grade.minutes * 60;
  const ended = !!state.result;
  useEffect(() => {
    if (!allowed || ended) return;
    const timer = setInterval(() => {
      const gone = (performance.now() - began) / 1000;
      setClock(gone);
      if (gone >= allowed) setOver(true);
    }, 250);
    return () => clearInterval(timer);
  }, [allowed, began, ended]);

  /** The timer may be late, for example after the phone was asleep. */
  const inTime = () => {
    const late = !!allowed && (performance.now() - began) / 1000 >= allowed;
    if (late) setOver(true);
    return !late;
  };

  const step = (landed: boolean) => {
    if (!inTime()) return;
    const takeBack =
      task.kind === 'tries' && task.skill ? addTry(hobby.id, task.skill, landed) : undefined;
    setLate(undefined);
    setSteps([...steps, { landed, takeBack }]);
  };
  const write = (value: number, perMinute?: number) => {
    const skill = taskId(exam, grade, task);
    return { skill, id: addResult(hobby.id, skill, value, perMinute) };
  };
  const score = (value: number) => {
    if (inTime() && task.kind === 'score')
      setSteps([...steps, { landed: reaches(task, value), result: write(value) }]);
  };
  const run = ({ landed, seconds, late: slow }: Run) => {
    if (!inTime()) return;
    const result =
      !landed || !seconds
        ? undefined
        : task.kind === 'count'
          ? write(task.count, (task.count / seconds) * 60)
          : task.kind === 'clock'
            ? write(Math.round(seconds * 10) / 10)
            : undefined;
    setLate(slow);
    setSteps([...steps, { landed, result }]);
  };
  const undo = () => {
    const { result, takeBack } = steps.at(-1)!;
    takeBack?.();
    if (result) dropResult(hobby.id, result.skill, result.id);
    if (saved.current) dropMock(hobby.id, saved.current);
    saved.current = undefined;
    setLate(undefined);
    setSteps(steps.slice(0, -1));
  };
  const again = () => {
    saved.current = undefined;
    setSteps([]);
    setLate(undefined);
    setOver(false);
    setBegan(performance.now());
    setClock(0);
  };
  const slow = late && (
    <p role="status" className={css({ my: '10px', fontWeight: 800 })}>
      {t('skills.too-slow', late)}
    </p>
  );

  if (state.result) {
    return (
      <Page
        head={
          <Title>
            <h1 className={cx(title, css({ fontSize: '34px!' }))} role="status">
              {state.result === 'passed' ? t('skills.mock-passed') : t('skills.mock-failed')}
            </h1>
            <p className={css({ mt: '4px', fontSize: '19px', fontWeight: 800 })}>
              <span lang="en">
                <Words>{exam.short}</Words>
              </span>{' '}
              <span lang="ja">{grade.name}</span>
            </p>
          </Title>
        }
      >
        {state.result === 'failed' && (
          <p>
            {over && `${t('skills.time-up')} `}
            {t('skills.mock-ended', { task: taskName(task).name })}
          </p>
        )}
        {slow}
        <ol className={css({ my: '18px' })}>
          {grade.tasks.map(
            (entry, index) =>
              index < state.per.length && (
                <li
                  key={index}
                  className={css({
                    display: 'flex',
                    gap: '12px',
                    justifyContent: 'space-between',
                    borderTop: '1px solid var(--rule)',
                    py: '8px'
                  })}
                >
                  <b lang={taskName(entry).lang}>{taskName(entry).name}</b>
                  <span>
                    {entry.kind === 'tries'
                      ? t('skills.needed', { landed: state.per[index], need: entry.need })
                      : state.per[index]
                        ? t('skills.landed')
                        : t('skills.missed')}
                  </span>
                </li>
              )
          )}
        </ol>
        {!over && steps.length > 0 && (
          <button className={inked} onClick={undo}>
            {t('skills.take-back')}
          </button>
        )}
        <p className={dim}>{t('skills.mock-note', { by: exam.by })}</p>
        <div className={cx(pair, css({ mt: '18px' }))}>
          <button className={press()} onClick={again}>
            {t('skills.again')}
          </button>
          <a {...link(back)} className={press({ main: true })}>
            <span lang="ja">
              {exam.short} {grade.name}
            </span>
          </a>
        </div>
        {state.result === 'failed' && task.skill && (
          <a {...link(href(hobby.id, task.skill))} lang={taskName(task).lang} className={inked}>
            {taskName(task).name}
          </a>
        )}
      </Page>
    );
  }
  const others = grade.tasks.length;
  const left = allowed ? allowed - clock : Infinity;
  const warning = [10, 60].find((seconds) => left <= seconds && allowed! > seconds);
  return (
    <Page
      head={
        <Title
          back={
            <div
              className={css({
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              })}
            >
              <Back to={back}>{t('skills.stop')}</Back>
              <span className={css({ fontWeight: 800 })}>
                {t('skills.mock')},{' '}
                <span lang="ja">
                  {exam.short} {grade.name}
                </span>
              </span>
            </div>
          }
        >
          <p
            className={css({
              display: 'flex',
              justifyContent: 'space-between',
              mb: '6px',
              fontWeight: 800
            })}
          >
            <span>{t('skills.task-of', { n: state.task + 1, all: others })}</span>
            {allowed && (
              <span role="timer" className={css({ fontVariantNumeric: 'tabular-nums' })}>
                {t('skills.time-left', {
                  time: `${Math.floor(Math.max(0, allowed - clock) / 60)}:${String(Math.floor(Math.max(0, allowed - clock) % 60)).padStart(2, '0')}`
                })}
              </span>
            )}
          </p>
          <h1 className={cx(title, css({ fontSize: '38px!' }))} lang={taskName(task).lang}>
            {taskName(task).name}
          </h1>
          <p lang={taskName(task).alsoLang} className={css({ fontSize: '19px' })}>
            {taskName(task).also}
          </p>
        </Title>
      }
    >
      <p role="status" className={css({ srOnly: true })}>
        {warning && t('skills.time-left', { time: warning === 60 ? '1:00' : '0:10' })}
      </p>
      <p className={css({ mt: '6px', fontSize: '17px' })}>{wanted(task, !!grade.misses)}</p>
      {task.note && (
        <p lang="en" className={dim}>
          <Words>{task.note}</Words>
        </p>
      )}
      {task.kind === 'tries' && !grade.misses && (
        <div aria-live="polite" className={css({ my: '18px' })}>
          <p className={css({ fontSize: '26px', fontWeight: 800 })}>
            {t('skills.needed', { landed: state.landed, need: state.need })}
          </p>
          <p>{t('skills.left', { left: state.left })}</p>
          <div
            className={css({ display: 'flex', gap: '8px', mt: '10px', flexWrap: 'wrap' })}
            aria-hidden
          >
            {Array.from({ length: task.tries }, (_, index) => {
              const used = steps.slice(steps.length - state.landed - state.missed)[index];
              return (
                <span
                  key={index}
                  className={css({
                    display: 'grid',
                    border: '2px solid currentColor',
                    borderRadius: '50%',
                    width: '26px',
                    height: '26px',
                    fontSize: '15px',
                    fontWeight: 800,
                    lineHeight: '1',
                    placeItems: 'center'
                  })}
                  style={{
                    background: used?.landed ? 'var(--stamp)' : undefined,
                    borderStyle: used ? undefined : 'dashed'
                  }}
                >
                  {used && !used.landed ? '×' : ''}
                </span>
              );
            })}
          </div>
        </div>
      )}
      {task.kind === 'run' && (
        <p
          lang="en"
          className={css({
            my: '14px',
            fontSize: '30px',
            fontWeight: 800,
            lineHeight: '1.4',
            wordSpacing: '.3em'
          })}
        >
          {task.run.join(' ')}
        </p>
      )}
      {grade.misses && (
        <p className={css({ my: '10px', fontWeight: 800 })}>
          {t('skills.misses-so-far', {
            done: steps.filter(({ landed }) => !landed).length,
            count: grade.misses
          })}
        </p>
      )}
      {task.kind === 'clock' && task.run.length > 1 && (
        <ol
          lang="en"
          className={css({
            my: '12px',
            pl: '1.4em',
            fontSize: '17px',
            fontWeight: 800,
            listStyle: 'decimal'
          })}
        >
          {task.run.map((entry) => (
            <li key={entry}>{entry}</li>
          ))}
        </ol>
      )}
      {slow}
      <div className={css({ mt: '18px' })}>
        {task.kind === 'count' || task.kind === 'clock' ? (
          <Clock key={steps.length} task={task} onDone={run} />
        ) : task.kind === 'score' ? (
          <Score key={steps.length} task={task} onDone={score} />
        ) : (
          <div className={pair}>
            <button className={cx(press(), big)} onClick={() => step(false)}>
              {t('skills.missed')}
            </button>
            <button className={cx(press({ main: true }), big)} onClick={() => step(true)}>
              {t('skills.landed')}
            </button>
          </div>
        )}
      </div>
      <button
        className={inked}
        style={{ visibility: steps.length ? undefined : 'hidden' }}
        onClick={undo}
      >
        {t('skills.take-back')}
      </button>
    </Page>
  );
};
