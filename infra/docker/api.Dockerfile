# ---------------------------------------------------------------------
# API (Fastify + Prisma) — imagem de produção
# Contexto de build: raiz do monorepo
# ---------------------------------------------------------------------
FROM node:22-bookworm-slim AS base
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app

FROM base AS build
COPY package.json package-lock.json tsconfig.base.json ./
COPY packages/shared/package.json packages/shared/
COPY apps/api/package.json apps/api/
COPY apps/api/prisma apps/api/prisma
RUN npm ci -w @apl/api -w @apl/shared --include-workspace-root=false
COPY packages/shared packages/shared
COPY apps/api apps/api
RUN npm run build -w @apl/api

# Dependências só de produção (+ cliente Prisma gerado)
FROM base AS deps
COPY package.json package-lock.json ./
COPY packages/shared/package.json packages/shared/
COPY apps/api/package.json apps/api/
COPY apps/api/prisma apps/api/prisma
RUN npm ci -w @apl/api --omit=dev --include-workspace-root=false --ignore-scripts \
 && npx -y prisma@6.19.3 generate --schema apps/api/prisma/schema.prisma

FROM base AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app/apps/api/dist ./apps/api/dist
COPY --from=build /app/apps/api/prisma ./apps/api/prisma
COPY apps/api/package.json ./apps/api/
WORKDIR /app/apps/api
RUN mkdir -p /data/uploads && chown -R node:node /data
USER node
ENV UPLOAD_DIR=/data/uploads API_PORT=3333
EXPOSE 3333
# Aplica migrações pendentes e inicia a API
CMD ["sh", "-c", "/app/node_modules/.bin/prisma migrate deploy && node dist/server.js"]
