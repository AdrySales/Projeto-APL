/**
 * Importador do blog antigo (Blogspot) → novo site.
 *
 * Copia para o banco e para a pasta de uploads:
 *   • todas as postagens        → Notícias (com as fotos baixadas e os links internos reescritos)
 *   • a página "Galeria de Fotos" → Álbuns (um por evento)
 *   • as demais páginas fixas    → Páginas do Acervo (o Hino ganha o áudio, baixado do Google Drive)
 *   • a página "Patronos"         → biografia completa e foto dos patronos nas Cadeiras
 *   • a página "Livros dos Apleanos" → módulo Livros (capas + páginas de leitura de prisma/content/livros.ts)
 *   • arquivos do Google Drive/Docs citados nos textos (estatuto, atas, boletins...) → baixados para o
 *     site e os links reescritos para /uploads/... (arquivos privados no Drive continuam como link)
 *
 * Idempotente: notícias/páginas/álbuns já importados (mesmo slug) são mantidos,
 * e imagens já baixadas (mesma URL de origem) não são baixadas de novo.
 *
 * Uso:  npm run db:import-blog          (desenvolvimento)
 *       docker compose exec api node dist/import-blogger.js   (produção)
 */
import { PrismaClient } from '@prisma/client';
import { DOCUMENT_EXTENSIONS, slugify, type AcervoCategory } from '@apl/shared';
import { sanitizeRichText } from '../src/lib/sanitize';
import { storeAudio, storeDocument, storeImage } from '../src/modules/media/media.service';
import { LIVROS } from './content/livros';

const BLOG = 'https://academiapalmarensedeletras.blogspot.com';
const prisma = new PrismaClient();

// ---------------------------------------------------------------- Tipos do feed do Blogger
interface FeedEntry {
  title: { $t: string };
  published: { $t: string };
  content?: { $t: string };
  link: { rel: string; href: string }[];
}

