import { GraphQLClient } from 'graphql-request';
import { getSdk } from './generated/client';
import { projectReader } from './project-reader';

const privateBackendApiUrl =
  process.env.PRIVATE_BACKEND_API_URL ?? import.meta.env.PRIVATE_BACKEND_API_URL;
const publicApiUrl = process.env.PUBLIC_API_URL ?? import.meta.env.PUBLIC_API_URL;

const base = privateBackendApiUrl || publicApiUrl;
export const graphQLClient = new GraphQLClient(base + '/graphql', {
  fetch: (input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(7000) })
});

export const graphQLSdk = {
  ...getSdk(graphQLClient),
  fetchProjects: projectReader(graphQLClient, base)
};
