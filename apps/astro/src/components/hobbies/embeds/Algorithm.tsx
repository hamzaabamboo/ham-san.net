import { useRef, useState, type KeyboardEvent } from 'react';
import { cubeNet, isTurned, readMove } from '~/utils/cube-moves';
import { useReady } from './use-ready';

export const Algorithm = ({ notation, label }: { notation: string; label: string }) => {
  const ready = useReady();
  const [active, setActive] = useState(0);
  const row = useRef<HTMLDivElement>(null);
  const tokens = notation.split(/\s+/).filter(Boolean);
  const moves = tokens.map(readMove);
  if (!moves.some(Boolean)) return <p className="cube-notation">{notation}</p>;
  const move = moves[active];

  const walk = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = Math.min(tokens.length - 1, Math.max(0, active + step));
    setActive(next);
    row.current?.querySelectorAll('button')[next]?.focus();
  };

  return (
    <div className="cube-viewer">
      <div className="cube-notation" role="group" aria-label={label} ref={row} onKeyDown={walk}>
        {tokens.map((token, index) => (
          <button
            key={index}
            type="button"
            disabled={!ready}
            tabIndex={index === active ? 0 : -1}
            aria-pressed={index === active}
            onPointerEnter={(event) => event.pointerType === 'mouse' && setActive(index)}
            onClick={() => setActive(index)}
          >
            {token}
          </button>
        ))}
      </div>
      <svg className="cube-net" viewBox="0 0 124 94" aria-hidden="true">
        {cubeNet.map((sticker) => (
          <rect
            key={`${sticker.column}-${sticker.row}`}
            x={sticker.column * 10 + Math.floor(sticker.column / 3) * 1.5}
            y={sticker.row * 10 + Math.floor(sticker.row / 3) * 1.5}
            width="9"
            height="9"
            data-lit={!!move && isTurned(move, sticker)}
          />
        ))}
        {move && (
          <g
            className="cube-turn"
            data-turn={move.turn}
            transform={`translate(106 16)${move.turn === 'back' ? ' scale(-1 1)' : ''}`}
          >
            <path d="M-9 5A10 10 0 1 1 8 6" />
            <path d="M12.5 1.5 8 6.5 3 3" />
          </g>
        )}
        {move?.turn === 'half' && (
          <text x="106" y="19" textAnchor="middle">
            2
          </text>
        )}
      </svg>
    </div>
  );
};
