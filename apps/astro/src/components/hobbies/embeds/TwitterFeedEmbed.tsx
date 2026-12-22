import { getSocialFeedLinks } from '~/utils/hobby-links';
import { LinkRows } from './LinkRows';
import { getHostLabel, getPathLabel } from './source';
import type { HobbyEmbedProps } from './types';

export const TwitterFeedEmbed = ({
  links = [],
  description,
  noFeedLabel = 'No public feed link is attached to this note.'
}: HobbyEmbedProps) => {
  const feeds = getSocialFeedLinks(links);
  if (feeds.length === 0) return <p className="module-empty">{description || noFeedLabel}</p>;
  return (
    <LinkRows
      links={feeds.map(({ href, label }) => {
        const host = getHostLabel(href);
        return { href, label: label === host ? getPathLabel(href) : label, detail: host };
      })}
    />
  );
};
