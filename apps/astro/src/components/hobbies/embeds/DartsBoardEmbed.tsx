import { cleanSourceText, getListItems, getMarkdownSection } from './source';
import type { HobbyEmbedProps } from './types';

const parseStats = (body: string) =>
  getListItems(getMarkdownSection(body, 'Stats'))
    .map((item) => {
      const [label, ...valueParts] = item.split(':');
      return {
        label: label?.trim() ?? '',
        value: valueParts.join(':').trim()
      };
    })
    .filter((stat) => stat.label && stat.value);

const parseGearGroups = (body: string) => {
  const gear = getMarkdownSection(body, 'Gear');
  const groups: Array<{ label: string; items: string[] }> = [];
  let current: { label: string; items: string[] } | undefined;

  gear.split('\n').forEach((line) => {
    const text = cleanSourceText(line);
    if (!text) return;

    if (text.endsWith(':')) {
      current = { label: text.slice(0, -1), items: [] };
      groups.push(current);
      return;
    }

    if (line.trim().startsWith('*') && current) {
      current.items.push(text);
    }
  });

  return groups.filter((group) => group.items.length > 0);
};

export const DartsBoardEmbed = ({
  body = '',
  noDartsDataLabel = 'No darts stats or gear are listed yet.'
}: HobbyEmbedProps) => {
  const stats = parseStats(body);
  const gearGroups = parseGearGroups(body);

  if (stats.length === 0 && gearGroups.length === 0) {
    return <p className="module-empty">{noDartsDataLabel}</p>;
  }

  return (
    <div className="darts">
      {stats.length > 0 && (
        <dl className="darts-stats">
          {stats.map((stat) => (
            <div key={stat.label}>
              <dt>{stat.label}</dt>
              <dd>{stat.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {gearGroups.length > 0 && (
        <div className="darts-gear">
          {gearGroups.map((group) => (
            <section key={group.label}>
              <h3>{group.label}</h3>
              <ul role="list">
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};
