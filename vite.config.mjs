import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./frontend/src', import.meta.url)) } },
  publicDir: false,
  build: {
    outDir: 'dist/client',
    manifest: true,
    rolldownOptions: {
      input: 'frontend/src/entry-client.tsx',
      output: {
        codeSplitting: {
          groups: [
            { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/, priority: 20 },
            { name: 'motion', test: /node_modules[\\/](motion|framer-motion|motion-dom|motion-utils)[\\/]/, priority: 15 },
            { name: 'primitives', test: /node_modules[\\/](@radix-ui|radix-ui)[\\/]/, priority: 10 },
          ],
        },
      },
    },
  },
});
