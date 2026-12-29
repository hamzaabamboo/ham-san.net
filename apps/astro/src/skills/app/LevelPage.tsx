import { css } from 'styled-system/css';
import { textsOf } from '../data/texts';
import type { Hobby } from '../data/types';
import { BackToHobby, Page, press, Title, title } from './parts';
import { alsoOf, nameIn, t } from './place';
import { useMarks } from './progress';
import { href, link } from './route';
import { stop, Words } from './Words';

/** One whole level on a page, to look at while practising or to print. */
export const LevelPage = ({ hobby, stage }: { hobby: Hobby; stage: number }) => {
  const marks = useMarks(hobby.id);
  return (
    <Page
      head={
        <Title
          back={<BackToHobby hobby={hobby} />}
          tool={
            <button className={press()} onClick={() => window.print()}>
              {t('skills.print')}
            </button>
          }
        >
          <h1 className={title} lang={hobby.names ?? 'en'}>
            {hobby.names ? nameIn(hobby.names, hobby) : hobby.name}: {hobby.stages[stage].name}
          </h1>
        </Title>
      }
    >
      <div
        className={css({
          _wide: { columnGap: '32px', columnCount: 2 },
          '@media print': {
            columnGap: '8mm',
            fontSize: '10.5px',
            lineHeight: '1.35',
            columnCount: 2
          }
        })}
      >
        {hobby.skills
          .filter((skill) => skill.stage === stage)
          .map((skill) => ({ skill, texts: textsOf(skill), also: alsoOf(skill) }))
          .map(({ skill, texts, also }) => (
            <section
              key={skill.id}
              lang={texts.lang}
              className={css({
                borderTop: '2px solid currentColor',
                pt: '8px',
                pb: '16px',
                breakInside: 'avoid',
                '@media print': { borderTopWidth: '1px', pt: '1mm', pb: '3mm' }
              })}
            >
              <h2 className={css({ fontSize: '1.15em', fontWeight: 800, lineHeight: '1.25' })}>
                <a lang={skill.called ?? 'en'} {...link(href(hobby.id, skill.id))}>
                  <Words>{skill.name}</Words>
                </a>
                {also && (
                  <span
                    lang={also.lang}
                    className={css({ ml: '8px', fontSize: '.85em', fontWeight: 500 })}
                  >
                    {also.text}
                  </span>
                )}
                {marks[skill.id] === 'learned' && ' ✓'}
              </h2>
              <ol className={css({ pl: '1.3em', fontSize: '.97em', listStyle: 'decimal' })}>
                {texts.steps.map((step, index) => (
                  <li key={index}>
                    <Words>{step}</Words>
                  </li>
                ))}
              </ol>
              <p className={css({ mt: '4px', fontSize: '.93em' })}>
                <b>
                  <Words>{texts.wrong[0][0]}</Words>
                  {stop(texts.lang)}
                </b>{' '}
                <Words>{texts.wrong[0][1]}</Words>
              </p>
              {texts.goal && (
                <p className={css({ fontSize: '.93em' })}>
                  <Words>{t('skills.pass-mark', { mark: texts.goal })}</Words>
                </p>
              )}
            </section>
          ))}
      </div>
    </Page>
  );
};
