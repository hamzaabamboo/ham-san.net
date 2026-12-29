import { css } from 'styled-system/css';
import type { Hobby } from '../data/types';
import { BackToHobby, Page, press, Title, title } from './parts';
import { t } from './place';
import { useMarks } from './progress';
import { href, link } from './route';
import { Words } from './Words';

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
          <h1 className={title} lang="en">
            {hobby.name}: {hobby.stages[stage].name}
          </h1>
        </Title>
      }
    >
      <div
        lang="en"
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
          .map((skill) => (
            <section
              key={skill.id}
              className={css({
                borderTop: '2px solid currentColor',
                pt: '8px',
                pb: '16px',
                breakInside: 'avoid',
                '@media print': { borderTopWidth: '1px', pt: '1mm', pb: '3mm' }
              })}
            >
              <h2 className={css({ fontSize: '1.15em', fontWeight: 800, lineHeight: '1.25' })}>
                <a {...link(href(hobby.id, skill.id))}>
                  <Words>{skill.name}</Words>
                </a>
                {skill.ja && (
                  <span
                    lang="ja"
                    className={css({ ml: '8px', fontSize: '.85em', fontWeight: 500 })}
                  >
                    {skill.ja}
                  </span>
                )}
                {marks[skill.id] === 'learned' && ' ✓'}
              </h2>
              <ol className={css({ pl: '1.3em', fontSize: '.97em', listStyle: 'decimal' })}>
                {skill.steps.map((step) => (
                  <li key={step}>
                    <Words>{step}</Words>
                  </li>
                ))}
              </ol>
              <p className={css({ mt: '4px', fontSize: '.93em' })}>
                <b>
                  <Words>{skill.wrong[0][0]}</Words>.
                </b>{' '}
                <Words>{skill.wrong[0][1]}</Words>
              </p>
              {skill.goal && (
                <p className={css({ fontSize: '.93em' })}>
                  <Words>{t('skills.pass-mark', { mark: skill.goal[0] })}</Words>
                </p>
              )}
            </section>
          ))}
      </div>
    </Page>
  );
};
