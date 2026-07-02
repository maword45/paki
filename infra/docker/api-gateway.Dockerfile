# ── Stage 1: deps ────────────────────────────────────────────────────────────
FROM node:20-alpine AS deps
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@9.14.2 --activate
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml* .npmrc ./
COPY packages/shared-types/package.json ./packages/shared-types/
COPY packages/shared-utils/package.json ./packages/shared-utils/
COPY packages/eslint-config/package.json ./packages/eslint-config/
COPY apps/api-gateway/package.json ./apps/api-gateway/
RUN pnpm install --frozen-lockfile --filter @paki/api-gateway...

# ── Stage 2: build ────────────────────────────────────────────────────────────
FROM deps AS build
COPY packages/ ./packages/
COPY apps/api-gateway/ ./apps/api-gateway/
RUN pnpm --filter @paki/shared-types build
RUN pnpm --filter @paki/shared-utils build
RUN pnpm --filter @paki/api-gateway build

# ── Stage 3: prod ─────────────────────────────────────────────────────────────
FROM node:20-alpine AS prod
RUN addgroup -S paki && adduser -S paki -G paki
WORKDIR /app
COPY --from=build /app/apps/api-gateway/dist ./dist
COPY --from=build /app/apps/api-gateway/package.json ./
COPY --from=build /app/node_modules ./node_modules
USER paki
EXPOSE 3000
HEALTHCHECK --interval=15s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost:3000/api/v1/health || exit 1
CMD ["node", "dist/main"]
