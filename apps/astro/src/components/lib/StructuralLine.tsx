import type { ComponentPropsWithoutRef } from 'react';
import { Text } from '../ui/text';
import type { barsOf } from './markdown-text';

type StructuralLineProps = ComponentPropsWithoutRef<'p'> & {
  text: string;
  bars: ReturnType<typeof barsOf>;
};

export const StructuralLine = ({ text, bars, ...props }: StructuralLineProps) => (
  <Text
    as="p"
    className="markdown-structural"
    color="var(--atelier-fg)"
    fontFamily="var(--font-code)"
    fontSize={{ base: '0.875rem', md: '1rem' }}
    lineHeight="1.7"
    whiteSpace="pre-wrap"
    css={{
      '&[data-line="section"]': {
        color: 'var(--atelier-accent-soft)',
        paddingTop: '1.25rem'
      },
      '&[data-line="bars"]': {
        display: 'grid',
        gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
        maxWidth: '38rem',
        whiteSpace: 'normal'
      },
      '&[data-line="bars"] > span': {
        minWidth: '0',
        minHeight: '2.5rem',
        paddingBlock: '0.4rem',
        paddingInline: { base: '0.5rem 0.15rem', md: '0.8rem 0.4rem' },
        borderLeft: '1px solid var(--atelier-outline)',
        overflowWrap: 'normal'
      },
      '&[data-line="bars"] > span:last-of-type': {
        borderRight: '1px solid var(--atelier-outline)'
      },
      '&[data-line="bars"] i': { fontSize: '0' }
    }}
    {...props}
    data-line={bars ? 'bars' : /^\s*\[/.test(text) ? 'section' : 'tab'}
  >
    {bars
      ? bars.cells.map((cell, index) => (
          <span key={index}>
            <i>| </i>
            {cell.trim()}
            <i>{bars.closed && index === bars.cells.length - 1 ? ' |' : ' '}</i>
          </span>
        ))
      : props.children}
  </Text>
);
