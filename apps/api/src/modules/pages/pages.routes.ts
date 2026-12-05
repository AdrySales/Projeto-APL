import type { FastifyPluginAsync } from 'fastify';
import { PAGE_KEYS, PAGE_LABELS, isPageKey } from '@apl/shared';
import { prisma } from '../../lib/prisma';
import { notFound } from '../../lib/errors';
import { expandMedia } from '../../lib/media-expand';
import { getPage, savePage } from '../settings/settings.service';

/** Conteúdo editável das abas (configurador). */
export const pagesRoutes: FastifyPluginAsync = async (app) => {
  app.get('/', async () => {
    const rows = await prisma.pageContent.findMany({ select: { key: true, updatedAt: true } });
    const updated = new Map(rows.map((r) => [r.key, r.updatedAt.toISOString()]));
    return PAGE_KEYS.map((key) => ({ key, label: PAGE_LABELS[key], updatedAt: updated.get(key) ?? null }));
  });

  app.get<{ Params: { key: string } }>('/:key', async (req) => {
    const { key } = req.params;
    if (!isPageKey(key)) throw notFound('Aba não encontrada');
    return expandMedia(await getPage(key));
  });

  app.put<{ Params: { key: string } }>('/:key', async (req) => {
    const { key } = req.params;
    if (!isPageKey(key)) throw notFound('Aba não encontrada');
    return expandMedia(await savePage(key, req.body));
  });
};