async function fetchFeed(kind: 'posts' | 'pages'): Promise<FeedEntry[]> {
  const all: FeedEntry[] = [];
  for (let start = 1; ; start += 150) {
    const url = `${BLOG}/feeds/${kind}/default?alt=json&max-results=150&start-index=${start}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(60_000) });
    if (!res.ok) throw new Error(`Feed ${kind}: HTTP ${res.status}`);
    const json = (await res.json()) as { feed: { entry?: FeedEntry[] } };
    const entries = json.feed.entry ?? [];
    all.push(...entries);
    if (entries.length < 150) return all;
  }
}

const altLink = (e: FeedEntry) => e.link.find((l) => l.rel === 'alternate')?.href ?? '';

// ---------------------------------------------------------------- Mapa de páginas fixas
/** Página do blog (/p/<arquivo>.html) → destino no novo site. */
const PAGE_MAP: Record<string, { slug: string; category: AcervoCategory } | 'albums'> = {
  'galeria-de-fotos': 'albums',
  'fundacao': { slug: 'fundacao', category: 'institucional' },
  'estatuto-da-aple': { slug: 'estatuto-da-aple', category: 'institucional' },
  'hino-da-aple': { slug: 'hino-da-aple', category: 'institucional' },
  'fardao-da-aple': { slug: 'fardao-da-aple', category: 'institucional' },
  'comendas': { slug: 'comendas', category: 'institucional' },
  'comendadores': { slug: 'comendadores', category: 'institucional' },
  'patronos': { slug: 'patronos', category: 'institucional' },
  'academicos': { slug: 'academicos-da-aple', category: 'institucional' },
  'galeria-virtual-dos-academicos-da-aple_26': { slug: 'galeria-virtual-dos-academicos', category: 'institucional' },
  'expediente': { slug: 'expediente', category: 'institucional' },
  'atas': { slug: 'atas-de-reunioes', category: 'documentos' },
  'editais': { slug: 'editais', category: 'documentos' },
  'agenda': { slug: 'agenda', category: 'documentos' },
  'cartilha-de-rotinas-da-gestao': { slug: 'cartilha-de-rotinas-da-gestao', category: 'documentos' },
  'protocolo-de-condecoracao-de-comendas': { slug: 'protocolo-de-condecoracao-de-comendas', category: 'documentos' },
  'portal-da-transparencia': { slug: 'portal-da-transparencia', category: 'documentos' },
  'formulario-de-vacancia': { slug: 'formulario-de-vacancia', category: 'documentos' },
  'quadro-de-aniversariantes': { slug: 'quadro-de-aniversariantes', category: 'documentos' },
  'poemas-dos-academicos-da-academia': { slug: 'poemas-dos-academicos', category: 'literatura' },
  'poemas': { slug: 'poemas-da-academia', category: 'literatura' },
  'discursos_8': { slug: 'discursos-de-posse', category: 'literatura' },
  'livros-dos-apleanos': { slug: 'livros-dos-apleanos', category: 'literatura' },
  'artigos': { slug: 'artigos', category: 'literatura' },
  'diretoria': { slug: 'diretorias-registro-historico', category: 'memoria' },
  'encontro-nacional-de-escritores-em': { slug: 'encontro-nacional-de-escritores', category: 'memoria' },
};

/** Ordem de exibição dentro de cada seção do Acervo. */
const PAGE_ORDER = Object.keys(PAGE_MAP);

// ---------------------------------------------------------------- Imagens
const IMG_HOST = /^(https?:)?\/\/(blogger\.googleusercontent\.com|lh\d\.googleusercontent\.com|\d\.bp\.blogspot\.com|bp\.blogspot\.com)\//i;

/** Pede ao Google a versão em alta resolução (s1600) da imagem. */
function fullSize(url: string): string {
  let u = url.startsWith('//') ? `https:${url}` : url;
  u = u.replace(/\/(s\d+|w\d+-h\d+)(-[a-z0-9-]+)?\//i, '/s1600/');
  u = u.replace(/=(s\d+|w\d+-h\d+)(-[a-z0-9-]+)?$/i, '=s1600');
  return u;
}

const decode = (s: string) => s.replace(/&amp;/g, '&');

/** Baixa (ou reaproveita) uma imagem e devolve o id da mídia, ou null se falhar. */
const imageCache = new Map<string, Promise<string | null>>();
function importImage(rawUrl: string, name: string): Promise<string | null> {
  const url = fullSize(decode(rawUrl));
  if (!imageCache.has(url)) imageCache.set(url, limit(() => downloadImage(url, name)));
  return imageCache.get(url)!;
}

async function downloadImage(url: string, name: string): Promise<string | null> {
  const existing = await prisma.media.findUnique({ where: { sourceUrl: url }, select: { id: true } });
  if (existing) return existing.id;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(45_000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const media = await storeImage(Buffer.from(await res.arrayBuffer()), `${name}.jpg`, url);
      stats.images++;
      return media.id;
    } catch (err) {
      if (attempt === 3) {
        stats.imageErrors++;
        console.warn(`    ⚠ imagem não importada: ${url.slice(0, 90)}… (${(err as Error).message})`);
        return null;
      }
      await new Promise((r) => setTimeout(r, 1500 * attempt));
    }
  }
  return null;
}

/** Limita downloads simultâneos (gentil com o servidor e com a memória). */
const MAX_PARALLEL = 6;
let running = 0;
const queue: (() => void)[] = [];
async function limit<T>(fn: () => Promise<T>): Promise<T> {
  if (running >= MAX_PARALLEL) await new Promise<void>((r) => queue.push(r));
  running++;
  try {
    return await fn();
  } finally {
    running--;
    queue.shift()?.();
  }
}

// ---------------------------------------------------------------- HTML
interface Converted {
  html: string;
  imageIds: string[];
}

/** Converte o HTML do Blogger: baixa imagens, reescreve links internos e sanitiza. */
async function convertHtml(html: string, name: string, links: Map<string, string>): Promise<Converted> {
  let out = html;

  // <a href="foto-grande"><img src="foto-pequena"></a> → só a imagem (na versão grande)
  out = out.replace(/<a\b[^>]*href=["']([^"']+)["'][^>]*>\s*(<img\b[^>]*>)\s*<\/a>/gi, (whole, href: string, img: string) =>
    IMG_HOST.test(href) || /\.(jpe?g|png|gif|webp)(\?|$)/i.test(href) ? img.replace(/\bsrc=["'][^"']+["']/i, `src="${href}"`) : whole,
  );

  // Baixa todas as imagens
  const srcs = [...out.matchAll(/<img\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi)].map((m) => m[1]!);
  const ids = new Map<string, string | null>();
  await Promise.all(
    [...new Set(srcs)].map(async (src, i) => {
      ids.set(src, IMG_HOST.test(src) ? await importImage(src, `${name}-${i + 1}`) : null);
    }),
  );
  const imageIds: string[] = [];
  out = out.replace(/<img\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi, (_whole, src: string) => {
    const id = ids.get(src);
    if (!id) return IMG_HOST.test(src) ? '' : _whole; // imagem do blog que falhou: removida
    imageIds.push(id);
    return `<img src="/uploads/${id}.webp" alt="">`;
  });

  // Vídeos do YouTube com endereço sem protocolo (//www.youtube.com/...)
  out = out.replace(/(<iframe\b[^>]*\bsrc=["'])\/\//gi, '$1https://');

  // Links para o próprio blog → páginas do novo site
  out = out.replace(/href=["'](https?:\/\/academiapalmarensedeletras\.blogspot\.com(?:\.br)?[^"'#?]*)([^"']*)["']/gi, (whole, url: string) => {
    const target = links.get(normalizeBlogUrl(url));
    return target ? `href="${target}"` : whole;
  });

  // Blocos <div> do Blogger viram parágrafos; quebras de linha em excesso são reduzidas
  out = out.replace(/<div\b[^>]*>/gi, '<p>').replace(/<\/div>/gi, '</p>');
  out = out.replace(/(<br\s*\/?>\s*){3,}/gi, '<br><br>');

  let clean = sanitizeRichText(out);
  clean = clean.replace(/<p>(\s|&nbsp;|<br\s*\/?>)*<\/p>/gi, ''); // parágrafos vazios
  return { html: clean.trim(), imageIds };
}

const normalizeBlogUrl = (url: string) =>
  url.replace(/^http:/, 'https:').replace(/\.blogspot\.com\.br/, '.blogspot.com').replace(/\/$/, '');

/** Texto puro para o resumo (até ~240 caracteres, sem cortar palavras). */
function summarize(html: string, max = 240): string {
  const text = html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
  if (text.length <= max) return text;
  return `${text.slice(0, max).replace(/\s+\S*$/, '')}…`;
}

// ---------------------------------------------------------------- Galeria de Fotos → Álbuns
const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

/** Tenta extrair a data do evento do título do álbum. */
function parseDate(text: string): Date | null {
  const t = text.toLowerCase();
  let m = t.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (m) return new Date(Date.UTC(+m[3]!, +m[2]! - 1, +m[1]!, 15));
  m = t.match(/(\d{1,2})º?\s+de\s+([a-zç]+)\s+de\s+(\d{4})/);
  if (m && MONTHS.includes(m[2]!)) return new Date(Date.UTC(+m[3]!, MONTHS.indexOf(m[2]!), +m[1]!, 15));
  m = t.match(/\b(20\d{2})\b/);
  if (m) return new Date(Date.UTC(+m[1]!, 0, 1, 15));
  return null;
}

/** Divide a página da galeria em álbuns: cada título seguido de fotos vira um álbum. */
function splitGallery(html: string): { title: string; images: string[] }[] {
  const albums: { title: string; images: string[] }[] = [];
  const unlinked = html.replace(/<a\b[^>]*href=["']([^"']+)["'][^>]*>\s*(<img\b[^>]*>)\s*<\/a>/gi, (whole, href: string, img: string) =>
    IMG_HOST.test(href) ? img.replace(/\bsrc=["'][^"']+["']/i, `src="${href}"`) : whole,
  );
  const tokens = unlinked.split(/(<img\b[^>]*>)/i);
  let pendingText = '';
  let current: { title: string; images: string[] } | null = null;
  for (const tok of tokens) {
    const img = tok.match(/^<img\b[^>]*\bsrc=["']([^"']+)["']/i);
    if (img) {
      const title = cleanTitle(pendingText);
      if (!current || title.length >= 6) {
        current = { title, images: [] };
        albums.push(current);
      }
      pendingText = '';
      current.images.push(img[1]!);
    } else {
      // "FIM" no blog marca o fim de um álbum
      if (/\bfim\b/i.test(cleanTitle(tok))) current = null;
      pendingText += ` ${tok.replace(/\bfim\b/gi, ' ')}`;
    }
  }
  // Texto depois do último grupo de fotos sem título vira o título dele
  const trailing = cleanTitle(pendingText);
  const last = albums[albums.length - 1];
  if (last && !last.title && trailing) last.title = trailing;
  albums.forEach((a, i) => (a.title ||= `Álbum ${i + 1}`));
  return albums.filter((a) => a.images.length > 0);
}

function cleanTitle(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/[*_=~\-–—]{3,}/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 200);
}

// ---------------------------------------------------------------- Execução
const stats = { news: 0, newsSkipped: 0, pages: 0, albums: 0, images: 0, imageErrors: 0, patrons: 0, books: 0, documents: 0, documentErrors: 0 };

async function main() {
  console.log('📥 Importação do blog — Academia Palmarense de Letras');
  const [posts, pages] = await Promise.all([fetchFeed('posts'), fetchFeed('pages')]);
  console.log(`• Blog: ${posts.length} postagens e ${pages.length} páginas`);

  // 1. Mapa de links antigos → novos endereços (para reescrever links internos)
  const links = new Map<string, string>();
  const newsSlug = new Map<FeedEntry, string>();
  const used = new Set((await prisma.news.findMany({ select: { slug: true } })).map((n) => n.slug));
  for (const p of [...posts].reverse()) {
    const url = altLink(p);
    // Já importada antes (mesmo título e data)? Reaproveita o endereço existente.
    const previous = await prisma.news.findFirst({
      where: { title: p.title.$t.trim() || 'Sem título', publishedAt: new Date(p.published.$t) },
      select: { slug: true },
    });
    let slug = previous?.slug ?? '';
    if (!slug) {
      const base = slugify(url.split('/').pop()?.replace(/\.html$/, '') || p.title.$t) || 'noticia';
      const year = p.published.$t.slice(0, 4);
      slug = base;
      if (used.has(slug)) slug = `${base}-${year}`;
      for (let i = 2; used.has(slug); i++) slug = `${base}-${year}-${i}`;
    }
    used.add(slug);
    newsSlug.set(p, slug);
    links.set(normalizeBlogUrl(url), `/noticias/${slug}`);
  }
  for (const pg of pages) {
    const key = altLink(pg).split('/p/').pop()?.replace(/\.html$/, '') ?? '';
    const dest = PAGE_MAP[key];
    if (dest === 'albums') links.set(normalizeBlogUrl(altLink(pg)), '/galeria');
    else if (dest) links.set(normalizeBlogUrl(altLink(pg)), `/acervo/${dest.slug}`);
  }
  links.set(normalizeBlogUrl(BLOG), '/');

  // 2. Remove as notícias de exemplo do seed que apontavam para o blog
  const removed = await prisma.news.deleteMany({ where: { externalUrl: { contains: 'blogspot.com' } } });
  if (removed.count) console.log(`• ${removed.count} notícias de exemplo (links para o blog) removidas`);

  // 3. Notícias
  console.log('• Importando notícias (pode levar alguns minutos por causa das fotos)…');
  let done = 0;
  for (const p of posts) {
    const slug = newsSlug.get(p)!;
    done++;
    if (await prisma.news.findUnique({ where: { slug }, select: { id: true } })) {
      stats.newsSkipped++;
      continue;
    }
    const { html, imageIds } = await convertHtml(p.content?.$t ?? '', slug, links);
    await prisma.news.create({
      data: {
        title: p.title.$t.trim() || 'Sem título',
        slug,
        publishedAt: new Date(p.published.$t),
        summary: summarize(html),
        content: html,
        coverId: imageIds[0] ?? null,
        status: 'PUBLISHED',
      },
    });
    stats.news++;
    if (done % 10 === 0) console.log(`  … ${done}/${posts.length} notícias`);
  }

  // 4. Páginas fixas → Acervo / Álbuns
  console.log('• Importando páginas fixas…');
  for (const pg of pages) {
    const key = altLink(pg).split('/p/').pop()?.replace(/\.html$/, '') ?? '';
    const dest = PAGE_MAP[key];
    const html = pg.content?.$t ?? '';
    if (!dest) {
      console.warn(`  ⚠ página sem destino definido, ignorada: ${pg.title.$t} (${key})`);
      continue;
    }

    if (dest === 'albums') {
      if ((await prisma.album.count()) > 0) {
        console.log('  • Álbuns já existem, galeria mantida');
        continue;
      }
      const groups = splitGallery(html);
      console.log(`  • Galeria de Fotos: ${groups.length} álbuns`);
      for (const [order, g] of groups.entries()) {
        const photoIds = (await Promise.all(g.images.map((src, i) => importImage(src, `galeria-${order + 1}-${i + 1}`)))).filter(
          (id): id is string => Boolean(id),
        );
        if (!photoIds.length) continue;
        let slug = slugify(g.title) || `album-${order + 1}`;
        for (let i = 2; await prisma.album.findUnique({ where: { slug } }); i++) slug = `${slugify(g.title)}-${i}`;
        await prisma.album.create({
          data: { title: g.title, slug, date: parseDate(g.title), photoIds, coverId: photoIds[0], order },
        });
        stats.albums++;
      }
      continue;
    }

    if (await prisma.acervoPage.findUnique({ where: { slug: dest.slug } })) continue;
    const { html: content, imageIds } = await convertHtml(html, dest.slug, links);

    // O Hino: baixa o áudio do Google Drive e o anexa à página
    let audioId: string | null = null;
    if (dest.slug === 'hino-da-aple') audioId = await importDriveAudio(html);

    await prisma.acervoPage.create({
      data: {
        title: pg.title.$t.trim(),
        slug: dest.slug,
        category: dest.category,
        summary: summarize(content, 200),
        content,
        coverId: imageIds[0] ?? null,
        audioId,
        order: PAGE_ORDER.indexOf(key),
      },
    });
    stats.pages++;
  }

  // 5. Ajustes finais: o site não aponta mais para o blog
  const settings = await prisma.siteSettings.findUnique({ where: { id: 'site' } });
  if (settings) {
    const data = { ...(settings.data as Record<string, unknown>), blogUrl: '', blogLabel: '' };
    await prisma.siteSettings.update({ where: { id: 'site' }, data: { data } });
  }
  await prisma.insignia.updateMany({
    where: { linkUrl: { contains: 'blogspot.com' } },
    data: { linkUrl: '/acervo/hino-da-aple', linkLabel: 'Ouvir e ler o Hino →' },
  });

  // 6. Patronos, livros e documentos do Google Drive
  const pageByKey = (key: string) => pages.find((pg) => altLink(pg).split('/p/').pop()?.replace(/\.html$/, '') === key);
  await importPatronos(pageByKey('patronos')?.content?.$t ?? '');
  await importBooks(pageByKey('livros-dos-apleanos')?.content?.$t ?? '');
  await rewriteDriveLinks();

  await describeImportedImages();

  console.log('✅ Importação concluída:', stats);
  if (stats.imageErrors) console.log('   (rode de novo para tentar baixar as imagens que falharam)');
}

/**
 * Descrições (texto alternativo) das imagens importadas: troca o nome técnico do arquivo
 * ("condecoracao 22") pelo título de onde a foto veio ("Título da notícia — foto 3").
 * Só altera descrições ainda automáticas; o que o administrador escreveu é preservado.
 */
async function describeImportedImages() {
  const imported = await prisma.media.findMany({
    where: { sourceUrl: { not: null }, kind: 'image' },
    select: { id: true, alt: true, originalName: true },
  });
  const auto = new Map(
    imported
      .filter((m) => m.alt === m.originalName.replace(/\.[a-z0-9]+$/i, '').replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim())
      .map((m) => [m.id, m]),
  );
  if (!auto.size) return;

  const describe = new Map<string, string>();
  const fromHtml = (html: string, title: string) => {
    const ids = [...html.matchAll(/\/uploads\/([a-z0-9]+)\.webp/g)].map((m) => m[1]!);
    ids.forEach((id, i) => !describe.has(id) && describe.set(id, ids.length > 1 ? `${title} — foto ${i + 1}` : title));
  };
  for (const n of await prisma.news.findMany({ select: { title: true, content: true } })) fromHtml(n.content, n.title);
  for (const p of await prisma.acervoPage.findMany({ select: { title: true, content: true } })) fromHtml(p.content, p.title);
  for (const a of await prisma.album.findMany({ select: { title: true, photoIds: true } })) {
    a.photoIds.forEach((id, i) => !describe.has(id) && describe.set(id, `${a.title} — foto ${i + 1}`));
  }

  let updated = 0;
  for (const [id, alt] of describe) {
    if (!auto.has(id)) continue;
    await prisma.media.update({ where: { id }, data: { alt: alt.slice(0, 300) } });
    updated++;
  }
  console.log(`• Descrições de ${updated} imagens preenchidas com o título de origem`);
}

/** Baixa o primeiro arquivo de áudio do Google Drive citado no HTML. */
async function importDriveAudio(html: string): Promise<string | null> {
  const m = html.match(/drive\.google\.com\/(?:open\?id=|file\/d\/)([\w-]+)/);
  if (!m) return null;
  const url = `https://drive.google.com/uc?export=download&id=${m[1]}`;
  const existing = await prisma.media.findUnique({ where: { sourceUrl: url }, select: { id: true } });
  if (existing) return existing.id;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(120_000) });
    const type = res.headers.get('content-type') ?? '';
    if (!res.ok || !type.startsWith('audio/')) throw new Error(`resposta inesperada (${res.status} ${type})`);
    const name = res.headers.get('content-disposition')?.match(/filename="([^"]+)"/)?.[1] ?? 'hino-da-aple.mp3';
    const media = await storeAudio(Buffer.from(await res.arrayBuffer()), name, type.split(';')[0]!, url);
    await prisma.media.update({ where: { id: media.id }, data: { alt: 'Hino Oficial da Academia Palmarense de Letras' } });
    console.log('  ✓ áudio do Hino baixado');
    return media.id;
  } catch (err) {
    console.warn(`  ⚠ áudio do Hino não baixado (${(err as Error).message})`);
    return null;
  }
}

