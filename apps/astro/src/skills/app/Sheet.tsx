import { useEffect, useRef, useState } from 'react';
import { css, cva, cx } from 'styled-system/css';
import type { Hobby, Skill, Source } from '../data/types';
import { figureOf, isWide } from '../figures';
import { place, t } from './place';
import { Player, videoOf } from './Player';
import { setMarks, unlearnedBefore, type Mark, type Marks } from './progress';
import { go, href, link } from './route';

const panel = css({
  display: 'flex',
  zIndex: 5,
  position: 'fixed',
  left: 0,
  right: 0,
  bottom: 0,
  flexDirection: 'column',
  maxHeight: '66dvh',
  color: 'var(--ink)',
  fontFamily: 'var(--text)',
  bg: 'var(--paper)',
  boxShadow: '0 -8px 40px rgb(0 0 0 / .28)',
  _short: { top: 'calc(var(--above, 0px) + 8px)', right: '8px', bottom: '8px' },
  animation: 'rise .32s cubic-bezier(.2,.9,.3,1)',
  _wide: {
    top: 'calc(var(--above, 0px) + 20px)',
    left: 'auto',
    right: '20px',
    bottom: '20px',
    width: '400px',
    maxHeight: 'none'
  }
});
const scroll = css({
  flex: '1',
  px: '20px',
  pb: '16px',
  overscrollBehavior: 'contain',
  overflowY: 'auto'
});
const title = css({
  fontFamily: 'var(--display)',
  fontSize: '26px',
  fontWeight: 800,
  lineHeight: '1.15',
  '&&': { outline: 'none' }
});
const heading = css({ mt: '18px', mb: '6px', fontSize: '15px', fontWeight: 800 });
const button = cva({
  base: {
    cursor: 'pointer',
    flex: '1',
    border: '1px solid var(--ink)',
    minHeight: '52px',
    color: 'var(--ink)',
    fontFamily: 'var(--text)',
    fontSize: '17px',
    fontWeight: 800,
    bg: 'var(--soft)',
    transition: 'transform .12s',
    _active: { transform: 'scale(.96)' }
  },
  variants: { on: { true: { color: 'var(--on-accent)', bg: 'var(--accent)' } } }
});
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
    <span lang="en">{name}</span>
  ) : (
    <a
      href={url}
      lang="en"
      target="_blank"
      rel="noreferrer"
      className={css({ textDecoration: 'underline' })}
    >
      {name}
    </a>
  );

