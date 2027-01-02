/**
 * Cobertura das linhas novas, como o codecov/patch confere no PR (meta de 100%, `codecov.yml`).
 *
 * Compara o `coverage/lcov.info` do `npm run test:coverage` com as linhas de `js/` que mudaram
 * desde a `origin/main` (commits, mudanças ainda sem commit e arquivos novos). Uma linha nova
 * sem execução, ou com um ramo que nenhum teste percorreu, falha a verificação, com o arquivo,
 * a linha e o motivo. Sem a `origin/main` (clone raso), avisa e não falha: na CI, quem confere
 * é o Codecov.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** O git na pasta, com a saída em texto: o limite padrão do Node, 1 MiB, corta um PR grande. */
export const gitIn =
  (root) =>
  (...args) =>
    execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

/**
 * As linhas acrescentadas ou alteradas de cada arquivo, a partir de um `git diff -U0`.
 * @param {string} diff
 * @returns {Map<string, Set<number>>}
 */
export function addedLines(diff) {
  const added = new Map();
  let file = null;
  for (const line of diff.split('\n')) {
    if (line.startsWith('+++ ')) {
      file = line.startsWith('+++ b/') ? line.slice(6).trim() : null;
      continue;
    }
    const hunk = /^@@ -\S+ \+(\d+)(?:,(\d+))? @@/.exec(line);
    if (!hunk || !file) continue;
    const start = Number(hunk[1]);
    const count = hunk[2] === undefined ? 1 : Number(hunk[2]);
    if (!added.has(file)) added.set(file, new Set());
    for (let n = start; n < start + count; n++) added.get(file).add(n);
  }
  return added;
}

/**
 * As linhas novas sem cobertura (`linha`) ou com um ramo não percorrido (`ramo`).
 * @param {string} lcov conteúdo do lcov.info
 * @param {Map<string, Set<number>>} added
 * @param {string} root pasta do projeto, para os caminhos absolutos do lcov
 * @returns {{file: string, line: number, reason: 'linha'|'ramo'}[]}
 */
export function uncoveredLines(lcov, added, root) {
  const found = new Map();
  let file = null;
  const mark = (line, reason) => {
    const key = `${file}:${line}`;
    if (!found.has(key) || reason === 'linha') found.set(key, { file, line, reason });
  };
  for (const raw of lcov.split('\n')) {
    const entry = raw.trim();
    if (entry.startsWith('SF:')) {
      const relative = path.relative(root, path.resolve(root, entry.slice(3)));
      file = relative.split(path.sep).join('/');
      continue;
    }
    const lines = added.get(file);
    if (!lines) continue;
    if (entry.startsWith('DA:')) {
      const [line, hits] = entry.slice(3).split(',').map(Number);
      if (lines.has(line) && hits === 0) mark(line, 'linha');
    } else if (entry.startsWith('BRDA:')) {
      const [line, , , taken] = entry.slice(5).split(',');
      if (lines.has(Number(line)) && (taken === '0' || taken === '-')) mark(Number(line), 'ramo');
    }
  }
  return [...found.values()].sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
}

function run(root) {
  const git = gitIn(root);
  let base;
  try {
    base = git('merge-base', 'origin/main', 'HEAD').trim();
  } catch {
    console.warn('patch-coverage: sem a origin/main (git fetch origin main); verificação pulada.');
    return 0;
  }
  const lcovFile = path.join(root, 'coverage', 'lcov.info');
  if (!existsSync(lcovFile)) {
    console.error('patch-coverage: rode antes o npm run test:coverage.');
    return 1;
  }
  const added = addedLines(git('diff', '-U0', base, '--', 'js/'));
  for (const file of git('ls-files', '--others', '--exclude-standard', '--', 'js/').split('\n')) {
    if (!file.endsWith('.js')) continue;
    const total = readFileSync(path.join(root, file), 'utf8').split('\n').length;
    added.set(file, new Set(Array.from({ length: total }, (_, i) => i + 1)));
  }
  const misses = uncoveredLines(readFileSync(lcovFile, 'utf8'), added, root);
  if (misses.length === 0) {
    console.log(
      'patch-coverage: todas as linhas novas de js/ estão cobertas (codecov/patch 100%).'
    );
    return 0;
  }
  console.error('patch-coverage: linhas novas sem teste (o codecov/patch exige 100%):');
  for (const { file, line, reason } of misses) {
    console.error(
      `  ${file}:${line} (${reason === 'ramo' ? 'ramo não percorrido' : 'não executada'})`
    );
  }
  return 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = run(process.cwd());
}
