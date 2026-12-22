import { defineConfig } from 'tsup';

// Gera um único bundle ESM em dist/server.js.
// O pacote @apl/shared (TypeScript puro) é embutido no bundle.
export default defineConfig({
  // server: a API · seed: conteúdo inicial · import-blogger: migração do blog antigo · livros: troca a estante
  entry: { server: 'src/server.ts', seed: 'prisma/seed.ts', 'import-blogger': 'prisma/import-blogger.ts', livros: 'prisma/livros.ts' },
  format: ['esm'],
  platform: 'node',
  target: 'node22',
  outDir: 'dist',
  clean: true,
  sourcemap: true,
  noExternal: ['@apl/shared'],
});