// ---------------------------------------------------------------- Texto puro
const ENTITIES: Record<string, string> = { nbsp: ' ', amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', ndash: '–', mdash: '—', hellip: '…', laquo: '«', raquo: '»', ldquo: '“', rdquo: '”', lsquo: '‘', rsquo: '’', ordm: 'º', ordf: 'ª' };
function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, code: string) => {
    if (code[0] === '#') {
      const n = code[1]?.toLowerCase() === 'x' ? Number.parseInt(code.slice(2), 16) : Number.parseInt(code.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : whole;
    }
    return ENTITIES[code.toLowerCase()] ?? whole;
  });
}

/** HTML → texto puro no formato dos campos longos (linha em branco = parágrafo, quebra simples mantida). */
function htmlToText(html: string): string {
  return decodeEntities(
    html
      .replace(/\s+/g, ' ')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(p|div|h\d|li|blockquote|tr)>/gi, '\n\n')
      .replace(/<[^>]+>/g, ''),
  )
    .split('\n')
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// ---------------------------------------------------------------- Patronos
/** Página "Patronos": blocos separados por *****, cada um com "Nome – Patrono da Cadeira NN – Acadêmico(a) X". */
async function importPatronos(html: string) {
  if (!html) return;
  for (const section of html.split(/\*{5,}/)) {
    const text = htmlToText(section);
    const head = text.match(/^([\s\S]{3,120}?)\s*[–-]\s*Patrono da cadeira\s*(\d{1,2})\b[^\n]*/i);
    if (!head) continue;
    const name = head[1]!.replace(/\s+/g, ' ').trim();
    const number = Number(head[2]);
    const bio = text
      .slice(head.index! + head[0].length)
      .trim()
      .replace(/^[–-]\s*Patrono da cadeira[^\n]*\n+/i, '') // cabeçalho repetido
      .replace(/^([^\n]{3,60}\(\*\))\n/, 'Por $1\n'); // autoria do texto: "Paulo Profeta (*)"
    const chair = await prisma.chair.findUnique({ where: { number } });
    if (!chair) continue;

    const img = section.match(/<a\b[^>]*href=["']([^"']+)["'][^>]*>\s*<img\b/i)?.[1] ?? section.match(/<img\b[^>]*\bsrc=["']([^"']+)["']/i)?.[1];
    const photoId = !chair.patronPhotoId && img && IMG_HOST.test(img) ? await importImage(img, `patrono-${number}`) : null;
    const life = bio.match(/\((\d{4})\s*[–-]\s*(\d{4})\)/) ?? bio.match(/\(.*?(\d{4})\s*[—–-]\s*.*?(\d{4})\)/);

    await prisma.chair.update({
      where: { number },
      data: {
        patronName: chair.patronName || name,
        patronFullBio: chair.patronFullBio || bio,
        patronLife: chair.patronLife || (life ? `${life[1]} – ${life[2]}` : ''),
        ...(photoId ? { patronPhotoId: photoId } : {}),
      },
    });
    if (photoId) await prisma.media.update({ where: { id: photoId }, data: { alt: `Retrato de ${chair.patronName || name}, patrono da Cadeira nº ${number}` } });
    stats.patrons++;
  }
  console.log(`• Patronos: ${stats.patrons} biografias completas`);
}

