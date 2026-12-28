import { hasPattern, JugglingFigure } from './juggling';
import { hasStops, KendamaFigure } from './kendama';
import { hasRoute, PenFigure } from './pen';
import { hasBoard, ShogiFigure } from './shogi';

/** Drawings that need the full width instead of a place beside the text. */
export const isWide = (hobby: string) => hobby !== 'shogi';

/** A drawing for one skill, or nothing. */
export const figureOf = (hobby: string, skill: string) => {
  if (hobby === 'kendama' && hasStops(skill)) return <KendamaFigure id={skill} />;
  if (hobby === 'juggling' && hasPattern(skill)) return <JugglingFigure key={skill} id={skill} />;
  if (hobby === 'pen-spinning' && hasRoute(skill)) return <PenFigure key={skill} id={skill} />;
  if (hobby === 'shogi' && hasBoard(skill)) return <ShogiFigure id={skill} />;
};
