import bcrypt from 'bcryptjs';
import type { FastifyPluginAsync } from 'fastify';
import { changeEmailSchema, changePasswordSchema, loginSchema, type AdminUser } from '@apl/shared';
import { prisma } from '../../lib/prisma';
import { HttpError, badRequest, unauthorized } from '../../lib/errors';
import { parse } from '../../lib/validate';
import { clearSessionCookie, setSessionCookie } from '../../plugins/auth';

const toDto = (u: { id: string; email: string }): AdminUser => ({ id: u.id, email: u.email });

// Hash usado para gastar o mesmo tempo quando o e-mail não existe (evita enumeração).
const DUMMY_HASH = bcrypt.hashSync('apl-dummy-password', 12);

export const authRoutes: FastifyPluginAsync = async (app) => {
  app.post(
    '/login',
    { config: { rateLimit: { max: 10, timeWindow: '15 minutes' } } },
    async (req, reply) => {
      const { email, password } = parse(loginSchema, req.body);
      const user = await prisma.adminUser.findUnique({ where: { email } });
      const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
      if (!user || !ok) throw new HttpError(401, 'InvalidCredentials', 'E-mail ou senha incorretos');
      const token = await reply.jwtSign({ sub: user.id, email: user.email });
      setSessionCookie(reply, token);
      return toDto(user);
    },
  );

  app.post('/logout', async (_req, reply) => {
    clearSessionCookie(reply);
    return { ok: true };
  });

  app.get('/me', { preHandler: app.requireAdmin }, async (req) => {
    const user = await prisma.adminUser.findUnique({ where: { id: req.user.sub } });
    if (!user) throw unauthorized();
    return toDto(user);
  });

  app.put('/password', { preHandler: app.requireAdmin }, async (req) => {
    const input = parse(changePasswordSchema, req.body);
    const user = await prisma.adminUser.findUnique({ where: { id: req.user.sub } });
    if (!user) throw unauthorized();
    if (!(await bcrypt.compare(input.currentPassword, user.passwordHash))) {
      throw badRequest('Senha atual incorreta', { currentPassword: ['Senha atual incorreta'] });
    }
    await prisma.adminUser.update({
      where: { id: user.id },
      data: { passwordHash: await bcrypt.hash(input.newPassword, 12) },
    });
    return { ok: true };
  });

  app.put('/email', { preHandler: app.requireAdmin }, async (req, reply) => {
    const input = parse(changeEmailSchema, req.body);
    const user = await prisma.adminUser.findUnique({ where: { id: req.user.sub } });
    if (!user) throw unauthorized();
    if (!(await bcrypt.compare(input.password, user.passwordHash))) {
      throw badRequest('Senha incorreta', { password: ['Senha incorreta'] });
    }
    const updated = await prisma.adminUser.update({ where: { id: user.id }, data: { email: input.email } });
    // Renova a sessão com o novo e-mail
    setSessionCookie(reply, await reply.jwtSign({ sub: updated.id, email: updated.email }));
    return toDto(updated);
  });
};
