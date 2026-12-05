import type { Prisma } from '@prisma/client';
import type { z } from 'zod';
import {
  acervoPageSchema,
  albumSchema,
  boardSchema,
  bookSchema,
  insigniaSchema,
  memberSchema,
  newsSchema,
  presidentSchema,
  slugify,
  timelineEventSchema,
  type CollectionName,
} from '@apl/shared';
import { prisma } from '../../lib/prisma';
import { sanitizeRichText } from '../../lib/sanitize';

/**
 * Interface mínima comum aos "delegates" do Prisma usados pelo CRUD genérico.
 * (Os delegates têm tipos distintos por modelo; aqui só precisamos destas operações.)
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
export interface Delegate {
  findMany(args?: any): Promise<any[]>;
  findUnique(args: any): Promise<any | null>;
  create(args: any): Promise<any>;
  update(args: any): Promise<any>;
  delete(args: any): Promise<any>;
  count(args?: any): Promise<number>;
  aggregate(args: any): Promise<any>;
  updateMany(args: any): Promise<any>;
}
/* eslint-enable @typescript-eslint/no-explicit-any */

export interface CollectionConfig {
  label: string;
  delegate: Delegate;
  schema: z.ZodType;
  /** Possui campo "order" (lista ordenável por arrastar). */
  orderable: boolean;
  /** Transforma os dados validados antes de gravar. */
  prepare?: (data: Record<string, unknown>, id?: string) => Promise<Record<string, unknown>>;
  /** Executado após criar/atualizar (ex.: garantir um único "atual"). */
  afterSave?: (item: { id: string } & Record<string, unknown>) => Promise<void>;
}

/** Ao marcar um registro como atual, desmarca os demais. */
const singleCurrent = (delegate: Delegate) => async (item: { id: string } & Record<string, unknown>) => {
  if (item.isCurrent) await delegate.updateMany({ where: { id: { not: item.id }, isCurrent: true }, data: { isCurrent: false } });
};

/** Normaliza campos opcionais de mídia (undefined → null). */
const nullMedia =
  (...keys: string[]) =>
  async (data: Record<string, unknown>) => {
    const out = { ...data };
    for (const k of keys) out[k] = out[k] ?? null;
    return out;
  };

type SlugModel = 'news' | 'album' | 'acervoPage' | 'book';

/** Gera um slug único dentro do modelo (sufixo -2, -3... em caso de repetição). */
export async function uniqueSlug(model: SlugModel, base: string, ignoreId?: string) {
  const root = base || 'pagina';
  const delegate = prisma[model] as unknown as Delegate;
  for (let i = 1; ; i++) {
    const slug = i === 1 ? root : `${root}-${i}`;
    const existing = await delegate.findUnique({ where: { slug }, select: { id: true } });
    if (!existing || existing.id === ignoreId) return slug;
  }
}

export const COLLECTION_CONFIG: Record<CollectionName, CollectionConfig> = {
  members: {
    label: 'Membro',
    delegate: prisma.member,
    schema: memberSchema,
    orderable: true,
    prepare: nullMedia('photoId'),
  },
  presidents: {
    label: 'Presidente',
    delegate: prisma.president,
    schema: presidentSchema,
    orderable: true,
    prepare: nullMedia('photoId'),
    afterSave: singleCurrent(prisma.president),
  },
  boards: {
    label: 'Diretoria',
    delegate: prisma.board,
    schema: boardSchema,
    orderable: true,
    prepare: async (data) => ({
      ...data,
      imageId: data.imageId ?? null,
      members: ((data.members as Record<string, unknown>[]) ?? []).map((m) => ({ ...m, photoId: m.photoId ?? null })),
      councils: (data.councils ?? []) as Prisma.InputJsonValue,
    }),
    afterSave: singleCurrent(prisma.board),
  },
  insignias: {
    label: 'Insígnia',
    delegate: prisma.insignia,
    schema: insigniaSchema,
    orderable: true,
    prepare: nullMedia('imageId'),
  },
  timeline: {
    label: 'Marco',
    delegate: prisma.timelineEvent,
    schema: timelineEventSchema,
    orderable: true,
    prepare: nullMedia('imageId'),
  },
  news: {
    label: 'Notícia',
    delegate: prisma.news,
    schema: newsSchema,
    orderable: false,
    prepare: async (data, id) => ({
      ...data,
      coverId: data.coverId ?? null,
      content: sanitizeRichText(String(data.content ?? '')),
      slug: await uniqueSlug('news', slugify(String(data.slug || data.title)), id),
    }),
  },
  albums: {
    label: 'Álbum',
    delegate: prisma.album,
    schema: albumSchema,
    orderable: true,
    prepare: async (data, id) => ({
      ...data,
      coverId: data.coverId ?? null,
      slug: await uniqueSlug('album', slugify(String(data.slug || data.title)), id),
    }),
  },
  acervo: {
    label: 'Página do Acervo',
    delegate: prisma.acervoPage,
    schema: acervoPageSchema,
    orderable: true,
    prepare: async (data, id) => ({
      ...data,
      coverId: data.coverId ?? null,
      audioId: data.audioId ?? null,
      content: sanitizeRichText(String(data.content ?? '')),
      slug: await uniqueSlug('acervoPage', slugify(String(data.slug || data.title)), id),
    }),
  },
  books: {
    label: 'Livro',
    delegate: prisma.book,
    schema: bookSchema,
    orderable: true,
    prepare: async (data, id) => ({
      ...data,
      coverId: data.coverId ?? null,
      pages: (data.pages ?? []) as Prisma.InputJsonValue,
      slug: await uniqueSlug('book', slugify(String(data.slug || data.title)), id),
    }),
  },
};
