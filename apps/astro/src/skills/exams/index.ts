import type { Marks } from '../app/progress';
import { dayOf, type Entry } from '../log/log';
import { bestOf } from '../log/read';
import { cubeExams } from './cube';
import { dartsExams } from './darts';
import { jugglingExams } from './juggling';
import { jumpRopeExams } from './jump-rope';
import { kendamaExams } from './kendama';
import { penSpinningExams } from './pen-spinning';
import { photographyExams } from './photography';
import { pianoExams } from './piano';
import { shogiExams } from './shogi';
import { typingExams } from './typing';
import { yoyoExams } from './yoyo';
import type { Exam, Grade, NoExam, Task } from './types';

export const exams: Exam[] = [
  ...shogiExams,
  ...kendamaExams,
  ...yoyoExams,
  ...penSpinningExams,
  ...jumpRopeExams,
  ...jugglingExams,
  ...cubeExams,
  ...dartsExams,
  ...typingExams,
  ...pianoExams,
  ...photographyExams
];
export const noExams: NoExam[] = [
  {
    hobby: 'balisong',
    read: '2026-12-29',
    why: 'Makers and clubs publish trick lists, but we found no body that examines anybody.'
  },
  {
    hobby: 'cardistry',
    read: '2026-12-29',
    why: 'There are contests and lists by level, but we found no body that examines anybody.'
  }
];
export const examsOf = (hobby: string) => exams.filter((exam) => exam.hobby === hobby);

/** Something the examiners judge, or a row of its own, is different in every grade, even under the same name. */
const ownInEveryGrade = (task: Task) => task.kind === 'judged' || task.kind === 'run';
/** Tasks without a sheet can still be ticked off. They are kept in the log under this name. The same trick in two grades is one tick. */
export const taskId = (exam: Exam, grade: Grade, task: Task) =>
  task.skill ??
  [exam.id, ...(ownInEveryGrade(task) ? [grade.id] : []), task.ja ?? task.name].join('/');
/** Ticked before the trick had a sheet of its own, under the name of the task. */
const tickedBefore = (exam: Exam, grade: Grade, task: Task, log: Record<string, Entry>) =>
  !!task.skill && !!log[taskId(exam, grade, { ...task, skill: undefined })]?.learned;
export const isClosed = (closed: Exam['closed'], today = dayOf()) =>
  !!closed && (!closed.from || today >= closed.from);
/** Counted and timed tasks need the number itself. For everything else the trick has to be learned. */
export const isCovered = (
  exam: Exam,
  grade: Grade,
  task: Task,
  marks: Marks,
  log: Record<string, Entry>
) => {
  const entry = log[taskId(exam, grade, task)];
  if (task.kind === 'count') return (bestOf(entry, false, task.perMinute)?.[0] ?? 0) >= task.count;
  if (task.kind === 'clock')
    return (
      (task.skill ? marks[task.skill] === 'learned' : !!entry?.learned) ||
      (bestOf(entry, true)?.[0] ?? Infinity) <= task.seconds
    );
  if (task.kind === 'score') {
    const best = [entry, ...(task.from ?? []).map((id) => log[id])]
      .map((each) => bestOf(each, task.less)?.[0])
      .filter((value) => value !== undefined);
    return best.some((value) => (task.less ? value < task.score : value >= task.score));
  }
  return task.skill
    ? marks[task.skill] === 'learned' || tickedBefore(exam, grade, task, log)
    : !!entry?.learned;
};

export const coverOf = (exam: Exam, grade: Grade, marks: Marks, log: Record<string, Entry>) => {
  const done = (task: Task) => isCovered(exam, grade, task, marks, log);
  const fixed = grade.tasks.filter((task) => !task.option);
  const chosen = Math.min(
    grade.choose ?? 0,
    grade.tasks.filter((task) => task.option && done(task)).length
  );
  return {
    covered: fixed.filter(done).length + chosen,
    all: fixed.length + (grade.choose ?? 0),
    missing: [
      ...fixed.filter((task) => !done(task)),
      ...(chosen < (grade.choose ?? 0)
        ? grade.tasks.filter((task) => task.option && !done(task))
        : [])
    ]
  };
};
/** The grade above the highest one that is covered, or the last one. Nothing for an exam that has ended. */
export const nextGrade = (exam: Exam, marks: Marks, log: Record<string, Entry>) => {
  const held = isClosed(exam.closed) ? [] : exam.grades.filter(({ closed }) => !isClosed(closed));
  const covers = (grade?: Grade) => !!grade && !coverOf(exam, grade, marks, log).missing.length;
  const open = held.filter(
    ({ after }) => !after || covers(exam.grades.find(({ id }) => id === after))
  );
  return open[open.findLastIndex(covers) + 1] ?? open.at(-1);
};
