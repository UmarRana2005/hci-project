import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// The site and the API look like one address to the browser.
// Vite passes every /api request on to the back end.
const apiPort = process.env.API_PORT || 8000;

export default defineConfig({
  plugins: [react(), tailwindcss()],
  cacheDir: process.env.CACHE_FOLDER || 'node_modules/.vite',
  server: {
    port: 5173,
    strictPort: true,
    proxy: { '/api': `http://127.0.0.1:${apiPort}` },
  },
});