export const Sheet = ({ hobby, skill, marks }: { hobby: Hobby; skill: Skill; marks: Marks }) => {
  const body = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLHeadingElement>(null);
  const drag = useRef<number | null>(null);
  const root = useRef<HTMLElement>(null);
  const [asked, setAsked] = useState<string>();
  const mark = marks[skill.id];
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
  const close = () => go(href(hobby.id));

  useEffect(() => {
    body.current!.scrollTop = 0;
    head.current!.focus({ preventScroll: true });
  }, [skill.id]);
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });

  const toggle = (value: Mark) => {
    setMarks(hobby.id, { [skill.id]: mark === value ? undefined : value });
    setAsked(value === 'learned' && mark !== value && before.length ? skill.id : undefined);
  };

  return (
    <section ref={root} className={panel} aria-label={skill.name}>
      <header
        className={css({
          display: 'flex',
          gap: '12px',
          alignItems: 'flex-start',
          px: '20px',
          pt: '18px',
          pb: '10px',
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
        <div className={css({ flex: '1', minWidth: 0 })}>
          <h2 ref={head} tabIndex={-1} lang="en" className={title}>
            {skill.name}
          </h2>
          {skill.ja && (
            <p lang="ja" className={small}>
              {skill.ja}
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
        <div className={css({ display: 'flex', gap: '14px', alignItems: 'center' })}>
          <p lang="en" className={css({ flex: '1', fontSize: '17px', fontWeight: 500 })}>
            {skill.what}
          </p>
          {beside && <div className={css({ flexShrink: 0, width: '150px' })}>{figure}</div>}
        </div>
        {video ? (
          <div className={css({ mt: '12px' })}>
            <Player key={skill.id} tutorial={skill.tutorial}>
              {figure && !beside && <div className={css({ mb: '12px' })}>{figure}</div>}
            </Player>
          </div>
        ) : (
          figure && !beside && <div className={css({ mt: '10px' })}>{figure}</div>
        )}
        <ol
          lang="en"
          className={css({
            display: 'grid',
            gap: '8px',
            mt: '12px',
            fontSize: '16px',
            fontWeight: 500
          })}
        >
          {skill.steps.map((step, index) => (
            <li
              key={step}
              className={css({ display: 'grid', gridTemplateColumns: '22px minmax(0, 1fr)' })}
            >
              <b>{index + 1}</b>
              <span>{step}</span>
            </li>
          ))}
        </ol>
        <h3 className={heading}>{t('skills.wrong')}</h3>
        {skill.wrong.map(([problem, fix]) => (
          <p key={problem} lang="en" className={css({ mb: '6px', fontSize: '15px' })}>
            <b>{problem}.</b> {fix}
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
              <circle cx="17" cy="17" r="17" fill="var(--accent)" />
              <path d="M10 11h14v3H10zM10 16h14v3H10zM10 21h9v3h-9z" fill="var(--on-accent)" />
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
                {skill.tutorial.lang === 'ja'
                  ? t('skills.in-japanese', { by: skill.tutorial.by })
                  : skill.tutorial.by}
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
              <circle cx="17" cy="17" r="17" fill="var(--accent)" />
              <path
                d="M10 17.5l5 5 9.5-11"
                fill="none"
                stroke="var(--on-accent)"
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
            <h3 className={heading}>{t('skills.learn-first')}</h3>
            {Object.keys(skill.needs).map((id) => (
              <a key={id} {...link(href(hobby.id, id))} className={jump}>
                <span lang="en">{name(id).name}</span>
                {marks[id] === 'learned' && ' ✓'}
              </a>
            ))}
          </>
        )}
        {opens.length > 0 && (
          <>
            <h3 className={heading}>{t('skills.opens')}</h3>
            {listed.map((entry) => (
              <a key={entry.id} {...link(href(hobby.id, entry.id))} lang="en" className={jump}>
                {entry.name}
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
        {place.words.english && (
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
            {t('skills.level-basis', {
              level: hobby.stages[skill.stage].name,
              basis: hobby.stages[skill.stage].basis
            })}
          </p>
          {!skill.levels.length && <p>{t('skills.level-own')}</p>}
          {skill.goal && <p>{t('skills.pass-mark', { mark: skill.goal[0] })}</p>}
          {skill.levels.map(([source, place]) => (
            <p key={source}>
              <SourceName {...hobby.sources[source]} />: {place}
            </p>
          ))}
          {Object.entries(skill.needs).map(([need, origin]) => (
            <p key={need}>
              {t('skills.before', {
                skill: name(need).name,
                why:
                  origin === 'own'
                    ? t('skills.own')
                    : origin === 'tutorial'
                      ? t('skills.tutorial-says')
                      : hobby.sources[origin].title
              })}
            </p>
          ))}
          {!!skill.read?.length && (
            <p>
              {t('skills.also-read')}:{' '}
              {skill.read.map((source, index) => (
                <span key={source}>
                  {index > 0 && ', '}
                  <SourceName {...hobby.sources[source]} />
                </span>
              ))}
            </p>
          )}
        </details>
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
        <div className={css({ display: 'flex', gap: '10px' })}>
          <button
            className={button({ on: mark === 'learning' })}
            aria-pressed={mark === 'learning'}
            onClick={() => toggle('learning')}
          >
            {t('skills.learning')}
          </button>
          <button
            className={button({ on: mark === 'learned' })}
            aria-pressed={mark === 'learned'}
            onClick={() => toggle('learned')}
          >
            {t('skills.learned')}
          </button>
        </div>
      </footer>
    </section>
  );
};
