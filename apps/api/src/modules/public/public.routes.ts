import type { FastifyPluginAsync } from 'fastify';
import type { Prisma } from '@prisma/client';
import { isPageKey } from '@apl/shared';
import { prisma } from '../../lib/prisma';
import { notFound } from '../../lib/errors';
import { paginated, pagination } from '../../lib/validate';
import { expandMedia } from '../../lib/media-expand';
import { getPage, getSettings } from '../settings/settings.service';
import { ensureChairs, listChairs } from '../chairs/chairs.routes';

const ORDERED = { orderBy: [{ order: 'asc' as const }, { createdAt: 'asc' as const }] };
const PUBLISHED: Prisma.NewsWhereInput = { status: 'PUBLISHED' };
/** Campos de notícia para listagens (sem o corpo do texto). */
const NEWS_LIST_SELECT = {
  id: true, title: true, slug: true, publishedAt: true, summary: true, coverId: true,
  galleryIds: true, externalUrl: true, featured: true, status: true, createdAt: true, updatedAt: true,
} satisfies Prisma.NewsSelect;

/** Rotas públicas (somente leitura) consumidas pelo site. */
export const publicRoutes: FastifyPluginAsync = async (app) => {
  // Cache curto no navegador/proxy: o conteúdo muda pouco, mas edições aparecem rápido.
  app.addHook('onSend', async (_req, reply) => {
    if (reply.statusCode === 200) reply.header('Cache-Control', 'public, max-age=15, stale-while-revalidate=60');
  });

  app.get('/settings', async () => expandMedia(await getSettings()));

  app.get<{ Params: { key: string } }>('/pages/:key', async (req) => {
    const { key } = req.params;
    if (!isPageKey(key)) throw notFound('Página não encontrada');
    const [settings, page] = await Promise.all([getSettings(), getPage(key)]);
    return expandMedia({ settings, page });
  });

  app.get('/chairs', async () => {
    await ensureChairs();
    return expandMedia(await listChairs());
  });

  app.get('/members', async () => expandMedia(await prisma.member.findMany({ where: { visible: true }, ...ORDERED })));
  app.get('/presidents', async () => expandMedia(await prisma.president.findMany(ORDERED)));
  app.get('/insignias', async () => expandMedia(await prisma.insignia.findMany(ORDERED)));
  app.get('/timeline', async () => expandMedia(await prisma.timelineEvent.findMany(ORDERED)));

  app.get('/boards', async () => {
    const boards = await prisma.board.findMany(ORDERED);
    const current = boards.find((b) => b.isCurrent) ?? null;
    return expandMedia({ current, past: boards.filter((b) => b !== current) });
  });

  app.get('/news', async (req) => {
    const { page, pageSize, skip, take } = pagination(req.query, { pageSize: 12, max: 48 });
    const [items, total] = await Promise.all([
      prisma.news.findMany({ where: PUBLISHED, orderBy: { publishedAt: 'desc' }, skip, take, select: NEWS_LIST_SELECT }),
      prisma.news.count({ where: PUBLISHED }),
    ]);
    return expandMedia(paginated(items, total, page, pageSize));
  });

  app.get('/news/home', async () => {
    const featured =
      (await prisma.news.findFirst({ where: { ...PUBLISHED, featured: true }, orderBy: { publishedAt: 'desc' }, select: NEWS_LIST_SELECT })) ??
      (await prisma.news.findFirst({ where: PUBLISHED, orderBy: { publishedAt: 'desc' }, select: NEWS_LIST_SELECT }));
    const latest = await prisma.news.findMany({
      where: { ...PUBLISHED, ...(featured ? { id: { not: featured.id } } : {}) },
      orderBy: { publishedAt: 'desc' },
      take: 5,
      select: NEWS_LIST_SELECT,
    });
    return expandMedia({ featured, latest });
  });

  // ---- Galeria de Fotos
  app.get('/albums', async () => {
    const albums = await prisma.album.findMany({ where: { published: true }, ...ORDERED });
    // A listagem leva só a capa (ou a 1ª foto) e a contagem de fotos
    return expandMedia(
      albums.map(({ photoIds, ...a }) => ({ ...a, coverId: a.coverId ?? photoIds[0] ?? null, photoCount: photoIds.length })),
    );
  });

  app.get<{ Params: { slug: string } }>('/albums/:slug', async (req) => {
    const album = await prisma.album.findFirst({ where: { published: true, slug: req.params.slug } });
    if (!album) throw notFound('Álbum não encontrado');
    return expandMedia({ album: { ...album, coverId: album.coverId ?? album.photoIds[0] ?? null } });
  });

  // ---- Acervo
  app.get('/acervo', async () => {
    const pages = await prisma.acervoPage.findMany({
      where: { published: true },
      orderBy: [{ order: 'asc' }, { title: 'asc' }],
      omit: { content: true },
    });
    return expandMedia(pages);
  });

  app.get<{ Params: { slug: string } }>('/acervo/:slug', async (req) => {
    const page = await prisma.acervoPage.findFirst({ where: { published: true, slug: req.params.slug } });
    if (!page) throw notFound('Página não encontrada');
    return expandMedia({ page });
  });

  // ---- Livros
  /** Livro sem as páginas, com a contagem (listagens). */
  const summarize = <T extends { pages: unknown }>({ pages, ...book }: T) => ({
    ...book,
    pageCount: Array.isArray(pages) ? pages.length : 0,
  });
  const BOOK_ORDER = { orderBy: [{ order: 'asc' as const }, { createdAt: 'asc' as const }] };

  app.get('/books', async () => {
    const books = await prisma.book.findMany({ where: { published: true }, ...BOOK_ORDER });
    return expandMedia(books.map(summarize));
  });

  app.get('/books/home', async () => {
    const books = await prisma.book.findMany({ where: { published: true }, ...BOOK_ORDER });
    const featured = books.find((b) => b.featured) ?? books[0] ?? null;
    return expandMedia({ featured, books: books.map(summarize) });
  });

  app.get<{ Params: { slug: string } }>('/books/:slug', async (req) => {
    const books = await prisma.book.findMany({
      where: { published: true },
      ...BOOK_ORDER,
      select: { id: true, slug: true, title: true, author: true },
    });
    const i = books.findIndex((b) => b.slug === req.params.slug);
    if (i < 0) throw notFound('Livro não encontrado');
    const book = await prisma.book.findUnique({ where: { id: books[i]!.id } });
    const link = (b?: { slug: string; title: string; author: string }) => (b ? { slug: b.slug, title: b.title, author: b.author } : null);
    return expandMedia({ book, prev: link(books[i - 1]), next: link(books[i + 1]) });
  });

  // ---- Patrono (biografia completa)
  app.get<{ Params: { number: string } }>('/chairs/:number', async (req) => {
    const number = Number.parseInt(req.params.number, 10);
    const chair = Number.isInteger(number) ? await prisma.chair.findUnique({ where: { number } }) : null;
    if (!chair || !(chair.patronName || chair.occupantName)) throw notFound('Cadeira não encontrada');
    return expandMedia(chair);
  });

  app.get<{ Params: { slug: string } }>('/news/:slug', async (req) => {
    const news = await prisma.news.findFirst({ where: { ...PUBLISHED, slug: req.params.slug } });
    if (!news) throw notFound('Notícia não encontrada');
    const link = { slug: true, title: true, publishedAt: true } as const;
    const [prev, next] = await Promise.all([
      prisma.news.findFirst({ where: { ...PUBLISHED, publishedAt: { lt: news.publishedAt } }, orderBy: { publishedAt: 'desc' }, select: link }),
      prisma.news.findFirst({ where: { ...PUBLISHED, publishedAt: { gt: news.publishedAt } }, orderBy: { publishedAt: 'asc' }, select: link }),
    ]);
    return expandMedia({ news, prev, next });
  });
};
