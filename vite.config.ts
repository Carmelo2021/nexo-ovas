import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import express from 'express';
import path from 'path';
import { defineConfig, Plugin } from 'vite';

const RENDER_ALLOWED_HOSTS = [
  'nexo-ovas.onrender.com',
  '.onrender.com',
  'localhost',
  '127.0.0.1',
];

function mongoAtlasApiPlugin(): Plugin {
  return {
    name: 'nexoova-mongodb-atlas-api',
    async configureServer(server) {
      const mod = await server.ssrLoadModule(
        '/src/server/mongoAtlasService.ts'
      );
      const apiApp = express();
      apiApp.use('/api/nosql', mod.createMongoAtlasRouter());
      server.middlewares.use(apiApp);
    },
  };
}

export default defineConfig(() => {
  const port = Number(process.env.PORT) || 3000;

  return {
    plugins: [react(), tailwindcss(), mongoAtlasApiPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    build: {
      chunkSizeWarningLimit: 800,
    },
    server: {
      host: '0.0.0.0',
      port,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
      allowedHosts: RENDER_ALLOWED_HOSTS,
    },
    preview: {
      host: '0.0.0.0',
      port,
      allowedHosts: RENDER_ALLOWED_HOSTS,
    },
  };
});
