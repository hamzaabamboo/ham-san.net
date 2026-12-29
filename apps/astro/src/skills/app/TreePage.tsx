import { useEffect, useMemo, useRef, useState, type MouseEvent, type RefObject } from 'react';
import { flushSync } from 'react-dom';
import { css, cx } from 'styled-system/css';
import type { Hobby } from '../data/types';
import { mapOf, near, whole as wholeSizes, type Measure } from '../tree/map';
import { face, isWide, theme } from '../tree/theme';
import { TreeNode } from '../tree/TreeNode';
import { usePanZoom } from '../tree/usePanZoom';
import { HobbyHead } from './HobbyHead';
import { grain, grainOf, press, tile } from './parts';
import { numberOf } from '../icon/number';
import { t } from './place';
import { percentOf, standsOf } from '../log/level';
import { isReady, nextSkills, useMarks, type Marks } from './progress';
import { href, link } from './route';
import { Sheet } from './Sheet';
import { spoken } from './spoken';

const page = css({
  inset: 'var(--above, 0px) 0 0',
  position: 'fixed',
  color: 'var(--on-field)',
  fontFamily: 'var(--text)',
  bg: 'var(--field)',
  overflow: 'hidden',
  _short: {
    '--head': '56px',
    '--top': '98px',
    '--foot': '56px',
    '&[data-open]': { '--head': '112px', '--top': '154px' }
  },
  '@supports (overflow: clip)': { overflow: 'clip' },
  '--side': '0px',
  '--right': '0px',
  '--head': '180px',
  '--top': '224px',
  '--foot': '84px',
  '&[data-whole]': { '--side': '6px', '--right': '6px' }
});
const frame = css({
  cursor: 'grab',
  position: 'absolute',
  top: 'var(--top)',
  left: 'var(--side)',
  right: 'var(--right)',
  bottom: 'var(--foot)',
  overflow: 'hidden',
  touchAction: 'none',
  userSelect: 'none',
  _active: { cursor: 'grabbing' },
  '@supports (overflow: clip)': { overflow: 'clip' },
  '[data-open] &': { bottom: 0 }
});
const canvas = css({
  position: 'absolute',
  top: 0,
  left: 0,
  transformOrigin: '0 0',
  transform: 'translate3d(var(--x), var(--y), 0) scale(var(--k))',
  willChange: 'transform'
});
const band = css({
  position: 'absolute',
  left: '-100vw',
  right: '-100vw',
  _even: { bg: 'var(--pale)' }
});
const branch = css({
  position: 'absolute',
  transform: 'translateX(-50%)',
  fontSize: '15px',
  fontWeight: 800,
  lineHeight: '1.1',
  textAlign: 'center',
  whiteSpace: 'nowrap',
  '[data-open] &': { top: '6px!' },
  '[data-whole] &': {
    letterSpacing: '-.02em',
    lineHeight: '1',
    textAlign: 'center',
    whiteSpace: 'normal'
  }
});
const level = css({
  position: 'absolute',
  left: '10px',
  px: '5px',
  fontSize: '15px',
  fontWeight: 800,
  letterSpacing: '-.02em',
  lineHeight: '20px',
  bg: 'var(--cream)',
  whiteSpace: 'nowrap',
  _even: { bg: 'var(--pale)' },
  _wide: { left: '20px' }
});

const pen = document.createElement('canvas').getContext('2d')!;
const measureIn =
  (font: string): Measure =>
  (text, size) => {
    pen.font = `800 ${size}px ${font}`;
    return pen.measureText(text).width;
  };
const FACE = face();

const useMaps = (hobby: Hobby, root: RefObject<HTMLElement | null>) => {
  const [ready, setReady] = useState(() => document.fonts.check(`800 16px ${FACE}`));
  const [room, setRoom] = useState(innerWidth);
  useEffect(() => {
    if (!ready)
      document.fonts
        .load(`800 16px ${FACE}`, 'Aa')
        .catch(() => undefined)
        .then(() => setReady(true));
  }, [ready]);
  useEffect(() => {
    const resize = new ResizeObserver(() => setRoom(root.current!.clientWidth));
    resize.observe(root.current!);
    return () => resize.disconnect();
  }, [root]);
  const branches = hobby.tracks.filter((track) =>
    hobby.skills.some((skill) => skill.track === track.id && skill.stage > 0)
  ).length;
  const column = Math.min(150, Math.max(32, (room - 12) / branches));
  return {
    close: useMemo(() => mapOf(hobby, measureIn(FACE), near), [hobby, ready]),
    all: useMemo(() => mapOf(hobby, measureIn(FACE), wholeSizes(column)), [hobby, ready, column])
  };
};

