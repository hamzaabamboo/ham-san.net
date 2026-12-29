import { useEffect, useRef, useState } from 'react';
import { css, cx } from 'styled-system/css';
import { textsOf } from '../data/texts';
import type { Hobby, Skill } from '../data/types';
import { addResult, addTry, dayOf, dropResult, setNote, useLog, type Entry } from '../log/log';
import { parseAmount } from '../log/amount';
import { measureOf, type Measure } from '../log/measures';
import { bestOf, lastDone, shift, triesOn } from '../log/read';
import { dayName, inked, pair, press } from './parts';
import { joint, place, t } from './place';
import { Words } from './Words';

const number = (value: number) => value.toLocaleString(place.lang, { maximumFractionDigits: 2 });
export const amount = (value: number, measure: Measure) =>
  measure.unit === 'seconds' && value >= 60
    ? `${Math.floor(value / 60)}:${(value % 60).toFixed(value % 1 ? 2 : 0).padStart(value % 1 ? 5 : 2, '0')}`
    : measure.unit === 'seconds'
      ? `${number(value)} s`
      : number(value);

/** One short line about how it is going, for the sheet and the overview. */
export const lately = (hobby: string, skill: string, entry: Entry | undefined, today = dayOf()) => {
  const measure = measureOf(hobby, skill);
  const best = measure && bestOf(entry, measure.less);
  const [landed, all] = triesOn(entry, today);
  if (all) return t('skills.today', { landed, all });
  if (best) return t('skills.best', { value: amount(best[0], measure), day: dayName(best[1]) });
  const last = Object.keys(entry?.tries ?? {})
    .filter((day) => triesOn(entry, day)[1])
    .sort()
    .at(-1);
  if (!last) return undefined;
  const [then, tries] = triesOn(entry, last);
  return t('skills.on-day', { landed: then, all: tries, day: dayName(last) });
};

const Week = ({ entry, today }: { entry?: Entry; today: string }) => {
  const days = Array.from({ length: 7 }, (_, index) => shift(today, index - 6));
  const counts = days.map((day) => triesOn(entry, day));
  const most = Math.max(10, ...counts.map(([, all]) => all));
  if (!counts.some(([, all]) => all)) return null;
  return (
    <figure className={css({ mt: '20px' })}>
      <figcaption className={css({ mb: '6px', fontSize: '15px', fontWeight: 800 })}>
        {t('skills.last-7')}
      </figcaption>
      <ol
        className={css({
          display: 'grid',
          gap: '8px',
          alignItems: 'end',
          gridTemplateColumns: 'repeat(7, minmax(0, 1fr))'
        })}
      >
        {days.map((day, index) => {
          const [landed, all] = counts[index];
          return (
            <li
              key={day}
              className={css({
                fontSize: '13px',
                fontVariantNumeric: 'tabular-nums',
                textAlign: 'center'
              })}
              aria-label={t('skills.on-day', { landed, all, day: dayName(day) })}
            >
              <span aria-hidden>{all > 0 && `${landed}/${all}`}</span>
              <span
                aria-hidden
                className={css({ display: 'flex', alignItems: 'end', bg: 'var(--rule)' })}
                style={{ height: Math.max(2, (all / most) * 64) }}
              >
                <span
                  className={css({ display: 'block', width: '100%', bg: 'var(--stamp)' })}
                  style={{ height: `${all ? (landed / all) * 100 : 0}%` }}
                />
              </span>
              <span aria-hidden>
                {new Intl.DateTimeFormat(place.lang, { weekday: 'short' }).format(
                  new Date(`${day}T12:00`)
                )}
              </span>
            </li>
          );
        })}
      </ol>
    </figure>
  );
};

