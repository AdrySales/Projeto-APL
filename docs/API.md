# API — Academia Palmarense de Letras

Fonte única dos tipos e validações: [`packages/shared`](../packages/shared/src).
Mapa de rotas em código: [`packages/shared/src/routes.ts`](../packages/shared/src/routes.ts) (constante `API`).

- Base em desenvolvimento: `http://localhost:3333`
- JSON em todas as rotas (exceto upload, que é `multipart/form-data`)
- Erros: `{ "error": "NotFound", "message": "Notícia não encontrada", "details"?: ... }` com o status HTTP adequado (400, 401, 404, 409, 413, 415, 500). Erros de validação (400) trazem `details` = `{ campo: ["mensagem"] }` (formato `z.flattenError(...).fieldErrors`).

## Expansão de mídia

Imagens, áudios e documentos são referenciados por id (`imageId`, `photoId`, `coverId`, `logoId`, `patronPhotoId`, `occupantPhotoId`, `audioId`, `galleryIds`, `photoIds`).
`Media.kind` é `image`, `audio` ou `document` (PDF, Word, Excel, PowerPoint); áudios e documentos têm `thumbUrl: ""` e `width/height = 0`. Documentos são servidos com a extensão original (`/uploads/<id>.pdf`).
**Toda resposta** (pública e admin) adiciona um campo irmão com o objeto `Media` completo, recursivamente (inclusive dentro do JSON das páginas e da lista de membros de uma diretoria):

```jsonc
{ "imageId": "ck1", "image": { "id": "ck1", "url": "/uploads/ck1.webp", "thumbUrl": "/uploads/ck1-sm.webp", "alt": "...", "caption": "...", "width": 1600, "height": 1067, ... } }
{ "imageId": null, "image": null }
{ "galleryIds": ["a","b"], "gallery": [Media, Media] }
```

Mapeamento: `imageId→image`, `photoId→photo`, `coverId→cover`, `logoId→logo`, `patronPhotoId→patronPhoto`, `occupantPhotoId→occupantPhoto`, `audioId→audio`, `galleryIds→gallery`, `photoIds→photos`.
Ao salvar, o configurador pode reenviar o objeto com os campos expandidos: a API ignora campos desconhecidos.

URLs de mídia são caminhos relativos (`/uploads/...`). Em produção o Caddy serve `/uploads/*` nos dois domínios; em desenvolvimento o site e o configurador fazem proxy de `/uploads` para a API.

## Público (sem login) — `/api/public`

| Rota | Resposta |
|---|---|
| `GET /settings` | `Settings` (+ `logo`) |
| `GET /pages/:key` | `{ settings: Settings, page: PageContentMap[key] }` — `key` ∈ `inicio, academicos, presidentes, diretoria, insignias, historico, noticias, galeria, acervo, livros` |
| `GET /chairs` | `Chair[]` — sempre as 40, ordenadas por `number` (+ `occupantPhoto`, `patronPhoto`) |
| `GET /chairs/:number` | `Chair` (+ fotos) — página do patrono, com `patronFullBio`. 404 se a cadeira estiver vazia |
| `GET /members` | `Member[]` — apenas `visible: true`, por `order` (+ `photo`) |
| `GET /presidents` | `President[]` por `order` (+ `photo`) |
| `GET /boards` | `{ current: Board \| null, past: Board[] }` — `past` por `order` (+ `image`, `members[].photo`) |
| `GET /insignias` | `Insignia[]` por `order` (+ `image`) |
| `GET /timeline` | `TimelineEvent[]` por `order` (+ `image`) |
| `GET /news?page=1&pageSize=12` | `Paginated<News>` — só `PUBLISHED`, mais recentes primeiro, **sem** o campo `content` (+ `cover`) |
| `GET /news/home` | `{ featured: News \| null, latest: News[] }` — `featured` = notícia publicada mais recente com `featured: true` (ou a mais recente); `latest` = as 5 seguintes; sem `content` |
| `GET /albums` | `Album[]` publicados, por `order`, **sem** `photoIds`, com `photoCount` e `cover` (capa ou 1ª foto) |
| `GET /albums/:slug` | `{ album: Album }` (+ `cover`, `photos`). 404 se não existir |
| `GET /acervo` | `AcervoPage[]` publicadas, por `order`, **sem** `content` (+ `cover`, `audio`) |
| `GET /acervo/:slug` | `{ page: AcervoPage }` (+ `cover`, `audio`). 404 se não existir |
| `GET /books` | `BookSummary[]` publicados, por `order`, **sem** `pages`, com `pageCount` (+ `cover`) |
| `GET /books/home` | `{ featured: Book \| null, books: BookSummary[] }` — `featured` = primeiro livro com `featured: true` (ou o primeiro da estante), **com** `pages` |
| `GET /books/:slug` | `{ book: Book, prev: BookLink \| null, next: BookLink \| null }` (+ `cover`). `BookLink = { slug, title, author }`. 404 se não existir |
| `GET /news/:slug` | `{ news: News, prev: NewsLink \| null, next: NewsLink \| null }` (+ `cover`, `gallery`). `NewsLink = { slug, title, publishedAt }`. 404 se não existir ou for rascunho |

