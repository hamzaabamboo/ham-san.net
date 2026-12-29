import { afterAll, beforeEach, expect, test } from 'bun:test';

const memory = new Map<string, string>();
const before = { localStorage: globalThis.localStorage, window: globalThis.window };
afterAll(() => {
  Object.assign(globalThis, before);
});
Object.assign(globalThis, {
  localStorage: {
    getItem: (key: string) => memory.get(key) ?? null,
    setItem: (key: string, text: string) => void memory.set(key, text),
    removeItem: (key: string) => void memory.delete(key)
  },
  window: Object.assign(new EventTarget(), { location: { href: 'http://x/' } })
});
const { addMock, addResult, addTry, dropResult, logKey, readLog, setLearned, setNote, setSeen } =
  await import('../src/skills/log/log');
const { bestOf, daysBetween, lastDone, mayHaveFaded, shift, triesOn } =
  await import('../src/skills/log/read');
const { parseAmount } = await import('../src/skills/log/amount');
const { joinLog } = await import('../src/skills/log/join');
const { merge, stableJson } = await import('../src/skills/personal-sync/merge');
const { keySkills, levelOf, standsOf } = await import('../src/skills/log/level');
const { coverOf, exams, isClosed, isCovered, nextGrade, taskId } =
  await import('../src/skills/exams');
const { stateOf, withChosen } = await import('../src/skills/exams/mock');
const { measureOf, measured } = await import('../src/skills/log/measures');
const { hobbies, hobbyById } = await import('../src/skills/data');

/** Two devices: each has its own storage, and both know `base`. */
const on = (name: string, start: string | null, work: () => void) => {
  memory.clear();
  memory.set('skill-tree:device', name);
  if (start) memory.set(logKey('kendama'), start);
  work();
  return JSON.parse(memory.get(logKey('kendama')) ?? '{"skills":{}}');
};
const join = (base: unknown, mine: unknown, theirs: unknown) => {
  const there = merge(base, mine, theirs, 'mine', joinLog).value;
  const back = merge(base, theirs, mine, 'mine', joinLog).value;
  expect(stableJson(there)).toBe(stableJson(back));
  return there as ReturnType<typeof readLog>;
};
beforeEach(() => memory.clear());

