export const stripMarkdown = (text: string): string =>
  text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(\*|_)(.*?)\1/g, '$2')
    .replace(/\s+/g, ' ')
    .trim();

const isHeading = (line: string) => /^#{1,6}\s/.test(line);
const isItem = (line: string) => /^[-*]\s/.test(line.trim());

const trimPointer = (text: string) =>
  text
    .replace(/(?:^|(?<=[.!?]))[^.!?]*\bas follows\b[.:]?\s*$/i, '')
    .replace(/(?:^|(?<=。))[^。]*（以下参照）[。：:]?\s*$/, '')
    .trim();

export type Story = { lead: string; points: string[]; rest: string; brief: boolean };

const BRIEF = 360;

export const splitStory = (markdown: string | null | undefined, limit = 3): Story => {
  const lines = (markdown ?? '').trim().split('\n');
  let end = 0;
  while (end < lines.length && lines[end].trim() && !isHeading(lines[end]) && !isItem(lines[end]))
    end += 1;
  const lead = trimPointer(stripMarkdown(lines.slice(0, end).join(' ')));
  const rest = lines.slice(end).join('\n').trim();
  const brief = stripMarkdown(rest).length <= BRIEF;
  if (lead || brief) return { lead, points: [], rest, brief };
  const points = lines
    .filter(isItem)
    .map((line) => stripMarkdown(line.trim().replace(/^[-*]\s+/, '')))
    .filter(Boolean)
    .slice(0, limit);
  return { lead, points, rest, brief };
};
