import type { PageKey } from '@apl/shared';

/** Endereço do site público, para os links "Ver no site". */
export const PUBLIC_SITE_URL = (import.meta.env.VITE_PUBLIC_SITE_URL || guessSiteUrl()).replace(/\/+$/, '');

/**
 * Sem VITE_PUBLIC_SITE_URL, deduz o site a partir do endereço do configurador:
 *   admin.aple.org.br       → https://aple.org.br
 *   servidor.com.br:8443    → https://servidor.com.br   (configurador numa porta própria)
 *   localhost               → http://localhost:4321     (desenvolvimento)
 */
function guessSiteUrl(): string {
  if (typeof window === 'undefined') return 'http://localhost:4321';
  const { protocol, hostname } = window.location;
  if (hostname === 'localhost' || hostname === '127.0.0.1') return 'http://localhost:4321';
  return `${protocol}//${hostname.replace(/^admin\./, '')}`;
}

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
  livros: '/antologias',
};