test('a try is taken back on its own day, also after midnight', () => {
  const real = Date;
  const at = (now: string) => {
    globalThis.Date = class extends real {
      constructor(...given: [string]) {
        super(...(given.length ? given : ([now] as [string])));
      }
    } as DateConstructor;
  };
  try {
    at('2026-12-31T23:59:00');
    const takeBack = addTry('kendama', 'spike', true);
    addTry('kendama', 'spike', false);
    at('2027-01-01T00:00:30');
    takeBack();
    const { spike } = readLog('kendama').skills;
    expect(triesOn(spike, '2026-12-31')).toEqual([0, 1]);
    expect(triesOn(spike, '2027-01-01')).toEqual([0, 0]);
  } finally {
    globalThis.Date = real;
  }
});
test('tries made offline on two devices are added up', () => {
  const base = on('phone', null, () => {
    addTry('kendama', 'spike', true, 1, '2026-12-29');
  });
  const phone = on('phone', JSON.stringify(base), () => {
    for (let i = 0; i < 4; i++) addTry('kendama', 'spike', true, 1, '2026-12-29');
    addTry('kendama', 'spike', false, 1, '2026-12-29');
  });
  const mac = on('mac', JSON.stringify(base), () => {
    for (let i = 0; i < 2; i++) addTry('kendama', 'spike', false, 1, '2026-12-29');
  });
  expect(triesOn(join(base, phone, mac).skills.spike, '2026-12-29')).toEqual([5, 8]);
  expect(triesOn(join(undefined, phone, mac).skills.spike, '2026-12-29')).toEqual([5, 8]);
});
test('a try that is taken back stays away after joining', () => {
  const base = on('phone', null, () => {
    addTry('kendama', 'spike', true, 1, '2026-12-29');
    addTry('kendama', 'spike', true, 1, '2026-12-29');
  });
  const phone = on('phone', JSON.stringify(base), () =>
    addTry('kendama', 'spike', true, -1, '2026-12-29')
  );
  const mac = on('mac', JSON.stringify(base), () =>
    addTry('kendama', 'bird', true, 1, '2026-12-29')
  );
  const joined = join(base, phone, mac);
  expect(triesOn(joined.skills.spike, '2026-12-29')).toEqual([1, 1]);
  expect(triesOn(joined.skills.bird, '2026-12-29')).toEqual([1, 1]);
});
test('results, mock exams, dates and notes of both devices stay', () => {
  const base = on('phone', null, () => {
    addResult('kendama', 'moshikame', 40, undefined, '2026-12-01');
    setNote('kendama', 'moshikame', 'slow');
  });
  const old = Object.keys(base.skills.moshikame.results)[0];
  const phone = on('phone', JSON.stringify(base), () => {
    addResult('kendama', 'moshikame', 64, undefined, '2026-12-28');
    setLearned('kendama', 'moshikame', true, '2026-12-28');
    setNote('kendama', 'moshikame', 'knees');
    addMock('kendama', { exam: 'jka', grade: '10kyu', day: '2026-12-28', passed: true });
  });
  const mac = on('mac', JSON.stringify(base), () => {
    dropResult('kendama', 'moshikame', old);
    addResult('kendama', 'moshikame', 51, undefined, '2026-12-27');
    setLearned('kendama', 'moshikame', true, '2026-12-27');
    setSeen('kendama', 'moshikame', '2026-12-29');
    setNote('kendama', 'moshikame', 'elbow still');
    addMock('kendama', { exam: 'jka', grade: '9kyu', day: '2026-12-27', passed: false, at: 1 });
  });
  const joined = join(base, phone, mac);
  const entry = joined.skills.moshikame;
  expect(
    Object.values(entry.results!)
      .map(([value]) => value)
      .sort()
  ).toEqual([51, 64]);
  expect(bestOf(entry)).toEqual([64, '2026-12-28']);
  expect(entry.learned).toBe('2026-12-27');
  expect(entry.seen).toBe('2026-12-29');
  expect(entry.note).toBe('elbow still\nknees');
  expect(Object.keys(joined.exams!).length).toBe(2);
});
test('what was deleted stays deleted when another device changed the same trick', () => {
  const base = on('phone', null, () => {
    addResult('kendama', 'moshikame', 40, undefined, '2026-12-01');
    setNote('kendama', 'spike', 'old note');
  });
  const [old] = Object.keys(base.skills.moshikame.results);
  const phone = on('phone', JSON.stringify(base), () => {
    dropResult('kendama', 'moshikame', old);
    setNote('kendama', 'spike', '');
  });
  const mac = on('mac', JSON.stringify(base), () => {
    addResult('kendama', 'moshikame', 55, undefined, '2026-12-02');
    addTry('kendama', 'spike', true, 1, '2026-12-02');
  });
  const joined = join(base, phone, mac);
  expect(Object.values(joined.skills.moshikame.results!).map(([value]) => value)).toEqual([55]);
  expect(joined.skills.spike.note).toBeUndefined();
  expect(triesOn(joined.skills.spike, '2026-12-02')).toEqual([1, 1]);
});
test('broken text does not lose the app', () => {
  memory.set(logKey('darts'), '{broken');
  expect(readLog('darts').skills).toEqual({});
});
test('days: shift, distance, fading', () => {
  expect(shift('2026-12-29', -31)).toBe('2026-11-28');
  expect(daysBetween('2026-12-29', '2027-01-02')).toBe(4);
  expect(lastDone({ learned: '2026-10-01', seen: '2026-11-01' })).toBe('2026-11-01');
  expect(mayHaveFaded({ learned: '2026-10-01' }, '2026-12-29')).toBe(true);
  expect(mayHaveFaded({ learned: '2026-10-01', seen: '2026-12-01' }, '2026-12-29')).toBe(false);
  expect(mayHaveFaded(undefined, '2026-12-29')).toBe(false);
});
test('a level needs all key tricks, three quarters of it and the levels before', () => {
  const kendama = hobbyById('kendama')!;
  const keys = keySkills(kendama);
  const learn = (ids: string[]) => Object.fromEntries(ids.map((id) => [id, 'learned' as const]));
  const stage = (number: number) =>
    kendama.skills.filter((skill) => skill.stage === number).map(({ id }) => id);
  expect(levelOf(standsOf(kendama, {}))).toBe(0);
  expect(levelOf(standsOf(kendama, learn(stage(1))))).toBe(0);
  expect(levelOf(standsOf(kendama, learn(stage(0))))).toBe(1);
  expect(
    levelOf(standsOf(kendama, learn([...stage(0), ...stage(1).filter((id) => keys.has(id))])))
  ).toBe(2);
  expect(
    levelOf(standsOf(kendama, learn([...stage(0), ...stage(1).filter((id) => id !== 'spike')])))
  ).toBe(1);
  for (const hobby of hobbies)
    expect(levelOf(standsOf(hobby, learn(hobby.skills.map(({ id }) => id))))).toBe(
      hobby.stages.length
    );
});

