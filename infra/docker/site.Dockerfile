# ---------------------------------------------------------------------
# Site público (Astro SSR, Node standalone) — imagem de produção
# Contexto de build: raiz do monorepo
# ---------------------------------------------------------------------
FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json tsconfig.base.json ./
COPY packages/shared/package.json packages/shared/
COPY apps/site/package.json apps/site/
RUN npm ci -w @apl/site -w @apl/shared --include-workspace-root=false
COPY packages/shared packages/shared
COPY apps/site apps/site
RUN npm run build -w @apl/site

FROM node:22-bookworm-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
COPY packages/shared/package.json packages/shared/
COPY apps/site/package.json apps/site/
RUN npm ci -w @apl/site --omit=dev --include-workspace-root=false

FROM node:22-bookworm-slim AS runtime
ENV NODE_ENV=production HOST=0.0.0.0 PORT=4321
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app/packages/shared ./packages/shared
COPY --from=build /app/apps/site/dist ./apps/site/dist
COPY apps/site/package.json ./apps/site/
WORKDIR /app/apps/site
USER node
EXPOSE 4321
CMD ["node", "dist/server/entry.mjs"]
