import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Backend Express berjalan di port 3000. Semua request ke /portal diteruskan ke sana
// lewat proxy Vite, jadi backend tidak perlu CORS.
const BACKEND_URL = process.env.BACKEND_URL ?? 'http://localhost:3000';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/portal': BACKEND_URL,
      '/health': BACKEND_URL,
    },
  },
  preview: {
    port: 4173,
    proxy: {
      '/portal': BACKEND_URL,
      '/health': BACKEND_URL,
    },
  },
});
