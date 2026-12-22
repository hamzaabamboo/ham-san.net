import { isValidElement, type ReactNode } from 'react';
import { styled } from 'styled-system/jsx';
import { childrenToText } from './markdown-text';

export const MarkdownCode = ({ label, children }: { label?: string; children?: ReactNode }) => {
  const child = Array.isArray(children) ? children[0] : children;
  const codeProps = isValidElement<{ className?: string; children?: unknown }>(child)
    ? child.props
    : undefined;
  return (
    <styled.pre
      tabIndex={0}
      role={label ? 'region' : undefined}
      aria-label={label}
      border="1px solid"
      borderColor="var(--atelier-line)"
      maxW="full"
      p="5"
      color="var(--atelier-fg)"
      fontFamily="var(--font-code)"
      fontSize="sm"
      lineHeight="1.7"
      bg="var(--atelier-surface-low)"
      overflowX="auto"
      _focusVisible={{ outline: '2px solid var(--atelier-accent)', outlineOffset: '2px' }}
      css={{
        backgroundPosition: 'left center, right center, left center, right center',
        backgroundAttachment: 'local, local, scroll, scroll',
        backgroundImage:
          'linear-gradient(to right, var(--atelier-surface-low), var(--atelier-surface-low)), linear-gradient(to left, var(--atelier-surface-low), var(--atelier-surface-low)), linear-gradient(to right, var(--atelier-line), transparent), linear-gradient(to left, var(--atelier-line), transparent)',
        backgroundRepeat: 'no-repeat',
        backgroundSize: '2rem 100%, 2rem 100%, 0.75rem 100%, 0.75rem 100%'
      }}
    >
      <styled.code className={codeProps?.className}>
        {codeProps ? childrenToText(codeProps.children).replace(/\n$/, '') : children}
      </styled.code>
    </styled.pre>
  );
};
