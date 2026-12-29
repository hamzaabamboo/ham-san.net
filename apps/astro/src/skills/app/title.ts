import type { Hobby } from '../data/types';
import { examsOf } from '../exams';

/** What a page below a hobby is called: `parts` is the address after the hobby. */
export const pageName = (hobby: Hobby, [first, second, third]: string[], progress: string) => {
  if (first === 'progress') return progress;
  if (first === 'level') return hobby.stages[Number(second) - 1]?.name;
  if (first !== 'exam') return hobby.skills.find(({ id }) => id === first)?.name;
  const exam = examsOf(hobby.id).find(({ id }) => id === second);
  return (
    exam && [exam.short, exam.grades.find(({ id }) => id === third)?.name].filter(Boolean).join(' ')
  );
};
