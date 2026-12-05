import type { PageKey } from '@apl/shared';

/** Endereço do site público, para os links "Ver no site". */
export const PUBLIC_SITE_URL = (import.meta.env.VITE_PUBLIC_SITE_URL || 'http://localhost:4321').replace(/\/+$/, '');

export function siteUrl(path = '/'): string {
  return `${PUBLIC_SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

/** Caminho público de cada aba do site (o TypeScript exige uma entrada para cada aba). */
export const PAGE_PATHS: Record<PageKey, string> = {
  inicio: '/',
  academicos: '/academicos',
  presidentes: '/presidentes',
  diretoria: '/diretoria',
  insignias: '/insignias',
  historico: '/historico',
  noticias: '/noticias',
  galeria: '/galeria',
  acervo: '/acervo',
  livros: '/livros',
};
