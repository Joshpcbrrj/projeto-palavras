// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs';
import { posix } from 'node:path';
import { parse } from 'espree';
import { expect, test } from 'vitest';
import { hasPendingChanges, markSaved } from '../js/study/manage-download.js';
import { downloadManagedNotebook } from '../js/application/manage-download.js';

const domain = 'study/manage-download.js';
const application = 'application/manage-download.js';
const actions = 'screens/manage/actions.js';
const allowed = new Map([
  [domain, []],
  [
    application,
    [domain, 'study/manage-session.js', 'study/notebook-name.js', 'study/notebook-file-types.js'],
  ],
]);

function dependencies(file, source) {
  const tree = parse(source, { ecmaVersion: 'latest', sourceType: 'module' });
  const paths = [];
  function walk(node) {
    if (!node || typeof node !== 'object') return;
    if (
      [
        'ImportDeclaration',
        'ExportAllDeclaration',
        'ExportNamedDeclaration',
        'ImportExpression',
      ].includes(node.type) &&
      node.source
    ) {
      const path = node.source.value;
      if (!path && allowed.has(file)) throw new Error('Importação variável em ' + file);
      if (path) paths.push(path.startsWith('.') ? posix.join(posix.dirname(file), path) : path);
    }
    Object.values(node).forEach(walk);
  }
  walk(tree);
  return paths;
}

function verify(entry, read) {
  const done = new Set();
  const active = new Set();
  function visit(file) {
    if (active.has(file)) throw new Error('Ciclo: ' + [...active, file].join(' → '));
    if (done.has(file)) return;
    active.add(file);
    for (const dep of dependencies(file, read(file))) {
      if (
        (allowed.has(file) && !allowed.get(file).includes(dep)) ||
        (file === actions && ['services/notebook-files.js', 'ui/notebookDownload.js'].includes(dep))
      ) {
        throw new Error('Dependência proibida: ' + file + ' → ' + dep);
      }
      if (dep.endsWith('.js') && !dep.includes('://')) visit(dep);
    }
    active.delete(file);
    done.add(file);
  }
  visit(entry);
  return done;
}

test('Gerenciar respeita as fronteiras e não introduz ciclos', () => {
  const files = verify(actions, (file) => readFileSync('js/' + file, 'utf8'));
  expect(files.has(application)).toBe(true);
  expect(files.has(domain)).toBe(true);
});

test('rejeita dependências externas ao domínio, inclusive reexportação e carga dinâmica', () => {
  for (const source of [
    "export * from '../ui/toast.js'",
    "import('../contracts/package.js')",
    "import 'node:fs'",
  ]) {
    expect(() => verify(domain, () => source)).toThrow('Dependência proibida');
  }
  expect(() => verify(application, () => "import '../core/dom.js'")).toThrow(
    'Dependência proibida'
  );
  expect(() => verify(actions, () => "import '../../services/notebook-files.js'")).toThrow(
    'Dependência proibida'
  );
});

test('rejeita um ciclo indireto', () => {
  const sources = { 'a.js': "import './b.js'", 'b.js': "export * from './a.js'" };
  expect(() => verify('a.js', (file) => sources[file])).toThrow('Ciclo: a.js → b.js → a.js');
});

test('domínio sem DOM conserva a sessão original', () => {
  expect(typeof document).toBe('undefined');
  const session = { history: { current: {} }, saved: null };
  expect(hasPendingChanges(markSaved(session))).toBe(false);
  expect(hasPendingChanges(session)).toBe(true);
});

test.each([
  ['shn', true],
  ['json', true],
  ['zip', true],
  ['pdf', false],
  ['epub', false],
])('baixar o %s guarda as alterações: %s', async (file, saves) => {
  const session = { created: true, history: { current: { titulo: 'Teste' } }, origin: {} };
  const saved = await downloadManagedNotebook(
    { session, file, openedName: 'teste' },
    { prepare: (value) => value, send: async () => true, isCurrent: () => true }
  );
  expect(Boolean(saved)).toBe(saves);
});

test('uma entrega lenta perde validade mesmo se o adaptador devolver sucesso', async () => {
  const book = { titulo: 'Teste' };
  const session = { created: true, history: { current: book }, origin: book };
  let active = true;
  const pending = downloadManagedNotebook(
    { session, file: 'json', openedName: 'teste' },
    { prepare: (value) => value, send: async () => true, isCurrent: () => active }
  );
  active = false;
  expect(await pending).toBeNull();
});

test('domínio, contratos e leitura comum independem dos adaptadores de saída', () => {
  for (const area of ['study', 'contracts', 'files', 'pdf', 'epub']) {
    for (const name of readdirSync('js/' + area, { recursive: true })) {
      if (!name.endsWith('.js')) continue;
      const file = area + '/' + name.replaceAll('\\', '/');
      const deps = dependencies(file, readFileSync('js/' + file, 'utf8'));
      for (const dep of deps) {
        const target = dep.split('/')[0];
        if (target === 'pdf' || target === 'epub') expect(area, file + ' → ' + dep).toBe(target);
        if (area === 'contracts')
          expect(['config.js', 'contracts', 'core', 'text']).toContain(target);
      }
    }
  }
});
