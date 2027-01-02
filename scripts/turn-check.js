/**
 * Conferência ao fim de cada turno do Claude e do Codex (Decisão 127): os documentos e o lint dos
 * arquivos JS mudados. Se algo falhar, sai com 2 e o agente recebe o erro para corrigir, uma vez
 * só. Não substitui o pre-commit nem o `npm run check`.
 *
 * Nada vai para a saída padrão: o Codex só aceita JSON nela.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ESLINT = 'node_modules/eslint/bin/eslint.js';

/** Os comandos do Node a rodar para estes arquivos mudados, criados ou apagados. */
export function checksFor(files, exists = existsSync) {
  if (!files.length) return [];
  // Apagar ou mover qualquer arquivo pode quebrar um link, então os documentos sempre entram.
  const checks = [{ name: 'docs:check', args: ['scripts/docs-check.js'] }];
  const scripts = files.filter((file) => /\.m?js$/.test(file) && exists(file));
  if (scripts.length && exists(ESLINT)) {
    checks.push({ name: 'lint', args: [ESLINT, '--no-warn-ignored', ...scripts] });
  }
  return checks;
}

/** O texto para o agente, ou '' quando está tudo certo ou ele já voltou uma vez por este aviso. */
export function turnReport(input, { changed, exists, run }) {
  if (input.stop_hook_active) return '';
  const failures = checksFor(changed(), exists)
    .map((check) => ({ ...check, ...run(check.args) }))
    .filter(({ status }) => status !== 0);
  if (!failures.length) return '';
  const details = failures.map(({ name, output }) => `## ${name}\n${output.trim()}`);
  return [
    'A conferência do fim do turno falhou. Corrija o que esta tarefa mudou; se o erro já existia ou a mudança está pela metade de propósito, só avise a pessoa.',
    ...details,
  ].join('\n\n');
}

function changedFiles(cwd) {
  const list = (...args) =>
    execFileSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).split('\0');
  const files = [
    ...list('diff', '--name-only', '--no-renames', '-z', 'HEAD'),
    ...list('ls-files', '--others', '--exclude-standard', '-z'),
  ];
  return [...new Set(files.filter(Boolean))];
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = path.resolve(import.meta.dirname, '..');
  const report = turnReport(JSON.parse(readFileSync(0, 'utf8') || '{}'), {
    changed: () => changedFiles(root),
    exists: (file) => existsSync(path.join(root, file)),
    run: (args) => {
      const result = spawnSync(process.execPath, args, { cwd: root, encoding: 'utf8' });
      return { status: result.status, output: result.stdout + result.stderr };
    },
  });
  if (report) {
    console.error(report);
    process.exitCode = 2;
  }
}
