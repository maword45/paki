# ── Stage 1: deps ────────────────────────────────────────────────────────────
FROM node:20-alpine AS deps
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@9.14.2 --activate
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml* .npmrc ./
COPY packages/shared-types/package.json ./packages/shared-types/
COPY packages/shared-utils/package.json ./packages/shared-utils/
COPY packages/eslint-config/package.json ./packages/eslint-config/
COPY apps/analytics-service/package.json ./apps/analytics-service/
RUN pnpm install --frozen-lockfile --filter @paki/analytics-service...

# ── Stage 2: build ────────────────────────────────────────────────────────────
FROM deps AS build
COPY packages/ ./packages/
COPY apps/analytics-service/ ./apps/analytics-service/
RUN pnpm --filter @paki/shared-types build && pnpm --filter @paki/shared-utils build
RUN pnpm --filter @paki/analytics-service build

# ── Stage 3: prod ─────────────────────────────────────────────────────────────
FROM node:20-alpine AS prod
RUN addgroup -S paki && adduser -S paki -G paki
WORKDIR /app
COPY --from=build /app/apps/analytics-service/dist ./dist
COPY --from=build /app/apps/analytics-service/package.json ./
COPY --from=build /app/node_modules ./node_modules
USER paki
EXPOSE 3007
HEALTHCHECK --interval=15s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost:3007/api/v1/health || exit 1
CMD ["node", "dist/main"]
