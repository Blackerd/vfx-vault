import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@vfx-vault/core/react': path.resolve(__dirname, '../../packages/vfx-core/src/react.ts'),
      '@vfx-vault/core': path.resolve(__dirname, '../../packages/vfx-core/src/index.ts'),
    },
  },
  server: {
    port: 5178,
    host: true,
  },
});
