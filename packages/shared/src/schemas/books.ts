import { z } from 'zod';
import { mediaRefSchema, optionalText, optionalUrl, requiredText } from './common';
import { slugSchema } from './slug';

/**
 * Livros dos acadêmicos ("Livros dos Apleanos").
 *
 * Cada livro tem páginas de leitura em texto digitado (sumário, prefácio, trechos...).
 * Formato do texto de cada página:
 *   - linha em branco separa parágrafos;
 *   - quebra de linha simples é mantida (versos de poemas);
 *   - *texto* aparece em itálico.
 * O site divide automaticamente textos longos em várias folhas do livro aberto.
 */
export const bookPageSchema = z.object({
  title: optionalText(160), // ex.: "Sumário", "Prefácio", "Apresentação"
  text: z.string().max(30_000).default(''),
});
export type BookPage = z.infer<typeof bookPageSchema>;

export const bookSchema = z.object({
  title: requiredText(200),
  slug: slugSchema,
  subtitle: optionalText(200),
  author: requiredText(160),
  /** Cadeira do autor na Academia (1–40), quando houver. */
  chairNumber: z.number().int().min(1).max(40).nullable().default(null),
  year: optionalText(20),
  publisher: optionalText(200), // editora / edição
  coverId: mediaRefSchema,
  synopsis: optionalText(4000), // texto de apresentação (contracapa)
  orderInfo: optionalText(1000), // como adquirir (WhatsApp, preço...)
  buyUrl: optionalUrl,
  pages: z.array(bookPageSchema).max(200).default([]),
  featured: z.boolean().default(false), // aberto em destaque na página inicial
  published: z.boolean().default(true),
});
export type BookInput = z.input<typeof bookSchema>;

export interface Book {
  id: string;
  title: string;
  slug: string;
  subtitle: string;
  author: string;
  chairNumber: number | null;
  year: string;
  publisher: string;
  coverId: string | null;
  synopsis: string;
  orderInfo: string;
  buyUrl: string;
  pages: BookPage[];
  featured: boolean;
  published: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}

/** Livro nas listagens públicas: sem as páginas, com a contagem. */
export type BookSummary = Omit<Book, 'pages'> & { pageCount: number };

/** Link para o livro anterior/seguinte na estante. */
export interface BookLink {
  slug: string;
  title: string;
  author: string;
}
