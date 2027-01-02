/**
 * Cobertura das linhas novas (scripts/patch-coverage.js): a mesma conta do codecov/patch, feita
 * no `npm run check` antes do PR.
 */
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import { addedLines, gitIn, uncoveredLines } from '../scripts/patch-coverage.js';

const DIFF = [
  'diff --git a/js/a.js b/js/a.js',
  '--- a/js/a.js',
  '+++ b/js/a.js',
  '@@ -1,0 +2,2 @@',
  '+const x = 1;',
  '+const y = 2;',
  '@@ -9 +11 @@',
  '-old',
  '+new',
  'diff --git a/js/gone.js b/js/gone.js',
  '--- a/js/gone.js',
  '+++ /dev/null',
  '@@ -1,3 +0,0 @@',
].join('\n');

describe('addedLines', () => {
  test('junta as linhas novas de cada arquivo e ignora o arquivo apagado', () => {
    const added = addedLines(DIFF);
    expect([...added.get('js/a.js')]).toEqual([2, 3, 11]);
    expect(added.has('js/gone.js')).toBe(false);
  });

  test('um trecho só com linhas apagadas não acrescenta nada', () => {
    const added = addedLines('+++ b/js/b.js\n@@ -4,2 +3,0 @@\n-a\n-b');
    expect([...added.get('js/b.js')]).toEqual([]);
  });
});

describe('uncoveredLines', () => {
  const root = path.resolve('projeto');
  const lcov = [
    `SF:${path.join(root, 'js', 'a.js')}`,
    'DA:2,1',
    'DA:3,0',
    'DA:11,4',
    'DA:20,0',
    'BRDA:11,0,0,3',
    'BRDA:11,0,1,0',
    'BRDA:3,1,0,-',
    'end_of_record',
    `SF:${path.join(root, 'js', 'outro.js')}`,
    'DA:1,0',
    'end_of_record',
  ].join('\n');

  test('aponta a linha não executada e o ramo não percorrido, só nas linhas novas', () => {
    const added = new Map([['js/a.js', new Set([2, 3, 11])]]);
    expect(uncoveredLines(lcov, added, root)).toEqual([
      { file: 'js/a.js', line: 3, reason: 'linha' },
      { file: 'js/a.js', line: 11, reason: 'ramo' },
    ]);
  });

  test('tudo coberto: nenhuma linha', () => {
    expect(uncoveredLines(lcov, new Map([['js/a.js', new Set([2])]]), root)).toEqual([]);
  });
});

test('a leitura do git aceita um diff maior que 1 MiB, o limite padrão do Node', () => {
  // Um alias do git escreve 2 MB sem criar nem tocar em repositório.
  const big = gitIn(process.cwd())(
    '-c',
    "alias.big=!head -c 2000000 /dev/zero | tr '\\0' a",
    'big'
  );
  expect(big).toHaveLength(2_000_000);
});
