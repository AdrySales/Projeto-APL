import type { FastifyInstance } from 'fastify';
import { Prisma } from '@prisma/client';
import { z } from 'zod';

/** Erro de aplicação com status HTTP e mensagem amigável (pt-BR). */
export class HttpError extends Error {
  constructor(
    public statusCode: number,
    public error: string,
    message: string,
    public details?: unknown,
  ) {
    super(message);
  }
}

export const notFound = (message = 'Registro não encontrado') => new HttpError(404, 'NotFound', message);
export const badRequest = (message: string, details?: unknown) =>
  new HttpError(400, 'BadRequest', message, details);
export const conflict = (message: string, details?: unknown) => new HttpError(409, 'Conflict', message, details);
export const unauthorized = (message = 'Faça login para continuar') =>
  new HttpError(401, 'Unauthorized', message);

/** Tratador global: converte qualquer erro no formato { error, message, details }. */
export function registerErrorHandler(app: FastifyInstance) {
  app.setErrorHandler((err, req, reply) => {
    if (err instanceof HttpError) {
      return reply
        .status(err.statusCode)
        .send({ error: err.error, message: err.message, details: err.details });
    }
    if (err instanceof z.ZodError) {
      return reply.status(400).send({
        error: 'ValidationError',
        message: 'Verifique os campos destacados',
        details: z.flattenError(err).fieldErrors,
      });
    }
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === 'P2025') return reply.status(404).send({ error: 'NotFound', message: 'Registro não encontrado' });
      if (err.code === 'P2002')
        return reply.status(409).send({ error: 'Conflict', message: 'Já existe um registro com esse valor' });
    }
    const status = (err as { statusCode?: number }).statusCode ?? 500;
    if (status === 429) {
      return reply.status(429).send({ error: 'TooManyRequests', message: 'Muitas tentativas. Aguarde alguns minutos.' });
    }
    if (status === 413) {
      return reply.status(413).send({ error: 'PayloadTooLarge', message: 'Arquivo grande demais (imagens até 15 MB, áudios até 40 MB)' });
    }
    if (status < 500) {
      return reply.status(status).send({ error: 'BadRequest', message: (err as Error).message });
    }
    req.log.error(err);
    return reply.status(500).send({ error: 'InternalError', message: 'Erro interno. Tente novamente.' });
  });

  app.setNotFoundHandler((_req, reply) => {
    reply.status(404).send({ error: 'NotFound', message: 'Rota não encontrada' });
  });
}
