import { useEffect, useRef, useState } from 'react';
import { css, cx } from 'styled-system/css';
import type { Hobby } from '../data/types';
import { levelOf, standsOf } from '../log/level';
import { theme } from '../tree/theme';
import { LevelBadge } from '../icon/Icon';
import { t } from './place';
import type { Marks } from './progress';
import { href, link } from './route';

const slip = css({
  display: 'flex',
  zIndex: 9,
  position: 'fixed',
  left: '16px',
  right: '16px',
  bottom: 'calc(96px + env(safe-area-inset-bottom))',
  alignItems: 'center',
  borderBlock: '4px solid',
  maxWidth: '400px',
  mx: 'auto',
  color: 'var(--ink)',
  fontFamily: 'var(--text)',
  bg: 'var(--band)',
  borderImage: 'var(--dots) 8 16 round',
  animation: 'levelUp .5s cubic-bezier(.2,.8,.2,1)',
  _wide: { left: 'auto', right: '40px', width: '360px' }
});

/** The one moment when a level is reached: the badge gets its next part. It stays until it is closed or another page opens. */
export const LevelUp = ({ hobby, marks, page }: { hobby: Hobby; marks: Marks; page: string }) => {
  const level = levelOf(standsOf(hobby, marks));
  const before = useRef(level);
  const [shown, setShown] = useState<number>();
  useEffect(() => {
    if (level > before.current) setShown(level);
    if (level < before.current) setShown(undefined);
    before.current = level;
  }, [level]);
  useEffect(() => setShown(undefined), [page]);
  return (
    <div role="status" data-over>
      {shown && (
        <div className={cx(theme, slip)}>
          <a
            {...link(href(hobby.id, 'progress'))}
            className={css({
              display: 'flex',
              flex: '1',
              gap: '16px',
              alignItems: 'center',
              p: '14px 0 14px 18px'
            })}
          >
            <span
              className={css({
                position: 'relative',
                flexShrink: 0,
                width: '76px',
                height: '76px'
              })}
            >
              <span className={css({ inset: 0, position: 'absolute' })}>
                <LevelBadge hobby={hobby.id} level={shown - 1} of={hobby.stages.length} size={76} />
              </span>
              <span
                className={css({
                  inset: 0,
                  position: 'absolute',
                  animation: 'fade .5s .45s ease-out both'
                })}
              >
                <LevelBadge hobby={hobby.id} level={shown} of={hobby.stages.length} size={76} />
              </span>
            </span>
            <span>
              <b className={css({ display: 'block', fontSize: '25px', lineHeight: '1.15' })}>
                {t('skills.level-up', { n: shown })}
              </b>
              <span lang={hobby.names ?? 'en'} className={css({ fontSize: '17px' })}>
                {hobby.stages[shown - 1].name}
              </span>
            </span>
          </a>
          <button
            aria-label={t('skills.close')}
            onClick={() => setShown(undefined)}
            className={css({
              cursor: 'pointer',
              display: 'grid',
              width: '52px',
              height: '52px',
              placeItems: 'center'
            })}
          >
            <svg width="20" height="20" viewBox="0 0 22 22" aria-hidden>
              <path
                d="M4 4l14 14M18 4L4 18"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
};
