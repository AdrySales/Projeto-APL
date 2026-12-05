import { z } from 'zod';

/** Slug de URL: letras minúsculas, números e hífens; vazio = gerado do título. */
export const slugSchema = z
  .string()
  .trim()
  .max(200)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use apenas letras minúsculas, números e hífens')
  .or(z.literal(''))
  .default('');
