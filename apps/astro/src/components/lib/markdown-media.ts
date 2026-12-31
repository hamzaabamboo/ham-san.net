import type { ExtraProps } from 'react-markdown';

type Element = NonNullable<ExtraProps['node']>;
type ElementContent = Element['children'][number];

export const outlineDimensions = (value?: string) => {
  const match = value?.match(/(?:^|\s)=?(\d+)x(\d+)\s*$/);
  if (!match || Number(match[1]) <= 0 || Number(match[2]) <= 0) return null;
  return { width: Number(match[1]), height: Number(match[2]) };
};

const whitespace = (node: ElementContent) => node.type === 'text' && !node.value.trim();
const imageContent = (node: ElementContent): boolean =>
  whitespace(node) ||
  (node.type === 'element' &&
    (node.tagName === 'img' ||
      node.tagName === 'br' ||
      (node.tagName === 'a' && node.children.every(imageContent))));
const linkContent = (node: ElementContent) =>
  whitespace(node) || (node.type === 'element' && node.tagName === 'a');
const containsImage = (node: ElementContent): boolean =>
  node.type === 'element' && (node.tagName === 'img' || node.children.some(containsImage));

export const isPictureTable = (node?: Element) => {
  if (!node) return false;
  const rows = node.children
    .flatMap((section) => (section.type === 'element' ? section.children : []))
    .filter((row): row is Element => row.type === 'element' && row.tagName === 'tr');
  return (
    rows.some(containsImage) &&
    rows.every((row) => {
      const cells = row.children.filter((cell): cell is Element => cell.type === 'element');
      return (
        cells.every((cell) => cell.children.every(imageContent)) ||
        cells.every((cell) => cell.children.every(linkContent))
      );
    })
  );
};

export const hasHeaderContent = (node?: Element): boolean =>
  !!node?.children.some((child) => {
    if (child.type === 'text') return !!child.value.trim();
    if (child.type !== 'element') return false;
    return ['tr', 'th'].includes(child.tagName) ? hasHeaderContent(child) : true;
  });

export const outlineVideo = (node?: Element) => {
  const children = node?.children.filter((child) => !whitespace(child));
  const link = children?.length === 1 ? children[0] : undefined;
  if (link?.type !== 'element' || link.tagName !== 'a') return null;
  const href = link.properties.href;
  if (typeof href !== 'string' || !href.includes('attachments.redirect')) return null;
  const label = link.children.map((child) => (child.type === 'text' ? child.value : '')).join('');
  const match = label.match(/^(.+\.(?:mp4|webm|mov))\s+(\d+x\d+)\s*$/i);
  const size = match && outlineDimensions(match[2]);
  return match && size ? { href, name: match[1], ...size } : null;
};