export const LogPanel = ({
  hobby,
  skill,
  onBack
}: {
  hobby: Hobby;
  skill: Skill;
  onBack: () => void;
}) => {
  const entry = useLog(hobby.id).skills[skill.id];
  const today = dayOf();
  const [landed, all] = triesOn(entry, today);
  const [recent, setRecent] = useState<(() => void)[]>([]);
  const [text, setText] = useState('');
  const [took, setTook] = useState('');
  const [draft, setDraft] = useState<string>();
  const measure = measureOf(hobby.id, skill.id);
  const texts = textsOf(skill);
  const best = measure && bestOf(entry, measure.less);
  const value = parseAmount(text, measure?.unit === 'seconds');
  const last = lastDone(entry);
  const top = useRef<HTMLParagraphElement>(null);
  useEffect(() => top.current!.focus({ preventScroll: true }), []);
  const unsaved = useRef<string>(undefined);
  const saveNote = () => {
    if (unsaved.current !== undefined) setNote(hobby.id, skill.id, unsaved.current);
    unsaved.current = undefined;
  };
  // The sheet can close and the page can go without the field losing the focus first.
  useEffect(() => {
    addEventListener('pagehide', saveNote);
    document.addEventListener('visibilitychange', saveNote);
    return () => {
      removeEventListener('pagehide', saveNote);
      document.removeEventListener('visibilitychange', saveNote);
      saveNote();
    };
  }, []);
  const add = (yes: boolean) => {
    const takeBack = addTry(hobby.id, skill.id, yes);
    setRecent([...recent, takeBack]);
  };
  return (
    <div className={css({ display: 'flex', flexDirection: 'column', minHeight: '100%' })}>
      <p
        ref={top}
        tabIndex={-1}
        className={css({
          display: 'flex',
          gap: '8px',
          alignItems: 'baseline',
          minHeight: '68px',
          fontSize: '18px',
          fontWeight: 800,
          '&&': { outline: 'none!', boxShadow: 'none!' }
        })}
        aria-live="polite"
      >
        {all > 0 ? (
          <>
            <span
              className={css({
                fontSize: '56px',
                fontVariantNumeric: 'tabular-nums',
                lineHeight: '1.1'
              })}
            >
              {landed}
            </span>
            {t('skills.landed-today', { all })}
          </>
        ) : (
          t('skills.no-tries')
        )}
      </p>
      {texts.goal && (
        <p lang={texts.lang} className={css({ mb: '12px', fontSize: '15px' })}>
          <Words>{t('skills.pass-mark', { mark: texts.goal })}</Words>
        </p>
      )}
      <div className={pair}>
        <button
          className={cx(press(), css({ minHeight: '84px!', fontSize: '20px!' }))}
          onClick={() => add(false)}
        >
          {t('skills.missed')}
        </button>
        <button
          className={cx(press({ main: true }), css({ minHeight: '84px!', fontSize: '20px!' }))}
          onClick={() => add(true)}
        >
          {t('skills.landed')}
        </button>
      </div>
      <button
        className={cx(inked, css({ alignSelf: 'flex-start' }))}
        style={{ visibility: recent.length ? undefined : 'hidden' }}
        onClick={() => {
          recent.at(-1)!();
          setRecent(recent.slice(0, -1));
        }}
      >
        {t('skills.take-back')}
      </button>
      {measure && (
        <form
          className={css({ mt: '8px' })}
          onSubmit={(event) => {
            event.preventDefault();
            if (value === undefined) return;
            const time = parseAmount(took, true);
            addResult(hobby.id, skill.id, value, time && (value / time) * 60);
            setText('');
            setTook('');
          }}
        >
          <label
            className={css({ display: 'block', mb: '6px', fontSize: '15px', fontWeight: 800 })}
            htmlFor="result"
          >
            {t('skills.result')}, <span lang="en">{measure.unit}</span>
          </label>
          <div className={css({ display: 'flex', gap: '10px' })}>
            <input
              id="result"
              inputMode={measure.unit === 'seconds' ? 'text' : 'decimal'}
              autoComplete="off"
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder={measure.unit === 'seconds' ? '1:23.4' : undefined}
              className={css({
                flex: '1',
                border: '2px solid var(--ink)',
                minWidth: 0,
                height: '52px',
                px: '14px',
                color: 'var(--ink)',
                fontFamily: 'var(--text)',
                fontSize: '20px',
                fontWeight: 800,
                bg: 'white'
              })}
            />
            <button
              className={press()}
              disabled={value === undefined}
              style={{ opacity: value === undefined ? 0.5 : 1 }}
            >
              {t('skills.save')}
            </button>
          </div>
          {measure.paced && (
            <label
              className={css({
                display: 'flex',
                gap: '10px',
                alignItems: 'center',
                mt: '8px',
                fontSize: '15px'
              })}
            >
              <span className={css({ flex: '1' })}>{t('skills.took', { n: measure.paced })}</span>
              <input
                value={took}
                onChange={(event) => setTook(event.target.value)}
                autoComplete="off"
                placeholder="0:22"
                className={css({
                  border: '2px solid var(--ink)',
                  width: '96px',
                  height: '48px',
                  px: '12px',
                  color: 'var(--ink)',
                  fontFamily: 'var(--text)',
                  fontSize: '17px',
                  fontWeight: 800,
                  bg: 'white'
                })}
              />
            </label>
          )}
          {best && (
            <p className={css({ mt: '8px', fontSize: '16px' })}>
              <b>{t('skills.best', { value: amount(best[0], measure), day: dayName(best[1]) })}</b>
            </p>
          )}
          <ul
            className={css({ display: 'flex', gap: '0 14px', fontSize: '15px', flexWrap: 'wrap' })}
          >
            {Object.entries(entry?.results ?? {})
              .sort((a, b) => (a[1][1] < b[1][1] ? 1 : -1))
              .slice(0, 6)
              .map(([id, [result, day]]) => (
                <li key={id} className={css({ display: 'inline-flex', alignItems: 'center' })}>
                  {amount(result, measure)}
                  {joint(',')}
                  {dayName(day)}
                  <button
                    aria-label={`${t('skills.take-back')}${joint(':')}${amount(result, measure)}`}
                    onClick={() => dropResult(hobby.id, skill.id, id)}
                    type="button"
                    className={css({
                      cursor: 'pointer',
                      display: 'grid',
                      width: '44px',
                      height: '44px',
                      placeItems: 'center'
                    })}
                  >
                    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
                      <path
                        d="M2 2l8 8M10 2l-8 8"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </svg>
                  </button>
                </li>
              ))}
          </ul>
        </form>
      )}
      <Week entry={entry} today={today} />
      <label className={css({ display: 'block', mt: '20px', fontSize: '15px', fontWeight: 800 })}>
        {t('skills.note')}
        <textarea
          value={draft ?? entry?.note ?? ''}
          rows={2}
          onChange={(event) => {
            setDraft(event.target.value);
            unsaved.current = event.target.value;
          }}
          onBlur={() => {
            saveNote();
            setDraft(undefined);
          }}
          className={css({
            display: 'block',
            border: '2px solid var(--ink)',
            width: '100%',
            mt: '6px',
            p: '12px',
            color: 'var(--ink)',
            fontFamily: 'var(--text)',
            fontSize: '16px',
            fontWeight: 500,
            lineHeight: '1.4',
            bg: 'white',
            resize: 'vertical'
          })}
        />
      </label>
      <p className={css({ mt: '10px', color: 'var(--dim)', fontSize: '15px' })}>
        {[
          entry?.learned && t('skills.learned-on', { day: dayName(entry.learned) }),
          last && last !== entry?.learned && t('skills.last-done', { day: dayName(last) })
        ]
          .filter(Boolean)
          .join(joint('.'))}
      </p>
      <button className={cx(inked, css({ alignSelf: 'flex-start', mt: '4px' }))} onClick={onBack}>
        {t('skills.back-to-trick')}
      </button>
    </div>
  );
};