## Autenticação — `/api/auth`

Sessão por cookie `apl_session` (httpOnly, SameSite=Lax, Secure em produção, 7 dias). O configurador deve chamar com `credentials: 'include'` (mesma origem via proxy).

| Rota | Corpo | Resposta |
|---|---|---|
| `POST /login` | `LoginInput` | `AdminUser` (define o cookie). 401 se inválido. Limite: 10 tentativas / 15 min |
| `POST /logout` | — | `{ ok: true }` |
| `GET /me` | — | `AdminUser` ou 401 |
| `PUT /password` | `ChangePasswordInput` | `{ ok: true }` |
| `PUT /email` | `ChangeEmailInput` | `AdminUser` |

## Configurador (requer login) — `/api/admin`

Todas as rotas retornam 401 sem sessão válida.

| Rota | Descrição |
|---|---|
| `GET /dashboard` | `{ counts: { news, newsDrafts, media, members, presidents, boards, insignias, timeline, chairsFilled, albums, acervo, books }, recentNews: News[] }` |
| `GET /settings` · `PUT /settings` | `Settings` (corpo validado por `settingsSchema`) |
| `GET /pages` | `{ key, label, updatedAt }[]` |
| `GET /pages/:key` · `PUT /pages/:key` | conteúdo da aba (corpo validado por `PAGE_SCHEMAS[key]`) |
| `GET /media?q=&kind=&page=&pageSize=` | `Paginated<Media>` (mais recentes primeiro; `q` busca em nome, alt e legenda; `kind` = `image`, `audio` ou `document`) |
| `POST /media` | `multipart/form-data`, um ou mais campos `file` → `Media[]`. Imagens (jpg, png, webp, gif, avif; até 15 MB) viram WebP; áudios (mp3, m4a, aac, ogg, wav; até 40 MB) e documentos (pdf, doc, docx, odt, xls, xlsx, ppt, pptx; até 40 MB) são guardados como enviados |
| `GET /media/:id` · `PUT /media/:id` | `PUT` com `MediaUpdateInput` (`alt`, `caption`) |
| `GET /media/:id/usage` | `MediaUsage[]` |
| `DELETE /media/:id` | `204`; `409` com `details: MediaUsage[]` se a imagem estiver em uso (`?force=true` remove mesmo assim) |
| `GET /chairs` · `GET /chairs/:number` · `PUT /chairs/:number` | cadeiras 1–40 (corpo `chairSchema`) |

### Coleções (CRUD + ordenação)

`:col` ∈ `members, presidents, boards, insignias, timeline, news, albums, acervo, books`

| Rota | Descrição |
|---|---|
| `GET /:col` | lista completa, na ordem de exibição (`news`: `Paginated<News>` com `?q=&status=&page=&pageSize=`, mais recentes primeiro) |
| `POST /:col` | cria (corpo validado pelo schema da coleção) → item criado (`201`) |
| `GET /:col/:id` | item |
| `PUT /:col/:id` | substitui → item |
| `DELETE /:col/:id` | `204` |
| `PUT /:col/reorder` | `{ ids: string[] }` na nova ordem → `{ ok: true }` (não se aplica a `news`) |

Regras:
- `presidents`: marcar `isCurrent: true` desmarca os demais.
- `boards`: marcar `isCurrent: true` desmarca as demais.
- `news`, `albums`, `acervo`, `books`: `slug` vazio é gerado do título; slug duplicado recebe sufixo `-2`, `-3`...
- `news` e `acervo`: `content` (HTML) é sanitizado. Permitidos: p, br, strong, em, u, s, a, ul, ol, li, blockquote, h2–h4, img, figure, figcaption, hr, table/thead/tbody/tr/th/td, sub, sup, `iframe` apenas de YouTube/Vimeo e o estilo `text-align`. `div` vira `p` e `h1` vira `h2`.

## Livros

`bookSchema`: `title`, `slug`, `subtitle`, `author`, `chairNumber` (1–40 ou `null`), `year`, `publisher`, `coverId`, `synopsis`, `orderInfo` (como adquirir), `buyUrl`, `pages: { title, text }[]`, `featured`, `published`.

Texto das páginas (`pages[].text`) e da biografia completa do patrono (`Chair.patronFullBio`): texto puro em que uma linha em branco separa parágrafos, a quebra de linha simples é mantida (versos) e `*texto*` vira itálico. O site divide textos longos em várias folhas do livro aberto.