/** Width the sheet takes from the map on wide screens. */
const SHEET = 420;

/** The parts of a name that stay on one line. Japanese and Thai have no spaces between them. */
const wordsOf = (name: string, lang?: string) =>
  lang
    ? [...new Intl.Segmenter(lang, { granularity: 'word' }).segment(name)].map(
        ({ segment }) => segment
      )
    : name.split(' ');

export const TreePage = ({ hobby, open }: { hobby: Hobby; open?: string }) => {
  const marks = useMarks(hobby.id);
  const root = useRef<HTMLDivElement>(null);
  const maps = useMaps(hobby, root);
  const [showAll, setShowAll] = useState(false);
  const whole = showAll && !open;
  const map = whole ? maps.all : maps.close;
  const sizes = whole ? wholeSizes(map.width / map.columns.length) : near;
  const box = useRef<HTMLDivElement>(null);
  const canvasBox = useRef<HTMLDivElement>(null);
  const skill = hobby.skills.find((entry) => entry.id === open);
  const wide = isWide();
  const changing = useRef(false);
  const [picked, setPicked] = useState<string>();
  const change = (to: boolean, at?: { x: number; y: number }) => {
    if (changing.current) return;
    const from = map;
    const closest =
      at &&
      from.nodes.reduce((best, node) =>
        Math.hypot(node.x - at.x, node.y - at.y) < Math.hypot(best.x - at.x, best.y - at.y)
          ? node
          : best
      );
    const update = () => {
      flushSync(() => {
        setShowAll(to);
        setPicked(to ? undefined : closest?.skill.id);
      });
      const target = to
        ? undefined
        : maps.close.nodes.find(
            (node) => node.skill.id === (closest?.skill.id ?? picked ?? pick?.id)
          );
      if (target) start(target.x, maps.close.bands[target.skill.stage].from);
      else start(0, 0);
      if (target && closest) focus(target.x, target.y, 0.4, true);
    };
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      changing.current = true;
      document
        .startViewTransition(update)
        .finished.catch(() => undefined)
        .finally(() => {
          changing.current = false;
        });
    } else update();
  };
  const { focus, start } = usePanZoom(box, root, {
    width: map.width,
    height: map.height,
    column: sizes.column,
    below: skill && !wide ? 0.74 : 0,
    beside: skill && wide ? SHEET : 0,
    whole,
    onChange: change
  });
  const next = nextSkills(hobby, marks);
  const [skip, setSkip] = useState(0);
  const pick = next[skip % Math.max(1, next.length)];
  const shown = hobby.skills.find((entry) => entry.id === picked) ?? pick;
  /** The whole view is a map of the close one: a tap anywhere goes there, so nobody has to hit a small toy. */
  const zoomTo = ({ clientX, clientY }: MouseEvent) => {
    const { left, top } = canvasBox.current!.getBoundingClientRect();
    change(false, { x: clientX - left, y: clientY - top });
  };
  const nodes = useMemo(() => new Map(map.nodes.map((node) => [node.skill.id, node])), [map]);
  const first = useRef(true);
  const last = useRef<string>(undefined);
  const before = useRef<Marks>(marks);
  const fresh = hobby.skills.find(
    (entry) => marks[entry.id] === 'learned' && before.current[entry.id] !== 'learned'
  )?.id;
  useEffect(() => {
    const timer = setTimeout(() => {
      before.current = marks;
    }, 600);
    return () => clearTimeout(timer);
  }, [marks]);

  useEffect(() => {
    const node = skill && nodes.get(skill.id);
    if (node) focus(node.x, node.y, wide ? 0.32 : 0.1, first.current);
    else if (first.current) {
      const at = pick && maps.close.nodes.find((node) => node.skill.id === pick.id);
      start(at?.x ?? 0, at ? map.bands[at.skill.stage].from : 0);
    }
    first.current = false;
    if (skill) setShowAll(false);
    if (!skill && last.current)
      root
        .current!.querySelector<HTMLElement>(`[data-skill="${last.current}"]`)
        ?.focus({ preventScroll: true });
    last.current = skill?.id;
  }, [skill?.id, nodes, focus, start]);

  const stands = standsOf(hobby, marks);
  const branchSize = useMemo(() => {
    const measure = measureIn(FACE);
    return Math.min(
      14,
      ...map.columns.flatMap(({ track }) =>
        wordsOf(track.name, hobby.names).map((word) => (sizes.column - 3) / measure(word, 1))
      )
    );
  }, [map, sizes.column]);
  const done = (id: string) => marks[id] === 'learned';
  const linked = skill && new Set([skill.id, ...Object.keys(skill.needs)]);

  return (
    <div
      ref={root}
      style={grainOf()}
      className={cx(theme, page, grain)}
      data-tree
      data-open={skill ? '' : undefined}
      data-whole={whole ? '' : undefined}
    >
      <div
        ref={box}
        className={frame}
        data-frame
        lang="en"
        onClick={(event) => {
          if (whole) zoomTo(event);
        }}
      >
        <div ref={canvasBox} className={canvas} style={{ width: map.width, height: map.height }}>
          {map.bands.map(({ name, from, to }) => (
            <div key={name} className={band} style={{ top: from, height: to - from }} />
          ))}
          <svg
            width={map.width}
            height={map.height}
            className={css({
              inset: 0,
              position: 'absolute',
              overflow: 'visible',
              transition: 'opacity .18s'
            })}
            style={{ opacity: skill ? 0.35 : 1 }}
            fill="none"
            stroke="var(--stamp)"
            strokeLinecap="round"
            aria-hidden
          >
            {map.lines.map(({ d, ends }) => (
              <path
                key={d}
                d={d}
                strokeWidth={(ends.every(done) ? 7 : 4) * (whole ? 0.4 : 1)}
                strokeOpacity={ends.every(done) ? 1 : 0.42}
              />
            ))}
          </svg>
          {map.nodes.map((node) => {
            const { id } = node.skill;
            return (
              <a
                key={id}
                {...(whole
                  ? {
                      href: href(hobby.id, id),
                      onClick: (event: MouseEvent) => {
                        event.preventDefault();
                        if (!event.detail) change(false, node);
                      }
                    }
                  : link(href(hobby.id, id), !!skill))}
                data-skill={id}
                draggable={false}
                className={css({ position: 'absolute', outlineColor: 'var(--on-field)' })}
                style={{
                  left: node.x - node.r - (whole ? 4 : 0),
                  top: node.y - node.r - (whole ? 4 : 0),
                  padding: whole ? 4 : 0
                }}
                aria-label={spoken(hobby, node.skill, marks)}
                aria-current={id === open || undefined}
                onFocus={(event) => {
                  if (event.currentTarget.matches(':focus-visible')) focus(node.x, node.y);
                }}
              >
                <TreeNode
                  node={node}
                  number={numberOf(hobby, id)}
                  leading={sizes.leading}
                  hobby={hobby.id}
                  mark={marks[id]}
                  ready={isReady(node.skill, marks)}
                  open={id === open || (!skill && id === (whole ? shown?.id : picked))}
                  dim={!!linked && !linked.has(id)}
                  needed={!!linked && linked.has(id)}
                  fresh={id === fresh}
                  gap={sizes.gap}
                />
              </a>
            );
          })}
        </div>
      </div>

      <div
        className={css({
          position: 'absolute',
          top: 'calc(var(--top) - 40px)',
          left: 'var(--side)',
          right: 'var(--right)',
          bottom: 'var(--foot)',
          overflow: 'hidden',
          pointerEvents: 'none',
          '[data-open] &': { bottom: 'auto', height: '30px' }
        })}
      >
        {map.columns.map(({ track, x }) => (
          <span
            key={track.id}
            className={branch}
            lang={hobby.names ?? 'en'}
            data-map-text
            style={{
              left: `calc(var(--x) + var(--k) * ${x}px)`,
              top: `max(${whole ? 10 : 5}px, calc(40px + var(--y) + var(--k) * ${map.names}px))`,
              ...(whole ? { width: sizes.column, fontSize: branchSize } : {})
            }}
          >
            {hobby.names
              ? track.name.match(/[^・ ]+[・ ]?/g)!.map((part) => (
                  <span
                    key={part}
                    className={css({ display: 'inline-block', whiteSpace: 'inherit' })}
                  >
                    {part}
                  </span>
                ))
              : track.name}
            {(() => {
              const value = percentOf(
                hobby.skills.filter((entry) => entry.track === track.id),
                marks
              );
              return (
                value > 0 && (
                  <span
                    className={css({
                      display: 'block',
                      fontSize: '12px',
                      textAlign: 'center',
                      '[data-open] &': { display: 'none' },
                      '[data-whole] &': { display: 'none' }
                    })}
                  >
                    {t('skills.percent', { n: value })}
                  </span>
                )
              );
            })()}
          </span>
        ))}
      </div>
      <div
        className={css({
          position: 'absolute',
          top: 'var(--top)',
          left: 0,
          right: 0,
          bottom: 'var(--foot)',
          overflow: 'hidden',
          pointerEvents: 'none',
          '[data-open] &': { bottom: 0 }
        })}
      >
        {map.bands.map(({ name, from, to }, index) => (
          <span
            key={name}
            className={level}
            lang={hobby.names ?? 'en'}
            data-map-text
            style={{
              top: `min(max(calc(var(--y) + var(--k) * ${from}px + 6px), 6px), calc(var(--y) + var(--k) * ${to}px - 26px))`
            }}
          >
            {name}
            {stands[index].learned > 0 && ` ${t('skills.percent', { n: stands[index].percent })}`}
          </span>
        ))}
      </div>

      <div className={css({ position: 'absolute', top: 0, left: 0, right: 0 })}>
        <HobbyHead
          hobby={hobby}
          marks={marks}
          view="map"
          tool={
            <button
              className={cx(tile, css({ '[data-open] &': { display: 'none' } }))}
              aria-label={whole ? t('skills.zoom-in') : t('skills.whole-tree')}
              onClick={() => change(!whole)}
            >
              <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden>
                <path
                  d={whole ? 'M9 2v7H2M13 20v-7h7' : 'M2 9V2h7M20 13v7h-7'}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          }
        />
      </div>

      {!skill && shown && (
        <nav
          className={css({
            display: 'flex',
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            gap: '10px',
            justifyContent: 'center',
            alignItems: 'flex-start',
            borderTop: '4px solid',
            height: 'var(--foot)',
            px: '16px',
            pt: '10px',
            bg: 'var(--band)',
            borderImage: 'var(--dots) 8 16 round',
            _short: { pt: '4px', '& > *': { height: '44px!', minHeight: '44px!' } }
          })}
        >
          <a
            {...link(href(hobby.id, shown.id))}
            className={css({
              display: 'flex',
              flex: '1',
              gap: '7px',
              alignItems: 'center',
              minWidth: 0,
              maxWidth: '380px',
              height: '56px',
              px: '14px',
              color: 'var(--ink)',
              fontSize: '17px',
              fontWeight: 800,
              bg: 'var(--sky)',
              transition: 'transform .12s',
              whiteSpace: 'nowrap',
              _active: { transform: 'scale(.98)' }
            })}
          >
            <span className={css({ color: 'var(--dim)', fontWeight: 500 })}>
              {shown !== pick
                ? t('skills.open')
                : marks[pick.id]
                  ? t('skills.keep-at')
                  : t('skills.next')}
            </span>
            <span lang="en" className={css({ textOverflow: 'ellipsis', overflow: 'hidden' })}>
              {shown.name}
            </span>
          </a>
          {next.length > 1 && !whole && (
            <button
              className={cx(
                press({ main: true }),
                css({ flexShrink: 0, minHeight: '56px!', px: '16px!' })
              )}
              onClick={() => {
                const node = nodes.get(next[(skip + 1) % next.length].id)!;
                setSkip((skip + 1) % next.length);
                focus(node.x, node.y);
              }}
            >
              {t('skills.another')}
            </button>
          )}
        </nav>
      )}
      {skill && <Sheet hobby={hobby} skill={skill} marks={marks} />}
    </div>
  );
};
