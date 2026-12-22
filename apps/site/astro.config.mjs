// @ts-check
import { defineConfig } from 'astro/config';
import node from '@astrojs/node';

// URL interna da API (usada só pelo proxy de desenvolvimento; em produção o Caddy serve /uploads)
const apiUrl = process.env.API_INTERNAL_URL || 'http://localhost:3333';

export default defineConfig({
  site: process.env.PUBLIC_SITE_URL || undefined,
  output: 'server',
  adapter: node({ mode: 'standalone' }),
  server: {
    host: '0.0.0.0',
    port: Number(process.env.PORT) || 4321,
  },
  // Os links internos são sempre absolutos e sem barra final (/noticias, /academicos...)
  trailingSlash: 'ignore',
  // A aba "Livros dos Apleanos" (/livros) passou a ser "Antologias da Academia" (/antologias)
  redirects: {
    '/livros': { status: 301, destination: '/antologias' },
    '/livros/[slug]': { status: 301, destination: '/antologias/[slug]' },
  },
  vite: {
    ssr: {
      // No monorepo, a raiz tem versões de "cookie" (2.x) e "zod" (4.x) diferentes das que o
      // Astro usa internamente. Empacotar no build evita resolver a versão errada em produção.
      noExternal: ['cookie', 'zod'],
    },
    server: {
      proxy: {
        '/uploads': { target: apiUrl, changeOrigin: true },
      },
    },
  },
});
