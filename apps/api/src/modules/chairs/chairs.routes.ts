import type { FastifyPluginAsync } from 'fastify';
import { CHAIR_COUNT, chairSchema } from '@apl/shared';
import { prisma } from '../../lib/prisma';
import { notFound } from '../../lib/errors';
import { parse } from '../../lib/validate';
import { expandMedia } from '../../lib/media-expand';

/** Garante que as 40 cadeiras existam (cria as que faltarem). */
export async function ensureChairs() {
  const existing = await prisma.chair.findMany({ select: { number: true } });
  const have = new Set(existing.map((c) => c.number));
  const missing = Array.from({ length: CHAIR_COUNT }, (_, i) => i + 1).filter((n) => !have.has(n));
  if (missing.length) await prisma.chair.createMany({ data: missing.map((number) => ({ number })), skipDuplicates: true });
}

export const listChairs = () =>
  prisma.chair.findMany({ where: { number: { lte: CHAIR_COUNT } }, orderBy: { number: 'asc' } });

function chairNumber(raw: string) {
  const n = Number.parseInt(raw, 10);
  if (!Number.isInteger(n) || n < 1 || n > CHAIR_COUNT) throw notFound('Cadeira não encontrada');
  return n;
}

/** Cadeiras do plenário (configurador): apenas leitura e edição. */
export const chairsRoutes: FastifyPluginAsync = async (app) => {
  app.get('/', async () => {
    await ensureChairs();
    return expandMedia(await listChairs());
  });

  app.get<{ Params: { number: string } }>('/:number', async (req) => {
    await ensureChairs();
    const chair = await prisma.chair.findUnique({ where: { number: chairNumber(req.params.number) } });
    if (!chair) throw notFound('Cadeira não encontrada');
    return expandMedia(chair);
  });

  app.put<{ Params: { number: string } }>('/:number', async (req) => {
    await ensureChairs();
    const data = parse(chairSchema, req.body);
    const chair = await prisma.chair.update({
      where: { number: chairNumber(req.params.number) },
      data: {
        ...data,
        occupantPhotoId: data.occupantPhotoId ?? null,
        patronPhotoId: data.patronPhotoId ?? null,
      },
    });
    return expandMedia(chair);
  });
};
