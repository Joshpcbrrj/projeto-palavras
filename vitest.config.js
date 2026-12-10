import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.js'],
    // Um jsdom por worker, com isolamento por arquivo: a suíte cai de ~52 s para ~21 s.
    pool: 'vmThreads',
    setupFiles: ['./tests/setup.js'],
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      include: ['js/**/*.js'],
      // This browser-only entry point imports Kokoro directly from a CDN; its runtime has unit tests.
      exclude: ['js/audio/export/kokoro-worker.js'],
      reporter: ['text', 'lcovonly', 'json-summary'],
      // Avoid deleting stale HTML reports with inaccessible ACLs on Windows.
      clean: false,
      thresholds: {
        statements: 95,
        branches: 95,
        functions: 95,
        lines: 95,
        // Módulos já em 100%: qualquer ramo novo sem teste quebra a validação.
        'js/study/**/*.js': { statements: 100, branches: 100, functions: 100, lines: 100 },
        'js/pdf/format.js': { statements: 100, branches: 100, functions: 100, lines: 100 },
      },
    },
  },
});
