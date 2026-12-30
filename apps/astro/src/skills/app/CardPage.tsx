import { useEffect, useMemo, useRef, useState } from 'react';
import { css, cx } from 'styled-system/css';
import type { Hobby, Skill } from '../data/types';
import { Icon, stateOf } from '../icon/Icon';
import { numberOf, onCard } from '../icon/number';
import { isDrawn } from '../icon/objects';
import { theme } from '../tree/theme';
import { box } from '../log/box';
import { HobbyHead } from './HobbyHead';
import { Links } from './Links';
import { grain, grainOf, press } from './parts';
import { joint, t } from './place';
import { isReady, nextSkills, useMarks } from './progress';
import { go, href, link } from './route';
import { Sheet } from './Sheet';
import { spoken } from './spoken';
import { Words } from './Words';

const KEY = 'skill-tree:stamps';
/** So many names of what a trick opens fit on the panel. */
const NAMED = 2;
const level = css({
  borderBottom: '4px solid',
  px: '14px',
  pt: '10px',
  pb: '14px',
  bg: 'var(--ground)',
  borderImage: 'var(--dots) 8 16 round',
  _even: { '--ground': 'var(--pale)' },
  _odd: { '--ground': 'var(--cream)' },
  '& > *': {
    position: 'relative',
    right: 'var(--aside, 0px)',
    maxWidth: 'var(--column, 760px)',
    mx: 'auto'
  }
});

/** The lines stop at the words. */
const behind = css({
  '[data-lines] &': { bg: 'var(--ground)', boxShadow: '0 0 0 4px var(--ground)' }
});

const Stamp = ({
  hobby,
  skill,
  state,
  size,
  names,
  touched,
  quiet,
  fresh,
  label,
  number,
  onTouch
}: {
  label: string;
  number?: number;
  hobby: string;
  skill: Skill;
  state: ReturnType<typeof stateOf>;
  size: number;
  names: boolean;
  touched: boolean;
  quiet: boolean;
  fresh: boolean;
  onTouch: () => void;
}) => (
  <a
    {...link(href(hobby, skill.id))}
    onClick={(event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.button) return;
      event.preventDefault();
      onTouch();
    }}
    data-stamp={skill.id}
    aria-current={touched || undefined}
    className={css({
      display: 'flex',
      zIndex: 2,
      position: 'relative',
      flexDirection: 'column',
      alignItems: 'center',
      transition: 'transform .16s',
      _active: { transform: 'scale(.94)' }
    })}
    aria-label={label}
  >
    <span
      className={css({ borderRadius: '50%' })}
      style={{ boxShadow: touched ? '0 0 0 4px var(--ink)' : undefined }}
    >
      <Icon
        hobby={hobby}
        skill={skill.id}
        number={number}
        state={state}
        size={size}
        fresh={fresh}
        back={quiet}
      />
    </span>
    {names && (
      <span
        lang={skill.called ?? 'en'}
        className={css({
          mt: '6px',
          textWrap: 'balance',
          fontSize: '13.5px',
          fontWeight: 700,
          lineHeight: '1.12',
          textAlign: 'center',
          '[data-lines] &': { bg: 'var(--ground)' },
          '&[data-back]': { color: 'color-mix(in srgb, var(--ink) 66%, var(--ground))' }
        })}
        data-back={quiet || undefined}
      >
        <Words>{skill.name}</Words>
      </span>
    )}
  </a>
);

