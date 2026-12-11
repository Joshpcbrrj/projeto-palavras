import { defineConfig } from 'vitest/config';

// Testes que importam o pacote `jsdom` direto (`new JSDOM(...)`). Dentro de uma VM, o
// Node 22 não carrega pelo `require` do jsdom um módulo ESM de uma dependência dele
// (`@exodus/bytes`); esses arquivos rodam fora da VM, no pool `threads`.
const DIRECT_JSDOM_TESTS = [
  'tests/notebook-calendar.test.js',
  'tests/notebook-copy.test.js',
  'tests/notebook-dashboard.test.js',
  'tests/notebook-recovery.test.js',
  'tests/notebook-repeated-files.test.js',
];

export default defineConfig({
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/setup.js'],
    restoreMocks: true,
    projects: [
      {
        extends: true,
        // Um jsdom por worker, com isolamento por arquivo: a suíte cai de ~52 s para ~16 s.
        test: {
          name: 'vm',
          pool: 'vmThreads',
          include: ['tests/**/*.test.js'],
          exclude: DIRECT_JSDOM_TESTS,
        },
      },
      {
        extends: true,
        test: { name: 'threads', pool: 'threads', include: DIRECT_JSDOM_TESTS },
      },
    ],
    coverage: {
      provider: 'v8',
      include: ['js/**/*.js'],
      // This browser-only entry point imports Kokoro directly from a CDN; its runtime has unit tests.
      exclude: ['js/audio/export/kokoro-worker.js'],
      reporter: ['text', 'lcovonly', 'json-summary'],
      // Avoid deleting stale HTML reports with inaccessible ACLs on Windows.
      clean: false,
      thresholds: {
        // Prompt 15: o alcançado (98,2% dos ramos) menos uma margem pequena.
        statements: 98,
        branches: 97,
        functions: 97,
        lines: 98,
        // Módulos já em 100%: qualquer ramo novo sem teste quebra a validação.
        'js/study/**/*.js': { statements: 100, branches: 100, functions: 100, lines: 100 },
        'js/pdf/format.js': { statements: 100, branches: 100, functions: 100, lines: 100 },
      },
    },
  },
});
