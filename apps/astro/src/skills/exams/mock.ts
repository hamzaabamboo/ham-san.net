import type { Grade, Task } from './types';

/** A mock exam is the list of what happened. Everything else is worked out from it, so the last step can always be taken back. */
export type Step = { landed: boolean };
export type State = {
  task: number;
  landed: number;
  missed: number;
  left: number;
  need: number;
  result?: 'passed' | 'failed';
  per: number[];
};

const limits = (task: Task) =>
  task.kind === 'tries'
    ? { need: task.need, tries: task.tries }
    : { need: 1, tries: 'tries' in task ? (task.tries ?? 1) : task.kind === 'run' ? Infinity : 1 };

export const stateOf = (grade: Grade, steps: Step[]): State => {
  let task = 0;
  let [landed, missed, misses] = [0, 0, 0];
  const per: number[] = [];
  for (const step of steps) {
    if (step.landed) landed += 1;
    else [missed, misses] = [missed + 1, misses + 1];
    const { need, tries } = limits(grade.tasks[task]);
    // Failed as soon as the tries that are left cannot reach the number any more.
    if (missed > tries - need || misses >= (grade.misses ?? Infinity))
      return {
        task,
        landed,
        missed,
        need,
        left: tries - landed - missed,
        result: 'failed',
        per: [...per, landed]
      };
    if (landed < need) continue;
    per.push(landed);
    if (task === grade.tasks.length - 1)
      return { task, landed, missed, need, left: tries - landed - missed, result: 'passed', per };
    task += 1;
    [landed, missed] = [0, 0];
  }
  const { need, tries } = limits(grade.tasks[task]);
  return { task, landed, missed, need, left: tries - landed - missed, per };
};

/** Seconds one run may take at the slowest allowed speed. */
export const slowest = (count: number, perMinute: number) => (count / perMinute) * 60;

/** The exam somebody takes: the fixed tasks, and the ones they chose. */
export const withChosen = (grade: Grade, chosen: Task[]): Grade => ({
  ...grade,
  choose: undefined,
  tasks: grade.tasks.filter((task) => !task.option || chosen.includes(task))
});
export const reaches = (task: Extract<Task, { kind: 'score' }>, value: number) =>
  task.less ? value < task.score : value >= task.score;
