import path from 'node:path';
import { z } from 'zod';

/** Variáveis de ambiente validadas na inicialização (falha cedo se algo faltar). */
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  API_PORT: z.coerce.number().int().default(3333),
  API_HOST: z.string().default('0.0.0.0'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL é obrigatória'),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET deve ter ao menos 32 caracteres'),
  UPLOAD_DIR: z.string().default('./uploads'),
  ADMIN_ORIGIN: z.string().default('http://localhost:5173'),
  /** Use "true" quando a API estiver atrás de HTTPS (cookie Secure). */
  COOKIE_SECURE: z
    .string()
    .optional()
    .transform((v) => (v === undefined ? undefined : v === 'true')),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('❌ Variáveis de ambiente inválidas:', z.flattenError(parsed.error).fieldErrors);
  process.exit(1);
}

export const env = {
  ...parsed.data,
  isProd: parsed.data.NODE_ENV === 'production',
  cookieSecure: parsed.data.COOKIE_SECURE ?? parsed.data.NODE_ENV === 'production',
  uploadDir: path.resolve(parsed.data.UPLOAD_DIR),
};
