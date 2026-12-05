# Arquitetura

## Visão geral

```
                    ┌──────────────── VPS (Docker Compose) ────────────────┐
 visitante ──HTTPS──▶  web (Caddy)  ── /uploads/* ──▶ api (Fastify) ──▶ postgres
                    │     │                              ▲   │
                    │     └── demais rotas ──▶ site (Astro SSR) ─┘   └─▶ volume uploads
 administrador ─────▶  web (Caddy) admin.<domínio>
                    │     ├── /api/*, /uploads/* ──▶ api
                    │     └── arquivos estáticos do configurador (React)
                    └───────────────────────────────────────────────────────┘
```

- **Site público** (`apps/site`, Astro SSR): cada página é montada no servidor a cada acesso, com dados da API. Assim, o que o administrador salva aparece no site na hora, e o HTML chega pronto para os buscadores. Usa pouco JavaScript no navegador: só plenário, menu, acessibilidade, animações e galeria.
- **Configurador** (`apps/admin`, React SPA): fica num endereço separado (`admin.<domínio>`), servido como arquivos estáticos pelo Caddy. Fala com a API na mesma origem (`/api`), então o cookie de sessão não precisa de CORS.
- **API** (`apps/api`, Fastify + Prisma): é a única peça que acessa o banco e os arquivos. Rotas públicas são só de leitura; rotas de administração exigem login.
- **Contrato compartilhado** (`packages/shared`): schemas Zod usados pela API (validação), pelo configurador (formulários) e pelo site (tipos). Mudou um campo? Mude o schema, e o TypeScript aponta tudo que precisa acompanhar.

## Decisões

| Tema | Escolha | Motivo |
|---|---|---|
| Monorepo | npm workspaces | Sem ferramenta extra; um `npm install` instala tudo |
| Banco | PostgreSQL + Prisma | Migrações versionadas, tipos gerados, JSON nativo para o conteúdo das abas |
| Conteúdo das abas | 1 registro JSON por aba, validado por Zod | Textos de página mudam de formato com frequência; evita dezenas de tabelas |
| Listas (presidentes, notícias...) | Tabelas próprias com campo `order` | CRUD e ordenação por arrastar |
| Imagens | Disco do servidor, convertidas para WebP (2000px + miniatura de 600px) com `sharp` | Sem custo extra, leves e com cache longo (nome único por arquivo) |
| Descrições de imagem | `alt` e `caption` ficam na biblioteca de mídia | Editadas uma vez, valem em todo o site |
| Login | Um administrador; JWT em cookie httpOnly; bcrypt; limite de 10 tentativas a cada 15 min | Simples e seguro para um único usuário |
| Texto das notícias | Editor visual (TipTap), com HTML sanitizado na API | Facilidade para o administrador, sem risco de XSS |
| HTTPS | Caddy (certificado automático) | Zero configuração manual de certificados |
| Build | GitHub Actions gera as imagens e publica no GHCR | A VPS de 1 GB não precisa compilar nada |

## Organização das pastas

```
.
├── apps/
│   ├── api/
│   │   ├── prisma/              schema.prisma, migrações, seed.ts
│   │   └── src/
│   │       ├── config/          env.ts (variáveis validadas)
│   │       ├── content/         defaults.ts (conteúdo inicial das abas)
│   │       ├── lib/             prisma, erros, validação, sanitização, expansão de mídia
│   │       ├── plugins/         auth.ts (sessão / requireAdmin)
│   │       ├── modules/         auth, public, dashboard, settings, pages, media, chairs, collections
│   │       ├── app.ts           monta a aplicação
│   │       └── server.ts        inicia o servidor
│   ├── site/                    Astro: pages/, layouts/, components/, lib/api.ts, styles/
│   └── admin/                   React: pages/, components/, hooks/, lib/, layouts/, styles/
├── packages/shared/src/
│   ├── schemas/                 um arquivo por entidade + pages.ts (abas)
│   ├── routes.ts                mapa de rotas da API
│   └── format.ts                formatação (datas pt-BR, iniciais, *destaque*)
├── infra/
│   ├── docker/                  api / site / web (Caddy + configurador) Dockerfiles
│   ├── caddy/Caddyfile
│   └── scripts/                 deploy.sh, backup.sh
├── .github/workflows/ci-cd.yml
├── docker-compose.yml           produção
├── docker-compose.dev.yml       banco local
└── docs/
```

## Módulos editáveis pelo configurador

| Aba do site | O que é editável |
|---|---|
| Todas | Textos do cabeçalho (título e subtítulo) e das seções |
| Geral | Nome, slogan, logotipo/brasão, lema, contatos, redes sociais, rodapé, descrição para buscadores |
| Início | Destaque principal, botões, texto do medalhão, números, seção "A Academia" com imagem, cartões "Explore", títulos de notícias e redes |
| Acadêmicos e Patronos | As 40 cadeiras (ocupante, patrono, datas, biografia, fotos), membros (lista ordenável), textos do plenário |
| Galeria dos Presidentes | Presidentes (foto, mandato, descrição, faixa, atual) |
| Diretoria Executiva | Diretorias (atual e anteriores), cargos, conselhos e foto |
| Insígnias | Insígnias (imagem ou ícone, descrição, link) e título do lema |
| Histórico | Seção "A Terra dos Poetas" com imagem e linha do tempo |
| Notícias | Notícias completas (texto, capa, galeria, destaque, rascunho/publicada) |
| Mídia | Biblioteca de imagens com descrição (texto alternativo) e legenda |

O menu superior é fixo no código, por decisão do projeto.
