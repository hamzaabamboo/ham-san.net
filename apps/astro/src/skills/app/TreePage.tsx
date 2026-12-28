import { useEffect, useMemo, useRef, useState, type MouseEvent, type RefObject } from 'react';
import { flushSync } from 'react-dom';
import { css, cx } from 'styled-system/css';
import type { Hobby } from '../data/types';
import { mapOf, near, whole as wholeSizes, type Measure, type Node, type Sizes } from '../tree/map';
import { paintOf } from '../tree/palette';
import { faces, theme } from '../tree/theme';
import { TreeNode } from '../tree/TreeNode';
import { usePanZoom } from '../tree/usePanZoom';
import { t } from './place';
import { isReady, nextSkills, useMarks, type Marks } from './progress';
import { href, link } from './route';
import { Sheet } from './Sheet';

const page = css({
  inset: 'var(--above, 0px) 0 0',
  position: 'fixed',
  color: 'var(--on-field)',
  fontFamily: 'var(--text)',
  bg: 'var(--field)',
  overflow: 'hidden',
  _wide: { '--side': '110px' },
  '--side': '62px',
  '--right': '0px',
  '--top': '94px',
  '--foot': '84px',
  '&[data-whole]': {
    _wide: { '--side': '110px', '--right': '24px' },
    '--side': '56px',
    '--right': '10px',
    '--top': '66px'
  }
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
  left: 0,
  right: 0,
  _odd: { bg: 'color-mix(in oklab, var(--field) 90%, white)' }
});
const branch = css({
  position: 'absolute',
  transform: 'translateX(-50%)',
  fontSize: '15px',
  fontWeight: 800,
  lineHeight: '1.1',
  whiteSpace: 'nowrap',
  '[data-open] &': { top: '6px!' },
  '[data-whole] &': { fontFamily: 'var(--narrow)', fontSize: '14px' }
});
const level = css({
  position: 'absolute',
  left: '10px',
  right: '4px',
  fontFamily: 'var(--narrow)',
  fontSize: '15px',
  fontWeight: 800,
  lineHeight: '1',
  _wide: { left: '20px', fontSize: '18px' },
  '[data-whole] &': { fontSize: '13px' }
});
const button = css({
  cursor: 'pointer',
  display: 'grid',
  border: '1px solid var(--ink)',
  width: '48px',
  height: '48px',
  color: 'var(--ink)',
  bg: 'var(--paper)',
  transition: 'transform .12s',
  placeItems: 'center',
  _active: { transform: 'scale(.93)' }
});

const pen = document.createElement('canvas').getContext('2d')!;
const measureIn =
  (font: string): Measure =>
  (text, size) => {
    pen.font = `800 ${size}px ${font}`;
    return pen.measureText(text).width;
  };
const { normal, narrow } = faces();
const FACES = [normal, narrow].map((font) => `800 16px ${font}`);

const useMaps = (hobby: Hobby, root: RefObject<HTMLElement | null>) => {
  const [ready, setReady] = useState(() => FACES.every((face) => document.fonts.check(face)));
  const [room, setRoom] = useState(innerWidth);
  useEffect(() => {
    if (!ready)
      Promise.all(FACES.map((face) => document.fonts.load(face, 'Aa'))).then(() => setReady(true));
  }, [ready]);
  useEffect(() => {
    const resize = new ResizeObserver(() => setRoom(root.current!.clientWidth));
    resize.observe(root.current!);
    return () => resize.disconnect();
  }, [root]);
  const branches = hobby.tracks.filter((track) =>
    hobby.skills.some((skill) => skill.track === track.id && skill.stage > 0)
  ).length;
  const column = Math.min(150, Math.max(32, (room < 900 ? room - 66 : room - 134) / branches));
  return {
    close: useMemo(() => mapOf(hobby, measureIn(normal), near), [hobby, ready]),
    all: useMemo(() => mapOf(hobby, measureIn(narrow), wholeSizes(column)), [hobby, ready, column])
  };
};

