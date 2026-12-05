import fs from 'node:fs/promises';
import path from 'node:path';
import { createId } from './id';
import sharp from 'sharp';
import { DOCUMENT_EXTENSIONS, PAGE_LABELS, isPageKey, type MediaUsage } from '@apl/shared';
import { env } from '../../config/env';
import { prisma } from '../../lib/prisma';

const LARGE = 2000; // largura/altura máxima da imagem principal
const SMALL = 600; // miniatura

/**
 * Processa uma imagem enviada: corrige rotação (EXIF), remove metadados,
 * converte para WebP e gera duas versões (grande e miniatura).
 */
export async function storeImage(buffer: Buffer, originalName: string, sourceUrl?: string) {
  await fs.mkdir(env.uploadDir, { recursive: true });
  const id = createId();
  const fileName = `${id}.webp`;
  const thumbName = `${id}-sm.webp`;

  const base = sharp(buffer, { failOn: 'error', animated: false }).rotate();
  const large = await base
    .clone()
    .resize({ width: LARGE, height: LARGE, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer({ resolveWithObject: true });
  const small = await base
    .clone()
    .resize({ width: SMALL, height: SMALL, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 78 })
    .toBuffer();

  await fs.writeFile(path.join(env.uploadDir, fileName), large.data);
  await fs.writeFile(path.join(env.uploadDir, thumbName), small);

  return prisma.media.create({
    data: {
      id,
      fileName,
      thumbName,
      originalName: originalName.slice(0, 255),
      width: large.info.width,
      height: large.info.height,
      size: large.info.size,
      sourceUrl: sourceUrl ?? null,
      // Sugestão inicial de descrição a partir do nome do arquivo
      alt: humanizeFileName(originalName),
    },
  });
}

const AUDIO_EXT: Record<string, string> = {
  'audio/mpeg': 'mp3', 'audio/mp3': 'mp3', 'audio/mp4': 'm4a', 'audio/x-m4a': 'm4a',
  'audio/aac': 'aac', 'audio/ogg': 'ogg', 'audio/wav': 'wav', 'audio/x-wav': 'wav',
};

/** Guarda um arquivo de áudio como enviado (ex.: o hino da Academia). */
export async function storeAudio(buffer: Buffer, originalName: string, mimeType: string, sourceUrl?: string) {
  await fs.mkdir(env.uploadDir, { recursive: true });
  const id = createId();
  const fileName = `${id}.${AUDIO_EXT[mimeType] ?? 'mp3'}`;
  await fs.writeFile(path.join(env.uploadDir, fileName), buffer);
  return prisma.media.create({
    data: {
      id,
      kind: 'audio',
      fileName,
      thumbName: '',
      originalName: originalName.slice(0, 255),
      mimeType: mimeType === 'audio/mp3' ? 'audio/mpeg' : mimeType,
      width: 0,
      height: 0,
      size: buffer.length,
      sourceUrl: sourceUrl ?? null,
      alt: humanizeFileName(originalName),
    },
  });
}

/** Guarda um documento (PDF, Word, Excel...) como enviado. */
export async function storeDocument(buffer: Buffer, originalName: string, mimeType: string, sourceUrl?: string) {
  await fs.mkdir(env.uploadDir, { recursive: true });
  const id = createId();
  const fileName = `${id}.${DOCUMENT_EXTENSIONS[mimeType] ?? 'pdf'}`;
  await fs.writeFile(path.join(env.uploadDir, fileName), buffer);
  return prisma.media.create({
    data: {
      id,
      kind: 'document',
      fileName,
      thumbName: '',
      originalName: originalName.slice(0, 255),
      mimeType,
      width: 0,
      height: 0,
      size: buffer.length,
      sourceUrl: sourceUrl ?? null,
      alt: humanizeFileName(originalName),
    },
  });
}

export async function deleteMediaFiles(fileName: string, thumbName: string) {
  await Promise.allSettled([
    fs.unlink(path.join(env.uploadDir, fileName)),
    ...(thumbName ? [fs.unlink(path.join(env.uploadDir, thumbName))] : []),
  ]);
}

function humanizeFileName(name: string) {
  return name
    .replace(/\.[a-z0-9]+$/i, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 300);
}

/** Lista todos os lugares do site onde uma imagem está em uso. */
export async function findMediaUsage(id: string): Promise<MediaUsage[]> {
  const usage: MediaUsage[] = [];
  const jsonHas = (data: unknown) => JSON.stringify(data ?? null).includes(`"${id}"`);

  const [settings, pages, chairs, members, presidents, boards, insignias, timeline, news, albums, acervo, books] = await Promise.all([
    prisma.siteSettings.findUnique({ where: { id: 'site' } }),
    prisma.pageContent.findMany(),
    prisma.chair.findMany({ where: { OR: [{ occupantPhotoId: id }, { patronPhotoId: id }] } }),
    prisma.member.findMany({ where: { photoId: id } }),
    prisma.president.findMany({ where: { photoId: id } }),
    prisma.board.findMany(),
    prisma.insignia.findMany({ where: { imageId: id } }),
    prisma.timelineEvent.findMany({ where: { imageId: id } }),
    prisma.news.findMany({ where: { OR: [{ coverId: id }, { galleryIds: { has: id } }] } }),
    prisma.album.findMany({ where: { OR: [{ coverId: id }, { photoIds: { has: id } }] } }),
    prisma.acervoPage.findMany({
      where: { OR: [{ coverId: id }, { audioId: id }, { content: { contains: `/uploads/${id}` } }] },
    }),
    prisma.book.findMany({ where: { coverId: id } }),
  ]);

  if (settings && jsonHas(settings.data)) usage.push({ entity: 'Configurações gerais', label: 'Logotipo' });
  for (const p of pages) {
    if (jsonHas(p.data)) usage.push({ entity: 'Página', label: isPageKey(p.key) ? PAGE_LABELS[p.key] : p.key });
  }
  for (const s of chairs) usage.push({ entity: 'Cadeira', label: `Nº ${s.number}` });
  for (const m of members) usage.push({ entity: 'Membro', label: m.name });
  for (const p of presidents) usage.push({ entity: 'Presidente', label: p.name });
  for (const b of boards) {
    if (b.imageId === id || jsonHas(b.members)) usage.push({ entity: 'Diretoria', label: b.title });
  }
  for (const i of insignias) usage.push({ entity: 'Insígnia', label: i.title });
  for (const t of timeline) usage.push({ entity: 'Linha do tempo', label: `${t.year} — ${t.title}` });
  for (const n of news) usage.push({ entity: 'Notícia', label: n.title });
  for (const a of albums) usage.push({ entity: 'Álbum', label: a.title });
  for (const a of acervo) usage.push({ entity: 'Acervo', label: a.title });
  for (const b of books) usage.push({ entity: 'Livro', label: b.title });

  // Imagens inseridas no corpo das notícias
  const inContent = await prisma.news.findMany({
    where: { content: { contains: `/uploads/${id}` } },
    select: { title: true },
  });
  for (const n of inContent) {
    if (!usage.some((u) => u.entity === 'Notícia' && u.label === n.title)) {
      usage.push({ entity: 'Notícia (texto)', label: n.title });
    }
  }
  return usage;
}
