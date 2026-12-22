# Colocando no ar (VPS + GitHub Actions)

Fluxo: você faz `git push` na `main` → o **GitHub Actions** verifica o código, compila as 3 imagens Docker e publica no **GitHub Container Registry (ghcr.io)** → a **VPS** baixa as imagens prontas e reinicia. A VPS nunca compila nada, por isso 1 GB de RAM é suficiente.

Imagens geradas:

| Imagem | Conteúdo |
|---|---|
| `apl-api` | API + migrações do banco |
| `apl-site` | Site público (Astro) |
| `apl-web` | Caddy (HTTPS) + configurador já compilado |

---

## 1. Domínio (registro.br)

1. Domínio registrado: `aple.org.br` (registro.br).
2. Em **DNS**, crie os registros apontando para o IP da VPS:

| Tipo | Nome | Valor |
|---|---|---|
| A | (vazio / @) | `201.76.43.206` |
| A | www | `201.76.43.206` |
| A | admin | `201.76.43.206` |

A propagação leva de minutos a algumas horas.

## 2. Repositório no GitHub

1. Crie o repositório e envie o código (`git push`).
2. Em **Settings → Secrets and variables → Actions → Variables**, crie `PUBLIC_SITE_URL` = `https://aple.org.br`.
3. O primeiro push na `main` gera as imagens. Acompanhe na aba **Actions**.
4. Os pacotes em **ghcr.io** nascem **privados**. Você tem duas opções:
   - deixá-los públicos (Packages → apl-api/apl-site/apl-web → Package settings → Change visibility → Public). As imagens não contêm senhas, que ficam só no `.env` da VPS;
   - ou mantê-los privados e fazer login na VPS (passo 3.4).

## 3. Preparar a VPS (uma única vez)

Sistema recomendado: **Ubuntu 24.04**. Conecte por SSH como root.

```bash
# 3.1 Atualizar e instalar o Docker
apt update && apt upgrade -y
curl -fsSL https://get.docker.com | sh

# 3.2 Memória extra (swap de 2 GB), para mais folga em 1 GB de RAM
fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
echo '/swapfile none swap sw 0 0' >> /etc/fstab

# 3.3 Firewall: só SSH e web
ufw allow OpenSSH && ufw allow 80 && ufw allow 443 && ufw --force enable

# 3.4 (somente se os pacotes forem privados) login no ghcr.io
#     Crie um token em GitHub → Settings → Developer settings → Personal access tokens (classic) com "read:packages"
echo SEU_TOKEN | docker login ghcr.io -u SEU_USUARIO --password-stdin

# 3.5 Baixar o projeto
git clone https://github.com/SEU_USUARIO/SEU_REPOSITORIO.git /opt/apl
cd /opt/apl
cp .env.example .env
nano .env
```

### Preencha o `.env` de produção

| Variável | Valor |
|---|---|
| `SITE_DOMAIN` | `aple.org.br` |
| `ADMIN_DOMAIN` | `admin.aple.org.br` |
| `ACME_EMAIL` | e-mail para avisos do certificado HTTPS |
| `GHCR_OWNER` | seu usuário/organização do GitHub, **em minúsculas** |
| `POSTGRES_PASSWORD` | senha forte (gere com `openssl rand -hex 24`) |
| `JWT_SECRET` | `openssl rand -hex 48` |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | login inicial do configurador (mín. 10 caracteres) |

As variáveis de desenvolvimento (`DATABASE_URL`, `API_INTERNAL_URL` etc.) são ignoradas em produção, porque o `docker-compose.yml` monta as suas próprias.

## 4. Primeira subida

```bash
cd /opt/apl
docker compose pull
docker compose up -d
docker compose exec api node dist/seed.js             # conteúdo inicial + administrador (só na 1ª vez)
docker compose exec api node dist/import-blogger.js   # copia do blog antigo: notícias, fotos, galeria, acervo, hino, patronos, livros e PDFs do Drive (~10 min)
docker compose ps                                     # todos devem estar "healthy"/"running"
```

O importador pode ser executado de novo sem duplicar nada. Se alguma foto falhar por instabilidade da internet, rode-o novamente e ele baixa só o que faltou.

Para trocar todos os livros da aba Antologias pelos de `apps/api/prisma/content/livros.ts` (capas em `apps/api/prisma/content/capas/`) e atualizar os títulos antigos "Livros dos Apleanos", depois de publicar a nova versão:

```bash
docker compose exec api node dist/livros.js
```

Pronto:

- Site: `https://aple.org.br`
- Configurador: `https://admin.aple.org.br`

Depois do primeiro login, **troque a senha** em *Minha conta* e apague `ADMIN_PASSWORD` do `.env`.

## 5. Atualizações automáticas (opcional, recomendado)

Para que cada `git push` atualize o site sozinho, cadastre em **Settings → Secrets and variables → Actions → Secrets**:

| Secret | Valor |
|---|---|
| `VPS_HOST` | IP da VPS |
| `VPS_USER` | `root` (ou outro usuário com acesso ao Docker) |
| `VPS_SSH_KEY` | chave **privada** SSH (gere com `ssh-keygen -t ed25519` e adicione a pública em `~/.ssh/authorized_keys` da VPS) |
| `VPS_PORT` | opcional (padrão 22) |

Sem esses secrets, o pipeline só publica as imagens, e você atualiza manualmente:

```bash
/opt/apl/infra/scripts/deploy.sh
```

### Voltar para uma versão anterior

Cada build também gera uma tag com o hash do commit. No `.env`, defina `IMAGE_TAG=<hash>` e rode `docker compose up -d`. Para voltar ao normal, use `IMAGE_TAG=latest`.

## 6. Backups

```bash
chmod +x /opt/apl/infra/scripts/*.sh
crontab -e
# adicione a linha (todo dia às 3h):
0 3 * * * /opt/apl/infra/scripts/backup.sh >> /var/log/apl-backup.log 2>&1
```

O script gera em `/opt/apl/backups` o dump do banco e um `.tar.gz` das imagens, e guarda 14 dias. **Copie os backups para fora da VPS de tempos em tempos**, por exemplo para o Google Drive ou para o seu computador com `scp`.

Restaurar o banco:

```bash
docker compose exec -T postgres pg_restore -U apl -d apl --clean < backups/db_AAAA-MM-DD_HHMM.dump
```

## Diagnóstico rápido

| Sintoma | Verificar |
|---|---|
| Site fora do ar | `docker compose ps` e `docker compose logs -f web site api` |
| HTTPS não funciona | DNS apontando para o IP? Portas 80/443 liberadas? `docker compose logs web` |
| `pull` negado | pacotes privados sem `docker login ghcr.io` (passo 3.4) |
| Esqueci a senha do admin | `docker compose exec postgres psql -U apl -d apl -c 'DELETE FROM "AdminUser";'` e depois rode o seed de novo com `ADMIN_EMAIL`/`ADMIN_PASSWORD` no `.env` (o resto do conteúdo não é alterado) |
