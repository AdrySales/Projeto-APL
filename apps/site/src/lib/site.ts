/** Utilidades de apresentação compartilhadas pelas páginas e componentes. */
import type { SiteSettings } from './api';

/** Menu principal (fixo — não é configurável). 
 * `label` = rótulo curto do menu (cabe em uma linha); `title` = nome completo da página. */
export const NAV = [
  { key: 'inicio', href: '/', label: 'Início', title: 'Início' },
  { key: 'academicos', href: '/academicos', label: 'Acadêmicos', title: 'Acadêmicos e Patronos' },
  { key: 'livros', href: '/antologias', label: 'Antologias', title: 'Antologias da Academia' },
  { key: 'presidentes', href: '/presidentes', label: 'Presidentes', title: 'Galeria dos Presidentes' },
  { key: 'diretoria', href: '/diretoria', label: 'Diretoria', title: 'Diretoria Executiva' },
  { key: 'insignias', href: '/insignias', label: 'Insígnias', title: 'Insígnias' },
  { key: 'historico', href: '/historico', label: 'Histórico', title: 'Histórico' },
  { key: 'noticias', href: '/noticias', label: 'Notícias', title: 'Notícias' },
  { key: 'acervo', href: '/acervo', label: 'Acervo', title: 'Acervo' },
] as const;

export type NavKey = (typeof NAV)[number]['key'];

/** Divide o nome do site em duas linhas ("Academia Palmarense" / "de Letras"). */
export function splitBrand(name: string): [string, string] {
  const words = name.trim().split(/\s+/);
  if (words.length < 3) return [name, ''];
  const cut = Math.ceil(words.length / 2);
  return [words.slice(0, cut).join(' '), words.slice(cut).join(' ')];
}

/** Link externo (abre em nova aba). */
export const isExternal = (href: string) => /^https?:\/\//i.test(href);

/** Atributos para links que podem ser internos ou externos. */
export const linkAttrs = (href: string) =>
  isExternal(href) ? { href, target: '_blank', rel: 'noopener' } : { href };

export type SocialKey = 'instagram' | 'facebook' | 'youtube' | 'blog';

export interface SocialLink {
  key: SocialKey;
  name: string;
  url: string;
  label: string;
}

/** Redes sociais configuradas (as que não têm URL são omitidas). */
export function socialLinks(s: SiteSettings): SocialLink[] {
  const all: SocialLink[] = [
    { key: 'instagram', name: 'Instagram', url: s.instagramUrl, label: s.instagramHandle },
    { key: 'facebook', name: 'Facebook', url: s.facebookUrl, label: s.facebookHandle },
    { key: 'youtube', name: 'YouTube', url: s.youtubeUrl, label: s.youtubeLabel },
    { key: 'blog', name: 'Blog', url: s.blogUrl, label: s.blogLabel },
  ];
  return all.filter((l) => l.url.trim() !== '');
}

/** Origem pública do site: PUBLIC_SITE_URL em tempo de execução, depois `site` do build, depois a requisição. */
export function siteOrigin(site: URL | undefined, requestUrl: URL): string {
  const fromEnv = process.env.PUBLIC_SITE_URL;
  const base = fromEnv || site?.toString() || requestUrl.origin;
  return base.replace(/\/+$/, '');
}

/** Converte um caminho relativo (/uploads/...) em URL absoluta. */
export const absoluteUrl = (origin: string, path: string) => (isExternal(path) ? path : origin + (path.startsWith('/') ? path : `/${path}`));

/** Página atual da listagem a partir de ?pagina=N (inválido → 1). */
export function parsePage(value: string | null): number {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : 1;
}

/**
 * Data de evento (álbuns): usa só o dia (AAAA-MM-DD) para não "voltar" um dia
 * quando a data foi gravada à meia-noite UTC e é exibida no fuso de Brasília.
 */
export function eventDateIso(value: string): string {
  const day = value.slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(day) ? `${day}T12:00:00Z` : value;
}

/** "1 foto" / "72 fotos". */
export const photoCountLabel = (n: number) => `${n} ${n === 1 ? 'foto' : 'fotos'}`;

/** Rótulo do player de áudio: "Ouça o Hino" nas páginas do hino. */
export const audioLabel = (slug: string, title: string) =>
  /hino/i.test(slug) || /hino/i.test(title) ? 'Ouça o Hino' : 'Ouvir áudio';

/**
 * O resumo é exibido como "linha fina" só se não repetir o início do conteúdo
 * (resumos importados do blog são trechos automáticos do próprio texto).
 */
export function summaryIsDistinct(summary: string, contentHtml: string): boolean {
  const norm = (s: string) =>
    s
      .replace(/<[^>]*>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/[…]|\.\.\.$/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  const sum = norm(summary);
  if (!sum) return false;
  if (!contentHtml.trim()) return true;
  return !norm(contentHtml).includes(sum.slice(0, 60));
}
