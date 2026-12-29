import { useEffect, useState } from 'react';
import { css, cx } from 'styled-system/css';
import { translate } from '../data/translate';
import type { Hobby } from '../data/types';
import { coverOf, examsOf, nextGrade } from '../exams';
import { find } from '../find/find';
import { between, weekStart } from '../log/history';
import { levelOf, percentOf, standsOf } from '../log/level';
import { dayOf, setSeen, useAllLogs, type Log } from '../log/log';
import { lastDone, mayHaveFaded } from '../log/read';
import { LevelBadge, Picture } from '../icon/Icon';
import { lately } from './LogPanel';
import {
  Back,
  band,
  dim,
  grain,
  heading,
  HobbyName,
  inked,
  LevelName,
  press,
  SearchField
} from './parts';
import { gradeOf, joint, nameIn, place, t } from './place';
import { nextSkills, setMarks, useAllMarks, type Marks } from './progress';
import { href } from './route';
import { SkillRow } from './Row';
import { Words } from './Words';

const MOST = 4;
const FOUND = 24;
const none: Marks = {};
const blank: Log = { skills: {} };

const HobbyRow = ({ hobby, marks, log }: { hobby: Hobby; marks: Marks; log: Log }) => {
  const stands = standsOf(hobby, marks);
  const level = levelOf(stands);
  const started = Object.keys(marks).length > 0;
  const [exam] = examsOf(hobby.id);
  const grade = exam && nextGrade(exam, marks, log.skills);
  const cover = grade && coverOf(exam, grade, marks, log.skills);
  return (
    <a
      href={href(hobby.id)}
      data-hobby={hobby.id}
      className={cx(
        grain,
        css({
          display: 'block',
          borderBottom: '4px solid',
          borderImage: 'var(--dots) 8 16 round',
          _even: { bg: 'var(--sky)' },
          _odd: { bg: 'var(--cream)' },
          _wide: {
            '&:nth-child(4n+2), &:nth-child(4n+3)': { bg: 'var(--sky)' },
            '&:nth-child(4n), &:nth-child(4n+1)': { bg: 'var(--cream)' }
          }
        })
      )}
    >
      <span
        className={css({
          display: 'grid',
          gap: '14px',
          alignItems: 'center',
          gridTemplateColumns: '92px minmax(0, 1fr) auto',
          minHeight: '108px',
          pl: '12px',
          pr: '20px'
        })}
      >
        {level > 0 ? (
          <LevelBadge hobby={hobby.id} level={level} of={hobby.stages.length} size={88} />
        ) : (
          <Picture hobby={hobby.id} size={92} />
        )}
        <span>
          <b
            className={css({
              display: 'block',
              fontSize: '26px',
              letterSpacing: '-.04em',
              lineHeight: '1.1',
              '&:lang(ja), &:lang(th)': { letterSpacing: 0 }
            })}
          >
            <HobbyName hobby={hobby} />
          </b>
          {started && (
            <span
              className={css({
                display: 'block',
                mt: '4px',
                fontSize: '15px',
                fontWeight: 600,
                lineHeight: '1.35'
              })}
            >
              {level ? (
                <LevelName name={stands[level - 1].name} lang={hobby.names}>
                  {(name) => t('skills.level', { n: level, name })}
                </LevelName>
              ) : (
                t('skills.level-none')
              )}
              {cover && grade && (
                <>
                  <br />
                  <Words>{`${gradeOf(exam, grade)}${joint(',')}${cover.covered}/${cover.all}`}</Words>
                </>
              )}
            </span>
          )}
        </span>
        <b
          className={css({
            fontSize: '38px',
            fontVariantNumeric: 'tabular-nums',
            letterSpacing: '-.06em',
            lineHeight: '1'
          })}
        >
          {started ? (
            t('skills.percent', { n: percentOf(hobby.skills, marks) })
          ) : (
            <>
              <span aria-hidden>{hobby.skills.length}</span>
              <span className={css({ srOnly: true })}>
                {t('skills.skills', { all: hobby.skills.length })}
              </span>
            </>
          )}
        </b>
      </span>
    </a>
  );
};

