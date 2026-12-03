import { defineConfig, mergeConfig } from 'vite';
import base from './vite.config.mjs';

export default mergeConfig(base, defineConfig({
  build: {
    ssr: 'frontend/src/entry-server.tsx',
    outDir: 'dist/server',
    manifest: false,
    rolldownOptions: {
      input: 'frontend/src/entry-server.tsx',
      output: { format: 'cjs', entryFileNames: 'app.cjs', codeSplitting: false },
    },
  },
}));
