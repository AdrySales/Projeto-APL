/**
 * Substitui todos os livros da estante pelos de prisma/content/livros.ts (com as capas de prisma/content/capas/).
 * As capas antigas continuam na biblioteca de Mídia e podem ser apagadas por lá.
 *
 * Uso:  npm run db:livros -w @apl/api                    (desenvolvimento)
 *       docker compose exec api node dist/livros.js      (produção)
 */
import { PrismaClient } from '@prisma/client';
import { plantShelf } from './shelf';

const prisma = new PrismaClient();

plantShelf(prisma, { replace: true })
  .then((n) => console.log(`✓ Estante substituída: ${n} livros`))
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
