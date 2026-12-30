/**
 * Pools do Vitest: todo teste que carrega o pacote `jsdom` direto roda fora da VM (pool
 * `threads`). Dentro da VM, o Node 22 falha com "SyntaxError: Unexpected token 'export'"
 * (`@exodus/bytes`), e o erro só aparece na CI, no job do Node 22. Ver `vitest.config.js` e
 * CONTRIBUTING.md ("Testes que usam o jsdom direto").
 */
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { DIRECT_JSDOM_TESTS, IMPORTS_JSDOM, workerLimit } from '../vitest.config.js';

/** Qualquer referência ao módulo `jsdom`: import estático, `import()` ou `require`. */
const USES_JSDOM_MODULE = /(?:from\s+|import\(\s*|require\(\s*)['"]jsdom['"]/;

test('no computador, no máximo 4 processos; na CI, o padrão do Vitest', () => {
  expect(workerLimit({}, 6)).toBe(4);
  expect(workerLimit({}, 2)).toBe(2);
  expect(workerLimit({ CI: 'true' }, 6)).toBeUndefined();
});

describe('testes que usam o jsdom direto', () => {
  const files = readdirSync('tests')
    .filter((name) => name.endsWith('.test.js'))
    .map((name) => `tests/${name}`);

  test('todos rodam fora da VM (pool threads)', () => {
    const using = files.filter((path) => USES_JSDOM_MODULE.test(readFileSync(path, 'utf8')));
    expect(using.length).toBeGreaterThan(0);
    expect(DIRECT_JSDOM_TESTS).toEqual(using.sort());
  });

  test('o padrão reconhece o import em uma ou várias linhas e ignora comentários', () => {
    // Montado em partes, para este arquivo não parecer um teste que importa o pacote.
    const pkg = ['js', 'dom'].join('');
    expect(IMPORTS_JSDOM.test(`import { JSDOM } from '${pkg}';`)).toBe(true);
    expect(IMPORTS_JSDOM.test(`import {\n  JSDOM,\n} from "${pkg}";`)).toBe(true);
    expect(IMPORTS_JSDOM.test(`// @vitest-environment ${pkg}`)).toBe(false);
    expect(IMPORTS_JSDOM.test(`import { x } from '${pkg}-extra';`)).toBe(false);
  });
});
