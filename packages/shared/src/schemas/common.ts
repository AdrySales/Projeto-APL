import { z } from 'zod';

/** Identificador (cuid) gerado pelo banco. */
export const idSchema = z.string().min(1);

/** Referência opcional a uma imagem da biblioteca de mídia. */
export const mediaRefSchema = z.string().min(1).nullable().optional();

/** Texto curto obrigatório. */
export const requiredText = (max = 200) => z.string().trim().min(1, 'Campo obrigatório').max(max);

/** Texto opcional (string vazia é aceita). */
export const optionalText = (max = 2000) => z.string().trim().max(max).default('');

/** URL opcional — aceita vazio, link absoluto (https://) ou caminho interno (/noticias). */
export const optionalUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === '' || /^https?:\/\//i.test(v) || v.startsWith('/') || v.startsWith('mailto:'), {
    message: 'Use um link começando com https://, mailto: ou /',
  })
  .default('');

/** Corpo da requisição de reordenação: ids na nova ordem. */
export const reorderSchema = z.object({ ids: z.array(idSchema).min(1) });
export type ReorderInput = z.infer<typeof reorderSchema>;

/** Resposta paginada padrão. */
export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/** Formato padrão de erro da API. */
export interface ApiError {
  error: string;
  message: string;
  details?: unknown;
}
