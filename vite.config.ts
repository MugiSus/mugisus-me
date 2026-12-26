import { defineConfig } from 'vite';
import { nitro } from 'nitro/vite';
import { solidStart } from '@solidjs/start/config';
import tailwindcss from '@tailwindcss/vite';
import { markdownPlugin } from './vite-markdown';

export default defineConfig({
  plugins: [
    markdownPlugin(),
    tailwindcss(),
    solidStart({ devOverlay: false }),
    nitro(),
  ],
  nitro: {
    preset: 'vercel',
  },
  optimizeDeps: {
    // Pre-bundle route-lazy dependencies upfront to avoid 504 Outdated Optimize Dep during dev navigation.
    include: ['@solidjs/start > @jridgewell/trace-mapping', 'yaml'],
  },
  server: {
    host: true,
  },
});
