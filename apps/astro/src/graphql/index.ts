import { GraphQLClient } from 'graphql-request';
import { getSdk } from './generated/client';
import { projectReader } from './project-reader';
import { projectSlugReader } from './sitemap-projects';

const privateBackendApiUrl =
  process.env.PRIVATE_BACKEND_API_URL ?? import.meta.env.PRIVATE_BACKEND_API_URL;
const publicApiUrl = process.env.PUBLIC_API_URL ?? import.meta.env.PUBLIC_API_URL;

const base = privateBackendApiUrl || publicApiUrl;
export const graphQLClient = new GraphQLClient(base + '/graphql', {
  fetch: (input, init) => {
    const timeout = AbortSignal.timeout(7000);
    const signal = init?.signal ? AbortSignal.any([init.signal, timeout]) : timeout;
    return fetch(input, { ...init, signal });
  }
});

const projects = projectReader(graphQLClient, base);

export const graphQLSdk = {
  ...getSdk(graphQLClient),
  fetchProjects: projects.fetchProjects
};

export const readProjects = projects.readProjects;
export const readProjectSlugs = projectSlugReader(graphQLClient, base);
