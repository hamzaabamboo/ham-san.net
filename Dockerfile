FROM node:26-bookworm-slim AS base
ENV DO_NOT_TRACK=1 STRAPI_TELEMETRY_DISABLED=true ASTRO_TELEMETRY_DISABLED=1
WORKDIR /usr/src/app
RUN npm install -g bun@1.5.0
COPY package.json bun.lock ./
COPY apps/astro/package.json ./apps/astro/
COPY apps/api/package.json ./apps/api/

FROM base AS build-astro
RUN bun install --frozen-lockfile --ignore-scripts --filter astro --filter ham-san-net
COPY libs ./libs
COPY apps/astro ./apps/astro
ARG PUBLIC_API_URL
ARG PUBLIC_URL
ARG PUBLIC_OUTLINE_URL
ARG PUBLIC_SKILLS_ACCOUNT_URL
ENV PUBLIC_API_URL=$PUBLIC_API_URL PUBLIC_URL=$PUBLIC_URL PUBLIC_OUTLINE_URL=$PUBLIC_OUTLINE_URL PUBLIC_SKILLS_ACCOUNT_URL=$PUBLIC_SKILLS_ACCOUNT_URL
WORKDIR /usr/src/app/apps/astro
RUN bun run codegen:prod && bun run codegen:panda && bun run astro build
# Only a release names itself here. A new name also keeps Docker from reusing an older calendar.
ARG RELEASE
RUN if [ -n "$RELEASE" ]; then timeout 150 bun scripts/save-events.ts dist/events.json || echo "Release $RELEASE starts without a saved calendar."; fi

FROM base AS build-api
RUN bun install --frozen-lockfile --ignore-scripts --filter api
COPY apps/api ./apps/api
RUN bun run build:api

FROM base AS api-dependencies
RUN bun install --frozen-lockfile --ignore-scripts --production --filter api
COPY apps/api/scripts/pack-runtime.mjs ./
RUN du -sb node_modules apps/api/node_modules && node pack-runtime.mjs && du -sb runtime/node_modules runtime/apps/api/node_modules

FROM node:26-bookworm-slim AS api
ENV DO_NOT_TRACK=1 STRAPI_TELEMETRY_DISABLED=true NODE_ENV=production
COPY --from=api-dependencies /usr/src/app/runtime/ /usr/src/app/
WORKDIR /usr/src/app/dist/apps/api
COPY --from=build-api /usr/src/app/apps/api/dist ./
COPY apps/api/package.json apps/api/favicon.png ./
COPY apps/api/public/robots.txt ./public/
RUN ln -s ../../../apps/api/node_modules ./node_modules
EXPOSE 1337
CMD ["node", "node_modules/@strapi/strapi/bin/strapi.js", "start"]

FROM node:26-bookworm-slim AS astro
ENV DO_NOT_TRACK=1 NODE_ENV=production HOST=0.0.0.0 PORT=4321
WORKDIR /usr/src/app/apps/astro
COPY --from=build-astro /usr/src/app/apps/astro/dist ./dist
COPY apps/astro/server.mjs ./
EXPOSE 4321
CMD ["node", "server.mjs"]
