import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// Configurador (admin). Em desenvolvimento, /api e /uploads são encaminhados para a API
// (padrão http://localhost:3333; para outra porta defina APL_API_URL).
export default defineConfig(({ mode }) => {
  const apiTarget = loadEnv(mode, '.', 'APL_').APL_API_URL || 'http://localhost:3333';

  return {
    plugins: [react()],
    server: {
      port: 5173,
      strictPort: true,
      proxy: {
        '/api': { target: apiTarget, changeOrigin: false },
        '/uploads': { target: apiTarget, changeOrigin: false },
      },
    },
    preview: { port: 5173 },
    build: {
      outDir: 'dist',
      sourcemap: false,
      rollupOptions: {
        output: {
          // Bibliotecas grandes em arquivos separados (melhor cache entre versões).
          manualChunks(id) {
            if (!id.includes('node_modules')) return undefined;
            if (id.includes('@tiptap') || id.includes('prosemirror') || id.includes('linkifyjs')) return 'editor';
            if (id.includes('@dnd-kit')) return 'dnd';
            if (id.includes('zod') || id.includes('react-hook-form') || id.includes('@hookform')) return 'forms';
            return 'vendor';
          },
        },
      },
    },
  };
});