// ---------------------------------------------------------------- Livros
/** Livros dos Apleanos: capas da página do blog + textos de prisma/content/livros.ts. */
async function importBooks(html: string) {
  if ((await prisma.book.count()) > 0) {
    console.log('• Livros já existem, estante mantida');
    return;
  }
  const covers: string[] = [];
  html.replace(/<a\b[^>]*href=["']([^"']+)["'][^>]*>\s*<img\b[^>]*>\s*<\/a>|<img\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi, (_m, a?: string, src?: string) => {
    covers.push((a || src)!);
    return '';
  });
  for (const [order, { cover, ...book }] of LIVROS.entries()) {
    const url = covers[cover - 1];
    const coverId = url ? await importImage(url, `livro-${slugify(book.title)}`) : null;
    if (coverId) await prisma.media.update({ where: { id: coverId }, data: { alt: `Capa do livro “${book.title}”, de ${book.author}` } });
    await prisma.book.create({
      data: {
        title: book.title,
        slug: slugify(book.title),
        subtitle: book.subtitle ?? '',
        author: book.author,
        chairNumber: book.chairNumber ?? null,
        year: book.year ?? '',
        publisher: book.publisher ?? '',
        coverId,
        synopsis: book.synopsis ?? '',
        orderInfo: book.orderInfo ?? '',
        buyUrl: book.buyUrl ?? '',
        pages: (book.pages ?? []).map((pg) => ({ title: pg.title ?? '', text: pg.text ?? '' })),
        featured: book.featured ?? false,
        order,
      },
    });
    stats.books++;
  }
  console.log(`• Livros: ${stats.books} livros na estante`);
}

