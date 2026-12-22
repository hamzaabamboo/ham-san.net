import { dedupeHobbyLinks } from '~/utils/hobby-links';
import { LinkRows } from './LinkRows';
import { getHostLabel, getLinkTileParts } from './source';
import type { HobbyEmbedProps } from './types';

const formatLabel = (label: string, href: string) =>
  /^https?:\/\//i.test(label) ? getHostLabel(href) : label;

export const LinkLibraryEmbed = ({
  links = [],
  description,
  noLinksLabel = 'No external links in this note.'
}: HobbyEmbedProps) => {
  const library = dedupeHobbyLinks(links);
  if (library.length === 0) return <p className="module-empty">{description || noLinksLabel}</p>;
  return (
    <LinkRows
      links={library.map(({ href, label }) => ({
        href,
        ...getLinkTileParts({ href, label: formatLabel(label, href) })
      }))}
    />
  );
};