const jka = exams.find((exam) => exam.id === 'jka')!;
const grade = (id: string) => jka.grades.find((entry) => entry.id === id)!;
const run = (text: string) => [...text].map((sign) => ({ landed: sign === 'o' }));
test('mock exam: passes, moves on early and stops when it cannot be reached', () => {
  expect(stateOf(grade('9kyu'), run('oo'))).toMatchObject({ task: 1, landed: 0, left: 10 });
  expect(stateOf(grade('9kyu'), run('xoxoxo')).result).toBe('passed');
  expect(stateOf(grade('9kyu'), run('xxxxxxxx')).result).toBeUndefined();
  expect(stateOf(grade('9kyu'), run('xxxxxxxxx'))).toMatchObject({ result: 'failed', task: 0 });
  expect(stateOf(grade('1kyu'), run('x')).result).toBeUndefined();
  expect(stateOf(grade('1kyu'), run('xx')).result).toBe('failed');
  expect(stateOf(grade('shodan'), run('x')).result).toBe('failed');
});
test('covered: the number itself for moshikame, the trick for the rest', () => {
  const log = {
    moshikame: {
      results: {
        a: [120, '2026-12-01', 140] as [number, string, number],
        b: [900, '2026-12-02'] as [number, string]
      }
    }
  };
  const [count] = grade('jun-shodan').tasks;
  expect(isCovered(jka, grade('jun-shodan'), count, { moshikame: 'learned' }, {})).toBe(false);
  expect(isCovered(jka, grade('jun-shodan'), count, {}, log)).toBe(true);
  expect(isCovered(jka, grade('shodan'), grade('shodan').tasks[0], {}, log)).toBe(false);
  const marks = { candlestick: 'learned', spike: 'learned' } as const;
  const cups = { ...marks, 'big-cup': 'learned', 'small-cup': 'learned' } as const;
  expect(nextGrade(jka, marks, {})?.id).toBe('10kyu');
  expect(nextGrade(jka, cups, {})?.id).toBe('8kyu');
  expect(
    nextGrade(
      jka,
      {
        spike: 'learned',
        airplane: 'learned',
        'swing-spike': 'learned',
        'around-japan': 'learned'
      },
      {}
    )?.id
  ).toBe('2kyu');
  expect(coverOf(jka, grade('6kyu'), cups, {})).toMatchObject({ covered: 2, all: 3 });
});
test('an exam that has ended is never the next goal', () => {
  const closed = { text: 'ended', url: 'https://example.org' };
  expect(nextGrade({ ...jka, closed }, {}, {})).toBeUndefined();
  expect(
    nextGrade({ ...jka, grades: [{ ...jka.grades[0], closed }, ...jka.grades.slice(1)] }, {}, {})
      ?.id
  ).toBe('9kyu');
});
test('juggling: free choice, and five misses end it', () => {
  const jja = exams.find((exam) => exam.id === 'jja')!;
  const ninth = jja.grades.find(({ id }) => id === '9kyu')!;
  expect(coverOf(jja, ninth, {}, {})).toMatchObject({ covered: 0, all: 4 });
  const log = Object.fromEntries(
    ninth.tasks
      .filter(({ option }) => option)
      .map((task) => [`jja/${task.ja}`, { learned: '2026-12-29' }])
  );
  expect(coverOf(jja, ninth, {}, log)).toMatchObject({ covered: 2, all: 4 });
  const taken = withChosen(ninth, ninth.tasks.filter(({ option }) => option).slice(0, 2));
  expect(taken.tasks.length).toBe(4);
  expect(stateOf(taken, run('xxoxox')).result).toBeUndefined();
  expect(stateOf(taken, run('xxoxoxx'))).toMatchObject({ result: 'failed', task: 2 });
  expect(stateOf(taken, run('xxoxoxoo')).result).toBe('passed');
});
test('results: a time has to stay under the limit, a score has to reach it', () => {
  const scj = exams.find((exam) => exam.id === 'scj')!;
  const timed = (seconds: number) => ({
    timing: { results: { a: [seconds, '2026-12-01'] as [number, string] } }
  });
  const dan = (name: string) => scj.grades.find((entry) => entry.name === name)!;
  expect(isCovered(scj, dan('三段'), dan('三段').tasks[0], {}, timed(60))).toBe(false);
  expect(isCovered(scj, dan('三段'), dan('三段').tasks[0], {}, timed(59.99))).toBe(true);
  const nikken = exams.find((exam) => exam.id === 'nikken-en')!;
  const typed = { 'speed-2kyu': { results: { a: [1200, '2026-12-01'] as [number, string] } } };
  expect(nextGrade(nikken, {}, typed)?.name).toBe('準1級');
});
test('measured skills exist', () => {
  for (const [hobby, ids] of Object.entries(measured))
    for (const id of ids)
      expect(
        hobbyById(hobby)!.skills.some((skill) => skill.id === id),
        `${hobby}/${id}`
      ).toBe(true);
});
test('a judged task or a row counts only in its own grade, a trick in all of them', () => {
  for (const [exam, id] of [
    ['yamaha-concert', 'intro-1'],
    ['jsa', '10kyu'],
    ['nawatobi', 'start-5']
  ] as const) {
    const one = exams.find((entry) => entry.id === exam)!;
    const first = one.grades.find((entry) => entry.id === id)!;
    const log = Object.fromEntries(
      first.tasks.map((task) => [taskId(one, first, task), { learned: '2026-12-29' }])
    );
    expect(
      one.grades
        .filter((entry) => !coverOf(one, entry, {}, log).missing.length)
        .map((entry) => entry.id)
    ).toEqual([id]);
  }
  const [shodan, nidan] = [grade('shodan'), grade('nidan')];
  const inward = (entry: typeof shodan) => entry.tasks.find((task) => task.ja === 'うらふりけん')!;
  expect(taskId(jka, shodan, inward(shodan))).toBe(taskId(jka, nidan, inward(nidan)));
});
test('a grade for holders of another one is offered only to them', () => {
  const photo = exams.find(({ id }) => id === 'photo-master')!;
  expect(nextGrade(photo, {}, {})).toBeUndefined();
  const first = photo.grades.find(({ id }) => id === '1')!;
  const all = Object.fromEntries(
    first.tasks.map((task) => [
      taskId(photo, first, task),
      { learned: '2026-12-29', results: { a: [1e6, '2026-12-29'] as [number, string] } }
    ])
  );
  expect(coverOf(photo, first, {}, all).missing).toEqual([]);
  expect(nextGrade(photo, {}, all)?.id).toBe('ex');
});
test('an exam that ends later is still held until then', () => {
  const closed = { text: 'last round', url: 'https://example.org', from: '2027-03-01' };
  expect(isClosed(closed, '2027-02-28')).toBe(false);
  expect(isClosed(closed, '2027-03-01')).toBe(true);
});
test('exam data: every sheet exists, every number is possible', () => {
  for (const exam of exams) {
    const hobby = hobbyById(exam.hobby)!;
    expect(new Set(exam.grades.map(({ id }) => id)).size).toBe(exam.grades.length);
    for (const { tasks, choose = 0 } of exam.grades)
      expect(tasks.filter(({ option }) => option).length).toBeGreaterThanOrEqual(choose);
    for (const { tasks } of exam.grades)
      for (const task of tasks) {
        for (const id of [
          task.skill,
          task.near,
          ...(task.kind === 'score' ? (task.from ?? []) : [])
        ])
          if (id)
            expect(
              hobby.skills.some((skill) => skill.id === id),
              `${exam.id} ${id}`
            ).toBe(true);
        if (task.kind === 'tries') expect(task.need).toBeLessThanOrEqual(task.tries);
      }
  }
});
test('typed numbers: thousands, decimals and times', () => {
  for (const [text, value] of [
    ['2,000', 2000],
    ['1,234,567', 1234567],
    ['2000', 2000],
    ['1,5', 1.5],
    ['58.2', 58.2],
    ['２，０００', 2000],
    ['', undefined],
    ['0', undefined],
    ['ten', undefined]
  ] as const)
    expect(parseAmount(text)).toBe(value);
  for (const [text, value] of [
    ['1:23.4', 83.4],
    ['12,345', 12.345],
    ['58,2', 58.2],
    ['1:2:3', undefined]
  ] as const)
    expect(parseAmount(text, true)).toBe(value);
});
test('an exam task that counts has a number field on its sheet', () => {
  for (const exam of exams)
    for (const { tasks } of exam.grades)
      for (const task of tasks)
        if (task.skill && (task.kind === 'count' || task.kind === 'score')) {
          expect([task.skill, measured[exam.hobby]?.includes(task.skill)]).toEqual([
            task.skill,
            true
          ]);
          expect(measureOf(exam.hobby, task.skill)?.unit, task.skill).toBe(task.unit);
        }
});
test('a new sheet keeps counts, times and marks saved under the exam task name', () => {
  const result = (n: number) => ({ results: { a: [n, '2026-12-29'] as [number, string] } });
  const jja = exams.find(({ id }) => id === 'jja')!;
  const eighth = jja.grades.find(({ id }) => id === '8kyu')!;
  const claw = eighth.tasks.find(({ skill }) => skill === 'claw')!;
  expect(
    isCovered(jja, eighth, claw, {}, { 'jja/クローキャッチ': result(10), claw: result(9) })
  ).toBe(true);
  expect(
    isCovered(jja, eighth, claw, { claw: 'learned' }, { 'jja/クローキャッチ': result(9) })
  ).toBe(false);
  const pens = exams.find(({ id }) => id === 'penspin')!;
  const second = pens.grades.find(({ id }) => id === 'basic-2')!;
  const drummer = second.tasks.find(({ skill }) => skill === 'drummer')!;
  expect(isCovered(pens, second, drummer, {}, { 'penspin/ドラマー': result(30) })).toBe(true);
  expect(isCovered(pens, second, drummer, {}, { 'penspin/ドラマー': result(30.1) })).toBe(false);
  expect(
    isCovered(pens, second, drummer, {}, { 'penspin/ドラマー': { learned: '2026-12-29' } })
  ).toBe(true);
});
test('blocked storage: everything lasts until the page closes', () => {
  const real = globalThis.localStorage;
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    get: () => {
      throw new Error('SecurityError');
    }
  });
  addTry('kendama', 'spike', true, 1, '2026-12-29');
  setNote('kendama', 'spike', 'kept for now');
  expect(readLog('kendama').skills.spike.note).toBe('kept for now');
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    writable: true,
    value: real
  });
});
