import { getTypingProfileLinks } from '~/utils/hobby-links';
import { LinkRows } from './LinkRows';
import { getLinkTileParts } from './source';
import type { HobbyEmbedProps } from './types';

export const TypingStatsEmbed = ({
  links = [],
  noTypingProfilesLabel = 'No typing profiles are linked yet.'
}: HobbyEmbedProps) => {
  const profiles = getTypingProfileLinks(links);
  if (profiles.length === 0) return <p className="module-empty">{noTypingProfilesLabel}</p>;
  return (
    <LinkRows links={profiles.map((link) => ({ href: link.href, ...getLinkTileParts(link) }))} />
  );
};
