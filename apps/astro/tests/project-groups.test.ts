import { expect, test } from 'bun:test';
import { groupProjectsByActivity, requireProjects } from '../src/utils/project-groups';
import { groupProjectsByEffort } from '../src/utils/project-effort';

test('active projects never spill into the inactive group', () => {
  const projects = Array.from({ length: 8 }, (_, index) => ({ id: index, isActive: true }));
  const groups = groupProjectsByActivity(projects);

  expect(groups.active).toHaveLength(8);
  expect(groups.inactive).toHaveLength(0);
});

test('empty project payloads are rejected before last-good caching', () => {
  expect(() => requireProjects({ projects: [] })).toThrow('projects unavailable');
});

test('projects are grouped by effort, most work days first', () => {
  const groups = groupProjectsByEffort([
    { effort: 'one_shot', workDays: 1 },
    { effort: 'long_running', workDays: 12 },
    { effort: null },
    { effort: 'long_running', workDays: 89 },
    { effort: 'ad_hoc', workDays: 2 },
    { effort: 'sprint', workDays: 7 }
  ]);
  expect(groups.map(({ effort }) => effort)).toEqual([
    'long_running',
    'sprint',
    'ad_hoc',
    'one_shot',
    undefined
  ]);
  expect(groups[0].projects.map(({ workDays }) => workDays)).toEqual([89, 12]);
});
