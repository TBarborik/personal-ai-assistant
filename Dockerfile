FROM node:26-bookworm-slim AS base

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates openssl libstdc++6 && rm -rf /var/lib/apt/lists/*

FROM base AS build-base
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm install -g corepack && corepack enable

FROM build-base AS dependencies
RUN corepack enable
COPY package.json yarn.lock .yarnrc.yml ./
RUN yarn install --immutable

FROM dependencies AS source
COPY . .
RUN DATABASE_URL="mysql://build:build@127.0.0.1:3306/build" \
    yarn prisma generate

FROM source AS migrator
ENV NODE_ENV=production
CMD ["yarn", "prisma", "migrate", "deploy"]

FROM source AS builder
ENV DATABASE_URL="mysql://build:build@127.0.0.1:3306/build"
RUN yarn build

FROM base AS runner
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV HOSTNAME=0.0.0.0
ENV PORT=3000

COPY --from=builder --chown=node:none /app/.next/standalone ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder --chown=node:none /app/.next/static ./.next/static
COPY --from=builder --chown=node:none /app/public ./public

RUN mkdir -p /app/storage && chown -R node:node /app/storage

USER node

RUN node -e "require('onnxruntime-node')"
RUN node --input-type=module -e "await import('@huggingface/transformers')"

EXPOSE 3000
CMD ["node", "server.js"]