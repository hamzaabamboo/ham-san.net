import { isStructuralLine } from './markdown-text';

type MdNode = {
  type: string;
  value?: string;
  children?: MdNode[];
  data?: { hName?: string; hProperties?: Record<string, unknown> };
};

const CHORD_LINE =
  /^\s*(?:(?:N\.C\.|[A-G][#b]?(?:maj|min|dim|aug|sus|add|m)?\d*(?:\/[A-G][#b]?)?)(?:\s+|$))+$/;

const HIGHLIGHT = /(\*\*)?==([^=\n]+?)==(\*\*)?/g;

const splitHighlights = (value: string): MdNode[] => {
  const out: MdNode[] = [];
  let last = 0;
  for (const match of value.matchAll(HIGHLIGHT)) {
    const start = match.index ?? 0;
    if (start > last) out.push({ type: 'text', value: value.slice(last, start) });
    const text: MdNode = { type: 'text', value: match[2] };
    const inner = match[1] && match[3] ? [{ type: 'strong', children: [text] }] : [text];
    out.push({ type: 'highlight', data: { hName: 'mark' }, children: inner });
    if (match[1] && !match[3]) out.splice(out.length - 1, 0, { type: 'text', value: match[1] });
    if (match[3] && !match[1]) out.push({ type: 'text', value: match[3] });
    last = start + match[0].length;
  }
  if (last < value.length) out.push({ type: 'text', value: value.slice(last) });
  return out;
};

const rewriteText = (tree: MdNode, split: (value: string) => MdNode[] | null) => {
  const walk = (node: MdNode) => {
    if (!node.children || node.type === 'code' || node.type === 'inlineCode') return;
    node.children = node.children.flatMap((child) => {
      const parts = child.type === 'text' && child.value ? split(child.value) : null;
      return parts ?? [child];
    });
    node.children.forEach(walk);
  };
  walk(tree);
};

export const remarkHighlight = () => (tree: MdNode) =>
  rewriteText(tree, (value) => (value.includes('==') ? splitHighlights(value) : null));

export const remarkSoftBreaks = () => (tree: MdNode) =>
  rewriteText(tree, (value) =>
    value.includes('\n')
      ? value
          .split('\n')
          .flatMap((part, index): MdNode[] => [
            ...(index ? [{ type: 'break' }] : []),
            ...(part ? [{ type: 'text', value: part }] : [])
          ])
      : null
  );

export const remarkChordLines = () => (tree: MdNode) => {
  let previousStructural = false;
  tree.children?.forEach((node) => {
    const only = node.children?.length === 1 ? node.children[0] : null;
    if (node.type !== 'paragraph' || only?.type !== 'text') {
      previousStructural = false;
      return;
    }
    const text = only.value ?? '';
    const chord = previousStructural && CHORD_LINE.test(text);
    if (chord) node.data = { hProperties: { className: ['markdown-chord'] } };
    previousStructural = chord || isStructuralLine(text);
  });
};
