import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { expect, test } from 'vitest';

test('Claude e Codex recebem as mesmas instruções no repositório', () => {
  expect(readFileSync('AGENTS.md', 'utf8')).toBe(readFileSync('CLAUDE.md', 'utf8'));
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
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
}, 15000);
