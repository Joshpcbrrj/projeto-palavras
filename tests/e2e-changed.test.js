import { expect, test, vi } from 'vitest';
import { args, changedSpecs, main, namedSpecs, summary } from '../scripts/e2e-changed.js';

const all = () => true;
const passed = { stats: { expected: 10, unexpected: 0, flaky: 0, skipped: 0 } };
const failed = { stats: { expected: 6, unexpected: 4, flaky: 0, skipped: 0 } };

/** Executa o comando sem Git, sem navegador e sem disco. */
function start(options, { files = [], reports = {}, status = 0 } = {}) {
  const lines = [];
  const execute = vi.fn(() => status);
  const code = main(options, {
    read: () => files,
    exists: all,
    execute,
    report: (spec) => reports[spec] ?? null,
    log: (line) => lines.push(line),
  });
  return { code, execute, text: lines.join('\n') };
}

test('lista só os arquivos de teste que existem, em ordem', () => {
  const files = [
    'e2e/shn.spec.js',
    'js/app.js',
    'e2e/support.js',
    'e2e/app.spec.js',
    'e2e/x.spec.js',
  ];
  expect(changedSpecs(files, (file) => file !== 'e2e/x.spec.js')).toEqual([
    'e2e/app.spec.js',
    'e2e/shn.spec.js',
  ]);
});

test('um nome fora do padrão é recusado, em vez de ficar sem repetição', () => {
  expect(() => changedSpecs(['e2e/a b.spec.js'], all)).toThrow('e2e/a b.spec.js');
  expect(() => changedSpecs(['e2e/tela/a.spec.js'], all)).toThrow('e2e/tela/a.spec.js');
  expect(() => changedSpecs(['e2e/-g.spec.js'], all)).toThrow('e2e/-g.spec.js');
});

test('aceita o nome curto, o do arquivo e o caminho, sem repetir', () => {
  expect(namedSpecs(['home', 'home.spec.js', 'e2e/app.spec.js'], all)).toEqual([
    'e2e/home.spec.js',
    'e2e/app.spec.js',
  ]);
  expect(() => namedSpecs(['nada'], () => false)).toThrow('e2e/nada.spec.js');
});

test('WebKit no computador e no celular, 5 vezes, com 2 testes por vez e sem nova tentativa', () => {
  expect(args('e2e/home.spec.js')).toEqual([
    'playwright',
    'test',
    'e2e/home.spec.js',
    '--project=webkit',
    '--project=webkit-celular',
    '--repeat-each=5',
    '--workers=2',
    '--retries=0',
    '--reporter=list,json',
    '--output=dist/e2e-repeat/home',
  ]);
});

test('--list escreve o JSON que a CI lê, sem rodar nada', () => {
  const { code, execute, text } = start(['--list'], { files: ['e2e/app.spec.js'] });
  expect([code, text]).toEqual([0, '["e2e/app.spec.js"]']);
  expect(execute).not.toHaveBeenCalled();
  expect(start(['--list']).text).toBe('[]');
});

test('sem arquivo alterado, termina bem e avisa quando só o apoio mudou', () => {
  expect(start([])).toMatchObject({ code: 0, text: expect.stringContaining('Nenhum') });
  const support = start([], { files: ['e2e/support.js'] });
  expect(support.code).toBe(0);
  expect(support.text).toContain('npm run test:e2e');
});

test('roda um arquivo por vez, continua depois da falha e reprova no fim', () => {
  const { code, execute, text } = start(['app', 'shn'], {
    reports: { 'e2e/app.spec.js': failed, 'e2e/shn.spec.js': passed },
  });
  expect(execute.mock.calls.map(([spec]) => spec)).toEqual(['e2e/app.spec.js', 'e2e/shn.spec.js']);
  expect(code).toBe(1);
  expect(text).toMatch(/FALHOU +e2e\/app\.spec\.js.*6 de 10.*dist\/e2e-repeat\/app/);
  expect(text).toMatch(/ok +e2e\/shn\.spec\.js.*10 de 10/);
});

test('saída com erro ou sem relatório também reprova', () => {
  expect(start(['app'], { reports: { 'e2e/app.spec.js': passed }, status: 1 }).code).toBe(1);
  const none = start(['app']);
  expect(none.code).toBe(1);
  expect(none.text).toContain('sem relatório');
});

test('um teste pulado aparece no resumo e não conta como aprovado', () => {
  const report = { stats: { expected: 0, unexpected: 0, flaky: 0, skipped: 6 } };
  const line = summary({ spec: 'e2e/service-worker.spec.js', status: 0, ms: 61_000, report });
  expect(line).toMatch(/^ok .*0 de 0.*6 pulados.*1,0 min/);
});

test('opção desconhecida é recusada', () => {
  expect(() => start(['--lista'])).toThrow('--lista');
});
