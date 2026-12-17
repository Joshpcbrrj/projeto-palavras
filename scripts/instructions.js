import { execFileSync } from 'node:child_process';
import { copyFileSync, readFileSync } from 'node:fs';

const source = 'CLAUDE.md';
const target = 'AGENTS.md';
const git = (...args) => execFileSync('git', args);

function mismatch() {
  console.error(
    'Confira as diferenças entre CLAUDE.md e AGENTS.md, preserve as regras em CLAUDE.md, rode npm run instructions:sync e inclua ambos no commit.'
  );
  process.exitCode = 1;
}

function syncStaged() {
  const staged = git('show', ':' + source);
  const mirror = git('show', ':' + target);
  if (staged.equals(mirror)) return;

  // Nunca incluir trechos fora do índice nem descartar alterações da cópia.
  if (
    !staged.equals(readFileSync(source)) ||
    !mirror.equals(readFileSync(target)) ||
    !mirror.equals(git('show', 'HEAD:' + target))
  ) {
    mismatch();
    return;
  }
  copyFileSync(source, target);
  git('add', '--', target);
}

switch (process.argv[2]) {
  case '--sync':
    copyFileSync(source, target);
    break;
  case '--check':
    if (!readFileSync(source).equals(readFileSync(target))) mismatch();
    break;
  case '--staged':
    syncStaged();
    break;
  default:
    throw new Error('Use --sync, --check ou --staged.');
}
