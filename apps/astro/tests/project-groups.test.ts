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

test('projects with a destination lead each effort group without hiding unlinked work', () => {
  const url = 'https://example.org';
  const groups = groupProjectsByEffort([
    { effort: 'long_running', workDays: 90, links: [null, { url: ' ' }] },
    { effort: 'long_running', workDays: 33, links: [{ url }], date: '2025-01-01' },
    { effort: 'sprint', workDays: 4, links: [{ url }] },
    { effort: 'long_running', workDays: 75, links: null },
    { effort: 'long_running', workDays: 33, links: [null, { url }], date: '2026-01-01' },
    { effort: 'long_running', workDays: 56, links: [{ url }] }
  ]);
  expect(groups[0].projects.map((project) => project.workDays)).toEqual([56, 33, 33, 90, 75]);
  expect(groups[0].projects[1].date).toBe('2026-01-01');
  expect(groups[1].projects[0].workDays).toBe(4);
});
