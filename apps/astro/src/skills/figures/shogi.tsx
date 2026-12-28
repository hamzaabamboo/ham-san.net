import { css } from 'styled-system/css';
import data from './boards.json';

type Board = { sfen: string; crop: number[]; move?: string; good?: string[] };
const boards = data as Record<string, Board>;
export const hasBoard = (id: string) => id in boards;

const kanji: Record<string, string> = {
  p: '歩',
  l: '香',
  n: '桂',
  s: '銀',
  g: '金',
  b: '角',
  r: '飛',
  k: '玉',
  '+p': 'と',
  '+l': '杏',
  '+n': '圭',
  '+s': '全',
  '+b': '馬',
  '+r': '龍'
};
const rows = 'abcdefghi';
const SIZE = 30;

const pieces = (sfen: string) => {
  const found: { file: number; row: number; name: string; mine: boolean }[] = [];
  sfen
    .split(' ')[0]
    .split('/')
    .forEach((line, row) => {
      let file = 9;
      for (const [token] of line.matchAll(/\+?[a-z]|\d/gi)) {
        if (/\d/.test(token)) {
          file -= Number(token);
          continue;
        }
        found.push({
          file,
          row: row + 1,
          name: token.toLowerCase(),
          mine: token !== token.toLowerCase()
        });
        file -= 1;
      }
    });
  return found;
};
const square = (name: string) => ({ file: Number(name[0]), row: rows.indexOf(name[1]) + 1 });

const Piece = ({
  name,
  mine,
  x,
  y,
  fresh
}: {
  name: string;
  mine: boolean;
  x: number;
  y: number;
  fresh?: boolean;
}) => (
  <g transform={`translate(${x} ${y})`}>
    <g style={fresh ? { animation: 'place .32s cubic-bezier(.3,0,.2,1) .5s both' } : undefined}>
      <g transform={mine ? undefined : 'rotate(180)'}>
        <path
          d="M0-13L8.5-10L12 13H-12L-8.5-10Z"
          fill={fresh ? '#ffc928' : '#f6dcaa'}
          stroke="#7a5426"
          strokeWidth="1"
        />
        <text
          lang="ja"
          textAnchor="middle"
          y="8.5"
          fontSize="17"
          fontWeight="700"
          fill={name.startsWith('+') ? '#c21f2b' : '#231708'}
        >
          {kanji[name]}
        </text>
      </g>
    </g>
  </g>
);

/** A cut-out of the board with the move to play. Positions come from Shogi Gym's checked cheat sheets. */
export const ShogiFigure = ({ id }: { id: string }) => {
  const {
    sfen,
    crop: [left, top, right, bottom],
    move,
    good = []
  } = boards[id];
  const at = ({ file, row }: { file: number; row: number }) => ({
    x: (left - file + 0.5) * SIZE,
    y: (row - top + 0.5) * SIZE
  });
  const width = (left - right + 1) * SIZE;
  const height = (bottom - top + 1) * SIZE;
  const drop = move?.[1] === '*';
  const from = move && !drop ? square(move) : undefined;
  const to = move ? square(move.slice(2)) : undefined;
  const inside = ({ file, row }: { file: number; row: number }) =>
    file <= left && file >= right && row >= top && row <= bottom;
  const all = pieces(sfen).filter(inside);
  const mover = from && all.find((piece) => piece.file === from.file && piece.row === from.row);
  const arrived =
    move &&
    (drop ? move[0].toLowerCase() : mover && `${move.endsWith('+') ? '+' : ''}${mover.name}`);
  return (
    <svg
      viewBox={`-2 -2 ${width + 4} ${height + 4}`}
      className={css({ display: 'block', width: '100%', height: '100%' })}
      role="img"
      aria-label="The position on the board"
    >
      <rect width={width} height={height} fill="#e2b569" />
      {to && inside(to) && (
        <rect
          x={at(to).x - SIZE / 2}
          y={at(to).y - SIZE / 2}
          width={SIZE}
          height={SIZE}
          fill="#fff"
          fillOpacity=".6"
        />
      )}
      {good
        .map(square)
        .filter(inside)
        .map((spot) => (
          <rect
            key={`${spot.file}${spot.row}`}
            x={at(spot).x - SIZE / 2}
            y={at(spot).y - SIZE / 2}
            width={SIZE}
            height={SIZE}
            fill="#ff4b3e"
            fillOpacity=".45"
          />
        ))}
      <path
        d={[
          ...Array.from({ length: left - right + 2 }, (_, index) => `M${index * SIZE} 0V${height}`),
          ...Array.from({ length: bottom - top + 2 }, (_, index) => `M0 ${index * SIZE}H${width}`)
        ].join('')}
        stroke="#7a5426"
        strokeWidth="1"
      />
      {all.map((piece) => (
        <Piece
          key={`${piece.file}${piece.row}`}
          name={piece.name}
          mine={piece.mine}
          {...at(piece)}
        />
      ))}
      {from && to && inside(from) && (
        <path
          d={`M${at(from).x} ${at(from).y}L${at(to).x} ${at(to).y}`}
          stroke="#ffc928"
          strokeWidth="5"
          strokeLinecap="round"
          strokeOpacity=".85"
        />
      )}
      {to && arrived && inside(to) && <Piece name={arrived} mine {...at(to)} fresh />}
    </svg>
  );
};
