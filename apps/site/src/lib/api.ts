/**
 * Camada de dados do site público.
 *
 * Todas as chamadas acontecem no servidor (SSR), lendo a URL interna da API
 * em tempo de execução (process.env), e não no build.
 */
import {
  API,
  settingsSchema,
  type AcervoPage,
  type Album,
  type Board,
  type Book,
  type BookLink,
  type BookSummary,
  type Chair,
  type Insignia,
  type Media,
  type Member,
  type News,
  type PageContentMap,
  type PageKey,
  type Paginated,
  type President,
  type Settings,
  type TimelineEvent,
} from '@apl/shared';

/* ------------------------------------------------------------------ Tipos */

/** Campos de mídia que a API acrescenta ao lado de cada referência (ver docs/API.md). */
type MediaFields<T> = ('imageId' extends keyof T ? { image?: Media | null } : unknown) &
  ('photoId' extends keyof T ? { photo?: Media | null } : unknown) &
  ('coverId' extends keyof T ? { cover?: Media | null } : unknown) &
  ('logoId' extends keyof T ? { logo?: Media | null } : unknown) &
  ('patronPhotoId' extends keyof T ? { patronPhoto?: Media | null } : unknown) &
  ('occupantPhotoId' extends keyof T ? { occupantPhoto?: Media | null } : unknown) &
  ('galleryIds' extends keyof T ? { gallery?: Media[] } : unknown) &
  ('audioId' extends keyof T ? { audio?: Media | null } : unknown);

/** Aplica a expansão de mídia recursivamente (objetos aninhados e listas). */
export type Expanded<T> = T extends (infer U)[]
  ? Expanded<U>[]
  : T extends Date
    ? T
    : T extends object
      ? { [K in keyof T]: Expanded<T[K]> } & MediaFields<T>
      : T;

export type SiteSettings = Expanded<Settings>;
export type PageData<K extends PageKey> = { settings: SiteSettings; page: Expanded<PageContentMap[K]> };
export type ChairData = Expanded<Chair>;
export type MemberData = Expanded<Member>;
export type PresidentData = Expanded<President>;
export type BoardData = Expanded<Board>;
export type InsigniaData = Expanded<Insignia>;
export type TimelineData = Expanded<TimelineEvent>;
export type NewsData = Expanded<News>;
export type NewsLink = { slug: string; title: string; publishedAt: string };
/** Álbum na listagem: sem photoIds, com a contagem de fotos. */
export type AlbumSummary = Omit<Expanded<Album>, 'photoIds'> & { photoCount: number };
/** Álbum completo: com todas as fotos expandidas. */
export type AlbumDetail = Omit<Expanded<Album>, 'photoIds'> & { photos: Media[] };
/** Página do Acervo na listagem (sem content). */
export type AcervoSummary = Omit<Expanded<AcervoPage>, 'content'>;
export type AcervoDetail = Expanded<AcervoPage>;
/** Livro na estante (sem as páginas). */
export type BookSummaryData = Expanded<BookSummary>;
/** Livro completo (com as páginas de leitura). */
export type BookData = Expanded<Book>;
export type { BookLink };

/* ------------------------------------------------------------------ Erros */

export class ApiRequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'ApiRequestError';
  }
}

export const isNotFound = (err: unknown) => err instanceof ApiRequestError && err.status === 404;

/** Configurações padrão (valores default do schema) — usadas quando a API está fora do ar. */
export const FALLBACK_SETTINGS: SiteSettings = { ...settingsSchema.parse({}), logoId: null, logo: null };

/* ------------------------------------------------------------------ Fetch */

const TIMEOUT_MS = 6000;

/** URL base lida em tempo de execução (não é embutida no build). */
function baseUrl(): string {
  const url = process.env.API_INTERNAL_URL || 'http://localhost:3333';
  return url.replace(/\/+$/, '');
}

async function get<T>(path: string): Promise<T> {
  const url = baseUrl() + path;
  let res: Response;
  try {
    res = await fetch(url, {
      headers: { accept: 'application/json' },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (err) {
    throw new ApiRequestError(`API indisponível (${path}): ${(err as Error).message}`, 503);
  }
  if (!res.ok) {
    throw new ApiRequestError(`API respondeu ${res.status} em ${path}`, res.status);
  }
  return (await res.json()) as T;
}

/* --------------------------------------------------------------- Endpoints */

export const api = {
  settings: () => get<SiteSettings>(API.public.settings),
  page: <K extends PageKey>(key: K) => get<PageData<K>>(API.public.page(key)),
  chairs: () => get<ChairData[]>(API.public.chairs),
  members: () => get<MemberData[]>(API.public.members),
  presidents: () => get<PresidentData[]>(API.public.presidents),
  boards: () => get<{ current: BoardData | null; past: BoardData[] }>(API.public.boards),
  insignias: () => get<InsigniaData[]>(API.public.insignias),
  timeline: () => get<TimelineData[]>(API.public.timeline),
  news: (page: number, pageSize = 12) =>
    get<Paginated<NewsData>>(`${API.public.news}?page=${page}&pageSize=${pageSize}`),
  newsHome: () => get<{ featured: NewsData | null; latest: NewsData[] }>(API.public.newsHome),
  newsBySlug: (slug: string) =>
    get<{ news: NewsData; prev: NewsLink | null; next: NewsLink | null }>(
      API.public.newsBySlug(encodeURIComponent(slug)),
    ),
  albums: () => get<AlbumSummary[]>(API.public.albums),
  albumBySlug: (slug: string) => get<{ album: AlbumDetail }>(API.public.albumBySlug(encodeURIComponent(slug))),
  acervo: () => get<AcervoSummary[]>(API.public.acervo),
  acervoBySlug: (slug: string) => get<{ page: AcervoDetail }>(API.public.acervoBySlug(encodeURIComponent(slug))),
  chair: (number: number) => get<ChairData>(API.public.chair(number)),
  books: () => get<BookSummaryData[]>(API.public.books),
  booksHome: () => get<{ featured: BookData | null; books: BookSummaryData[] }>(API.public.booksHome),
  bookBySlug: (slug: string) =>
    get<{ book: BookData; prev: BookLink | null; next: BookLink | null }>(API.public.bookBySlug(encodeURIComponent(slug))),
};

/* ----------------------------------------------------------- Utilidades SSR */

/** Cache curto para CDN/proxy: o conteúdo muda pouco e a API é a fonte da verdade. */
export function setPublicCache(headers: Headers) {
  headers.set('Cache-Control', 'public, max-age=0, s-maxage=30, stale-while-revalidate=60');
}

/** Resposta 404 sem corpo: o Astro renderiza src/pages/404.astro. */
export const notFound = () => new Response(null, { status: 404, statusText: 'Not Found' });
