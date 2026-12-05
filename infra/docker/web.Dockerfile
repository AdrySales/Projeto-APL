# ---------------------------------------------------------------------
# Imagem "web": Caddy (HTTPS + proxy) com o configurador já compilado.
# O configurador (React + Vite) vira arquivos estáticos em /srv/admin.
# Contexto de build: raiz do monorepo
# ---------------------------------------------------------------------
FROM node:22-bookworm-slim AS build
WORKDIR /app
ARG VITE_PUBLIC_SITE_URL
ENV VITE_PUBLIC_SITE_URL=$VITE_PUBLIC_SITE_URL
COPY package.json package-lock.json tsconfig.base.json ./
COPY packages/shared/package.json packages/shared/
COPY apps/admin/package.json apps/admin/
RUN npm ci -w @apl/admin -w @apl/shared --include-workspace-root=false
COPY packages/shared packages/shared
COPY apps/admin apps/admin
RUN npm run build -w @apl/admin

# Caddy servindo o site, o configurador e fazendo proxy da API
FROM caddy:2-alpine AS runtime
COPY --from=build /app/apps/admin/dist /srv/admin
COPY infra/caddy/Caddyfile /etc/caddy/Caddyfile
