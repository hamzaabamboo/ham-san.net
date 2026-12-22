import { createHeadingSlugger, isStructuralLine } from '~/components/lib/Markdown';

export type NoteHeading = { level: number; text: string; id: string };

const unescapeMarkdown = (text: string) => text.replace(/\\([\\`*_{}[\]()#+\-.!~=|])/g, '$1');

const plainOf = (line: string) =>
  unescapeMarkdown(
    line
      .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/https?:\/\/\S+/g, '')
      .replace(/(?<!\\)[*_`]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
  );

export const readHeadings = (content: string): NoteHeading[] => {
  const slugger = createHeadingSlugger();
  let inFence = false;
  return content
    .split('\n')
    .filter((line) => {
      if (/^\s*(```|~~~)/.test(line)) {
        inFence = !inFence;
        return false;
      }
      return !inFence && /^#{1,6}\s+/.test(line);
    })
    .flatMap((line) => {
      const match = line.match(/^(#{1,6})\s+(.+)/);
      if (!match) return [];
      const text = unescapeMarkdown(match[2].replace(/(?<!\\)[*_`[\]]/g, '')).trim();
      const id = slugger(match[2]);
      return text && match[1].length <= 3 ? [{ level: match[1].length, text, id }] : [];
    });
};

export const measureText = (content: string, locale: string) => {
  const text = content
    .split('\n')
    .filter((line) => !isStructuralLine(line))
    .join('\n');
  const cjkChars = text.match(/[\u3040-\u30ff\u4e00-\u9fff]/g)?.length ?? 0;
  const byCharacter = cjkChars > text.replace(/\s/g, '').length * 0.3;
  const count = () => {
    if (!text.trim()) return 0;
    if (byCharacter) return text.replace(/[\s#*_`>|\-[\]()]/g, '').length;
    try {
      const segmenter = new Intl.Segmenter(locale, { granularity: 'word' });
      let words = 0;
      for (const segment of segmenter.segment(text)) if (segment.isWordLike) words++;
      return words;
    } catch {
      return text.split(/\s+/).filter(Boolean).length;
    }
  };
  const length = count();
  return {
    length,
    byCharacter,
    minutes: Math.max(1, Math.round(length / (byCharacter ? 500 : 200)))
  };
};

const ledeLineOf = (lines: string[]) => {
  const index = lines.findIndex((line) => line.trim().length > 0);
  const line = index >= 0 ? lines[index].trim() : '';
  const isLede =
    line.length > 30 &&
    !/^[#![|>*`-]/.test(line) &&
    !/https?:\/\/|www\.|\]\(/.test(line) &&
    !/^\d+[.)]\s/.test(line);
  return isLede ? index : -1;
};

export const splitLede = (content: string) => {
  const lines = content.split('\n');
  const index = ledeLineOf(lines);
  if (index < 0) return { lede: null, body: content };
  return {
    lede: plainOf(lines[index]),
    body: [...lines.slice(0, index), ...lines.slice(index + 1)].join('\n')
  };
};

export const describeText = (content: string) => {
  const line = content
    .split('\n')
    .find(
      (candidate) =>
        candidate.trim().length > 30 &&
        !/^\s*([#!|>`<]|[-*+]\s|\d+[.)]\s|\[|---)/.test(candidate) &&
        !isStructuralLine(candidate)
    );
  const text = line ? plainOf(line) : '';
  const clipped = text.length > 160 ? `${text.slice(0, 160).replace(/\s+\S*$/, '')}…` : text;
  return clipped.length > 30 ? clipped : null;
};
