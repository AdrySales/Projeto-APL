#!/usr/bin/env bash
# =====================================================================
# Backup diário: banco (pg_dump) + imagens enviadas.
# Mantém os últimos 14 dias em /opt/apl/backups.
# Agendar (crontab -e):  0 3 * * * /opt/apl/infra/scripts/backup.sh
# =====================================================================
set -euo pipefail
cd "$(dirname "$0")/../.."
set -a; source .env; set +a

STAMP=$(date +%Y-%m-%d_%H%M)
mkdir -p backups

docker compose exec -T postgres pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" --format=custom \
  > "backups/db_${STAMP}.dump"
docker compose run --rm --no-deps --user root -v "$(pwd)/backups:/backups" --entrypoint sh api \
  -c "tar -czf /backups/uploads_${STAMP}.tar.gz -C /data uploads"

find backups -type f -mtime +14 -delete
echo "Backup concluído: ${STAMP}"