// ---------------------------------------------------------------- Arquivos do Google Drive
const DRIVE_LINK = /href="(https?:\/\/(?:drive|docs)\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:[^"]*?&(?:amp;)?)?id=|document\/d\/)([\w-]{20,})[^"]*)"/g;
const EXT_MIME: Record<string, string> = {
  ...Object.fromEntries(Object.entries(DOCUMENT_EXTENSIONS).map(([mime, ext]) => [ext, mime])),
  mp3: 'audio/mpeg', m4a: 'audio/mp4', ogg: 'audio/ogg', wav: 'audio/wav',
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif',
};

/** Baixa (ou reaproveita) um arquivo do Drive e devolve a URL local, ou null se for privado/falhar. */
const driveCache = new Map<string, Promise<string | null>>();
function importDriveFile(id: string, isDoc: boolean): Promise<string | null> {
  if (!driveCache.has(id)) driveCache.set(id, downloadDriveFile(id, isDoc));
  return driveCache.get(id)!;
}

async function downloadDriveFile(id: string, isDoc: boolean): Promise<string | null> {
  const sourceUrl = `https://drive.google.com/uc?export=download&id=${id}`;
  const existing = await prisma.media.findUnique({ where: { sourceUrl } });
  if (existing) return `/uploads/${existing.fileName}`;
  const attempts = [sourceUrl, ...(isDoc ? [`https://docs.google.com/document/d/${id}/export?format=pdf`] : [])];
  for (const url of attempts) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(300_000) });
      const type = (res.headers.get('content-type') ?? '').split(';')[0]!.trim();
      if (!res.ok || type === 'text/html') continue; // privado ou página de login
      const disposition = decodeURIComponent(res.headers.get('content-disposition')?.match(/filename\*=UTF-8''([^;]+)/i)?.[1] ?? '');
      let name = disposition || res.headers.get('content-disposition')?.match(/filename="([^"]+)"/)?.[1] || `documento-${id}.pdf`;
      name = Buffer.from(name, 'latin1').toString('utf8').includes('\uFFFD') ? name : Buffer.from(name, 'latin1').toString('utf8');
      const ext = name.split('.').pop()?.toLowerCase() ?? '';
      const mime = type !== 'application/octet-stream' && type ? type : (EXT_MIME[ext] ?? 'application/pdf');
      const buffer = Buffer.from(await res.arrayBuffer());
      const media = mime.startsWith('audio/')
        ? await storeAudio(buffer, name, mime, sourceUrl)
        : mime.startsWith('image/')
          ? await storeImage(buffer, name, sourceUrl)
          : await storeDocument(buffer, name, mime in DOCUMENT_EXTENSIONS ? mime : 'application/pdf', sourceUrl);
      stats.documents++;
      console.log(`  ✓ ${name} (${(buffer.length / 1024 / 1024).toFixed(1)} MB)`);
      return `/uploads/${media.fileName}`;
    } catch (err) {
      console.warn(`  ⚠ falha ao baixar ${url.slice(0, 90)} (${(err as Error).message})`);
    }
  }
  stats.documentErrors++;
  console.warn(`  ⚠ arquivo do Drive não disponível publicamente, link mantido: ${id}`);
  return null;
}

