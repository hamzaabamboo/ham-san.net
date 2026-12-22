FROM node:22-bookworm-slim AS base
ENV DO_NOT_TRACK=1 STRAPI_TELEMETRY_DISABLED=true ASTRO_TELEMETRY_DISABLED=1
WORKDIR /usr/src/app
RUN npm install -g bun@1.3.14
RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ curl bash git && rm -rf /var/lib/apt/lists/*

FROM base AS install
COPY . /usr/src/app
RUN bun install --frozen-lockfile

FROM install AS build-api
RUN bunx nx run api:build

FROM install AS build-astro
ARG PUBLIC_API_URL
ARG PUBLIC_URL
ARG PUBLIC_OUTLINE_URL
ENV ASTRO_ADAPTER=node
ENV PUBLIC_API_URL=$PUBLIC_API_URL
ENV PUBLIC_URL=$PUBLIC_URL
ENV PUBLIC_OUTLINE_URL=$PUBLIC_OUTLINE_URL
WORKDIR /usr/src/app/apps/astro
RUN bun run codegen:prod && bun run build

FROM install AS build-legacy-client
RUN bunx nx run client:build

FROM base AS astro-runtime-dependencies
COPY package.json bun.lock ./
COPY apps/astro/package.json ./apps/astro/package.json
COPY apps/api/package.json ./apps/api/package.json
COPY apps/client/package.json ./apps/client/package.json
RUN bun install --frozen-lockfile --production --ignore-scripts --filter astro

FROM base AS api-runtime-dependencies
COPY package.json bun.lock ./
COPY apps/astro/package.json ./apps/astro/package.json
COPY apps/api/package.json ./apps/api/package.json
COPY apps/client/package.json ./apps/client/package.json
RUN bun install --frozen-lockfile --production --ignore-scripts --filter api

FROM node:22-bookworm-slim AS api
ENV DO_NOT_TRACK=1 STRAPI_TELEMETRY_DISABLED=true NODE_ENV=production
COPY --from=api-runtime-dependencies /usr/src/app/node_modules /usr/src/app/node_modules
COPY --from=api-runtime-dependencies /usr/src/app/apps/api/node_modules /usr/src/app/apps/api/node_modules
COPY --from=build-api /usr/src/app/dist/apps/api /usr/src/app/dist/apps/api
WORKDIR /usr/src/app/dist/apps/api
RUN ln -s ../../../apps/api/node_modules ./node_modules
EXPOSE 1337
CMD ["node", "node_modules/@strapi/strapi/bin/strapi.js", "start"]

FROM node:22-bookworm-slim AS astro
ENV DO_NOT_TRACK=1 ASTRO_TELEMETRY_DISABLED=1
ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=4321
WORKDIR /usr/src/app/apps/astro
COPY --from=astro-runtime-dependencies /usr/src/app/node_modules /usr/src/app/node_modules
COPY --from=astro-runtime-dependencies /usr/src/app/apps/astro/node_modules ./node_modules
COPY --from=astro-runtime-dependencies /usr/src/app/apps/astro/package.json ./package.json
COPY --from=build-astro /usr/src/app/apps/astro/dist ./dist
COPY apps/astro/server.mjs ./server.mjs
EXPOSE 4321
CMD ["node", "./server.mjs"]

FROM build-legacy-client AS legacy-client
ENV PATH=/usr/src/app/apps/client/node_modules/.bin:/usr/src/app/node_modules/.bin:$PATH
WORKDIR /usr/src/app/dist/apps/client
RUN ln -s ../../../apps/client/node_modules ./node_modules
EXPOSE 1337
CMD ["bun", "run", "start:prod"]

FROM legacy-client AS client
