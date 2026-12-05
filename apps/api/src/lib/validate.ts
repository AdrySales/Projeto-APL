import type { z } from 'zod';

/** Valida um corpo com um schema Zod; erros viram 400 pelo tratador global. */
export function parse<S extends z.ZodType>(schema: S, data: unknown): z.output<S> {
  return schema.parse(data ?? {});
}

/** Lê ?page= e ?pageSize= com limites seguros. */
export function pagination(query: unknown, defaults = { pageSize: 12, max: 100 }) {
  const q = (query ?? {}) as Record<string, string | undefined>;
  const page = Math.max(1, Number.parseInt(q.page ?? '1', 10) || 1);
  const pageSize = Math.min(defaults.max, Math.max(1, Number.parseInt(q.pageSize ?? '', 10) || defaults.pageSize));
  return { page, pageSize, skip: (page - 1) * pageSize, take: pageSize };
}

export function paginated<T>(items: T[], total: number, page: number, pageSize: number) {
  return { items, total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
}
