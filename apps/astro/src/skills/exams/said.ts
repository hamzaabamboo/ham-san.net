import type { Exam } from './types';

/** Every English sentence of an exam that a visitor reads: rules, conditions, notes and how to take it. */
export const textsOfExam = (exam: Exam) =>
  new Set(
    [
      ...exam.rules,
      exam.take.text,
      exam.closed?.text,
      ...exam.grades.flatMap(({ notes = [], closed, tasks }) => [
        ...notes,
        closed?.text,
        ...tasks.flatMap((task) => [task.note, ...('run' in task ? task.run : [])])
      ])
    ].filter((text) => !!text) as string[]
  );

let known: Record<string, string> = {};
let language = 'en';
/** The exam texts of the open hobby, by their English sentence: when that changes, its old translation is no longer found. */
export const speak = (entries: Record<string, string> | undefined, lang: string) => {
  known = entries ?? {};
  language = lang;
};
export const said = (text: string) =>
  known[text] ? { text: known[text], lang: language } : { text, lang: 'en' };
