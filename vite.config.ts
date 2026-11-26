import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const folderName = path.basename(process.cwd());

export default defineConfig({
  plugins: [react()],
  // Relative base path ensures the app works out of the box in any folder or subfolder on shared hosting
  base: './',
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: process.env.VITE_API_URL || `http://localhost/${folderName}`,
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
  },
});