/** Troca os links para arquivos do Google Drive/Docs nas notícias e no Acervo por cópias hospedadas no site. */
async function rewriteDriveLinks() {
  console.log('• Arquivos do Google Drive citados nos textos…');
  const rewrite = async (html: string) => {
    let out = html;
    for (const m of [...html.matchAll(DRIVE_LINK)]) {
      const local = await importDriveFile(m[2]!, m[1]!.includes('docs.google.com/document'));
      if (local) out = out.split(`href="${m[1]}"`).join(`href="${local}"`);
    }
    return out;
  };
  for (const n of await prisma.news.findMany({ where: { content: { contains: 'google.com/' } }, select: { id: true, content: true } })) {
    const content = await rewrite(n.content);
    if (content !== n.content) await prisma.news.update({ where: { id: n.id }, data: { content } });
  }
  for (const p of await prisma.acervoPage.findMany({ where: { content: { contains: 'google.com/' } }, select: { id: true, content: true } })) {
    const content = await rewrite(p.content);
    if (content !== p.content) await prisma.acervoPage.update({ where: { id: p.id }, data: { content } });
  }
  console.log(`  ${stats.documents} arquivos copiados para o site${stats.documentErrors ? `, ${stats.documentErrors} continuam como link (privados no Drive)` : ''}`);
}

main()
  .catch((err) => {
    console.error('❌ Importação falhou:', err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
