/** Antologias da Academia: dados enxutos para o livro aberto (SSR → navegador). */
import type { BookData, BookSummaryData } from './api';

/** O que o livro aberto precisa para montar as páginas no navegador. */
export interface ReaderBook {
  slug: string;
  title: string;
  subtitle: string;
  author: string;
  chairNumber: number | null;
  year: string;
  publisher: string;
  cover: { url: string; width: number; height: number; alt: string } | null;
  synopsis: string;
  orderInfo: string;
  buyUrl: string;
  pages: { title: string; text: string }[];
}

export function toReaderBook(b: BookData): ReaderBook {
  return {
    slug: b.slug,
    title: b.title,
    subtitle: b.subtitle,
    author: b.author,
    chairNumber: b.chairNumber,
    year: b.year,
    publisher: b.publisher,
    cover: b.cover ? { url: b.cover.url, width: b.cover.width, height: b.cover.height, alt: b.cover.alt } : null,
    synopsis: b.synopsis,
    orderInfo: b.orderInfo,
    buyUrl: b.buyUrl,
    pages: b.pages.map((p) => ({ title: p.title, text: p.text })),
  };
}

/** JSON seguro para <script type="application/json"> (não fecha a tag). */
export const jsonForScript = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');

/** Cores das lombadas (couro) — escolhidas de forma estável pelo slug. */
const SPINES = ['#132a52', '#7a2533', '#24384f', '#5b3a24', '#3c4f2c', '#4a2a3f', '#2f4d4a', '#6b4a1f'];

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Aparência da lombada: cor, altura (%) e largura (px) variam um pouco para parecer uma estante real. */
export function spineStyle(b: Pick<BookSummaryData, 'slug' | 'title' | 'pageCount'>) {
  const h = hash(b.slug);
  const color = SPINES[h % SPINES.length]!;
  const height = 84 + ((h >> 4) % 17); // 84–100%
  const width = Math.min(58, 40 + Math.round(b.title.length / 6) + ((h >> 9) % 8));
  return `--spine:${color};--h:${height}%;--w:${width}px`;
}

/** "Cadeira nº 8" ou vazio. */
export const chairLabel = (n: number | null) => (n ? `Cadeira nº ${n}` : '');
