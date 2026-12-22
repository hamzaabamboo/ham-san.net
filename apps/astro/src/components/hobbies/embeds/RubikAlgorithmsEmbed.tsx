import { useState } from 'react';
import { getRubikResourceLinks } from '~/utils/hobby-links';
import { Algorithm } from './Algorithm';
import { LinkRows } from './LinkRows';
import { cleanSourceText, getLinkTileParts, getListItems, getMarkdownSection } from './source';
import type { HobbyEmbedProps } from './types';
import { useReady } from './use-ready';

type AlgorithmSet = {
  name: string;
  notation: string;
};

const parseSourceAlgorithms = (body: string): AlgorithmSet[] =>
  getListItems(getMarkdownSection(body, 'Algorithms'))
    .map((item) => {
      const [name, ...notationParts] = item.split(':');
      const notation = cleanSourceText(notationParts.join(':'));

      return {
        name: cleanSourceText(name ?? item),
        notation: notation || cleanSourceText(item)
      } satisfies AlgorithmSet;
    })
    .filter((algorithm) => algorithm.name && algorithm.notation);

export const RubikAlgorithmsEmbed = ({
  body = '',
  links = [],
  noAlgorithmSetsLabel = 'No algorithm sets are listed yet.'
}: HobbyEmbedProps) => {
  const ready = useReady();
  const [activeAlgorithm, setActiveAlgorithm] = useState(0);
  const sourceSets = parseSourceAlgorithms(body);
  const resources = getRubikResourceLinks(links);
  const activeSet = sourceSets[activeAlgorithm] ?? sourceSets[0];

  return (
    <div className="cube">
      {activeSet ? (
        <div className="cube-sets" data-single={sourceSets.length === 1 || undefined}>
          <div className="cube-names">
            {sourceSets.map((algorithm, index) => (
              <button
                key={algorithm.name}
                className="chip"
                type="button"
                disabled={!ready}
                aria-pressed={index === activeAlgorithm}
                onClick={() => setActiveAlgorithm(index)}
              >
                {algorithm.name}
              </button>
            ))}
          </div>
          <Algorithm key={activeSet.name} notation={activeSet.notation} label={activeSet.name} />
        </div>
      ) : resources.length === 0 ? (
        <p className="module-empty">{noAlgorithmSetsLabel}</p>
      ) : null}
      {resources.length > 0 && (
        <LinkRows
          links={resources.map((link) => ({ href: link.href, ...getLinkTileParts(link) }))}
        />
      )}
    </div>
  );
};
