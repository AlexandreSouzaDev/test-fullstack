import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// O navegador fala só com o Vite, que repassa /api para o backend. Assim não precisa de CORS.
const proxy = { '/api': process.env.API_URL ?? 'http://127.0.0.1:3001' };

export default defineConfig({
  plugins: [react()],
  server: { proxy },
  preview: { proxy },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './tests/setup.js',
  },
});
