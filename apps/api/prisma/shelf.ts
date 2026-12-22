/**
 * Monta a estante da aba Antologias da Academia a partir de prisma/content/livros.ts
 * e das capas em prisma/content/capas/. Usado pelo importador do blog e por prisma/livros.ts.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import type { PrismaClient } from '@prisma/client';
import { slugify } from '@apl/shared';
import { storeImage } from '../src/modules/media/media.service';
import { LIVROS } from './content/livros';

// A API roda a partir de apps/api (desenvolvimento e produção), onde fica a pasta prisma/.
const CAPAS = path.resolve('prisma/content/capas');

/** Grava (ou reaproveita, se já enviada antes) a capa de um livro e devolve o id da mídia. */
async function coverMedia(prisma: PrismaClient, file: string, alt: string): Promise<string> {
  const sourceUrl = `capa:${file}`;
  const existing = await prisma.media.findUnique({ where: { sourceUrl }, select: { id: true } });
  const id = existing?.id ?? (await storeImage(await fs.readFile(path.join(CAPAS, file)), file, sourceUrl)).id;
  await prisma.media.update({ where: { id }, data: { alt } });
  return id;
}

/** Cria os livros da estante. Com `replace`, apaga antes os livros que já existem. */
export async function plantShelf(prisma: PrismaClient, { replace = false } = {}): Promise<number> {
  if (replace) await prisma.book.deleteMany();
  for (const [order, { cover, ...book }] of LIVROS.entries()) {
    const coverId = await coverMedia(prisma, cover, `Capa do livro “${book.title}”, de ${book.author}`);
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
  }
  return LIVROS.length;
}
