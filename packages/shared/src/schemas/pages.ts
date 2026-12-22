import { z } from 'zod';
import { mediaRefSchema, optionalText, optionalUrl } from './common';

/**
 * Conteúdo editável de cada aba do site.
 * Cada aba é um registro único (chave → JSON) validado pelos schemas abaixo.
 *
 * Convenção de formatação em títulos (ver `inlineMarkup` em format.ts):
 *   *texto*  → destaque em itálico dourado (<em>)
 *   quebra de linha → <br>
 */

const t = (max = 300) => optionalText(max);

/** Cabeçalho das páginas internas (faixa verde com título). */
export const pageHeroSchema = z.object({
  title: t(120),
  subtitle: t(400),
});

/** Cabeçalho de seção (eyebrow + título + subtítulo). */
export const sectionHeadSchema = z.object({
  eyebrow: t(80),
  title: t(160),
  subtitle: t(400),
});

const buttonSchema = z.object({ label: t(60), href: optionalUrl });

// ---------------------------------------------------------------- Início
export const homePageSchema = z.object({
  hero: z.object({
    eyebrow: t(120),
    title: t(200),
    lead: t(500),
    primaryButton: buttonSchema,
    secondaryButton: buttonSchema,
    medallionText: t(120),
  }),
  stats: z
    .array(z.object({ value: z.coerce.number().int().min(0).max(999999), label: t(60) }))
    .max(4),
  about: z.object({
    eyebrow: t(80),
    title: t(160),
    paragraphs: t(4000), // parágrafos separados por linha em branco
    quote: t(300),
    buttonLabel: t(60),
    imageId: mediaRefSchema,
  }),
  portal: sectionHeadSchema.extend({
    cards: z.object({
      academicos: t(120),
      presidentes: t(120),
      diretoria: t(120),
      insignias: t(120),
      historico: t(120),
    }),
  }),
  news: sectionHeadSchema,
  /** Vitrine de livros (livro aberto) na página inicial. */
  books: sectionHeadSchema.extend({ show: z.boolean().default(true), buttonLabel: t(60) }),
  social: sectionHeadSchema,
});

// ---------------------------------------------------------------- Acadêmicos
export const academicosPageSchema = z.object({
  hero: pageHeroSchema,
  plenary: z.object({
    title: t(120),
    hint: t(400),
    text: t(400),
    emptyText: t(400),
  }),
  patronos: sectionHeadSchema,
  members: sectionHeadSchema,
  note: t(600),
});

// ---------------------------------------------------------------- Presidentes
export const presidentesPageSchema = z.object({
  hero: pageHeroSchema,
  note: t(600),
});

// ---------------------------------------------------------------- Diretoria
export const diretoriaPageSchema = z.object({
  hero: pageHeroSchema,
  past: sectionHeadSchema,
});

// ---------------------------------------------------------------- Insígnias
export const insigniasPageSchema = z.object({
  hero: pageHeroSchema,
  mottoEyebrow: t(80),
});

// ---------------------------------------------------------------- Histórico
export const historicoPageSchema = z.object({
  hero: pageHeroSchema,
  city: z.object({
    eyebrow: t(80),
    title: t(160),
    paragraphs: t(4000),
    imageId: mediaRefSchema,
  }),
  timeline: sectionHeadSchema,
});

// ---------------------------------------------------------------- Notícias
export const noticiasPageSchema = z.object({
  hero: pageHeroSchema,
});

// ---------------------------------------------------------------- Galeria de Fotos
export const galeriaPageSchema = z.object({
  hero: pageHeroSchema,
});

// ---------------------------------------------------------------- Acervo
export const acervoPageContentSchema = z.object({
  hero: pageHeroSchema,
  galleryCard: z.object({ title: t(120), text: t(300) }), // cartão de destaque da Galeria de Fotos
});

// ---------------------------------------------------------------- Livros
export const livrosPageSchema = z.object({
  hero: pageHeroSchema,
});

/** Mapa chave da aba → schema. */
export const PAGE_SCHEMAS = {
  inicio: homePageSchema,
  academicos: academicosPageSchema,
  presidentes: presidentesPageSchema,
  diretoria: diretoriaPageSchema,
  insignias: insigniasPageSchema,
  historico: historicoPageSchema,
  noticias: noticiasPageSchema,
  galeria: galeriaPageSchema,
  acervo: acervoPageContentSchema,
  livros: livrosPageSchema,
} as const;

export type PageKey = keyof typeof PAGE_SCHEMAS;
export const PAGE_KEYS = Object.keys(PAGE_SCHEMAS) as PageKey[];

export const PAGE_LABELS: Record<PageKey, string> = {
  inicio: 'Início',
  academicos: 'Acadêmicos e Patronos',
  presidentes: 'Galeria dos Presidentes',
  diretoria: 'Diretoria Executiva',
  insignias: 'Insígnias',
  historico: 'Histórico',
  noticias: 'Notícias',
  galeria: 'Galeria de Fotos',
  acervo: 'Acervo',
  livros: 'Antologias',
};

export type HomePage = z.infer<typeof homePageSchema>;
export type AcademicosPage = z.infer<typeof academicosPageSchema>;
export type PresidentesPage = z.infer<typeof presidentesPageSchema>;
export type DiretoriaPage = z.infer<typeof diretoriaPageSchema>;
export type InsigniasPage = z.infer<typeof insigniasPageSchema>;
export type HistoricoPage = z.infer<typeof historicoPageSchema>;
export type NoticiasPage = z.infer<typeof noticiasPageSchema>;
export type GaleriaPage = z.infer<typeof galeriaPageSchema>;
export type AcervoPageContent = z.infer<typeof acervoPageContentSchema>;
export type LivrosPage = z.infer<typeof livrosPageSchema>;

export interface PageContentMap {
  inicio: HomePage;
  academicos: AcademicosPage;
  presidentes: PresidentesPage;
  diretoria: DiretoriaPage;
  insignias: InsigniasPage;
  historico: HistoricoPage;
  noticias: NoticiasPage;
  galeria: GaleriaPage;
  acervo: AcervoPageContent;
  livros: LivrosPage;
}

export function isPageKey(key: string): key is PageKey {
  return key in PAGE_SCHEMAS;
}
