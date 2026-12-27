import type { useTranslations } from '~/i18n/utils';

export const EFFORTS = ['long_running', 'sprint', 'ad_hoc', 'one_shot'] as const;
export type Effort = (typeof EFFORTS)[number];

type Sized = {
  effort?: string | null;
  workDays?: number | null;
  date?: string | null;
  links?: Array<{ url?: string | null } | null> | null;
};

const linked = (project: Sized) => Number(!!project.links?.some((link) => link?.url?.trim()));

const byWork = (a: Sized, b: Sized) =>
  linked(b) - linked(a) ||
  (b.workDays ?? 0) - (a.workDays ?? 0) ||
  (b.date ?? '').localeCompare(a.date ?? '');

export const effortOf = (project: Sized): Effort | undefined =>
  EFFORTS.find((effort) => effort === project.effort);

export const groupProjectsByEffort = <T extends Sized>(projects: T[]) =>
  [...EFFORTS, undefined]
    .map((effort) => ({
      effort,
      projects: projects.filter((project) => effortOf(project) === effort).sort(byWork)
    }))
    .filter((group) => group.projects.length > 0);

export const effortCopy = (t: ReturnType<typeof useTranslations>) => ({
  long_running: {
    label: t('project.effort-long-running'),
    note: t('project.effort-long-running-note')
  },
  sprint: { label: t('project.effort-sprint'), note: t('project.effort-sprint-note') },
  ad_hoc: { label: t('project.effort-ad-hoc'), note: t('project.effort-ad-hoc-note') },
  one_shot: { label: t('project.effort-one-shot'), note: t('project.effort-one-shot-note') }
});

export const workDaysLabel = (
  t: ReturnType<typeof useTranslations>,
  days: number | null | undefined
): string | undefined => {
  if (!days) return undefined;
  return days === 1
    ? t('project.work-days-one')
    : t('project.work-days').replace('{n}', String(days));
};
