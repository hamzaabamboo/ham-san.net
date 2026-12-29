import { useEffect, useMemo, useRef, useState } from 'react';
import { css, cx } from 'styled-system/css';
import type { Hobby } from '../data/types';
import { find } from '../find/find';
import { percentOf, standsOf } from '../log/level';
import { chip, dim, heading, inked, Page, Percent, SearchField } from './parts';
import { HobbyHead } from './HobbyHead';
import { t } from './place';
import { useMarks } from './progress';
import { href, link } from './route';
import { SkillRow } from './Row';
import { Sheet } from './Sheet';

const filters = ['all', 'learning', 'learned', 'not-yet'] as const;
type Filter = (typeof filters)[number];
const nameOf = (filter: Filter) =>
  ({
    all: t('skills.all'),
    learning: t('skills.learning'),
    learned: t('skills.learned'),
    'not-yet': t('skills.not-yet')
  })[filter];

export const ListPage = ({ hobby, open }: { hobby: Hobby; open?: string }) => {
  const marks = useMarks(hobby.id);
  const last = useRef(open);
  useEffect(() => {
    if (!open && last.current)
      (
        document.querySelector<HTMLElement>(`[data-row="${last.current}"]`) ??
        document.querySelector<HTMLElement>('input[type=search]')
      )?.focus({ preventScroll: true });
    last.current = open;
  }, [open]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [track, setTrack] = useState('');
  const stands = useMemo(() => standsOf(hobby, marks), [hobby, marks]);
  const fits = (id: string, on: string) =>
    (!track || on === track) &&
    (filter === 'all' || (filter === 'not-yet' ? !marks[id] : marks[id] === filter));
  const shown = hobby.skills.filter((skill) => fits(skill.id, skill.track));
  const found = query.trim() ? find(hobby.id, shown, query).map(({ item }) => item) : undefined;
  const skill = hobby.skills.find((entry) => entry.id === open);
  return (
    <Page beside={!!open} top={<HobbyHead hobby={hobby} marks={marks} view="list" />}>
      <div className={css({ mt: '10px' })}>
        <SearchField value={query} onChange={setQuery} label={t('skills.find')} />
      </div>
      <div
        className={css({
          display: 'flex',
          gap: '2px',
          alignItems: 'center',
          mx: '-6px',
          mt: '10px',
          flexWrap: 'wrap'
        })}
      >
        {filters.map((entry) => (
          <button
            key={entry}
            className={chip}
            aria-pressed={filter === entry}
            onClick={() => setFilter(entry)}
          >
            {nameOf(entry)}
          </button>
        ))}
        <select
          value={track}
          onChange={(event) => setTrack(event.target.value)}
          aria-label={t('skills.branch')}
          className={css({
            cursor: 'pointer',
            maxWidth: '200px',
            minHeight: '44px',
            fontFamily: 'var(--text)',
            fontSize: '16px',
            fontWeight: 800,
            bg: 'transparent'
          })}
        >
          <option value="">{t('skills.every-branch')}</option>
          {hobby.tracks.map(({ id, name }) => (
            <option key={id} value={id} lang={hobby.names ?? 'en'}>
              {name}{' '}
              {t('skills.percent', {
                n: percentOf(
                  hobby.skills.filter((skill) => skill.track === id),
                  marks
                )
              })}
            </option>
          ))}
        </select>
      </div>
      {found ? (
        <div className={css({ mt: '10px' })}>
          {found.map((skill) => (
            <SkillRow key={skill.id} hobby={hobby} skill={skill} mark={marks[skill.id]} />
          ))}
        </div>
      ) : (
        stands.map(({ name, stage, percent }) => {
          const rows = shown.filter((skill) => skill.stage === stage);
          return (
            rows.length > 0 && (
              <section key={name} aria-labelledby={`level-${stage}`}>
                <div className={css({ display: 'flex', gap: '10px', alignItems: 'baseline' })}>
                  <h2
                    id={`level-${stage}`}
                    className={cx(heading, css({ flex: '1' }))}
                    lang={hobby.names ?? 'en'}
                  >
                    {stage + 1}. {name}
                  </h2>
                  <a
                    {...link(href(hobby.id, 'level', stage + 1))}
                    className={cx(inked, css({ fontSize: '15px!' }))}
                  >
                    {t('skills.cheat-sheet')}
                  </a>
                  <Percent value={percent} />
                </div>
                {rows.map((skill) => (
                  <SkillRow key={skill.id} hobby={hobby} skill={skill} mark={marks[skill.id]} />
                ))}
              </section>
            )
          );
        })
      )}
      <p role="status" className={cx(dim, css({ mt: '20px' }))}>
        {(found ? !found.length : !shown.length) &&
          (query.trim()
            ? t('skills.none-found', { query: query.trim() })
            : t('skills.none-found', { query: nameOf(filter) }))}
      </p>
      {skill && <Sheet hobby={hobby} skill={skill} marks={marks} />}
    </Page>
  );
};
