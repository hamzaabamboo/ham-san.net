import type { ReactNode } from 'react';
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
import { useRoute } from './route';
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
