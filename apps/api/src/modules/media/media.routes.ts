import type { FastifyPluginAsync } from 'fastify';
import type { Prisma } from '@prisma/client';
import { MEDIA_ACCEPTED_TYPES, MEDIA_DOCUMENT_MAX_BYTES, MEDIA_MAX_BYTES, isAudioMime, isDocumentMime, mediaUpdateSchema } from '@apl/shared';
import { prisma } from '../../lib/prisma';
import { HttpError, badRequest, conflict, notFound } from '../../lib/errors';
import { paginated, pagination, parse } from '../../lib/validate';
import { toMediaDto } from '../../lib/media-expand';
import { deleteMediaFiles, findMediaUsage, storeAudio, storeDocument, storeImage } from './media.service';

/** Biblioteca de imagens (configurador). */
export const mediaRoutes: FastifyPluginAsync = async (app) => {
  app.get('/', async (req) => {
    const { page, pageSize, skip, take } = pagination(req.query, { pageSize: 30, max: 100 });
    const { q: rawQ, kind } = req.query as { q?: string; kind?: string };
    const q = String(rawQ ?? '').trim();
    const where: Prisma.MediaWhereInput = {
      ...(kind === 'image' || kind === 'audio' || kind === 'document' ? { kind } : {}),
      ...(q
        ? {
            OR: [
              { originalName: { contains: q, mode: 'insensitive' } },
              { alt: { contains: q, mode: 'insensitive' } },
              { caption: { contains: q, mode: 'insensitive' } },
            ],
          }
        : {}),
    };
    const [rows, total] = await Promise.all([
      prisma.media.findMany({ where, orderBy: { createdAt: 'desc' }, skip, take }),
      prisma.media.count({ where }),
    ]);
    return paginated(rows.map(toMediaDto), total, page, pageSize);
  });

  // Upload de uma ou mais imagens, áudios ou documentos (campo "file")
  app.post('/', async (req, reply) => {
    if (!req.isMultipart()) throw badRequest('Envie as imagens como multipart/form-data');
    const created = [];
    for await (const part of req.files()) {
      if (!(MEDIA_ACCEPTED_TYPES as readonly string[]).includes(part.mimetype)) {
        throw new HttpError(415, 'UnsupportedMediaType', `Formato não suportado: ${part.filename}`);
      }
      const buffer = await part.toBuffer();
      if (isDocumentMime(part.mimetype)) {
        if (buffer.length > MEDIA_DOCUMENT_MAX_BYTES) {
          throw new HttpError(413, 'PayloadTooLarge', `Documento grande demais (máx. 40 MB): ${part.filename}`);
        }
        created.push(await storeDocument(buffer, part.filename, part.mimetype));
        continue;
      }
      if (isAudioMime(part.mimetype)) {
        created.push(await storeAudio(buffer, part.filename, part.mimetype));
        continue;
      }
      if (buffer.length > MEDIA_MAX_BYTES) {
        throw new HttpError(413, 'PayloadTooLarge', `Imagem grande demais (máx. 15 MB): ${part.filename}`);
      }
      try {
        created.push(await storeImage(buffer, part.filename));
      } catch (err) {
        req.log.warn({ err }, 'falha ao processar imagem');
        throw badRequest(`Não foi possível processar a imagem "${part.filename}"`);
      }
    }
    if (created.length === 0) throw badRequest('Nenhuma imagem enviada');
    return reply.status(201).send(created.map(toMediaDto));
  });

  app.get<{ Params: { id: string } }>('/:id', async (req) => {
    const m = await prisma.media.findUnique({ where: { id: req.params.id } });
    if (!m) throw notFound('Imagem não encontrada');
    return toMediaDto(m);
  });

  app.put<{ Params: { id: string } }>('/:id', async (req) => {
    const data = parse(mediaUpdateSchema, req.body);
    return toMediaDto(await prisma.media.update({ where: { id: req.params.id }, data }));
  });

  app.get<{ Params: { id: string } }>('/:id/usage', async (req) => findMediaUsage(req.params.id));

  app.delete<{ Params: { id: string }; Querystring: { force?: string } }>('/:id', async (req, reply) => {
    const m = await prisma.media.findUnique({ where: { id: req.params.id } });
    if (!m) throw notFound('Imagem não encontrada');
    if (req.query.force !== 'true') {
      const usage = await findMediaUsage(m.id);
      if (usage.length) throw conflict('Esta imagem está em uso no site', usage);
    }
    await prisma.media.delete({ where: { id: m.id } });
    await deleteMediaFiles(m.fileName, m.thumbName);
    return reply.status(204).send();
  });
};
