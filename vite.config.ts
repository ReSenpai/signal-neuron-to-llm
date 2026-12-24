import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    target: 'es2022',
    sourcemap: false,
    // Словарь o200k_base — лениво загружаемый чанк страницы токенов (~1 МБ gzip);
    // начальный бандл остаётся около 200 КБ gzip.
    chunkSizeWarningLimit: 2300,
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    css: false,
    include: ['tests/**/*.{test,spec}.{ts,tsx}'],
    testTimeout: 15000,
  },
});
