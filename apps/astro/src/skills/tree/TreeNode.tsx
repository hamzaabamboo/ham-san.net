import { memo } from 'react';
import { css, cx } from 'styled-system/css';
import type { Mark } from '../app/progress';
import { Toy } from '../toys';
import type { Node } from './map';

const name = css({
  position: 'absolute',
  left: '50%',
  transform: 'translateX(-50%)',
  color: 'var(--on-field)',
  fontWeight: 800,
  textAlign: 'center',
  whiteSpace: 'nowrap',
  '& > span': { display: 'block' }
});
const needs = css({ px: '5px', '&&': { bg: 'var(--field)' } });
const opened = css({ px: '8px', '&&': { color: 'var(--field)', bg: 'var(--on-field)' } });

type Props = {
  node: Node;
  gap: number;
  leading: number;
  hobby: string;
  track: number;
  color: string;
  mark?: Mark;
  ready: boolean;
  open: boolean;
  dim: boolean;
  needed: boolean;
  fresh: boolean;
};

export const TreeNode = memo(
  ({ node, gap, leading, hobby, track, color, mark, ready, open, dim, needed, fresh }: Props) => {
    const { r, label } = node;
    const level = mark === 'learned' ? 2 : mark ? 1 : 0;
    const toy = { hobby, track, color, lit: ready || !!mark };
    return (
      <span
        className={css({ display: 'block', position: 'relative', transition: 'opacity .18s' })}
        style={{ width: r * 2, height: r * 2, opacity: dim ? 0.28 : 1 }}
      >
        <svg
          viewBox="-36 -36 72 72"
          width={r * 2}
          height={r * 2}
          className={css({ display: 'block', overflow: 'visible' })}
          aria-hidden
        >
          {fresh && <Toy {...toy} level={1} />}
          <g style={fresh ? { animation: 'fill .42s cubic-bezier(.2,.8,.2,1) both' } : undefined}>
            <Toy {...toy} level={level} />
          </g>
          {fresh && (
            <circle
              r="34"
              fill="none"
              stroke="var(--toy-white)"
              strokeWidth="4"
              style={{ animation: 'done .5s ease-out both' }}
            />
          )}
          {needed && !open && (
            <circle
              r="42"
              fill="none"
              stroke="var(--on-field)"
              strokeWidth="3"
              strokeDasharray="7 6"
            />
          )}
          {open && (
            <circle r="42" fill="none" stroke="var(--on-field)" strokeWidth={r < 20 ? 8 : 3.5} />
          )}
        </svg>
        {label && (
          <span
            className={cx(name, needed && needs, open && opened)}
            style={{ top: r * 2 + gap, fontSize: label.size, lineHeight: leading }}
          >
            {label.lines.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </span>
        )}
      </span>
    );
  }
);
