import { z } from 'zod';
import { mediaRefSchema, optionalText, requiredText } from './common';
import { slugSchema } from './slug';

/** Seções da aba Acervo. */
export const ACERVO_CATEGORIES = ['institucional', 'documentos', 'literatura', 'memoria'] as const;
export type AcervoCategory = (typeof ACERVO_CATEGORIES)[number];
export const ACERVO_CATEGORY_LABELS: Record<AcervoCategory, string> = {
  institucional: 'A Academia',
  documentos: 'Documentos e Atas',
  literatura: 'Produção Literária',
  memoria: 'Memória e Eventos',
};

/** Página do Acervo (conteúdo livre: estatuto, atas, poemas, hino...). HTML sanitizado na API. */
export const acervoPageSchema = z.object({
  title: requiredText(200),
  slug: slugSchema,
  category: z.enum(ACERVO_CATEGORIES).default('institucional'),
  summary: optionalText(600),
  content: z.string().max(2_000_000).default(''),
  coverId: mediaRefSchema,
  audioId: mediaRefSchema, // áudio opcional (ex.: Hino da APLE)
  published: z.boolean().default(true),
});
export type AcervoPageInput = z.input<typeof acervoPageSchema>;

export interface AcervoPage {
  id: string;
  title: string;
  slug: string;
  category: AcervoCategory;
  summary: string;
  content: string;
  coverId: string | null;
  audioId: string | null;
  published: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}
