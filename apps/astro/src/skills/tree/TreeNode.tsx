import { memo } from 'react';
import { css, cx } from 'styled-system/css';
import type { Mark } from '../app/progress';
import { IconArt, stateOf } from '../icon/Icon';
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
const needs = css({ px: '5px', '&&': { bg: 'var(--cream)' } });
const opened = css({ px: '8px', '&&': { color: 'var(--cream)', bg: 'var(--on-field)' } });

type Props = {
  node: Node;
  number?: number;
  gap: number;
  leading: number;
  hobby: string;
  mark?: Mark;
  ready: boolean;
  open: boolean;
  dim: boolean;
  needed: boolean;
  fresh: boolean;
};

export const TreeNode = memo(
  ({ node, number, gap, leading, hobby, mark, ready, open, dim, needed, fresh }: Props) => {
    const { r, label } = node;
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
          <g transform="scale(.72)">
            <IconArt
              hobby={hobby}
              skill={node.skill.id}
              number={number}
              state={stateOf(mark, ready)}
              size={r * 2}
              fresh={fresh}
            />
          </g>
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
            lang={node.skill.called ?? 'en'}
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
