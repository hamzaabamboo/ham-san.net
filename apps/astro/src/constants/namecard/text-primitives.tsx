import type { CSSProperties, ReactNode } from 'react';
import { Box } from 'styled-system/jsx';
import { detectContentLang, mixesScripts, scriptRuns } from '~/utils/content-lang';

const profileBackTextStyle = {
  WebkitTextStroke: '0.5mm rgba(255, 255, 255, 0.95)',
  paintOrder: 'stroke fill'
} as const;

export const spoken = (value: ReactNode) => {
  if (typeof value !== 'string') return value;
  if (!mixesScripts(value)) return <span lang={detectContentLang(value)}>{value}</span>;
  return scriptRuns(value).map(({ text, lang }) => (
    <span key={text} lang={lang}>
      {text}
    </span>
  ));
};

export const ProfileText = ({
  children,
  color,
  fontSize,
  lang,
  style = {}
}: {
  children: ReactNode;
  color?: string;
  fontSize?: string;
  lang?: string;
  style?: CSSProperties;
}) => (
  <Box
    lang={lang}
    style={{
      ...profileBackTextStyle,
      color: color ?? 'var(--main-color)',
      fontSize: fontSize ?? '2mm',
      ...style
    }}
    fontWeight="bold"
    whiteSpace="nowrap"
  >
    {spoken(children)}
  </Box>
);