/** What the overview shows of the visitor: what is going on, what comes next, every hobby. Somebody new sees the hobbies and the search. */
export const HomePage = ({ hobbies: untranslated }: { hobbies: Hobby[] }) => {
  const [hobbies, setHobbies] = useState(untranslated);
  const all = useAllMarks();
  const logs = useAllLogs(hobbies.map(({ id }) => id));
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const searching = query.trim() !== '';
  // Only the results show a text of a sheet, so the translations wait for the first search.
  useEffect(() => {
    if (searching)
      void Promise.all(untranslated.map((hobby) => translate(hobby, place.lang))).then(setHobbies);
  }, [searching, untranslated]);
  const today = dayOf();
  const marksOf = (hobby: Hobby) => all[hobby.id] ?? none;
  const logOf = (hobby: Hobby) => logs[hobby.id] ?? blank;
  const active = hobbies.filter((hobby) => Object.keys(marksOf(hobby)).length);
  const learning = active
    .flatMap((hobby) =>
      hobby.skills
        .filter(({ id }) => marksOf(hobby)[id] === 'learning')
        .map((skill) => ({ hobby, skill, last: lastDone(logOf(hobby).skills[skill.id]) ?? '' }))
    )
    .sort((a, b) => (a.last < b.last ? 1 : a.last > b.last ? -1 : 0));
  const next = active
    .flatMap((hobby) => {
      const skill = nextSkills(hobby, marksOf(hobby)).find(({ id }) => !marksOf(hobby)[id]);
      return skill ? [{ hobby, skill }] : [];
    })
    .slice(0, 3);
  const faded = active
    .flatMap((hobby) =>
      hobby.skills
        .filter(
          ({ id }) =>
            marksOf(hobby)[id] === 'learned' && mayHaveFaded(logOf(hobby).skills[id], today)
        )
        .map((skill) => ({ hobby, skill, last: lastDone(logOf(hobby).skills[skill.id])! }))
    )
    .sort((a, b) => (a.last < b.last ? -1 : 1))
    .slice(0, 2);
  const week = between(Object.values(logs), weekStart(today), today);
  const found = query.trim()
    ? hobbies
        .flatMap((hobby) =>
          find(hobby.id, hobby.skills, query).map(({ item, rank }) => ({
            hobby,
            skill: item,
            rank
          }))
        )
        .sort((a, b) => a.rank - b.rank)
    : undefined;
  const from = (hobby: Hobby) => (
    <span className={css({ fontSize: '14px' })}>
      <HobbyName hobby={hobby} />
    </span>
  );
  const block = css({ maxWidth: '760px', mx: 'auto', px: '20px' });
  const big = cx(heading, css({ mt: '18px!', fontSize: '24px!', letterSpacing: '-.04em!' }));
  return (
    <>
      <div className={cx(band, grain)}>
        <div className={css({ pt: '4px', pb: '18px' })}>
          {place.base.endsWith('/skills') && (
            <div className={css({ mb: '6px' })}>
              <Back plain to={place.base.slice(0, -'/skills'.length)}>
                {t('skills.to-hobbies')}
              </Back>
            </div>
          )}
          <h1
            className={css({
              mb: '18px',
              fontFamily: 'var(--display)',
              fontSize: 'clamp(58px, 19vw, 110px)',
              fontWeight: 800,
              letterSpacing: '-.06em',
              lineHeight: '.88',
              '&:lang(ja), &:lang(th)': { fontSize: '46px', letterSpacing: 0, lineHeight: '1.2' }
            })}
          >
            {t('skills.title')}
          </h1>
          <SearchField value={query} onChange={setQuery} label={t('skills.find-all')} />
        </div>
      </div>
      <p role="status" className={css({ srOnly: true })}>
        {found &&
          (found.length
            ? t('skills.found-count', { count: found.length })
            : t('skills.none-found', { query: query.trim() }))}
      </p>
      {found ? (
        <section className={cx(block, css({ minHeight: '60vh', pt: '10px' }))}>
          {found.slice(0, FOUND).map(({ hobby, skill }) => (
            <SkillRow
              key={`${hobby.id}/${skill.id}`}
              plain
              hobby={hobby}
              skill={skill}
              mark={marksOf(hobby)[skill.id]}
              side={from(hobby)}
            />
          ))}
          {!found.length && (
            <p className={css({ py: '14px' })}>{t('skills.none-found', { query: query.trim() })}</p>
          )}
        </section>
      ) : (
        <>
          {active.length > 0 && (
            <div
              className={cx(
                grain,
                css({
                  display: 'flow-root',
                  borderBottom: '4px solid',
                  pb: '18px',
                  bg: 'var(--cream)',
                  borderImage: 'var(--dots) 8 16 round'
                })
              )}
            >
              <div className={block}>
                {learning.length > 0 && (
                  <section>
                    <h2 className={big}>{t('skills.learning-now')}</h2>
                    {learning.slice(0, open ? undefined : MOST).map(({ hobby, skill }) => (
                      <SkillRow
                        key={`${hobby.id}/${skill.id}`}
                        plain
                        hobby={hobby}
                        skill={skill}
                        mark="learning"
                        what={false}
                        side={
                          <span className={css({ fontSize: '15px', textAlign: 'right' })}>
                            {lately(hobby.id, skill.id, logOf(hobby).skills[skill.id], today) ??
                              nameIn(place.lang, hobby)}
                          </span>
                        }
                      />
                    ))}
                    {learning.length > MOST && !open && (
                      <button className={inked} onClick={() => setOpen(true)}>
                        {t('skills.show-all', { count: learning.length })}
                      </button>
                    )}
                  </section>
                )}
                {next.length > 0 && (
                  <section>
                    <h2 className={big}>{t('skills.worth-next')}</h2>
                    {next.map(({ hobby, skill }) => (
                      <SkillRow
                        key={hobby.id}
                        plain
                        hobby={hobby}
                        skill={skill}
                        what={false}
                        side={from(hobby)}
                      />
                    ))}
                  </section>
                )}
                {faded.length > 0 && (
                  <section>
                    <h2 className={big}>{t('skills.still')}</h2>
                    {faded.map(({ hobby, skill }) => (
                      <div key={`${hobby.id}/${skill.id}`} className={css({ pb: '12px' })}>
                        <SkillRow
                          plain
                          hobby={hobby}
                          skill={skill}
                          mark="learned"
                          what={false}
                          side={from(hobby)}
                        />
                        <div className={css({ display: 'flex', gap: '8px' })}>
                          <button
                            className={cx(press(), css({ minHeight: '46px!', fontSize: '15px!' }))}
                            onClick={() => setSeen(hobby.id, skill.id)}
                          >
                            {t('skills.still-yes')}
                          </button>
                          <button
                            className={cx(press(), css({ minHeight: '46px!', fontSize: '15px!' }))}
                            onClick={() => setMarks(hobby.id, { [skill.id]: 'learning' })}
                          >
                            {t('skills.still-no')}
                          </button>
                        </div>
                      </div>
                    ))}
                  </section>
                )}
                <p
                  className={css({
                    display: 'flex',
                    gap: '12px',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    mt: '16px'
                  })}
                >
                  <span className={dim}>
                    {(week.tries > 0 || week.learned > 0) &&
                      `${t('skills.this-week')}${joint(':')}${t('skills.tries', { count: week.tries })}${joint(',')}${t('skills.newly-learned', { count: week.learned })}`}
                  </span>
                  <a href={href('me')} className={press({ main: true })}>
                    {t('skills.progress')}
                  </a>
                </p>
              </div>
            </div>
          )}
          <div
            className={css({
              _wide: { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }
            })}
          >
            {hobbies.map((hobby) => (
              <HobbyRow key={hobby.id} hobby={hobby} marks={marksOf(hobby)} log={logOf(hobby)} />
            ))}
          </div>
        </>
      )}
    </>
  );
};
