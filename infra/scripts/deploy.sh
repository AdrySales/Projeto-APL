#!/usr/bin/env bash
# =====================================================================
# Atualiza o site na VPS com as imagens mais recentes do GitHub.
# Executado pelo GitHub Actions (via SSH) ou manualmente:
#   /opt/apl/infra/scripts/deploy.sh
# =====================================================================
set -euo pipefail
cd "$(dirname "$0")/../.."
git pull --ff-only
docker compose pull
docker compose up -d --remove-orphans
docker image prune -f
docker compose ps
