import type { Hobby } from '../data/types';
import { examsOf } from '../exams';
import { examShort, gradeOf } from './place';

/** What a page below a hobby is called: `parts` is the address after the hobby. */
export const pageName = (
  hobby: Hobby,
  [first, second, third, fourth]: string[],
  words: { progress: string; mock: string },
  lang: string
) => {
  if (first === 'progress') return words.progress;
  if (first === 'level') return hobby.stages[Number(second) - 1]?.name;
  if (first !== 'exam') return hobby.skills.find(({ id }) => id === first)?.name;
  const exam = examsOf(hobby.id).find(({ id }) => id === second);
  const grade = exam?.grades.find(({ id }) => id === third);
  const name = exam && (grade ? gradeOf(exam, grade, lang) : examShort(exam, lang));
  return name && fourth === 'try' ? `${words.mock}, ${name}` : name;
};
