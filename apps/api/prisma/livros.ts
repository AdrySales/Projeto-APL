/**
 * Substitui todos os livros da estante pelos de prisma/content/livros.ts (com as capas de prisma/content/capas/)
 * e troca os textos antigos "Livros dos Apleanos" pelos da aba "Antologias da Academia"
 * (só onde o texto antigo não foi editado no configurador).
 * As capas antigas continuam na biblioteca de Mídia e podem ser apagadas por lá.
 *
 * Uso:  npm run db:livros -w @apl/api                    (desenvolvimento)
 *       docker compose exec api node dist/livros.js      (produção)
 */
import { Prisma, PrismaClient } from '@prisma/client';
import { DEFAULT_PAGES } from '../src/content/defaults';
import { plantShelf } from './shelf';

const prisma = new PrismaClient();

/** Textos de antes da troca → caminho no conteúdo da aba. */
const OLD_TEXTS: { key: 'inicio' | 'livros'; path: string[]; old: string }[] = [
  { key: 'livros', path: ['hero', 'title'], old: 'Livros dos Apleanos' },
  { key: 'livros', path: ['hero', 'subtitle'], old: 'A estante da Academia: obras publicadas pelos acadêmicos da APLE. Escolha um livro e folheie suas páginas.' },
  { key: 'inicio', path: ['books', 'eyebrow'], old: 'Livros dos Apleanos' },
  { key: 'inicio', path: ['books', 'subtitle'], old: 'Folheie páginas das obras publicadas pelos nossos acadêmicos.' },
  { key: 'inicio', path: ['books', 'buttonLabel'], old: 'Ver todos os livros →' },
];

type Obj = Record<string, unknown>;
const at = (o: unknown, path: string[]) => path.reduce<unknown>((v, k) => (v as Obj | undefined)?.[k], o);

async function renameTexts() {
  let changed = 0;
  for (const key of ['inicio', 'livros'] as const) {
    const row = await prisma.pageContent.findUnique({ where: { key } });
    if (!row) continue;
    const data = structuredClone(row.data) as Obj;
    for (const t of OLD_TEXTS.filter((x) => x.key === key)) {
      const parent = at(data, t.path.slice(0, -1)) as Obj | undefined;
      const field = t.path.at(-1)!;
      if (parent && parent[field] === t.old) {
        parent[field] = at(DEFAULT_PAGES[key], t.path);
        changed++;
      }
    }
    await prisma.pageContent.update({ where: { key }, data: { data: data as Prisma.InputJsonValue } });
  }
  return changed;
}

async function main() {
  const books = await plantShelf(prisma, { replace: true });
  console.log(`✓ Estante substituída: ${books} livros`);
  console.log(`✓ Textos das abas atualizados: ${await renameTexts()}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
