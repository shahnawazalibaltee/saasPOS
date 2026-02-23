import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

/**
 * Vite Configuration for POS Frontend
 * Optimized for React and compatible with Electron shell
 */
export default defineConfig({
  plugins: [react()],
  // Set base to relative for Electron's file:// protocol in production
  base: process.env.NODE_ENV === 'production' ? './' : '/',
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '/api')
      }
    }
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    // Ensure assets are loaded correctly in Electron
    assetsDir: 'assets',
  }
});
