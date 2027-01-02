/**
 * O que Claude e Codex leem em arquivos diferentes, a partir de uma fonte só: as instruções
 * (`CLAUDE.md` → `AGENTS.md`) e os ganchos (`hooks` do `.claude/settings.json` →
 * `.codex/hooks.json`, Decisão 127). As permissões do Claude não têm equivalente no Codex.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

const PAIRS = [
  { source: 'CLAUDE.md', target: 'AGENTS.md', render: (content) => content },
  {
    source: '.claude/settings.json',
    target: '.codex/hooks.json',
    render: (content) => {
      const { hooks = {} } = JSON.parse(content);
      return Buffer.from(`${JSON.stringify({ hooks }, null, 2)}\n`);
    },
  },
].filter(({ source }) => existsSync(source));

const git = (...args) => execFileSync('git', args, { stdio: ['ignore', 'pipe', 'pipe'] });
/** O arquivo na revisão (`''` é o índice), ou null quando ele não está lá. */
function stored(revision, file) {
  try {
    return git('show', `${revision}:${file}`);
  } catch {
    return null;
  }
}
const onDisk = (file) => (existsSync(file) ? readFileSync(file) : null);
const same = (a, b) => (a && b ? a.equals(b) : a === b);

function mismatch({ source, target }) {
  console.error(
    `Confira as diferenças entre ${source} e ${target}, preserve as regras em ${source}, rode npm run instructions:sync e inclua ambos no commit.`
  );
  process.exitCode = 1;
}

function write({ target }, content) {
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, content);
}

function syncStaged(pair) {
  const { source, target, render } = pair;
  const staged = stored('', source);
  const mirror = stored('', target);
  if (!staged) return;
  const expected = render(staged);
  if (same(expected, mirror)) return;

  // Nunca incluir trechos fora do índice nem descartar alterações da cópia.
  if (
    !same(staged, onDisk(source)) ||
    !same(mirror, onDisk(target)) ||
    !same(mirror, stored('HEAD', target))
  ) {
    mismatch(pair);
    return;
  }
  write(pair, expected);
  git('add', '--', target);
}

const MODES = {
  '--sync': (pair) => write(pair, pair.render(readFileSync(pair.source))),
  '--check': (pair) => {
    if (!same(pair.render(readFileSync(pair.source)), onDisk(pair.target))) mismatch(pair);
  },
  '--staged': syncStaged,
};

const mode = MODES[process.argv[2]];
if (!mode) throw new Error('Use --sync, --check ou --staged.');
PAIRS.forEach(mode);
