import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import multipart from '@fastify/multipart';
import rateLimit from '@fastify/rate-limit';
import fastifyStatic from '@fastify/static';
import fs from 'node:fs';
import { MEDIA_AUDIO_MAX_BYTES } from '@apl/shared';
import { env } from './config/env';
import { registerErrorHandler } from './lib/errors';
import { prisma } from './lib/prisma';
import authPlugin from './plugins/auth';
import { authRoutes } from './modules/auth/auth.routes';
import { publicRoutes } from './modules/public/public.routes';
import { dashboardRoutes } from './modules/dashboard/dashboard.routes';
import { settingsRoutes } from './modules/settings/settings.routes';
import { pagesRoutes } from './modules/pages/pages.routes';
import { mediaRoutes } from './modules/media/media.routes';
import { chairsRoutes } from './modules/chairs/chairs.routes';
import { collectionsRoutes } from './modules/collections/collections.routes';

/** Monta a aplicação Fastify com plugins e módulos. */
export async function buildApp() {
  const app = Fastify({
    logger: env.isProd ? { level: 'info' } : { level: 'info', transport: undefined },
    trustProxy: true, // atrás do Caddy
    bodyLimit: 2 * 1024 * 1024, // JSON até 2 MB (texto das notícias)
  });

  registerErrorHandler(app);

  // Aceita corpo JSON vazio (ex.: DELETE enviado com Content-Type: application/json)
  app.removeContentTypeParser('application/json');
  app.addContentTypeParser('application/json', { parseAs: 'string' }, (_req, body, done) => {
    const text = String(body ?? '').trim();
    if (!text) return done(null, undefined);
    try {
      done(null, JSON.parse(text));
    } catch {
      const err = new Error('JSON inválido') as Error & { statusCode: number };
      err.statusCode = 400;
      done(err, undefined);
    }
  });

  await app.register(helmet, {
    contentSecurityPolicy: false, // API JSON; a CSP fica a cargo do site/admin
    crossOriginResourcePolicy: { policy: 'cross-origin' }, // imagens usadas pelo site
  });
  await app.register(cors, { origin: env.isProd ? false : [env.ADMIN_ORIGIN], credentials: true });
  await app.register(rateLimit, { global: false });
  await app.register(multipart, { limits: { fileSize: MEDIA_AUDIO_MAX_BYTES, files: 30 } });
  await app.register(authPlugin);

  // Arquivos enviados (imagens WebP com nome único → cache longo)
  fs.mkdirSync(env.uploadDir, { recursive: true });
  await app.register(fastifyStatic, {
    root: env.uploadDir,
    prefix: '/uploads/',
    decorateReply: false,
    immutable: true,
    maxAge: '365d',
  });

  app.get('/api/health', { logLevel: 'warn' }, async () => {
    await prisma.$queryRaw`SELECT 1`;
    return { ok: true };
  });

  await app.register(authRoutes, { prefix: '/api/auth' });
  await app.register(publicRoutes, { prefix: '/api/public' });

  // Tudo em /api/admin exige login
  await app.register(
    async (admin) => {
      admin.addHook('preHandler', admin.requireAdmin);
      await admin.register(dashboardRoutes, { prefix: '/dashboard' });
      await admin.register(settingsRoutes, { prefix: '/settings' });
      await admin.register(pagesRoutes, { prefix: '/pages' });
      await admin.register(mediaRoutes, { prefix: '/media' });
      await admin.register(chairsRoutes, { prefix: '/chairs' });
      await admin.register(collectionsRoutes);
    },
    { prefix: '/api/admin' },
  );

  app.addHook('onClose', async () => prisma.$disconnect());
  return app;
}
