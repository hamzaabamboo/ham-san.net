import { Children, isValidElement, type ReactNode } from 'react';

export const headingSlugBase = (text: string) =>
  text
    .toLowerCase()
    .trim()
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`[\]#]/g, '')
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '');

export const createHeadingSlugger = () => {
  const counts = new Map<string, number>();
  let index = 0;
  return (text: string) => {
    index += 1;
    const base = headingSlugBase(text);
    const slug = base || `heading-${index}`;
    const seen = counts.get(slug) ?? 0;
    counts.set(slug, seen + 1);
    return seen === 0 ? slug : `${slug}-${seen}`;
  };
};

// A chord chart or tab written in Outline arrives as ordinary paragraphs, one per line, so
// it was set in Manrope at a 52px pitch, so the bar columns did not line up and a two-screen
// chart became five. Two shapes only, both unambiguous and neither reachable from prose:
// a line GFM would have made a table row if it had carried a delimiter row (`| E | F#m |`),
// and a bracketed section label (`[Intro]`). Anything else stays prose.
const STRUCTURAL_LINE = /^\s*(?:\|.*|\[[^\]]+\](?:\s*\([^)]*\))?)\s*$/;
// `.` does not match a newline and `$` is end-of-string here, so a soft-wrapped paragraph
// that merely opens with a pipe already fails the test, so no separate line-count check is needed.
export const isStructuralLine = (text: string) => STRUCTURAL_LINE.test(text);

const TAB_CELL = /[-=~]{2,}|^.{17,}$/;
export const barsOf = (text: string) => {
  if (!/^\s*\|/.test(text)) return null;
  const cells = text.trim().slice(1).split('|');
  const closed = !cells.at(-1)?.trim();
  if (closed) cells.pop();
  if (cells.length === 0 || cells.some((cell) => TAB_CELL.test(cell.trim()))) return null;
  return { cells, closed };
};

export const FILENAME_ALT = /\.(png|jpe?g|gif|webp|avif|svg)$|%[0-9A-F]{2}/i;
export const URL_TEXT = /^(?:https?:\/\/|www\.)\S+$/;

const BREAK_TAG = /<br\s*\/?>/i;

export const withBreaks = (children: ReactNode) =>
  Children.map(children, (child) =>
    typeof child === 'string' && BREAK_TAG.test(child)
      ? child
          .split(/<br\s*\/?>/i)
          .flatMap((part, index) => (index ? [<br key={index} />, part] : [part]))
      : child
  );

export const formatFileSize = (bytes: number, locale = 'en') => {
  const [unit, value] =
    bytes >= 1048576
      ? (['megabyte', bytes / 1048576] as const)
      : bytes >= 1024
        ? (['kilobyte', bytes / 1024] as const)
        : (['byte', bytes] as const);
  return new Intl.NumberFormat(locale, {
    style: 'unit',
    unit,
    maximumFractionDigits: unit === 'megabyte' ? 1 : 0
  }).format(value);
};

export const childrenToText = (children: unknown): string => {
  if (typeof children === 'string' || typeof children === 'number') return String(children);
  if (Array.isArray(children)) return children.map(childrenToText).join('');
  if (isValidElement(children) && children.type === 'br') return '\n';
  if (children && typeof children === 'object' && 'props' in children) {
    return childrenToText((children as { props: { children?: unknown } }).props.children);
  }
  return '';
};

export const CODE_SEGMENT = /(```[\s\S]*?```|`[^`\n]*`)/;

export const unescapeOutline = (content: string) =>
  content
    .split(CODE_SEGMENT)
    .map((segment, index) =>
      index % 2 === 1
        ? segment
        : segment
            .replace(/\\n/g, '\n')
            .replace(/\\\*\]\(([^)]+)\)/g, ']($1)*')
            .replace(/\\\*/g, '*')
            .replace(/(?<![^\s([])\*\*(\S[^*\n]*?)\s+\*\*/g, '**$1** ')
    )
    .join('');
