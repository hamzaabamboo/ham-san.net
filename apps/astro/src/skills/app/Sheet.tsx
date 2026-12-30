import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { css, cx } from 'styled-system/css';
import { ownSwipes } from '~/utils/own-swipes';
import { textsOf } from '../data/texts';
import type { Hobby, Skill, Source } from '../data/types';
import { figureOf, isWide } from '../figures';
import { alsoOf, gradeOf, joint, place, t } from './place';
import { grain, press } from './parts';
import { LogPanel } from './LogPanel';
import { Player, speed, videoOf } from './Player';
import { setMarks, unlearnedBefore, type Mark, type Marks } from './progress';
import { go, href, link } from './route';
import { Steps } from './Steps';
import { examsOf } from '../exams';
import { dayOf, useLog } from '../log/log';
import { triesOn } from '../log/read';
import { isWide as isBeside } from '../tree/theme';
import { stop, Words } from './Words';

const panel = css({
  display: 'flex',
  zIndex: 5,
  position: 'fixed',
  top: 'calc(var(--above, 0px) + 10px)',
  left: 0,
  right: 0,
  bottom: 0,
  flexDirection: 'column',
  borderTop: '4px solid',
  color: 'var(--ink)',
  fontFamily: 'var(--text)',
  bg: 'var(--sky)',
  borderImage: 'var(--dots) 8 16 round',
  animation: 'rise .32s cubic-bezier(.2,.9,.3,1)',
  _short: { top: 'calc(var(--above, 0px) + 8px)', right: '8px', bottom: '8px' },
  _wide: {
    top: 'calc(var(--above, 0px) + 20px)',
    left: 'auto',
    right: '20px',
    bottom: '20px',
    width: '400px'
  },
  '--ticket': 'var(--cream)',
  '--dim': 'var(--ink)',
  '--rule': 'color-mix(in srgb, var(--ink) 30%, transparent)'
});
const scroll = css({
  flex: '1',
  px: '20px',
  pb: '16px',
  textWrap: 'pretty',
  overscrollBehavior: 'contain',
  overflowY: 'auto',
  '& :lang(ja)': { wordBreak: 'auto-phrase' }
});
const title = css({
  fontFamily: 'var(--display)',
  fontSize: '31px',
  fontWeight: 800,
  letterSpacing: '-.045em',
  lineHeight: '1.05',
  '&&': { outline: 'none', boxShadow: 'none' }
});
const heading = css({ mt: '18px', mb: '6px', fontSize: '15px', fontWeight: 800 });
const jump = css({
  display: 'inline-flex',
  alignItems: 'center',
  minHeight: '44px',
  mr: '16px',
  textDecoration: 'underline',
  fontSize: '15px',
  fontWeight: 800,
  textDecorationThickness: '2px',
  textUnderlineOffset: '4px'
});
const small = css({ color: 'var(--dim)', fontSize: '14px' });

const SourceName = ({ title: name, url, bare }: Source) =>
  bare ? (
    <span lang="en">
      <Words>{name}</Words>
    </span>
  ) : (
    <a
      href={url}
      lang="en"
      target="_blank"
      rel="noreferrer"
      className={css({ textDecoration: 'underline' })}
    >
      <Words>{name}</Words>
    </a>
  );

/** While the sheet covers the page, nothing behind it can be reached. The bar of the site above it stays free. */
const useCover = (sheet: RefObject<HTMLElement | null>) =>
  useLayoutEffect(() => {
    const shut = new Set<Element>();
    const free = () => {
      shut.forEach((part) => part.removeAttribute('inert'));
      shut.clear();
    };
    const cover = () => {
      free();
      if (isBeside()) return;
      const close = (part: Element) => {
        if (part.hasAttribute('inert') || part.hasAttribute('data-over')) return;
        part.setAttribute('inert', '');
        shut.add(part);
      };
      for (
        let part: Element = sheet.current!;
        part !== document.body && part.parentElement;
        part = part.parentElement
      ) {
        if (part.matches('main')) {
          for (let next = part.nextElementSibling; next; next = next.nextElementSibling)
            close(next);
          break;
        }
        for (const other of part.parentElement.children) if (other !== part) close(other);
      }
    };
    cover();
    addEventListener('resize', cover);
    return () => {
      removeEventListener('resize', cover);
      free();
    };
  }, [sheet]);

