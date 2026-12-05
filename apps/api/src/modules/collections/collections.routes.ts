import type { FastifyPluginAsync } from 'fastify';
import type { Prisma } from '@prisma/client';
import { COLLECTIONS, NEWS_STATUS, reorderSchema, type CollectionName } from '@apl/shared';
import { prisma } from '../../lib/prisma';
import { badRequest, notFound } from '../../lib/errors';
import { paginated, pagination, parse } from '../../lib/validate';
import { expandMedia } from '../../lib/media-expand';
import { COLLECTION_CONFIG } from './collections.registry';

/**
 * CRUD genérico das coleções do configurador:
 * GET / · POST / · GET /:id · PUT /:id · DELETE /:id · PUT /reorder
 */
export const collectionsRoutes: FastifyPluginAsync = async (app) => {
  for (const name of COLLECTIONS) {
    const cfg = COLLECTION_CONFIG[name as CollectionName];
    const { delegate } = cfg;

    app.register(
      async (r) => {
        // Listagem
        r.get('/', async (req) => {
          if (name === 'news') return listNews(req.query);
          return expandMedia(await delegate.findMany({ orderBy: [{ order: 'asc' }, { createdAt: 'asc' }] }));
        });

        // Criação
        r.post('/', async (req, reply) => {
          let data = parse(cfg.schema, req.body) as Record<string, unknown>;
          if (cfg.prepare) data = await cfg.prepare(data);
          if (cfg.orderable) {
            const max = await delegate.aggregate({ _max: { order: true } });
            data.order = (max._max.order ?? -1) + 1;
          }
          const item = await delegate.create({ data });
          await cfg.afterSave?.(item);
          return reply.status(201).send(await expandMedia(item));
        });

        // Reordenação (antes de /:id para não conflitar)
        if (cfg.orderable) {
          r.put('/reorder', async (req) => {
            const { ids } = parse(reorderSchema, req.body);
            if (new Set(ids).size !== ids.length) throw badRequest('Lista de ids com duplicados');
            await prisma.$transaction(
              ids.map((id, order) => (delegate.update({ where: { id }, data: { order } }) as unknown as Prisma.PrismaPromise<unknown>)),
            );
            return { ok: true };
          });
        }

        r.get<{ Params: { id: string } }>('/:id', async (req) => {
          const item = await delegate.findUnique({ where: { id: req.params.id } });
          if (!item) throw notFound(`${cfg.label} não encontrado(a)`);
          return expandMedia(item);
        });

        r.put<{ Params: { id: string } }>('/:id', async (req) => {
          const { id } = req.params;
          let data = parse(cfg.schema, req.body) as Record<string, unknown>;
          if (cfg.prepare) data = await cfg.prepare(data, id);
          const item = await delegate.update({ where: { id }, data });
          await cfg.afterSave?.(item);
          return expandMedia(item);
        });

        r.delete<{ Params: { id: string } }>('/:id', async (req, reply) => {
          await delegate.delete({ where: { id: req.params.id } });
          return reply.status(204).send();
        });
      },
      { prefix: `/${name}` },
    );
  }
};

/** Listagem de notícias do configurador: busca, filtro de status e paginação. */
async function listNews(query: unknown) {
  const { page, pageSize, skip, take } = pagination(query, { pageSize: 20, max: 100 });
  const q = query as { q?: string; status?: string };
  const where: Prisma.NewsWhereInput = {};
  const search = String(q.q ?? '').trim();
  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { summary: { contains: search, mode: 'insensitive' } },
    ];
  }
  if (q.status && (NEWS_STATUS as readonly string[]).includes(q.status)) {
    where.status = q.status as (typeof NEWS_STATUS)[number];
  }
  const [items, total] = await Promise.all([
    prisma.news.findMany({ where, orderBy: { publishedAt: 'desc' }, skip, take }),
    prisma.news.count({ where }),
  ]);
  return expandMedia(paginated(items, total, page, pageSize));
}