/** From a needed skill to the open one, around their names: downwards, upwards, or level when they share a row. */
const needLine = (from: Node, to: Node, { gap, leading }: Sizes) => {
  const under = ({ y, r, label }: Node) =>
    y + r + gap * 2 + (label ? label.lines.length * label.size * leading : 0);
  const [start, end] = [under(from), to.y - to.r - 14];
  if (end > start)
    return `M${from.x} ${start}C${from.x} ${(start + end) / 2} ${to.x} ${(start + end) / 2} ${to.x} ${end}`;
  if (from.y - from.r > under(to)) return `M${from.x} ${from.y - from.r - 8}L${to.x} ${under(to)}`;
  const side = Math.sign(to.x - from.x);
  return `M${from.x + side * (from.r + 14)} ${from.y}L${to.x - side * (to.r + 14)} ${to.y}`;
};

export const TreePage = ({ hobby, open }: { hobby: Hobby; open?: string }) => {
  const marks = useMarks(hobby.id);
  const root = useRef<HTMLElement>(null);
  const maps = useMaps(hobby, root);
  const [showAll, setShowAll] = useState(false);
  const whole = showAll && !open;
  const map = whole ? maps.all : maps.close;
  const sizes = whole ? wholeSizes(map.width / map.columns.length) : near;
  const box = useRef<HTMLDivElement>(null);
  const skill = hobby.skills.find((entry) => entry.id === open);
  const wide = matchMedia('(min-width: 900px)').matches;
  const changing = useRef(false);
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
        setPicked(undefined);
      });
      const target = to
        ? undefined
        : maps.close.nodes.find(
            (node) => node.skill.id === (closest?.skill.id ?? picked ?? pick?.id)
          );
      if (target) start(target.x, maps.close.bands[target.skill.stage].from);
      else start(0, 0);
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
    whole,
    onChange: change
  });
  const [picked, setPicked] = useState<string>();
  const next = nextSkills(hobby, marks);
  const [skip, setSkip] = useState(0);
  const pick = next[skip % Math.max(1, next.length)];
  const shown = hobby.skills.find((entry) => entry.id === picked) ?? pick;
  const nodes = useMemo(() => new Map(map.nodes.map((node) => [node.skill.id, node])), [map]);
  const first = useRef(true);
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
  }, [skill?.id, nodes, focus, start]);

  const learned = hobby.skills.filter((entry) => marks[entry.id] === 'learned').length;
  const done = (id: string) => marks[id] === 'learned';
  const linked = skill && new Set([skill.id, ...Object.keys(skill.needs)]);

  return (
    <main
      ref={root}
      className={cx(theme, page)}
      data-open={skill ? '' : undefined}
      data-whole={whole ? '' : undefined}
    >
      <div ref={box} className={frame} data-frame>
        <div className={canvas} style={{ width: map.width, height: map.height }}>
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
            stroke="var(--on-field)"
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
          {skill && (
            <svg
              width={map.width}
              height={map.height}
              className={css({ inset: 0, position: 'absolute', overflow: 'visible' })}
              fill="none"
              stroke="var(--on-field)"
              strokeWidth="4"
              strokeLinecap="round"
              data-extra
              aria-hidden
            >
              {Object.keys(skill.needs).map((id) => (
                <path key={id} d={needLine(nodes.get(id)!, nodes.get(skill.id)!, sizes)} />
              ))}
            </svg>
          )}
          {map.nodes.map((node) => {
            const { id, name, track } = node.skill;
            const index = hobby.tracks.findIndex((entry) => entry.id === track);
            return (
              <a
                key={id}
                {...(whole
                  ? {
                      href: href(hobby.id, id),
                      onClick: (event: MouseEvent) => {
                        event.preventDefault();
                        setPicked(id);
                      }
                    }
                  : link(href(hobby.id, id), !!skill))}
                draggable={false}
                className={css({ position: 'absolute', outlineColor: 'var(--on-field)' })}
                style={{
                  left: node.x - node.r - (whole ? 4 : 0),
                  top: node.y - node.r - (whole ? 4 : 0),
                  padding: whole ? 4 : 0,
                  fontFamily: whole ? 'var(--narrow)' : undefined
                }}
                aria-label={`${name}${marks[id] ? `, ${marks[id] === 'learned' ? t('skills.learned') : t('skills.learning')}` : ''}`}
                aria-current={id === open || undefined}
                onFocus={(event) => {
                  if (event.currentTarget.matches(':focus-visible')) focus(node.x, node.y);
                }}
              >
                <TreeNode
                  node={node}
                  leading={sizes.leading}
                  hobby={hobby.id}
                  track={index}
                  mark={marks[id]}
                  ready={isReady(node.skill, marks)}
                  open={id === open || (whole && id === shown?.id)}
                  dim={!!linked && !linked.has(id)}
                  needed={!!linked && linked.has(id)}
                  fresh={id === fresh}
                  gap={sizes.gap}
                  color={paintOf(index)}
                />
              </a>
            );
          })}
        </div>
      </div>

      <div
        className={css({
          position: 'absolute',
          top: 'calc(var(--top) - 30px)',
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
            data-map-text
            style={{
              left: `calc(var(--x) + var(--k) * ${x}px)`,
              top: `max(6px, calc(30px + var(--y) + var(--k) * ${map.names}px))`
            }}
          >
            {track.name}
          </span>
        ))}
      </div>
      <div
        className={css({
          position: 'absolute',
          top: 'var(--top)',
          left: 0,
          bottom: 0,
          width: 'var(--side)',
          overflow: 'hidden',
          pointerEvents: 'none'
        })}
      >
        {map.bands.map(({ name, from, to }) => (
          <span
            key={name}
            className={level}
            data-map-text
            style={{
              top: `min(max(calc(var(--y) + var(--k) * ${from}px + 8px), 8px), calc(var(--y) + var(--k) * ${to}px - 34px))`
            }}
          >
            {name}
          </span>
        ))}
      </div>

      <header
        className={css({
          display: 'flex',
          position: 'absolute',
          top: 'max(8px, env(safe-area-inset-top))',
          left: '16px',
          right: '16px',
          justifyContent: 'space-between',
          alignItems: 'center'
        })}
      >
        <a
          href={href()}
          className={css({
            display: 'flex',
            gap: '10px',
            alignItems: 'center',
            minHeight: '48px',
            fontFamily: 'var(--display)',
            fontSize: '24px',
            fontWeight: 800,
            lineHeight: '1.1'
          })}
        >
          {hobby.name}
          <span className={css({ fontSize: '15px' })}>
            {t('skills.count', { done: learned, all: hobby.skills.length })}
          </span>
        </a>
        <button
          className={cx(button, skill && css({ visibility: 'hidden' }))}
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
      </header>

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
            height: 'var(--foot)',
            px: '16px',
            pt: '10px',
            bg: 'var(--field)'
          })}
        >
          <a
            {...link(href(hobby.id, shown.id))}
            className={css({
              display: 'flex',
              flex: '1',
              gap: '8px',
              alignItems: 'center',
              border: '1px solid var(--ink)',
              maxWidth: '380px',
              height: '56px',
              px: '18px',
              color: 'var(--on-accent)',
              fontSize: '17px',
              fontWeight: 800,
              bg: 'var(--accent)',
              transition: 'transform .12s',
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
            {shown.name}
          </a>
          {next.length > 1 && !whole && (
            <button
              aria-label={t('skills.another')}
              className={css({
                cursor: 'pointer',
                display: 'grid',
                border: '1px solid var(--ink)',
                width: '56px',
                height: '56px',
                color: 'var(--ink)',
                bg: 'var(--paper)',
                transition: 'transform .12s',
                placeItems: 'center',
                _active: { transform: 'scale(.94)' }
              })}
              onClick={() => {
                const node = nodes.get(next[(skip + 1) % next.length].id)!;
                setSkip((skip + 1) % next.length);
                focus(node.x, node.y);
              }}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden>
                <path
                  d="M4 12a8 8 0 0 1 13.7-5.6L20 9M20 4v5h-5M20 12a8 8 0 0 1-13.7 5.6L4 15M4 20v-5h5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          )}
        </nav>
      )}
      {skill && <Sheet hobby={hobby} skill={skill} marks={marks} />}
    </main>
  );
};
