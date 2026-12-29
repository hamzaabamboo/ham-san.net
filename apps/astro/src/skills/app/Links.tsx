import { useLayoutEffect, useRef, useState } from 'react';
import { css } from 'styled-system/css';

/** More lines than this say nothing, the panel names them all. */
const MOST = 4;
type Line = { id: string; d: string; opens: boolean };

/** Lines on the card from a touched stamp: a full line to what it needs, a dotted one to what it opens. Inside a row they run as a flat arc under the stamps. Lies in the element that holds the stamps. */
export const Links = ({
  from,
  needs,
  opens,
  size
}: {
  from: string;
  needs: string[];
  opens: string[];
  size: number;
}) => {
  const svg = useRef<SVGSVGElement>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const key = `${from}/${needs.join()}/${opens.join()}`;
  useLayoutEffect(() => {
    const card = svg.current!.parentElement!;
    const draw = () => {
      const zero = card.getBoundingClientRect();
      const place = (id: string) => {
        const stamp = card.querySelector(`[data-stamp="${id}"]`);
        const box = stamp?.firstElementChild?.getBoundingClientRect();
        return (
          box &&
          stamp && {
            x: box.x + box.width / 2 - zero.x,
            top: box.y - zero.y,
            bottom: stamp.getBoundingClientRect().bottom - zero.y,
            r: box.width / 2
          }
        );
      };
      const start = place(from);
      if (!start) return;
      const line = (id: string, isOpens: boolean): Line[] => {
        const end = place(id);
        if (!end) return [];
        const [low, high] = isOpens ? [end, start] : [start, end];
        if (low.top < high.bottom) {
          const dip = Math.max(start.bottom, end.bottom) + 12;
          return [
            {
              id,
              opens: isOpens,
              d: `M${start.x} ${start.bottom + 2}C${start.x} ${dip} ${end.x} ${dip} ${end.x} ${end.bottom + 2}`
            }
          ];
        }
        const bend = Math.min(60, (low.top - high.bottom) * 0.5);
        return [
          {
            id,
            opens: isOpens,
            d: `M${high.x} ${high.bottom + 2}C${high.x} ${high.bottom + bend} ${low.x} ${low.top - bend} ${low.x} ${low.top - 2}`
          }
        ];
      };
      setLines([
        ...(needs.length > MOST ? [] : needs).flatMap((id) => line(id, false)),
        ...opens.flatMap((id) => line(id, true))
      ]);
    };
    const watch = new ResizeObserver(draw);
    watch.observe(card);
    draw();
    return () => watch.disconnect();
  }, [key, size]);
  return (
    <svg
      ref={svg}
      aria-hidden
      className={css({
        zIndex: 1,
        inset: 0,
        position: 'absolute',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        pointerEvents: 'none'
      })}
      fill="none"
      stroke="var(--stamp)"
      strokeLinecap="round"
    >
      {lines.map(({ id, d, opens: dotted }) => (
        <path
          key={`${from}/${id}`}
          d={d}
          strokeWidth={dotted ? 3.5 : 4}
          strokeDasharray={dotted ? '0.1 8' : undefined}
        />
      ))}
    </svg>
  );
};
