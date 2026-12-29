import { useEffect, useRef, useState, type ReactNode } from 'react';
import { css } from 'styled-system/css';
import type { Tutorial } from '../data/types';
import { t } from './place';

const HOST = 'https://www.youtube-nocookie.com';
export const videoOf = ({ url }: Tutorial) => url.match(/(?:v=|youtu\.be\/)([\w-]{11})/)?.[1];

const speed = css({
  cursor: 'pointer',
  border: '1px solid var(--ink)',
  minHeight: '44px',
  px: '14px',
  color: 'var(--ink)',
  fontSize: '15px',
  fontWeight: 800,
  bg: 'var(--soft)',
  transition: 'transform .12s',
  _active: { transform: 'scale(.96)' },
  '&[aria-pressed=true]': { color: 'var(--on-accent)', bg: 'var(--accent)' }
});

const STUCK_AFTER = 2000;
const ENDED = 0;
const PAUSED = 2;
const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds) % 60).padStart(2, '0')}`;

/** The tutorial in YouTube's own player. Nothing loads before the tap; then it takes the place of the drawing and repeats the moment of the trick. */
export const Player = ({ tutorial, children }: { tutorial: Tutorial; children?: ReactNode }) => {
  const frame = useRef<HTMLIFrameElement>(null);
  const half = useRef<HTMLButtonElement>(null);
  const elsewhere = useRef<HTMLParagraphElement>(null);
  const [playing, setPlaying] = useState(false);
  const [slow, setSlow] = useState(false);
  const [stuck, setStuck] = useState(false);
  const rate = useRef(1);
  rate.current = slow ? 0.5 : 1;
  const video = videoOf(tutorial)!;
  const [from, to] = tutorial.show ?? [0, undefined];

  const tell = (message: object) =>
    frame.current?.contentWindow?.postMessage(JSON.stringify(message), HOST);
  const command = (func: string, ...args: unknown[]) => tell({ event: 'command', func, args });

  useEffect(() => {
    if (!playing) return;
    let heard = false;
    let resting = false;
    let last: number | undefined;
    let movedAt = Date.now();
    const watch = setInterval(() => setStuck(!resting && Date.now() - movedAt > STUCK_AFTER), 250);
    const greet = setInterval(
      () => (heard ? clearInterval(greet) : tell({ event: 'listening', id: video })),
      250
    );
    const hear = (event: MessageEvent) => {
      if (event.origin !== HOST || event.source !== frame.current?.contentWindow) return;
      if (!heard) command('setPlaybackRate', rate.current);
      heard = true;
      const { info } = JSON.parse(event.data) as {
        info?: { currentTime?: number; playerState?: number };
      };
      if (!info) return;
      if (info.playerState !== undefined) {
        const rests =
          info.playerState === PAUSED || (info.playerState === ENDED && to === undefined);
        if (resting && !rests) movedAt = Date.now();
        resting = rests;
      }
      if (info.currentTime !== undefined) {
        if (last !== undefined && last >= from && info.currentTime !== last) movedAt = Date.now();
        last = info.currentTime;
      }
      if (to === undefined) return;
      if (info.playerState === ENDED || (info.currentTime ?? 0) >= to - 0.15) {
        command('seekTo', from, true);
        command('playVideo');
      }
    };
    window.addEventListener('message', hear);
    return () => {
      clearInterval(greet);
      clearInterval(watch);
      window.removeEventListener('message', hear);
    };
  }, [playing, video, from, to]);

  useEffect(() => {
    if (playing) command('setPlaybackRate', slow ? 0.5 : 1);
  }, [slow, playing]);

  /** The player is lower than the drawing it replaces, so it would open above the visible part of the sheet. */
  useEffect(() => {
    if (!playing) return;
    half.current!.focus({ preventScroll: true });
    frame.current!.scrollIntoView({ block: 'nearest' });
  }, [playing]);

  useEffect(() => {
    if (stuck) elsewhere.current?.scrollIntoView({ block: 'nearest' });
  }, [stuck]);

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
            border: '1px solid var(--ink)',
            width: '100%',
            minHeight: '56px',
            px: '12px',
            color: 'var(--ink)',
            fontSize: '17px',
            fontWeight: 800,
            textAlign: 'left',
            bg: 'var(--soft)',
            transition: 'transform .12s',
            _active: { transform: 'scale(.98)' }
          })}
          onClick={() => setPlaying(true)}
        >
          <svg width="36" height="36" viewBox="0 0 34 34" aria-hidden>
            <circle cx="17" cy="17" r="17" fill="var(--accent)" />
            <path d="M13 10.5v13l11-6.5z" fill="var(--on-accent)" />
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
      </>
    );
  }
  const query = new URLSearchParams({
    enablejsapi: '1',
    autoplay: '1',
    mute: '1',
    playsinline: '1',
    rel: '0',
    controls: tutorial.only ? '0' : '1',
    hl: 'en',
    cc_lang_pref: 'en',
    start: String(Math.floor(from)),
    origin: location.origin
  });
  return (
    <div>
      <iframe
        ref={frame}
        src={`${HOST}/embed/${video}?${query}`}
        title={tutorial.title}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        referrerPolicy="strict-origin-when-cross-origin"
        className={css({
          display: 'block',
          aspectRatio: '16 / 9',
          width: '100%',
          bg: 'var(--toy-black)'
        })}
      />
      <div className={css({ display: 'flex', gap: '8px', mt: '8px' })}>
        <button ref={half} className={speed} aria-pressed={slow} onClick={() => setSlow(!slow)}>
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
