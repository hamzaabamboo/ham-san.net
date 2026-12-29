import type { ReactNode } from 'react';
import { place } from '../app/place';
import sheets from './sheets.json';

/**
 * The one place that says how things look. A picture stands in a square from -36 to 36 and never changes with the state.
 *
 * A hobby has one sheet with a square cell for every picture, made by `scripts/pack-icons.sh`. `cells` lists them row by row:
 * the id of a skill, or `hobby` for the object of the hobby itself. A trick without a picture gets none: the object of the hobby is never a filler.
 */
export type Sprite = { file: string; columns: number; cells: string[] };
export const sprites: Record<string, Sprite> = sheets;

export type Subject = { hobby: string; skill?: string };

/** With only a few pictures the names have to say which trick is which. */
export const isDrawn = (hobby: string, skills: { id: string }[]) =>
  skills.filter(({ id }) => sprites[hobby]?.cells.includes(id)).length > skills.length * 0.8;

export const objectOf = ({ hobby, skill }: Subject): ReactNode => {
  const sprite = sprites[hobby];
  if (!sprite) return null;
  const cell = sprite.cells.indexOf(skill ?? 'hobby');
  if (cell < 0) return null;
  const { columns, cells, file } = sprite;
  return (
    <svg
      x="-36"
      y="-36"
      width="72"
      height="72"
      viewBox={`${cell % columns} ${Math.floor(cell / columns)} 1 1`}
    >
      <image
        href={`${place?.assets ?? '/images/skills/'}icons/${file}`}
        width={columns}
        height={Math.ceil(cells.length / columns)}
        preserveAspectRatio="none"
      />
    </svg>
  );
};
