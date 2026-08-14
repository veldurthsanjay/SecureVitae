import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [react(), tailwindcss()],
    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY || ''),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      sourcemap: false,
      // Raise warning threshold to avoid noise (chunks are intentionally split below)
      chunkSizeWarningLimit: 600,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return undefined;

            // Firebase split: auth (loaded at boot), firestore (data), storage
            if (id.includes('@firebase/auth') || id.includes('firebase/auth')) return 'vendor-firebase-auth';
            if (id.includes('@firebase/firestore') || id.includes('firebase/firestore')) return 'vendor-firebase-firestore';
            if (id.includes('firebase')) return 'vendor-firebase-core';

            // PDF & document processing — only needed during resume upload/download
            if (id.includes('pdfjs-dist')) return 'vendor-pdfjs';
            if (id.includes('jspdf')) return 'vendor-jspdf';
            if (id.includes('mammoth')) return 'vendor-mammoth';

            // Charts & Analytics — loaded only when viewing analytics/dashboards
            if (id.includes('recharts') || id.includes('d3-') || id.includes('victory')) return 'vendor-charts';
            if (id.includes('posthog')) return 'vendor-analytics';

            // Visual effects & Canvas
            if (id.includes('html2canvas') || id.includes('canvas-confetti')) return 'vendor-canvas';

            // Native / Mobile bridges
            if (id.includes('@capacitor')) return 'vendor-capacitor';

            // Icons — cached independently
            if (id.includes('lucide-react')) return 'vendor-icons';

            // Animations
            if (id.includes('motion')) return 'vendor-motion';

            // AI SDKs — heavy, lazy loaded
            if (id.includes('@google/genai')) return 'vendor-gemini';
            if (id.includes('openai')) return 'vendor-openai';

            // React ecosystem
            if (
              id.includes('react-dom') ||
              id.includes('react-router') ||
              id.includes('scheduler')
            ) return 'vendor-react';

            if (id.includes('zustand')) return 'vendor-state';

            // Lightweight utilities (clsx, tailwind-merge, etc.)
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
