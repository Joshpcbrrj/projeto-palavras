import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { expect, test } from 'vitest';

test('Claude e Codex recebem as mesmas instruções no repositório', () => {
  expect(readFileSync('AGENTS.md', 'utf8')).toBe(readFileSync('CLAUDE.md', 'utf8'));
});

test('Claude e Codex rodam os mesmos ganchos', () => {
  const { hooks } = JSON.parse(readFileSync('.claude/settings.json', 'utf8'));
  expect(Object.keys(hooks)).toContain('Stop');
  expect(JSON.parse(readFileSync('.codex/hooks.json', 'utf8'))).toEqual({ hooks });
});

test('sincroniza as instruções sem incluir mudanças parciais ou apagar edições', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'instructions-'));
  const env = { ...process.env };
  for (const key of Object.keys(env)) {
    if (key.startsWith('GIT_')) delete env[key];
  }
  const git = (...args) => execFileSync('git', args, { cwd, env, encoding: 'utf8' });
  const run = (mode) =>
    spawnSync(process.execPath, [resolve('scripts/instructions.js'), mode], { cwd, env }).status;
  const source = join(cwd, 'CLAUDE.md');
  const target = join(cwd, 'AGENTS.md');
  try {
    git('init', '-q');
    writeFileSync(source, 'original');
    expect(run('--sync')).toBe(0);
    expect(run('--check')).toBe(0);
    git('add', '.');
    git('-c', 'user.name=Test', '-c', 'user.email=test@example.org', 'commit', '-qm', 'base');
    writeFileSync(source, 'nova');
    git('add', 'CLAUDE.md');
    expect(run('--check')).toBe(1);
    writeFileSync(source, 'parcial');
    expect(run('--staged')).toBe(1);
    expect(readFileSync(target, 'utf8')).toBe('original');
    writeFileSync(source, 'nova');
    writeFileSync(target, 'independente');
    expect(run('--staged')).toBe(1);
    expect(readFileSync(target, 'utf8')).toBe('independente');
    writeFileSync(target, 'original');
    expect(run('--staged')).toBe(0);
    expect(git('show', ':AGENTS.md')).toBe('nova');
    expect(run('--check')).toBe(0);
    // A sincronização manual substitui a cópia, inclusive edições próprias.
    writeFileSync(target, 'edição própria');
    expect(run('--check')).toBe(1);
    expect(run('--sync')).toBe(0);
    expect(readFileSync(target, 'utf8')).toBe('nova');
    expect(run('--check')).toBe(0);

    // Os ganchos seguem a mesma regra, e as permissões do Claude não vão para o Codex.
    const settings = join(cwd, '.claude/settings.json');
    const codex = join(cwd, '.codex/hooks.json');
    const save = (hooks) =>
      writeFileSync(settings, JSON.stringify({ permissions: { deny: ['Read(.env)'] }, hooks }));
    mkdirSync(join(cwd, '.claude'));
    save({ Stop: [] });
    expect(run('--check')).toBe(1);
    git('add', '.claude');
    expect(run('--staged')).toBe(0);
    expect(JSON.parse(git('show', ':.codex/hooks.json'))).toEqual({ hooks: { Stop: [] } });
    expect(run('--check')).toBe(0);
    git('-c', 'user.name=Test', '-c', 'user.email=test@example.org', 'commit', '-qm', 'hooks');
    writeFileSync(codex, 'edição própria');
    save({ Stop: [1] });
    git('add', '.claude');
    expect(run('--staged')).toBe(1);
    expect(readFileSync(codex, 'utf8')).toBe('edição própria');
    expect(run('--sync')).toBe(0);
    expect(JSON.parse(readFileSync(codex, 'utf8'))).toEqual({ hooks: { Stop: [1] } });
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
}, 15000);

test('o pre-commit sincroniza a cópia antes dos testes e o check confere a igualdade', () => {
  // Sincronizar depois do lint-staged barrava o commit: o teste de igualdade rodava antes da cópia.
  const hook = readFileSync('.husky/pre-commit', 'utf8').split(/\r?\n/).filter(Boolean);
  expect(hook).toEqual(['node scripts/instructions.js --staged', 'npx lint-staged']);
  const { scripts } = JSON.parse(readFileSync('package.json', 'utf8'));
  expect(scripts.check).toMatch(/^npm run instructions:check && /);
  expect(scripts['instructions:check']).toBe('node scripts/instructions.js --check');
  expect(scripts['instructions:sync']).toBe('node scripts/instructions.js --sync');
});

// Âncora no estilo do GitHub: minúsculas, sem pontuação, espaços viram hífens.
const slug = (heading) =>
  heading
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\s/g, '-');
const anchors = (file) =>
  new Set(
    [...readFileSync(file, 'utf8').matchAll(/^#{1,6}\s+(.+)$/gm)].map((match) => slug(match[1]))
  );
const links = (file) =>
  [...readFileSync(file, 'utf8').matchAll(/\]\(([^)\s]+)\)/g)]
    .map((match) => match[1])
    .filter((link) => !/^(https?:|mailto:|#)/.test(link));

test('as âncoras do GitHub tiram a pontuação e mantêm os acentos', () => {
  expect(slug('Encerramento e conferência após o merge')).toBe(
    'encerramento-e-conferência-após-o-merge'
  );
  expect(slug('Número antigo → número novo (Decisão 81m, 17/12/2026)')).toBe(
    'número-antigo--número-novo-decisão-81m-17122026'
  );
});

test('cada gatilho do núcleo leva a um arquivo e a uma seção que existem', () => {
  const broken = links('CLAUDE.md').filter((link) => {
    const [path, anchor] = link.split('#');
    if (!existsSync(path)) return true;
    return Boolean(anchor) && !anchors(path).has(decodeURIComponent(anchor));
  });
  expect(broken).toEqual([]);
});

test('as seções do núcleo citadas por outros arquivos continuam existindo', () => {
  const cited = ['prompts/CONTRATO.md', 'prompts/estabilizacao/README.md'].flatMap((file) =>
    links(file)
      .filter((link) => /(^|\/)CLAUDE\.md#/.test(link))
      .map((link) => decodeURIComponent(link.split('#')[1]))
  );
  expect(cited).toContain('regras-que-todo-pr-precisa-respeitar');
  const core = anchors('CLAUDE.md');
  expect(cited.filter((anchor) => !core.has(anchor))).toEqual([]);
  expect(core.has('seção-que-não-existe')).toBe(false);
});
