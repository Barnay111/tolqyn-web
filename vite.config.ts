import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The cabinet talks to the backend through /api on its own origin:
// Vite proxies it in dev, nginx does the same in the Docker image (see nginx.conf).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': process.env.API_PROXY_TARGET ?? 'http://localhost:8080',
      '/legal': process.env.LEGAL_PROXY_TARGET ?? process.env.API_PROXY_TARGET ?? 'http://localhost:8080',
    },
  },
});
