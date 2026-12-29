import { useLayoutEffect, useRef, type ReactNode } from 'react';
import type { Hobby } from '../data/types';
import { examsOf } from '../exams';
import { CardPage } from './CardPage';
import { ExamPage, GradePage } from './ExamPage';
import { LevelPage } from './LevelPage';
import { LevelUp } from './LevelUp';
import { ListPage } from './ListPage';
import { MockPage } from './MockPage';
import { ProgressPage } from './ProgressPage';
import { useMarks } from './progress';
import { cameBy, leftAt, useRoute } from './route';
import { TreePage } from './TreePage';
import { useView } from './view';

const pageOf = (hobby: Hobby, page: string | undefined, rest: string[]): ReactNode => {
  if (page === 'progress') return <ProgressPage hobby={hobby} />;
  const stage = Number(rest[0]) - 1;
  if (page === 'level' && hobby.stages[stage]) return <LevelPage hobby={hobby} stage={stage} />;
  if (page !== 'exam') return undefined;
  const exam = examsOf(hobby.id).find(({ id }) => id === rest[0]);
  const grade = exam?.grades.find(({ id }) => id === rest[1]);
  if (!exam) return <ProgressPage hobby={hobby} />;
  if (!grade) return <ExamPage hobby={hobby} exam={exam} />;
  return rest[2] === 'try' ? (
    <MockPage key={grade.id} hobby={hobby} exam={exam} grade={grade} />
  ) : (
    <GradePage hobby={hobby} exam={exam} grade={grade} />
  );
};

/** Everything below the address of one hobby. An open sheet always stands on the map or the list it was opened from. */
export const HobbyPage = ({ hobby }: { hobby: Hobby }) => {
  const { page, skill, rest } = useRoute();
  const view = useView();
  const marks = useMarks(hobby.id);
  const open = hobby.skills.find((entry) => entry.id === skill)?.id;
  // Card, map and list stay under an open sheet, so that is one page.
  const at = page ? [page, ...rest].join('/') : '';
  const before = useRef(at);
  useLayoutEffect(() => {
    if (before.current === at) return;
    before.current = at;
    scrollTo({ top: cameBy() === 'back' ? leftAt() : 0, behavior: 'instant' });
    const heading = open
      ? undefined
      : document.querySelector<HTMLElement>('[data-field] h1, [data-tree] h1');
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }, [at, open]);
  return (
    <>
      {pageOf(hobby, page, rest) ??
        (view === 'card' ? (
          <CardPage hobby={hobby} open={open} />
        ) : view === 'list' ? (
          <ListPage hobby={hobby} open={open} />
        ) : (
          <TreePage hobby={hobby} open={open} />
        ))}
      <LevelUp hobby={hobby} marks={marks} page={[page, skill, ...rest].join('/')} />
    </>
  );
};
