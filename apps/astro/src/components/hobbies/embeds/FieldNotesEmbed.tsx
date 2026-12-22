import { dedupeHobbyLinks } from '~/utils/hobby-links';
import { LinkRows } from './LinkRows';
import type { HobbyEmbedProps } from './types';

export const FieldNotesEmbed = ({
  title,
  body = '',
  links = [],
  nestedPages = [],
  moduleTitle,
  emptySourceLabel = 'No public notes for this hobby yet.',
  emptySourceStateLabel,
  nestedSourcePagesLabel = 'Related pages',
  sourceNoteAttachedLabel = 'Notes on this page'
}: HobbyEmbedProps) => {
  const sourceState = body
    ? sourceNoteAttachedLabel
    : nestedPages.length > 0
      ? nestedSourcePagesLabel
      : (emptySourceStateLabel ?? emptySourceLabel);
  const sourceLinks = dedupeHobbyLinks(links);

  return (
    <div className="module-notes">
      <p>
        <strong>{title ?? moduleTitle ?? 'Note links'}</strong> <span>{sourceState}</span>
      </p>
      {nestedPages.length > 0 && (
        <ul className="module-links" role="list">
          {nestedPages.slice(0, 4).map((page) => (
            <li key={page.href}>
              <a href={page.href}>
                <span>{page.title}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
      {sourceLinks.length > 0 && <LinkRows links={sourceLinks} />}
    </div>
  );
};
