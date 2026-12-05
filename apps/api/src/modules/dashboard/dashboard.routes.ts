import type { FastifyPluginAsync } from 'fastify';
import { prisma } from '../../lib/prisma';
import { expandMedia } from '../../lib/media-expand';

/** Resumo para a tela inicial do configurador. */
export const dashboardRoutes: FastifyPluginAsync = async (app) => {
  app.get('/', async () => {
    const [news, newsDrafts, media, members, presidents, boards, insignias, timeline, chairsFilled, recentNews, albums, acervo, books] =
      await Promise.all([
        prisma.news.count(),
        prisma.news.count({ where: { status: 'DRAFT' } }),
        prisma.media.count(),
        prisma.member.count(),
        prisma.president.count(),
        prisma.board.count(),
        prisma.insignia.count(),
        prisma.timelineEvent.count(),
        prisma.chair.count({ where: { OR: [{ occupantName: { not: '' } }, { patronName: { not: '' } }] } }),
        prisma.news.findMany({ orderBy: { updatedAt: 'desc' }, take: 5 }),
        prisma.album.count(),
        prisma.acervoPage.count(),
        prisma.book.count(),
      ]);
    return expandMedia({
      counts: { news, newsDrafts, media, members, presidents, boards, insignias, timeline, chairsFilled, albums, acervo, books },
      recentNews,
    });
  });
};
