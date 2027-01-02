import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { describe, expect, test, vi } from 'vitest';
import { checksFor, turnReport } from '../scripts/turn-check.js';

const names = (files, exists = () => true) => checksFor(files, exists).map(({ name }) => name);

describe('o que conferir', () => {
  test('sem mudança, nada roda', () => {
    expect(names([])).toEqual([]);
  });

  test('documento mudado ou arquivo apagado passa pelo docs:check', () => {
    expect(names(['README.md'])).toEqual(['docs:check']);
    expect(names(['js/velho.js'], (file) => file !== 'js/velho.js')).toEqual(['docs:check']);
  });

  test('o lint recebe só os arquivos JS mudados que existem', () => {
    const [, lint] = checksFor(
      ['js/a.js', 'README.md', 'js/velho.js'],
      (file) => file !== 'js/velho.js'
    );
    expect(lint.name).toBe('lint');
    expect(lint.args.slice(1)).toEqual(['--no-warn-ignored', 'js/a.js']);
  });

  test('sem as dependências instaladas, o lint não trava o turno', () => {
    expect(names(['js/a.js'], (file) => !file.startsWith('node_modules/'))).toEqual(['docs:check']);
  });
});

describe('o aviso ao agente', () => {
  const setup = (status) => ({
    changed: vi.fn(() => ['js/a.js']),
    exists: () => true,
    run: vi.fn(() => ({ status, output: 'link quebrado\n' })),
  });

  test('tudo certo: sem aviso', () => {
    expect(turnReport({}, setup(0))).toBe('');
  });

  test('falha: diz qual conferência falhou e mostra a saída', () => {
    const report = turnReport({ stop_hook_active: false }, setup(1));
    expect(report).toContain('## docs:check\nlink quebrado');
    expect(report).toContain('## lint\nlink quebrado');
  });

  test('comando que nem abriu também é falha', () => {
    expect(turnReport({}, setup(null))).toContain('## lint');
  });

  test('na volta causada por este aviso, não confere de novo', () => {
    const tools = setup(1);
    expect(turnReport({ stop_hook_active: true }, tools)).toBe('');
    expect(tools.changed).not.toHaveBeenCalled();
  });
});

test('o comando do gancho roda e não escreve na saída padrão', () => {
  const [{ hooks }] = JSON.parse(readFileSync('.claude/settings.json', 'utf8')).hooks.Stop;
  expect(hooks[0].command).toContain('/scripts/turn-check.js');
  const result = spawnSync(process.execPath, ['scripts/turn-check.js'], {
    input: '{"stop_hook_active":true}',
    encoding: 'utf8',
  });
  expect(result).toMatchObject({ status: 0, stdout: '', stderr: '' });
});
