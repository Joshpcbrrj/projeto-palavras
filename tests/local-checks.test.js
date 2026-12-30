import { expect, test, vi } from 'vitest';
import {
  benchmark,
  validate,
  cases,
  changes,
  compare,
  matrix,
  quick,
  reminders,
  run,
} from '../scripts/local-checks.js';

test('inclui alterações rastreadas e arquivos novos, preservando espaços', () => {
  const read = vi
    .fn()
    .mockReturnValueOnce('abc\n')
    .mockReturnValueOnce('a b.js\0')
    .mockReturnValueOnce('novo.js\0');
  expect(changes(read)).toEqual(['a b.js', 'novo.js']);
  expect(read.mock.calls[1]).toContain('abc');
  expect(() => changes(() => '')).toThrow('Base Git');
  expect(() =>
    changes(() => {
      throw new Error('git');
    })
  ).toThrow('Base Git');
});

test('seleção parcial, documentação e fallback para exclusão ou configuração', () => {
  const execute = vi.fn();
  quick([], execute);
  expect(execute).not.toHaveBeenCalled();
  quick(['scripts/local-checks.js', 'README.md'], execute);
  expect(execute).toHaveBeenCalledWith('vitest', [
    'related',
    '--run',
    expect.stringContaining('scripts/local-checks.js'),
  ]);
  expect(execute).toHaveBeenCalledWith('npm', ['run', 'docs:check']);
  quick(['apagado.js'], execute);
  quick(['package-lock.json'], execute);
  expect(execute.mock.calls.slice(-2)).toEqual([
    ['npm', ['test']],
    ['npm', ['test']],
  ]);
});

test('avisa sobre telas, formatos e versão conforme arquivos', () => {
  expect(reminders([])).toEqual([]);
  expect(reminders(['js/pdf/render.js', 'e2e/app.spec.js']).join(' ')).toMatch(
    /axe.*test:e2e:changed.*epubcheck.*APP_FILES/
  );
});

test('propaga código, sinal e falta do executável', () => {
  const invoke = (result) => run('cmd', [], {}, () => result);
  expect(invoke({ status: 0 })).toBeGreaterThanOrEqual(0);
  expect(() => invoke({ status: 7 })).toThrow(expect.objectContaining({ status: 7 }));
  expect(() => invoke({ status: null })).toThrow(expect.objectContaining({ status: 1 }));
  expect(() => invoke({ error: new Error('ausente') })).toThrow('ausente');
  const execute = vi.fn();
  expect(() =>
    matrix(() => {
      throw new Error('Node ausente');
    }, execute)
  ).toThrow('Node ausente');
  expect(execute).not.toHaveBeenCalled();
});

test('tempos individuais do Vitest e de projetos Playwright aninhados', () => {
  expect(cases({ testResults: [{ assertionResults: [{ fullName: 'a', duration: 12 }] }] })).toEqual(
    [['a', 12]]
  );
  const spec = {
    file: 'a',
    title: 'b',
    tests: [{ projectName: 'webkit', results: [{ duration: 1 }, { duration: 3 }] }],
  };
  expect(cases({ suites: [{ specs: [], suites: [{ specs: [spec] }] }] }, true)).toEqual([
    ['webkit a b', 4],
  ]);
});

test('compara só medições compatíveis', () => {
  const current = { key: 'a', times: { vitest: 22 } };
  expect(compare(current)).toContain('Sem referência');
  expect(compare(current, { key: 'b' })).toContain('Sem referência');
  expect(compare(current, { key: 'a', times: { vitest: 25 } })).toBe('vitest -3 ms');
});

test('valida em sequência e interrompe no primeiro erro', () => {
  const execute = vi.fn();
  validate([22, 24], execute);
  expect(execute.mock.calls.filter(([cmd]) => cmd === 'npm')).toEqual([
    ['npm', ['run', 'check'], 22],
    ['npm', ['run', 'check'], 24],
    ['npm', ['run', 'docs:impact'], 24],
  ]);
  const fail = vi.fn(() => {
    throw new Error('falha');
  });
  expect(() => validate([22, 24], fail)).toThrow('falha');
  expect(fail).toHaveBeenCalledTimes(1);
});

test('benchmark recusa opções desconhecidas e para se a suíte falhar', () => {
  expect(() => benchmark(['--e2'])).toThrow('--e2e');
  const fail = vi.fn(() => {
    throw new Error('suíte falhou');
  });
  expect(() => benchmark(['--e2e'], fail)).toThrow('suíte falhou');
  expect(fail).toHaveBeenCalledTimes(1);
});
