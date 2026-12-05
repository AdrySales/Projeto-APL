import { z } from 'zod';
import { mediaRefSchema, optionalText, optionalUrl, requiredText } from './common';
import { slugSchema } from './slug';

export const NEWS_STATUS = ['DRAFT', 'PUBLISHED'] as const;
export type NewsStatus = (typeof NEWS_STATUS)[number];

/** Notícias. O conteúdo é HTML (editor visual) e é sanitizado na API. */
export const newsSchema = z.object({
  title: requiredText(200),
  slug: slugSchema, // vazio = gerado a partir do título
  publishedAt: z.coerce.date(),
  summary: optionalText(600),
  content: z.string().max(200_000).default(''),
  coverId: mediaRefSchema,
  galleryIds: z.array(z.string().min(1)).max(60).default([]),
  externalUrl: optionalUrl, // opcional: link para matéria completa em outro site
  featured: z.boolean().default(false), // destaque na página inicial
  status: z.enum(NEWS_STATUS).default('DRAFT'),
});
export type NewsInput = z.input<typeof newsSchema>;

export interface News {
  id: string;
  title: string;
  slug: string;
  publishedAt: string;
  summary: string;
  content: string;
  coverId: string | null;
  galleryIds: string[];
  externalUrl: string;
  featured: boolean;
  status: NewsStatus;
  createdAt: string;
  updatedAt: string;
}

/** Gera um slug a partir de um texto em português. */
export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}
