import { useEffect, useRef, useState, type ReactNode } from 'react';
import { css } from 'styled-system/css';
import type { Tutorial } from '../data/types';
import { t } from './place';

const HOST = 'https://www.youtube-nocookie.com';
export const videoOf = ({ url }: Tutorial) => url.match(/(?:v=|youtu\.be\/)([\w-]{11})/)?.[1];

export const speed = css({
  cursor: 'pointer',
  minHeight: '44px',
  px: '12px',
  color: 'var(--cream)',
  fontFamily: 'var(--text)',
  fontSize: '15px',
  fontWeight: 800,
  bg: 'var(--ink)',
  transition: 'transform .12s',
  _focusVisible: { zIndex: 1, position: 'relative' },
  _active: { transform: 'scale(.96)' },
  '&[aria-pressed=true]': { color: 'var(--ink)', bg: 'var(--band)' }
});

const STUCK_AFTER = 2000;
const ENDED = 0;
const PLAYING = 1;
const PAUSED = 2;
/** How long YouTube may say nothing about a restricted moment before the video is closed: while it plays, and while it loads. */
const SILENT_PLAYING = 4000;
const SILENT_LOADING = 30000;
const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds) % 60).padStart(2, '0')}`;

/** Somebody who wants less motion or less data starts the video themselves. */
const startsAlone = () =>
  !matchMedia('(prefers-reduced-motion: reduce)').matches &&
  !(navigator as { connection?: { saveData?: boolean } }).connection?.saveData;

/** The tutorial in YouTube's own player, at the top of an open sheet. It runs without sound and repeats the moment of the trick. Without a connection the drawing takes its place. */
export const Player = ({
  tutorial,
  children,
  beside
}: {
  tutorial: Tutorial;
  children?: ReactNode;
  /** Goes into the row below the video. */ beside?: ReactNode;
}) => {
  const frame = useRef<HTMLIFrameElement>(null);
  const elsewhere = useRef<HTMLParagraphElement>(null);
  const [playing, setPlaying] = useState(startsAlone);
  const [online, setOnline] = useState(navigator.onLine);
  const [slow, setSlow] = useState(false);
  const [stuck, setStuck] = useState(false);
  /** Stopped by the visitor. The moment is not repeated then. */
  const [paused, setPaused] = useState(false);
  const held = useRef(false);
  held.current = paused;
  const rate = useRef(1);
  rate.current = slow ? 0.5 : 1;
  const video = videoOf(tutorial)!;
  const [from, to] = tutorial.show ?? [0, undefined];

  useEffect(() => {
    const change = () => setOnline(navigator.onLine);
    window.addEventListener('online', change);
    window.addEventListener('offline', change);
    return () => {
      window.removeEventListener('online', change);
      window.removeEventListener('offline', change);
    };
  }, []);

  const tell = (message: object) =>
    frame.current?.contentWindow?.postMessage(JSON.stringify(message), HOST);
  const command = (func: string, ...args: unknown[]) => tell({ event: 'command', func, args });

  /** What YouTube said last. Unknown after the start and after each repeat. */
  const state = useRef<number>(undefined);
  /** Being loaded again. Until the moment starts, YouTube also says that the video has ended. */
  const repeats = useRef(false);
  /** A restricted moment is loaded again together with its end, because a jump back forgets the end in the address. */
  const repeat = () => {
    if (!tutorial.only) {
      command('seekTo', from, true);
      command('playVideo');
      return;
    }
    state.current = undefined;
    repeats.current = true;
    command('loadVideoById', { videoId: video, startSeconds: from, endSeconds: to });
    command('setPlaybackRate', rate.current);
  };

  useEffect(() => {
    if (!playing || !online) return;
    state.current = undefined;
    repeats.current = false;
    let heard = false;
    let resting = false;
    let last: number | undefined;
    let movedAt = Date.now();
    let heardAt = Date.now();
    let checkedAt = Date.now();
    const watch = setInterval(() => {
      const now = Date.now();
      setStuck(!resting && now - movedAt > STUCK_AFTER);
      // A pause that YouTube has confirmed is no silence, and a phone that slept has heard nothing in that time.
      if (
        (held.current && (state.current === PAUSED || state.current === ENDED)) ||
        now - checkedAt > 1500
      )
        heardAt = now;
      checkedAt = now;
      if (
        tutorial.only &&
        now - heardAt > (state.current === PLAYING ? SILENT_PLAYING : SILENT_LOADING)
      )
        setPlaying(false);
    }, 250);
    const greet = setInterval(
      () => (heard ? clearInterval(greet) : tell({ event: 'listening', id: video })),
      250
    );
    const hear = (event: MessageEvent) => {
      if (event.origin !== HOST || event.source !== frame.current?.contentWindow) return;
      if (!heard) command('setPlaybackRate', rate.current);
      heard = true;
      heardAt = Date.now();
      const { info } = JSON.parse(event.data) as {
        info?: { currentTime?: number; playerState?: number };
      };
      if (!info) return;
      if (info.playerState !== undefined) {
        state.current = info.playerState;
        const rests =
          info.playerState === PAUSED || (info.playerState === ENDED && to === undefined);
        if (resting && !rests) movedAt = Date.now();
        resting = rests;
        if (info.playerState === PAUSED && !repeats.current) setPaused(true);
        if (info.playerState === PLAYING) setPaused(false);
      }
      if (info.currentTime !== undefined) {
        if (last !== undefined && last >= from && info.currentTime !== last) movedAt = Date.now();
        last = info.currentTime;
        if (to !== undefined && last >= from - 1 && last < to - 0.5) repeats.current = false;
      }
      if (to === undefined || held.current || repeats.current) return;
      if (info.playerState === ENDED || (info.currentTime ?? 0) >= to - 0.15) repeat();
    };
    window.addEventListener('message', hear);
    return () => {
      clearInterval(greet);
      clearInterval(watch);
      window.removeEventListener('message', hear);
    };
  }, [playing, online, video, from, to, tutorial.only]);

  useEffect(() => {
    if (playing) command('setPlaybackRate', slow ? 0.5 : 1);
  }, [slow, playing]);

  useEffect(() => setPaused(false), [from]);

  useEffect(() => {
    if (stuck) elsewhere.current?.scrollIntoView({ block: 'nearest' });
  }, [stuck]);

  if (!online)
    return (
      <>
        {children}
        <p className={css({ color: 'var(--dim)', fontSize: '15px' })}>
          {t('skills.offline-video')}
        </p>
        {beside && <div className={css({ display: 'flex', mt: '2px' })}>{beside}</div>}
      </>
    );
  if (!playing) {
    return (
      <>
        {children}
        <button
          className={css({
            cursor: 'pointer',
            display: 'flex',
            gap: '12px',
            alignItems: 'center',
            width: '100%',
            minHeight: '56px',
            px: '12px',
            color: 'var(--ink)',
            fontSize: '17px',
            fontWeight: 800,
            textAlign: 'left',
            bg: 'var(--cream)',
            transition: 'transform .12s',
            _active: { transform: 'scale(.98)' }
          })}
          onClick={() => setPlaying(true)}
        >
          <svg width="36" height="36" viewBox="0 0 34 34" aria-hidden>
            <circle cx="17" cy="17" r="17" fill="var(--band)" />
            <path d="M13 10.5v13l11-6.5z" fill="var(--ink)" />
          </svg>
          <span>
            {tutorial.show ? t('skills.see-trick') : t('skills.watch')}
            <span
              className={css({
                display: 'block',
                color: 'var(--dim)',
                fontSize: '14px',
                fontWeight: 500
              })}
            >
              {t('skills.on-youtube', { by: tutorial.by })}
            </span>
          </span>
        </button>
        {beside && <div className={css({ display: 'flex', mt: '2px' })}>{beside}</div>}
      </>
    );
  }
  const query = new URLSearchParams({
    enablejsapi: '1',
    autoplay: '1',
    mute: '1',
    playsinline: '1',
    rel: '0',
    controls: tutorial.show ? '0' : '1',
    hl: 'en',
    cc_lang_pref: 'en',
    start: String(Math.floor(from)),
    origin: location.origin,
    ...(tutorial.only && { end: String(Math.floor(to!)), disablekb: '1' })
  });
  return (
    <div>
      {/* The player has 48 stops for the keyboard. The buttons below do what is needed here, and the whole video is one of them. */}
      <iframe
        ref={frame}
        tabIndex={-1}
        src={`${HOST}/embed/${video}?${query}`}
        title={tutorial.title}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        referrerPolicy="strict-origin-when-cross-origin"
        className={css({
          display: 'block',
          aspectRatio: '16 / 9',
          width: '100%',
          maxHeight: '29dvh',
          bg: 'var(--toy-black)',
          _short: { maxHeight: '52dvh' },
          _wide: { maxHeight: 'none' }
        })}
      />
      <div className={css({ display: 'flex', gap: '2px', flexWrap: 'wrap' })}>
        <button
          className={speed}
          onClick={() => {
            setPaused(!paused);
            if (paused && tutorial.only && state.current === ENDED) repeat();
            else command(paused ? 'playVideo' : 'pauseVideo');
          }}
        >
          {paused ? t('skills.play') : t('skills.pause')}
        </button>
        <button className={speed} aria-pressed={slow} onClick={() => setSlow(!slow)}>
          {t('skills.half-speed')}
        </button>
        {!tutorial.only && (
          <a
            className={speed}
            href={tutorial.url}
            target="_blank"
            rel="noreferrer"
            style={{ display: 'flex', alignItems: 'center' }}
          >
            {t('skills.whole-video')}
          </a>
        )}
        {beside}
      </div>
      {stuck && !tutorial.only && (
        <p ref={elsewhere} role="status" className={css({ mt: '4px', fontSize: '15px' })}>
          {t('skills.stuck')}{' '}
          <a
            href={`https://www.youtube.com/watch?v=${video}&t=${Math.floor(from)}s`}
            target="_blank"
            rel="noreferrer"
            className={css({
              display: 'inline-flex',
              alignItems: 'center',
              minHeight: '44px',
              textDecoration: 'underline',
              fontWeight: 800,
              textUnderlineOffset: '3px'
            })}
          >
            {t('skills.open-at', { time: clock(from) })}
          </a>
        </p>
      )}
    </div>
  );
};
