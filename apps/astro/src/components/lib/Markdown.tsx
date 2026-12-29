import { authoredHeadingLevels, FRONTMATTER, makeNesting, makeRankOf } from '~/utils/heading-rank';
import { join } from 'path';
import { type ComponentPropsWithoutRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkCjkFriendly from 'remark-cjk-friendly';
import remarkGemoji from 'remark-gemoji';
import remarkGfm from 'remark-gfm';
import remarkTextr from 'remark-textr';
import { Stack, styled } from 'styled-system/jsx';
import { Code } from '../ui/code';
import { Heading } from '../ui/heading';
import { Link } from '../ui/link';
import { Table } from '../ui/table';
import { Text } from '../ui/text';
import { MarkdownCode } from './MarkdownCode';
import { MarkdownImage } from './MarkdownImage';
import { StructuralLine } from './StructuralLine';
import { remarkChordLines, remarkHighlight, remarkSoftBreaks } from './markdown-plugins';
import {
  barsOf,
  childrenToText,
  CODE_SEGMENT,
  createHeadingSlugger,
  formatFileSize,
  headingSlugBase,
  isStructuralLine,
  unescapeOutline,
  URL_TEXT,
  withBreaks
} from './markdown-text';
import {
  defaultKnownLinkLabels,
  formatBareUrlLabel,
  type KnownLinkLabels
} from '~/utils/link-label';
import { resolveOutlineAssetUrl } from '~/utils/outline-assets';

export { createHeadingSlugger, isStructuralLine };

const RENDERED_URL = /(?<!\]\(|\]:\s*|[\w./:@%-])(?:https?:\/\/|www\.)[^\s<>()[\]]+/g;

type HastNode = { type: string; tagName?: string; value?: string; children?: HastNode[] };

const listStyle = {
  '& > li::marker': { color: 'var(--atelier-outline)' },
  '& > li + li': { marginTop: '0.6rem' },
  '& li > :is(ul, ol)': { marginTop: '0.5rem' },
  '& li > a': {
    paddingBlock: '0.5rem'
  },
  '& li > p': { fontSize: 'inherit', lineHeight: 'inherit', margin: '0' },
  '& li:empty': { display: 'none' },
  '& > li:has(> div:only-child > img)': {
    listStyle: 'none',
    marginInlineStart: '-1.5rem'
  },
  '& > li:has(> figure:only-child)': {
    listStyle: 'none',
    marginInlineStart: '-1.5rem'
  }
} as const;

