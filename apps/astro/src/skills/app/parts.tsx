import { Fragment, type CSSProperties, type ReactNode } from 'react';
import { css, cva, cx } from 'styled-system/css';
import type { Hobby } from '../data/types';
import { theme } from '../tree/theme';
import { nameIn, place, t } from './place';
import { href, link } from './route';

/** The paper has a grain, on flat grounds only, never over a picture or a video. */
export const grain = css({
  backgroundImage: 'var(--grain)',
  '@media print': { backgroundImage: 'none' }
});
const notch = (radius: number) =>
  `radial-gradient(circle ${radius}px at 0 50%, #0000 96%, #000) left / 51% 100% no-repeat, radial-gradient(circle ${radius}px at 100% 50%, #0000 96%, #000) right / 51% 100% no-repeat`;

const page = css({
  position: 'relative',
  minHeight: '100dvh',
  color: 'var(--on-field)',
  fontFamily: 'var(--text)',
  fontSize: '16px',
  fontWeight: 500,
  lineHeight: '1.45',
  bg: 'var(--field)',
  '@media print': { color: 'black', bg: 'white' }
});
const inner = css({
  position: 'relative',
  right: 'var(--aside, 0px)',
  maxWidth: 'var(--column, 760px)',
  mx: 'auto',
  px: '20px',
  pt: '18px',
  pb: '56px',
  '@media print': { maxWidth: 'none', p: 0 }
});
export const band = css({
  borderBottom: '4px solid',
  bg: 'var(--band)',
  borderImage: 'var(--dots) 8 16 round',
  '--ticket': 'var(--cream)',
  '& > *': {
    position: 'relative',
    right: 'var(--aside, 0px)',
    maxWidth: 'var(--column, 760px)',
    mx: 'auto',
    px: '20px'
  },
  '@media print': { bg: 'white' }
});
/** A sheet of paper with a printed head. */
export const Page = ({
  head,
  top,
  beside,
  children
}: {
  head?: ReactNode;
  /** In place of the head, when it brings its own ground. */ top?: ReactNode;
  /** A sheet stands beside it on wide screens. */ beside?: boolean;
  children: ReactNode;
}) => (
  <div
    data-field
    data-beside={beside || undefined}
    className={cx(theme, page, grain)}
    style={grainOf()}
  >
    {top}
    {head && <header className={cx(band, grain)}>{head}</header>}
    <div className={inner}>{children}</div>
  </div>
);
/** What a page is about, on its printed head: the way back, the name, and what can be done with the whole page. */
export const Title = ({
  back,
  badge,
  tool,
  children
}: {
  back?: ReactNode;
  badge?: ReactNode;
  tool?: ReactNode;
  children: ReactNode;
}) => (
  <div className={css({ pt: '6px', pb: '18px', '@media print': { p: '0 0 10px' } })}>
    <div className={css({ minHeight: '10px', '@media print': { display: 'none' } })}>{back}</div>
    <div className={css({ display: 'flex', gap: '14px', alignItems: 'center' })}>
      {badge}
      <div className={css({ flex: '1', minWidth: 0 })}>{children}</div>
      {tool}
    </div>
  </div>
);
export const grainOf = () =>
  ({ '--grain': `url(${place?.assets ?? '/images/skills/'}icons/grain.png)` }) as CSSProperties;

export const title = css({
  fontFamily: 'var(--display)',
  fontSize: '32px',
  fontWeight: 800,
  letterSpacing: '-.045em',
  lineHeight: '1.05',
  '&:lang(ja), &:lang(th)': { textWrap: 'balance', letterSpacing: 0 },
  '&:lang(ja)': { wordBreak: 'keep-all', overflowWrap: 'anywhere' }
});
export const heading = css({
  mt: '28px',
  mb: '4px',
  fontFamily: 'var(--display)',
  fontSize: '20px',
  fontWeight: 800,
  letterSpacing: '-.02em',
  lineHeight: '1.25'
});
export const dim = css({ color: 'var(--dim)', fontSize: '15px' });
export const inked = css({
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  minHeight: '44px',
  textDecoration: 'underline',
  fontFamily: 'var(--text)',
  fontSize: '16px',
  fontWeight: 800,
  textDecorationThickness: '2px',
  textUnderlineOffset: '4px',
  '@media print': { display: 'none' }
});
export const chip = css({
  cursor: 'pointer',
  minHeight: '44px',
  px: '14px',
  color: 'var(--ink)',
  fontFamily: 'var(--text)',
  fontSize: '16px',
  fontWeight: 700,
  whiteSpace: 'nowrap',
  _focusVisible: { zIndex: 1, position: 'relative' },
  '&[aria-pressed=true]': { color: 'var(--cream)', bg: 'var(--ink)' }
});
/** A small button with only a sign on it, on paper. */
export const tile = css({
  cursor: 'pointer',
  display: 'grid',
  width: '44px',
  height: '44px',
  color: 'var(--ink)',
  transition: 'transform .12s',
  placeItems: 'center',
  _active: { transform: 'scale(.93)' }
});
/** A button is a ticket, with a notch at both ends. The cut would take the focus ring away, so it is dropped while the ticket has the focus. */
export const press = cva({
  base: {
    cursor: 'pointer',
    display: 'inline-flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '52px',
    px: '20px',
    color: 'var(--ink)',
    fontFamily: 'var(--text)',
    fontSize: '17px',
    fontWeight: 800,
    lineHeight: '1.2',
    textAlign: 'center',
    bg: 'var(--ticket)',
    transition: 'transform .12s',
    mask: notch(7),
    _focusVisible: { outline: '3px solid var(--ink)', outlineOffset: '4px', mask: 'none' },
    _active: { transform: 'scale(.97)' },
    '@media print': { display: 'none' }
  },
  variants: { main: { true: { color: 'var(--cream)', bg: 'var(--ink)' } } }
});
/** Beside each other on every width, all equally wide. */
export const pair = css({ display: 'flex', gap: '10px', '& > *': { flex: '1' } });