export const Sheet = ({ hobby, skill, marks }: { hobby: Hobby; skill: Skill; marks: Marks }) => {
  const body = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLHeadingElement>(null);
  const drag = useRef<number | null>(null);
  const grip = useRef<HTMLElement>(null);
  const root = useRef<HTMLElement>(null);
  useCover(root);
  useEffect(() => {
    const life = new AbortController();
    ownSwipes(grip.current!, life.signal);
    return () => life.abort();
  }, []);
  const [asked, setAsked] = useState<string>();
  const [logging, setLogging] = useState(false);
  const [moment, setMoment] = useState<[number, number]>();
  const entry = useLog(hobby.id).skills[skill.id];
  const mark = marks[skill.id];
  const texts = textsOf(skill);
  const also = alsoOf(skill);
  const inExams = examsOf(hobby.id).flatMap((exam) =>
    exam.grades
      .filter((grade) => grade.tasks.some((task) => task.skill === skill.id))
      .map((grade) => ({ exam, grade }))
  );
  const before = unlearnedBefore(hobby, skill, marks);
  const name = (id: string) => hobby.skills.find((entry) => entry.id === id)!;
  const opens = hobby.skills
    .filter((entry) => skill.id in entry.needs)
    .sort((a, b) => a.stage - b.stage);
  const [allOf, setAllOf] = useState<string>();
  const listed = allOf === skill.id || opens.length <= 4 ? opens : opens.slice(0, 3);
  const figure = figureOf(hobby.id, skill.id);
  const video = videoOf(skill.tutorial);
  const beside = figure && !isWide(hobby.id);
  /** Slots, flight paths and boards say more than the video. */
  const stays = hobby.id !== 'kendama';
  const close = () => go(href(hobby.id));

  useEffect(() => {
    setLogging(false);
    setMoment(undefined);
    head.current!.focus({ preventScroll: true });
  }, [skill.id]);
  useEffect(() => {
    body.current!.scrollTop = 0;
  }, [skill.id, logging]);
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });

  const [today, tried] = triesOn(entry, dayOf());
  const logButton = (
    <button className={speed} data-log onClick={() => setLogging(true)}>
      {t('skills.log')}
      {tried > 0 && ` ${today}/${tried}`}
    </button>
  );

  const toggle = (value: Mark) => {
    setMarks(hobby.id, { [skill.id]: mark === value ? undefined : value });
    setAsked(value === 'learned' && mark !== value && before.length ? skill.id : undefined);
  };

  return (
    <section ref={root} className={cx(panel, grain)} aria-label={skill.name}>
      <header
        ref={grip}
        className={css({
          display: 'flex',
          gap: '12px',
          alignItems: 'flex-start',
          px: '20px',
          pt: '14px',
          pb: '8px',
          touchAction: 'none',
          _short: { pt: '10px', pb: '4px' }
        })}
        onPointerDown={(event) => {
          if ((event.target as Element).closest('a')) return;
          drag.current = event.clientY;
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (drag.current !== null)
            root.current!.style.transform = `translateY(${Math.max(0, event.clientY - drag.current)}px)`;
        }}
        onPointerUp={(event) => {
          if (drag.current === null) return;
          const far = event.clientY - drag.current > 90;
          drag.current = null;
          root.current!.style.transform = '';
          if (far) close();
        }}
      >
        <div
          className={css({
            display: 'flex',
            flex: '1',
            alignItems: 'baseline',
            columnGap: '10px',
            minWidth: 0,
            flexWrap: 'wrap'
          })}
        >
          <h1 ref={head} tabIndex={-1} lang={skill.called ?? 'en'} className={title}>
            <Words>{skill.name}</Words>
          </h1>
          {also && (
            <p lang={also.lang} className={small}>
              {also.text}
            </p>
          )}
        </div>
        <a
          {...link(href(hobby.id))}
          aria-label={t('skills.close')}
          className={css({
            display: 'grid',
            width: '44px',
            height: '44px',
            mr: '-10px',
            mt: '-8px',
            placeItems: 'center'
          })}
        >
          <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden>
            <path
              d="M4 4l14 14M18 4L4 18"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>
        </a>
      </header>
      <div ref={body} className={scroll}>
        {logging && (
          <LogPanel
            key={skill.id}
            hobby={hobby}
            skill={skill}
            onBack={() => {
              setLogging(false);
              requestAnimationFrame(() =>
                root.current
                  ?.querySelector<HTMLElement>('[data-log]')
                  ?.focus({ preventScroll: true })
              );
            }}
          />
        )}
        <div hidden={logging}>
          {video && !logging && (
            <Player
              key={skill.id}
              tutorial={moment ? { ...skill.tutorial, show: moment } : skill.tutorial}
              beside={logButton}
            >
              {figure && !stays && <div className={css({ mb: '10px' })}>{figure}</div>}
            </Player>
          )}
          {!video && <div className={css({ display: 'flex' })}>{logButton}</div>}
          <Steps skill={skill} onPhase={video && !skill.tutorial.only ? setMoment : undefined} />
          {figure && (stays || !video) && (
            <div className={css({ maxWidth: beside ? '240px' : undefined, mt: '14px' })}>
              {figure}
            </div>
          )}
          <p lang={texts.lang} className={css({ mt: '14px', fontSize: '16px' })}>
            <Words>{texts.what}</Words>
          </p>
          <h2 className={heading}>{t('skills.wrong')}</h2>
          {texts.wrong.map(([problem, fix]) => (
            <p key={problem} lang={texts.lang} className={css({ mb: '6px', fontSize: '15px' })}>
              <b>
                <Words>{problem}</Words>
                {stop(texts.lang)}
              </b>{' '}
              <Words>{fix}</Words>
            </p>
          ))}
          {!video && (
            <a
              href={skill.tutorial.url}
              target="_blank"
              rel="noreferrer"
              className={css({
                display: 'flex',
                gap: '12px',
                alignItems: 'center',
                minHeight: '48px',
                mt: '14px',
                fontSize: '16px',
                fontWeight: 800
              })}
            >
              <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden>
                <circle cx="17" cy="17" r="17" fill="var(--band)" />
                <path d="M10 11h14v3H10zM10 16h14v3H10zM10 21h9v3h-9z" fill="var(--ink)" />
              </svg>
              <span>
                {t('skills.read')}
                <span
                  className={css({
                    display: 'block',
                    color: 'var(--dim)',
                    fontSize: '14px',
                    fontWeight: 500
                  })}
                >
                  <Words>
                    {skill.tutorial.lang === 'ja'
                      ? t('skills.in-japanese', { by: skill.tutorial.by })
                      : skill.tutorial.by}
                  </Words>
                </span>
              </span>
            </a>
          )}
          {skill.practice && (
            <a
              href={skill.practice.url}
              target="_blank"
              rel="noreferrer"
              className={css({
                display: 'flex',
                gap: '12px',
                alignItems: 'center',
                minHeight: '48px',
                mt: '6px',
                fontSize: '16px',
                fontWeight: 800
              })}
            >
              <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden>
                <circle cx="17" cy="17" r="17" fill="var(--band)" />
                <path
                  d="M10 17.5l5 5 9.5-11"
                  fill="none"
                  stroke="var(--ink)"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>
                {t('skills.practise')}
                <span
                  className={css({
                    display: 'block',
                    color: 'var(--dim)',
                    fontSize: '14px',
                    fontWeight: 500
                  })}
                >
                  {skill.practice.label}
                </span>
              </span>
            </a>
          )}
          {Object.keys(skill.needs).length > 0 && (
            <>
              <h2 className={heading}>{t('skills.learn-first')}</h2>
              {Object.keys(skill.needs).map((id) => (
                <a key={id} {...link(href(hobby.id, id))} className={jump}>
                  <span lang={name(id).called ?? 'en'}>
                    <Words>{name(id).name}</Words>
                  </span>
                  {marks[id] === 'learned' && ' ✓'}
                </a>
              ))}
            </>
          )}
          {inExams.length > 0 && (
            <>
              <h2 className={heading}>{t('skills.for-grade')}</h2>
              {inExams.map(({ exam, grade }) => (
                <a
                  key={exam.id + grade.id}
                  {...link(href(hobby.id, 'exam', exam.id, grade.id))}
                  className={jump}
                >
                  <Words>{gradeOf(exam, grade)}</Words>
                </a>
              ))}
            </>
          )}
          {opens.length > 0 && (
            <>
              <h2 className={heading}>{t('skills.opens')}</h2>
              {listed.map((entry) => (
                <a
                  key={entry.id}
                  {...link(href(hobby.id, entry.id))}
                  lang={entry.called ?? 'en'}
                  className={jump}
                >
                  <Words>{entry.name}</Words>
                </a>
              ))}
              {listed.length < opens.length && (
                <button
                  className={cx(jump, css({ cursor: 'pointer', color: 'var(--dim)' }))}
                  onClick={() => setAllOf(skill.id)}
                >
                  {t('skills.more', { count: opens.length - listed.length })}
                </button>
              )}
            </>
          )}
          {place.words.english && texts.lang !== place.lang && (
            <p className={css({ mt: '14px', color: 'var(--dim)', fontSize: '14px' })}>
              {t('skills.english')}
            </p>
          )}
          <details className={css({ mt: '14px', color: 'var(--dim)', fontSize: '14px' })}>
            <summary
              className={css({
                cursor: 'pointer',
                display: 'flex',
                gap: '8px',
                alignItems: 'center',
                minHeight: '44px',
                fontWeight: 800
              })}
            >
              {t('skills.levels')}
              <svg
                className={css({ '[open] &': { transform: 'rotate(180deg)' } })}
                width="12"
                height="12"
                viewBox="0 0 12 12"
                aria-hidden
              >
                <path
                  d="M2 4l4 4 4-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </summary>
            <p>
              <Words>
                {t('skills.level-basis', {
                  level: hobby.stages[skill.stage].name,
                  basis: hobby.stages[skill.stage].basis
                })}
              </Words>
            </p>
            {!skill.levels.length && <p>{t('skills.level-own')}</p>}
            {texts.goal && (
              <p>
                <Words>{t('skills.pass-mark', { mark: texts.goal })}</Words>
              </p>
            )}
            {skill.levels.map(([source, place]) => (
              <p key={source}>
                <SourceName {...hobby.sources[source]} />: <Words>{place}</Words>
              </p>
            ))}
            {Object.entries(skill.needs).map(([need, origin]) => (
              <p key={need}>
                <Words>
                  {t('skills.before', {
                    skill: name(need).name,
                    why:
                      origin === 'own'
                        ? t('skills.own')
                        : origin === 'tutorial'
                          ? t('skills.tutorial-says')
                          : hobby.sources[origin].title
                  })}
                </Words>
              </p>
            ))}
            {!!skill.read?.length && (
              <p>
                {t('skills.also-read')}
                {joint(':')}
                {skill.read.map((source, index) => (
                  <span key={source}>
                    {index > 0 && joint(',')}
                    <SourceName {...hobby.sources[source]} />
                  </span>
                ))}
              </p>
            )}
          </details>
        </div>
      </div>
      <footer
        className={css({
          px: '16px',
          pt: '10px',
          pb: 'max(14px, env(safe-area-inset-bottom))',
          _short: { pt: '6px', pb: '8px' }
        })}
      >
        {asked === skill.id && before.length > 0 && (
          <button
            className={css({
              cursor: 'pointer',
              width: '100%',
              minHeight: '44px',
              textDecoration: 'underline',
              fontFamily: 'var(--text)',
              fontSize: '15px',
              fontWeight: 800,
              textUnderlineOffset: '4px'
            })}
            onClick={() => {
              setMarks(hobby.id, Object.fromEntries(before.map((id) => [id, 'learned' as const])));
              setAsked(undefined);
            }}
          >
            {t('skills.mark-before', { count: before.length })}
          </button>
        )}
        <div
          className={css({
            display: 'grid',
            gap: '8px',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))'
          })}
        >
          <button
            className={press({ main: mark === 'learning' })}
            aria-pressed={mark === 'learning'}
            onClick={() => toggle('learning')}
          >
            {t('skills.learning')}
          </button>
          <button
            className={press({ main: mark === 'learned' })}
            aria-pressed={mark === 'learned'}
            onClick={() => toggle('learned')}
          >
            {mark === 'learned' ? t('skills.stamped') : t('skills.stamp-it')}
          </button>
        </div>
      </footer>
    </section>
  );
};