// https://github.com/remarkjs/react-markdown
export const Markdown = ({
  content,
  assetsPrefix,
  assetProxyBasePath,
  linksPrefix,
  disableLinks,
  disableInternalLinks,
  newTabLabel,
  linkLabels,
  headingLevelOffset = 0,
  tableLabel,
  codeLabel,
  locale,
  notesBasePath,
  currentDocIds,
  docIdByUrlId
}: {
  content: string;
  assetsPrefix?: string;
  assetProxyBasePath?: string;
  linksPrefix?: string;
  disableLinks?: string;
  disableInternalLinks?: boolean;
  newTabLabel?: string;
  linkLabels?: KnownLinkLabels;
  headingLevelOffset?: number;
  tableLabel?: string;
  codeLabel?: string;
  locale?: string;
  notesBasePath?: string;
  currentDocIds?: string[];
  docIdByUrlId?: Record<string, string>;
}) => {
  // Body copy is `lg`, so every heading level must sit strictly above it, and the top of
  // the ladder must not outsize the heading that encloses the markdown at that offset.
  const HEADING_SIZES: Record<number, readonly string[]> = {
    0: ['5xl', '4xl', '3xl', '2xl', 'xl', 'xl'],
    1: ['4xl', '3xl', '2xl', 'xl', 'xl', 'xl'],
    // Offset 2 nests markdown under an h2, so only two sizes sit above body copy (`lg`).
    // A third step is available because headings also carry the display face and heading
    // weight, so `lg` still reads as a heading against `lg` body text. Levels 4-6 collapse,
    // as they already do at offsets 0 and 1.
    2: ['2xl', 'xl', 'lg', 'lg', 'lg', 'lg']
  };
  const unescapedContent = unescapeOutline(content);
  const slugger = createHeadingSlugger();

  const normalizedContent = unescapedContent
    .replace(FRONTMATTER, '')
    .split('\n')
    .map((line) =>
      line.replace(
        /^(\s*(?:[-*]\s+)?)((?:https?:\/\/|www\.)\S+)\s*$/,
        (_, prefix: string, url: string) => {
          const href = url.startsWith('www.') ? `https://${url}` : url;
          return /[<>]/.test(href)
            ? `${prefix}[${formatBareUrlLabel(url, undefined, linkLabels)}](${href})`
            : `${prefix}<${href}>`;
        }
      )
    )
    .join('\n');

  const knownLabels = linkLabels ?? defaultKnownLinkLabels;
  const labelUrls = new Map<string, string[]>();
  normalizedContent
    .split(CODE_SEGMENT)
    .filter((_, index) => index % 2 === 0)
    .forEach((segment) => {
      for (const [match] of segment.matchAll(RENDERED_URL)) {
        const url = match.replace(/[.,;:!?]+$/, '');
        const label = formatBareUrlLabel(url, undefined, knownLabels);
        const urls = labelUrls.get(label) ?? [];
        if (!urls.includes(url)) urls.push(url);
        labelUrls.set(label, urls);
      }
    });
  const numberLabel = (label: string, url: string) => {
    const urls = labelUrls.get(label);
    const position = urls ? urls.indexOf(url) : -1;
    return urls && urls.length > 1 && position >= 0
      ? knownLabels.numbered(label, position + 1)
      : label;
  };

  const resolveImageUrl = (rawUrl?: string) => {
    return resolveOutlineAssetUrl(rawUrl, {
      assetsPrefix,
      assetProxyBasePath
    });
  };

  const rankOf = makeRankOf(authoredHeadingLevels(normalizedContent));
  const nested = makeNesting();

  const headingSize = (level: number) =>
    (HEADING_SIZES[Math.min(2, headingLevelOffset)] ?? HEADING_SIZES[0])[
      Math.min(6, rankOf(level) + headingLevelOffset) - 1
    ];

  const headingAs = (depth: number) =>
    `h${Math.min(6, Math.max(1, depth + headingLevelOffset))}` as
      | 'h1'
      | 'h2'
      | 'h3'
      | 'h4'
      | 'h5'
      | 'h6';

  const heading =
    (level: 1 | 2 | 3 | 4 | 5 | 6) =>
    ({ node: _, ...props }: ComponentPropsWithoutRef<'h1'> & { node?: unknown }) => {
      const id = slugger(childrenToText(props.children));
      if (!childrenToText(props.children).trim()) return null;
      return (
        <Heading
          as={headingAs(nested(rankOf(level)))}
          data-rank={rankOf(level)}
          id={id}
          fontSize={headingSize(level)}
          fontWeight={level === 5 ? 'bold' : undefined}
          lineHeight={level === 1 ? '1.1' : '1.15'}
          overflowWrap="anywhere"
          scrollMarginTop="24"
          {...props}
        />
      );
    };

  const rewriteOutlineHref = (href?: string) => {
    const local =
      assetsPrefix && href?.startsWith(`${assetsPrefix}/`) ? href.slice(assetsPrefix.length) : href;
    const share = local?.match(/^\/s\/([^/?#]+)(\/doc\/[^?#]+)?(#.*)?$/);
    if (share && notesBasePath)
      return `${notesBasePath}/${share[1]}${share[2] ?? ''}${share[3] ?? ''}`;
    const doc = local?.match(/^\/doc\/([^?#]+)(?:#(.*))?$/);
    if (!doc) return href;
    const [, slug, rawFragment] = doc;
    let fragment = '';
    if (rawFragment) {
      try {
        fragment = headingSlugBase(decodeURIComponent(rawFragment).replace(/^h-/, ''));
      } catch {
        fragment = '';
      }
    }
    const sameDocument = currentDocIds?.some((id) => slug === id || slug.endsWith(`-${id}`));
    if (sameDocument && fragment) return `#${fragment}`;
    const urlId = slug.split('-').pop() ?? slug;
    return `/doc/${docIdByUrlId?.[urlId] ?? slug}${fragment ? `#${fragment}` : ''}`;
  };

  return (
    <Stack
      gap="5"
      minW="0"
      maxW="full"
      lineHeight="1.8"
      overflowWrap="anywhere"
      css={{
        '& > :is(h1, h2, h3, h4, h5, h6, p, ul, ol, blockquote, hr):not(.markdown-structural)': {
          maxWidth: '42rem'
        },
        '& > :is(h1, h2, h3, h4, h5, h6)': { textWrap: 'balance' },
        '& > p': { textWrap: 'pretty' },
        '& > [data-rank="1"]': { pt: '10' },
        '& > [data-rank="2"]': { pt: '7' },
        '& > [data-rank="3"], & > [data-rank="4"], & > [data-rank="5"], & > [data-rank="6"]': {
          pt: '3'
        },
        '& > [data-rank]:first-child': { pt: '0' }
      }}
    >
      <ReactMarkdown
        remarkPlugins={[
          remarkTextr,
          remarkGfm,
          remarkCjkFriendly,
          remarkGemoji,
          remarkHighlight,
          remarkSoftBreaks,
          remarkChordLines
        ]}
        components={{
          h1: heading(1),
          h2: heading(2),
          h3: heading(3),
          h4: heading(4),
          h5: heading(5),
          h6: heading(6),
          p: ({ ref: _ref, node, ...props }) => {
            const text = childrenToText(props.children);
            // A trailing `\` is markdown's hard-break escape. When it ends up alone in its
            // own block it reaches the DOM as a visible backslash under the article.
            if (/^\\+$/.test(text.trim())) return null;
            const kids = (node as HastNode | undefined)?.children ?? [];
            const imageOnly =
              kids.some((child) => child.tagName === 'img') &&
              kids.every(
                (child) =>
                  child.tagName === 'img' || (child.type === 'text' && !child.value?.trim())
              );
            if (imageOnly) return <>{props.children}</>;
            if (isStructuralLine(text) || props.className?.includes('markdown-chord')) {
              const { className: _class, ...line } = props;
              return (
                <StructuralLine
                  {...line}
                  text={text}
                  bars={kids.every((child) => child.type === 'text') ? barsOf(text) : null}
                />
              );
            }
            return (
              <Text
                as="p"
                color="var(--atelier-fg-muted)"
                fontSize="lg"
                lineHeight="1.8"
                overflowWrap="anywhere"
                {...props}
              />
            );
          },
          mark: ({ ref: _, node: __, ...props }) => (
            <styled.mark
              px="0.5"
              color="var(--atelier-accent-soft)"
              bg="var(--atelier-surface-highest)"
              {...props}
            />
          ),
          strong: ({ ref: _, node: __, ...props }) => (
            <Text as="span" fontWeight="bold" {...props} />
          ),
          a: ({ ref: _, node: __, ...props }) => {
            const { href: rawHref, children, ...rest } = props;
            const href = rewriteOutlineHref(rawHref);
            const dest = rawHref?.includes('attachments.redirect')
              ? resolveImageUrl(rawHref)
              : linksPrefix && href?.startsWith('/doc/')
                ? join(linksPrefix, href)
                : href;
            const childText = childrenToText(children).trim();
            const attachment = rawHref?.includes('attachments.redirect')
              ? childText.match(/^(.+?)\s+(\d+)$/)
              : null;
            const displayChildren = URL_TEXT.test(childText)
              ? numberLabel(formatBareUrlLabel(childText, undefined, knownLabels), childText)
              : attachment
                ? `${attachment[1]} · ${formatFileSize(Number(attachment[2]), locale)}`
                : children;
            if (!href?.trim()) {
              return <Text as="span">{children}</Text>;
            }
            if (disableLinks || (disableInternalLinks && href?.startsWith('/'))) {
              return <Text as="p">{props.children}</Text>;
            }
            const ownSite = dest?.match(/^https?:\/\/(?:www\.)?ham-san\.net(\/[^#?]*)?([?#].*)?$/i);
            const target = ownSite ? `${ownSite[1] || '/'}${ownSite[2] ?? ''}` : dest;
            const isExternal = !!target && !target.startsWith('#') && !target.startsWith('/');
            // Amber + bold on every inline link turned a body with twenty of them into
            // highlighter, and spent the system's one signal colour on prose. The hero and
            // project descriptions set links as body ink with a rule; this matches them and
            // keeps amber for the hover.
            return (
              <Link
                target={isExternal ? '_blank' : undefined}
                rel={isExternal ? 'noreferrer' : undefined}
                href={target}
                display="inline"
                color="var(--atelier-fg)"
                textDecorationColor="var(--atelier-outline)"
                _hover={{
                  color: 'var(--atelier-accent)',
                  textDecorationColor: 'var(--atelier-accent)'
                }}
                {...rest}
              >
                {displayChildren}
                {isExternal && newTabLabel ? (
                  <styled.span srOnly> {newTabLabel}</styled.span>
                ) : null}
              </Link>
            );
          },
          hr: ({ ref: _, node: __, ...props }) => (
            <styled.hr
              borderTop="1px solid var(--atelier-line)"
              borderWidth="0"
              w="full"
              my="4"
              {...props}
            />
          ),
          blockquote: ({ ref: __, node: _, ...props }) => (
            <styled.blockquote
              borderLeftWidth="2px"
              borderLeftColor="var(--atelier-outline)"
              py="1"
              pl="6"
              color="var(--atelier-fg)"
              borderLeftStyle="solid"
              css={{ '& > * + *': { marginTop: '0.75rem' } }}
              {...props}
            />
          ),
          ul: ({ ref: _, node: __, ...props }) => {
            const isTaskList = props.className?.includes('contains-task-list');
            return (
              <styled.ul
                pl={isTaskList ? '0' : '6'}
                color="var(--atelier-fg-muted)"
                fontSize="lg"
                listStyleType={isTaskList ? 'none' : 'disc'}
                css={{
                  ...listStyle,
                  '& input[type="checkbox"]': {
                    accentColor: 'var(--atelier-accent)',
                    opacity: '1',
                    marginInlineEnd: '0.5rem'
                  },
                  '& > li:has(> input:checked)': {
                    color: 'var(--atelier-outline)',
                    textDecoration: 'line-through'
                  },
                  '& > li:has(> p > input:checked)': {
                    color: 'var(--atelier-outline)',
                    textDecoration: 'line-through'
                  }
                }}
                {...props}
              />
            );
          },
          ol: ({ ref: _, node: __, ...props }) => (
            <styled.ol
              pl="6"
              color="var(--atelier-fg-muted)"
              fontSize="lg"
              listStyleType="decimal"
              css={listStyle}
              {...props}
            />
          ),
          li: ({ ref: _, node: __, ...props }) => <styled.li lineHeight="1.7" {...props} />,
          pre: ({ ref: _, node: __, children }) => (
            <MarkdownCode label={codeLabel}>{children}</MarkdownCode>
          ),
          code: ({ ref: _, node: __, className: ___, children, ...props }) => (
            <Code {...props}>{children}</Code>
          ),
          table: ({ ref: _, node: __, ...props }) => (
            <styled.div
              tabIndex={0}
              role="region"
              aria-label={tableLabel}
              w="full"
              overflowX="auto"
              _focusVisible={{ outline: '2px solid var(--atelier-accent)', outlineOffset: '2px' }}
              css={{
                '& table': { minW: '100%' },
                '& :is(td, th) div': { minH: 'auto', containIntrinsicSize: 'none' },
                '& :is(td, th) img': { maxW: '10rem', maxH: '8rem !important' },
                backgroundPosition: 'left center, right center, left center, right center',
                backgroundAttachment: 'local, local, scroll, scroll',
                backgroundImage:
                  'linear-gradient(to right, var(--atelier-bg), var(--atelier-bg)), linear-gradient(to left, var(--atelier-bg), var(--atelier-bg)), linear-gradient(to right, var(--atelier-line), transparent), linear-gradient(to left, var(--atelier-line), transparent)',
                backgroundRepeat: 'no-repeat',
                backgroundSize: '2rem 100%, 2rem 100%, 0.75rem 100%, 0.75rem 100%'
              }}
            >
              <Table.Root {...props} />
            </styled.div>
          ),
          thead: ({ ref: _, node: __, ...props }) =>
            childrenToText(props.children).trim() ? <Table.Head {...props} /> : null,
          th: ({ ref: _, node: __, ...props }) => (
            <Table.Header
              py="2"
              px="3"
              color="var(--atelier-fg)"
              fontFamily="var(--font-body)"
              fontSize="0.9375rem"
              fontWeight="700"
              letterSpacing="0"
              textTransform="none"
              verticalAlign="bottom"
              {...props}
            >
              {withBreaks(props.children)}
            </Table.Header>
          ),
          tbody: ({ ref: _, node: __, ...props }) => (
            <Table.Body
              css={{
                '& tr:hover': {
                  bg: 'color-mix(in srgb, var(--atelier-surface-highest) 30%, transparent)'
                }
              }}
              {...props}
            />
          ),
          tr: ({ ref: _, node: __, ...props }) => <Table.Row {...props} />,
          td: ({ ref: _, node: __, ...props }) => (
            <Table.Cell
              py="2"
              px="3"
              color="var(--atelier-fg-muted)"
              fontSize="0.9375rem"
              lineHeight="1.6"
              css={{
                '& > a:only-child': {
                  display: 'inline-flex',
                  alignItems: 'center',
                  minHeight: '44px',
                  minWidth: '44px'
                }
              }}
              {...props}
            >
              {withBreaks(props.children)}
            </Table.Cell>
          ),
          img: ({ ref: _, node: __, ...props }) => (
            <MarkdownImage
              src={resolveImageUrl(props.src)}
              alt={props.alt?.trim() ?? ''}
              linkLabels={knownLabels}
            />
          )
        }}
      >
        {normalizedContent}
      </ReactMarkdown>
    </Stack>
  );
};
