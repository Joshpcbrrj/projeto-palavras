import { readdirSync, readFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { defineConfig } from 'vitest/config';

/** Um arquivo de teste importa o pacote `jsdom` direto (`import { JSDOM } from 'jsdom'`). */
export const IMPORTS_JSDOM = /^\s*import\s[^;]*?from\s+['"]jsdom['"]/m;

/**
 * Testes que importam o pacote `jsdom` direto (`new JSDOM(...)`). Dentro de uma VM, o
 * Node 22 não carrega pelo `require` do jsdom um módulo ESM de uma dependência dele
 * (`@exodus/bytes`: "SyntaxError: Unexpected token 'export'"); esses arquivos rodam fora da
 * VM, no pool `threads`. A lista é montada sozinha, lendo os imports de `tests/`: um teste
 * novo que importe o `jsdom` não precisa ser lembrado aqui. No Node 24, o único validado desde
 * a Decisão 120, o erro não aparece; a separação fica até uma medição própria.
 */
export const DIRECT_JSDOM_TESTS = readdirSync('tests')
  .filter((name) => name.endsWith('.test.js'))
  .filter((name) => IMPORTS_JSDOM.test(readFileSync(`tests/${name}`, 'utf8')))
  .map((name) => `tests/${name}`)
  .sort();

/**
 * No computador, no máximo 4 processos: com um por núcleo, a máquina satura, e testes de menos
 * de 2 s estouram o limite de 5 s (medido em 29/12/2026, com 6 núcleos). A CI usa o padrão.
 */
export const workerLimit = (env = process.env, cores = availableParallelism()) =>
  env.CI ? undefined : Math.min(4, cores);

export default defineConfig({
  test: {
    maxWorkers: workerLimit(),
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
        'js/contracts/**/*.js': { statements: 100, branches: 100, functions: 100, lines: 100 },
      },
    },
  },
});
