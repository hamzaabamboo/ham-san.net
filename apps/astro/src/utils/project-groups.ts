export const PROJECT_LIMIT = 100;

export const groupProjectsByActivity = <T extends { isActive?: boolean | null }>(
  projects: T[]
) => ({
  active: projects.filter((project) => project.isActive),
  inactive: projects.filter((project) => !project.isActive)
});

export const requireProjects = <T extends { projects?: unknown[] | null }>(data: T) => {
  if (!data.projects?.length) throw new Error('projects unavailable');
  return data;
};
