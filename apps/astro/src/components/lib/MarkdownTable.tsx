import { createContext, useContext } from 'react';
import type { Components } from 'react-markdown';
import { styled } from 'styled-system/jsx';
import { Table } from '../ui/table';
import { withBreaks } from './markdown-text';
import { hasHeaderContent, isPictureTable } from './markdown-media';

export const PictureTableContext = createContext(false);

export const markdownTableComponents = (tableLabel?: string): Components => ({
  table: (input) => {
    const { ref: _, node, ...props } = input;
    const pictures = isPictureTable(node);
    return (
      <PictureTableContext.Provider value={pictures}>
        {pictures ? (
          <styled.table
            data-picture-table=""
            style={{
              width: '100%',
              maxWidth: '42rem',
              tableLayout: 'fixed',
              borderSpacing: '0.5rem',
              border: 0
            }}
            {...props}
          />
        ) : (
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
        )}
      </PictureTableContext.Provider>
    );
  },
  thead: (input) => {
    const { ref: _, node, ...props } = input;
    const picture = useContext(PictureTableContext);
    if (!hasHeaderContent(node)) return null;
    return picture ? <styled.thead {...props} /> : <Table.Head {...props} />;
  },
  th: (input) => {
    const { ref: _, node: __, ...props } = input;
    return useContext(PictureTableContext) ? (
      <styled.th border="0" p="0" fontWeight="normal" textAlign="center">
        {withBreaks(props.children)}
      </styled.th>
    ) : (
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
    );
  },
  tbody: (input) => {
    const { ref: _, node: __, ...props } = input;
    return useContext(PictureTableContext) ? (
      <styled.tbody {...props} />
    ) : (
      <Table.Body
        css={{
          '& tr:hover': {
            bg: 'color-mix(in srgb, var(--atelier-surface-highest) 30%, transparent)'
          }
        }}
        {...props}
      />
    );
  },
  tr: (input) => {
    const { ref: _, node: __, ...props } = input;
    return useContext(PictureTableContext) ? <styled.tr {...props} /> : <Table.Row {...props} />;
  },
  td: (input) => {
    const { ref: _, node: __, ...props } = input;
    return useContext(PictureTableContext) ? (
      <styled.td border="0" p="0" textAlign="center" verticalAlign="middle">
        {withBreaks(props.children)}
      </styled.td>
    ) : (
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
    );
  }
});
