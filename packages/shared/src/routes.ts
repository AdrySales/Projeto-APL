/**
 * Mapa das rotas da API — fonte única de verdade para site e configurador.
 *
 * Público (sem login, só leitura, mídia expandida):  /api/public/...
 * Configurador (requer login, cookie httpOnly):     /api/admin/...
 * Autenticação:                                      /api/auth/...
 * Arquivos enviados:                                 /uploads/<arquivo>.webp
 */
export const API = {
  auth: {
    login: '/api/auth/login', // POST {email,password}
    logout: '/api/auth/logout', // POST
    me: '/api/auth/me', // GET → AdminUser
    password: '/api/auth/password', // PUT ChangePasswordInput
    email: '/api/auth/email', // PUT ChangeEmailInput
  },
  public: {
    /** GET → { settings, page } — configurações gerais + conteúdo da aba */
    page: (key: string) => `/api/public/pages/${key}`,
    settings: '/api/public/settings',
    chairs: '/api/public/chairs',
    members: '/api/public/members',
    presidents: '/api/public/presidents',
    boards: '/api/public/boards',
    insignias: '/api/public/insignias',
    timeline: '/api/public/timeline',
    /** GET ?page=1&pageSize=12 → Paginated<News> (apenas publicadas) */
    news: '/api/public/news',
    /** GET → { featured: News | null, latest: News[] } para a página inicial */
    newsHome: '/api/public/news/home',
    newsBySlug: (slug: string) => `/api/public/news/${slug}`,
    /** GET → Album[] publicados (sem photos, com cover e photoCount) */
    albums: '/api/public/albums',
    /** GET → { album: Album (+cover, photos) } */
    albumBySlug: (slug: string) => `/api/public/albums/${slug}`,
    /** GET → AcervoPage[] publicadas, sem content (+cover) */
    acervo: '/api/public/acervo',
    /** GET → { page: AcervoPage (+cover, audio) } */
    acervoBySlug: (slug: string) => `/api/public/acervo/${slug}`,
    /** GET → BookSummary[] publicados (sem pages, com pageCount e cover) */
    books: '/api/public/books',
    /** GET → { featured: Book (+cover, com pages) | null, books: BookSummary[] } para a vitrine da página inicial */
    booksHome: '/api/public/books/home',
    /** GET → { book: Book (+cover), prev: BookLink | null, next: BookLink | null } */
    bookBySlug: (slug: string) => `/api/public/books/${slug}`,
    /** GET → Chair (+fotos) — página do patrono com biografia completa */
    chair: (number: number) => `/api/public/chairs/${number}`,
  },
  admin: {
    dashboard: '/api/admin/dashboard',
    settings: '/api/admin/settings', // GET | PUT
    pages: '/api/admin/pages', // GET (lista de chaves)
    page: (key: string) => `/api/admin/pages/${key}`, // GET | PUT
    media: '/api/admin/media', // GET ?q=&page=&pageSize= | POST multipart (campo "file", vários)
    mediaItem: (id: string) => `/api/admin/media/${id}`, // GET | PUT {alt,caption} | DELETE
    mediaUsage: (id: string) => `/api/admin/media/${id}/usage`, // GET → MediaUsage[]
    chairs: '/api/admin/chairs', // GET
    chair: (number: number) => `/api/admin/chairs/${number}`, // GET | PUT
    /** Coleções com CRUD completo + reordenação */
    collection: (name: CollectionName) => `/api/admin/${name}`, // GET | POST
    collectionItem: (name: CollectionName, id: string) => `/api/admin/${name}/${id}`, // GET | PUT | DELETE
    collectionReorder: (name: CollectionName) => `/api/admin/${name}/reorder`, // PUT {ids}
  },
} as const;

export const COLLECTIONS = ['members', 'presidents', 'boards', 'insignias', 'timeline', 'news', 'albums', 'acervo', 'books'] as const;
export type CollectionName = (typeof COLLECTIONS)[number];