/** The name of a level is English in every language, the words around it are not. */
export const LevelName = ({
  name,
  lang = 'en',
  children
}: {
  name: string;
  lang?: string;
  children: (name: string) => string;
}) => {
  const [before, after] = children('\n').split('\n');
  return (
    <>
      {before}
      <span lang={lang} className={css({ display: 'inline-block' })}>
        {name}
      </span>
      {after}
    </>
  );
};

export const Percent = ({ value }: { value: number }) => (
  <span className={css({ fontWeight: 800, fontVariantNumeric: 'tabular-nums' })}>
    {t('skills.percent', { n: value })}
  </span>
);

export const Bar = ({ value }: { value: number }) => (
  <span className={css({ display: 'block', height: '10px', bg: 'var(--rule)' })} aria-hidden>
    <span
      className={css({
        display: 'block',
        height: '100%',
        bg: 'currentColor',
        transition: 'width .4s cubic-bezier(.2,.8,.2,1)'
      })}
      style={{ width: `${value}%` }}
    />
  </span>
);

const day = (date: string, year: boolean) =>
  new Intl.DateTimeFormat(place.lang === 'en' ? 'en-GB' : place.lang, {
    day: 'numeric',
    month: 'short',
    ...(year ? { year: 'numeric' } : {}),
    calendar: 'gregory'
  }).format(new Date(`${date}T12:00`));
/** The year only when it is not this one. */
export const dayName = (date: string) =>
  day(date, date.slice(0, 4) !== String(new Date().getFullYear()));
export const fullDay = (date: string) => day(date, true);

/** `parts` lets a long name break between its words and nowhere else. */
export const HobbyName = ({ hobby, parts }: { hobby: Hobby; parts?: boolean }) => {
  const name = nameIn(place.lang, hobby);
  return (
    <span lang={name === hobby.name ? 'en' : undefined}>
      {parts
        ? name
            .replace(' &', '\u00a0&')
            .split(/(?<=ルービック|カーディ|・)/)
            .map((part, index) => (
              <Fragment key={part}>
                {index > 0 && <wbr />}
                {part}
              </Fragment>
            ))
        : name}
    </span>
  );
};

export const Back = ({
  to,
  plain,
  children
}: {
  to: string;
  /** A real page change. */ plain?: boolean;
  children: ReactNode;
}) => (
  <a {...(plain ? { href: to } : link(to))} className={cx(inked, css({ gap: '6px' }))}>
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <path
        d="M10 2L4 8l6 6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
    {children}
  </a>
);
/** From a hobby to all of them. */
export const BackToAll = () => (
  <Back plain to={place.base || '/'}>
    {t('skills.title')}
  </Back>
);
export const BackToHobby = ({ hobby }: { hobby: Hobby }) => (
  <Back to={href(hobby.id, 'progress')}>
    <HobbyName hobby={hobby} />
  </Back>
);

export const SearchField = ({
  value,
  onChange,
  label
}: {
  value: string;
  onChange: (text: string) => void;
  label: string;
}) => (
  <label
    className={css({
      display: 'flex',
      gap: '10px',
      alignItems: 'center',
      borderBottom: '4px solid',
      height: '52px',
      px: '14px',
      color: 'var(--ink)',
      bg: 'var(--cream)',
      borderImage: 'var(--dots) 8 16 round',
      _focusWithin: { outline: '3px solid var(--ink)', outlineOffset: '3px' }
    })}
  >
    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden>
      <circle cx="8.5" cy="8.5" r="6" fill="none" stroke="currentColor" strokeWidth="2.4" />
      <path d="M13 13l5 5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
    <input
      type="search"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      aria-label={label}
      placeholder={label}
      autoComplete="off"
      autoCapitalize="none"
      spellCheck={false}
      enterKeyHint="search"
      className={css({
        flex: '1',
        outline: 'none!',
        minWidth: 0,
        height: '100%',
        fontFamily: 'var(--text)',
        fontSize: '17px',
        fontWeight: 500,
        bg: 'transparent',
        _placeholder: { color: 'var(--dim)', opacity: 1 },
        '&::-webkit-search-cancel-button': { cursor: 'pointer' }
      })}
    />
  </label>
);