/** The first view of a hobby: a card with one row for each level and a place for the stamp of every trick. */
export const CardPage = ({ hobby, open }: { hobby: Hobby; open?: string }) => {
  const marks = useMarks(hobby.id);
  const drawn = isDrawn(hobby.id, hobby.skills);
  const [wanted, setWanted] = useState(() => box.get(KEY) === 'large');
  const large = wanted || !drawn;
  const [touched, setTouched] = useState<string>();
  const last = useRef<string>(undefined);
  const before = useRef(marks);
  const fresh = hobby.skills.find(
    ({ id }) => marks[id] === 'learned' && before.current[id] !== 'learned'
  )?.id;
  useEffect(() => {
    const wait = setTimeout(() => {
      before.current = marks;
    }, 600);
    return () => clearTimeout(wait);
  }, [marks]);
  const shown = touched ?? open;
  const needs = useMemo(
    () => Object.keys(hobby.skills.find(({ id }) => id === shown)?.needs ?? {}),
    [hobby, shown]
  );
  const opens = useMemo(
    () => (shown ? hobby.skills.filter((entry) => shown in entry.needs).map(({ id }) => id) : []),
    [hobby, shown]
  );
  const size = large ? 74 : 45;
  const picked = !open && hobby.skills.find(({ id }) => id === touched);
  const named = (ids: string[]) =>
    ids.map((id, index) => {
      const { name, called } = hobby.skills.find((entry) => entry.id === id)!;
      return (
        <span key={id}>
          {index > 0 && joint(',')}
          <span lang={called ?? 'en'}>{name}</span>
        </span>
      );
    });
  const spokenNames = (ids: string[]) =>
    ids.map((id) => hobby.skills.find((entry) => entry.id === id)!.name).join(joint(','));
  const next = nextSkills(hobby, marks)[0];
  const skill = hobby.skills.find(({ id }) => id === open);
  const resize = (to: boolean) => {
    box.set(KEY, to ? 'large' : 'small');
    setWanted(to);
  };
  const touch = (entry: Skill) => {
    if (!open && touched !== entry.id) return setTouched(entry.id);
    go(href(hobby.id, entry.id));
  };
  useEffect(() => {
    if (open) setTouched(undefined);
  }, [open]);
  useEffect(() => {
    if (!touched || open) return;
    const covered =
      document.querySelector(`[data-stamp="${touched}"]`)!.getBoundingClientRect().bottom +
      120 -
      document.querySelector('[data-panel]')!.getBoundingClientRect().top;
    if (covered > 0)
      scrollBy({
        top: covered,
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
      });
    const leave = (event: Event) => {
      if (
        event instanceof KeyboardEvent
          ? event.key === 'Escape'
          : !(event.target as Element).closest('a, button')
      )
        setTouched(undefined);
    };
    addEventListener('keydown', leave);
    addEventListener('click', leave);
    return () => {
      removeEventListener('keydown', leave);
      removeEventListener('click', leave);
    };
  }, [touched, open]);
  useEffect(() => {
    if (!open && last.current)
      document
        .querySelector<HTMLElement>(`[data-stamp="${last.current}"]`)
        ?.focus({ preventScroll: true });
    last.current = open;
  }, [open]);
  return (
    <div
      data-field
      data-beside={open ? '' : undefined}
      className={cx(
        theme,
        css({
          minHeight: '100dvh',
          pb: '140px',
          color: 'var(--ink)',
          fontFamily: 'var(--text)',
          bg: 'var(--cream)'
        })
      )}
      style={grainOf()}
    >
      <HobbyHead hobby={hobby} marks={marks} view="card" />
      <div data-lines={shown ? '' : undefined} className={css({ position: 'relative' })}>
        {hobby.stages.map(({ name }, stage) => {
          const all = onCard(hobby, stage);
          return (
            <section key={name} className={cx(level, grain)} aria-labelledby={`level-${stage}`}>
              <div
                className={css({
                  display: 'flex',
                  zIndex: 2,
                  position: 'relative',
                  gap: '10px',
                  alignItems: 'baseline',
                  mb: '6px',
                  fontWeight: 800,
                  letterSpacing: '-.02em'
                })}
              >
                <h2 id={`level-${stage}`} className={css({ flex: '1', fontSize: '18px' })}>
                  <a
                    {...link(href(hobby.id, 'level', stage + 1))}
                    lang={hobby.names ?? 'en'}
                    className={css({
                      display: 'inline-flex',
                      alignItems: 'center',
                      minHeight: '44px',
                      my: '-6px'
                    })}
                  >
                    <span className={behind}>
                      {stage + 1}. {name}
                    </span>
                  </a>
                </h2>
                <span
                  className={cx(
                    behind,
                    css({ fontSize: '17px', fontVariantNumeric: 'tabular-nums' })
                  )}
                >
                  {all.filter(({ id }) => marks[id] === 'learned').length}/{all.length}
                </span>
              </div>
              <div
                className={css({ display: 'grid', alignItems: 'start' })}
                style={{
                  gridTemplateColumns: `repeat(auto-fill, minmax(${large ? 78 : 47}px, 1fr))`,
                  gap: large ? '14px 6px' : '9px 4px'
                }}
              >
                {all.map((entry) => (
                  <Stamp
                    key={entry.id}
                    hobby={hobby.id}
                    skill={entry}
                    state={stateOf(marks[entry.id], isReady(entry, marks))}
                    size={size}
                    names={large}
                    touched={entry.id === shown}
                    quiet={
                      !!touched &&
                      entry.id !== touched &&
                      !needs.includes(entry.id) &&
                      !opens.includes(entry.id)
                    }
                    fresh={entry.id === fresh}
                    label={spoken(hobby, entry, marks)}
                    number={numberOf(hobby, entry.id)}
                    onTouch={() => touch(entry)}
                  />
                ))}
              </div>
            </section>
          );
        })}
        {shown && <Links from={shown} needs={needs} opens={opens} size={size} />}
      </div>
      <p role="status" className={css({ srOnly: true })}>
        {picked &&
          [
            spoken(hobby, picked, marks),
            needs.length > 0 && `${t('skills.needs')}${joint(':')}${spokenNames(needs)}`,
            opens.length > 0 && `${t('skills.opens')}${joint(':')}${spokenNames(opens)}`
          ]
            .filter(Boolean)
            .join(joint('.'))}
      </p>
      {picked && (
        <a
          {...link(href(hobby.id, picked.id))}
          data-panel
          className={cx(
            grain,
            css({
              zIndex: 5,
              position: 'fixed',
              left: 0,
              right: 0,
              bottom: 0,
              borderTop: '4px solid',
              pb: 'env(safe-area-inset-bottom)',
              bg: 'var(--sky)',
              borderImage: 'var(--dots) 8 16 round',
              '--ticket': 'var(--cream)'
            })
          )}
        >
          <span
            className={css({
              display: 'grid',
              gap: '14px',
              alignItems: 'center',
              gridTemplateColumns: 'auto minmax(0, 1fr) auto',
              maxWidth: '760px',
              minHeight: '110px',
              mx: 'auto',
              py: '14px',
              px: '14px'
            })}
          >
            <Icon
              hobby={hobby.id}
              skill={picked.id}
              number={numberOf(hobby, picked.id)}
              state={stateOf(marks[picked.id], isReady(picked, marks))}
              size={74}
            />
            <span className={css({ fontSize: '15px', lineHeight: '1.35' })}>
              <b
                lang={picked.called ?? 'en'}
                className={css({
                  display: 'block',
                  mb: '3px',
                  fontSize: '21px',
                  fontWeight: 800,
                  letterSpacing: '-.03em',
                  lineHeight: '1.15'
                })}
              >
                <Words>{picked.name}</Words>
              </b>
              {needs.length > 0 && (
                <span className={css({ display: 'block' })}>
                  <b>{t('skills.needs')}</b> {named(needs)}
                </span>
              )}
              {opens.length > 0 && (
                <span className={css({ display: 'block' })}>
                  <b>{t('skills.opens')}</b> {named(opens.slice(0, NAMED))}{' '}
                  {opens.length > NAMED && t('skills.and-more', { count: opens.length - NAMED })}
                </span>
              )}
            </span>
            <span className={press({ main: true })}>{t('skills.open')}</span>
          </span>
        </a>
      )}
      {!skill && !picked && (
        <nav
          className={cx(
            grain,
            css({
              zIndex: 4,
              position: 'fixed',
              left: 0,
              right: 0,
              bottom: 0,
              borderTop: '4px solid',
              pb: 'env(safe-area-inset-bottom)',
              bg: 'var(--band)',
              borderImage: 'var(--dots) 8 16 round'
            })
          )}
        >
          <div
            className={css({
              display: 'grid',
              gap: '4px',
              gridTemplateColumns: 'minmax(0, 1fr)',
              maxWidth: '760px',
              mx: 'auto',
              py: '10px',
              px: '14px',
              '&[data-sizes]': { gridTemplateColumns: 'minmax(0, 1fr) 52px 52px' }
            })}
            data-sizes={drawn || undefined}
          >
            {next ? (
              <a
                {...link(href(hobby.id, next.id))}
                className={css({
                  display: 'flex',
                  gap: '7px',
                  alignItems: 'center',
                  minWidth: 0,
                  height: '52px',
                  px: '16px',
                  fontSize: '17px',
                  bg: 'var(--sky)'
                })}
              >
                <span>{marks[next.id] ? t('skills.keep-at') : t('skills.next')}</span>
                <b
                  lang={next.called ?? 'en'}
                  className={css({
                    textOverflow: 'ellipsis',
                    overflow: 'hidden',
                    whiteSpace: 'nowrap'
                  })}
                >
                  {next.name}
                </b>
              </a>
            ) : (
              <span />
            )}
            {drawn &&
              [false, true].map((to) => (
                <button
                  key={String(to)}
                  aria-disabled={large === to}
                  onClick={() => resize(to)}
                  aria-label={to ? t('skills.larger') : t('skills.smaller')}
                  className={css({
                    cursor: 'pointer',
                    display: 'grid',
                    height: '52px',
                    color: 'var(--cream)',
                    bg: 'var(--ink)',
                    placeItems: 'center',
                    '&[aria-disabled=true]': { cursor: 'default', opacity: 0.45 }
                  })}
                >
                  <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden>
                    <path
                      d={to ? 'M10 3v14M3 10h14' : 'M3 10h14'}
                      stroke="currentColor"
                      strokeWidth="2.8"
                    />
                  </svg>
                </button>
              ))}
          </div>
        </nav>
      )}
      {skill && <Sheet hobby={hobby} skill={skill} marks={marks} />}
    </div>
  );
};
