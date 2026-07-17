import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';

import { cloudflare } from "@cloudflare/vite-plugin";

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [react(), tailwindcss(), cloudflare()],
    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY || ''),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      // Raise warning threshold to avoid noise (chunks are intentionally split below)
      chunkSizeWarningLimit: 600,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return undefined;

            // Firebase (auth, firestore, storage) — loaded early
            if (id.includes('firebase')) return 'vendor-firebase';

            // PDF & document processing — only needed in specific flows
            if (id.includes('pdfjs-dist')) return 'vendor-pdfjs';
            if (id.includes('jspdf')) return 'vendor-jspdf';
            if (id.includes('mammoth')) return 'vendor-mammoth';

            // Charts — only on dashboards
            if (id.includes('recharts') || id.includes('d3')) return 'vendor-charts';

            // Icons — frequently used, separate so it caches independently
            if (id.includes('lucide-react')) return 'vendor-icons';

            // Animations — used everywhere but large
            if (id.includes('motion')) return 'vendor-motion';

            // AI SDKs — heavyweight, lazy loaded
            if (id.includes('@google/genai')) return 'vendor-gemini';
            if (id.includes('openai')) return 'vendor-openai';

            // React ecosystem (react, react-dom, react-router, zustand)
            if (
              id.includes('react-dom') ||
              id.includes('react-router') ||
              id.includes('scheduler')
            ) return 'vendor-react';

            if (id.includes('zustand')) return 'vendor-state';

            // Everything else (clsx, tailwind-merge, etc.)
            return 'vendor-utils';
          },
        },
      },
    },
    server: {
      host: 'localhost',
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
    },
  };
});