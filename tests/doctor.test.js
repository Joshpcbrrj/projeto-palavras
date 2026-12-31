import { expect, test, vi } from 'vitest';
import { join } from 'node:path';
import { cli, diagnose } from '../scripts/doctor.js';

function fixture(overrides = {}) {
  const root = process.cwd();
  const files = {
    '.nvmrc': '24',
    'package.json': JSON.stringify({ devDependencies: { demo: '^1' } }),
    'package-lock.json': JSON.stringify({
      packages: {
        '': { devDependencies: { demo: '^1' } },
        'node_modules/demo': { version: '1.0.0' },
      },
    }),
    'node_modules/demo/package.json': '{"version":"1.0.0"}',
    'scripts/epubcheck.js': "const VERSION = '5.4.0';",
    'CLAUDE.md': 'igual',
    'AGENTS.md': 'igual',
  };
  const read = vi.fn((path) => files[path.slice(root.length + 1)] ?? null);
  const run = vi.fn((cmd, args) => {
    if (cmd === 'gh') return 'abc';
    if (args.includes('--version')) return 'tool 22.1.0';
    if (args.includes('status')) return '';
    if (args[0] === 'branch') return 'private-branch';
    if (args.includes('--git-path')) return '.husky/_/pre-commit';
    return 'abc';
  });
  const home = '/home/private';
  const system = {
    root,
    home,
    env: {
      WSL_DISTRO_NAME: 'Ubuntu',
      PLAYWRIGHT_BROWSERS_PATH: join(home, '.local/share/ms-playwright'),
      GH_TOKEN: 'secret-token',
    },
    platform: 'linux',
    kernel: 'microsoft-standard-WSL2',
    node: '/bin/node',
    nodeVersion: '24.1.0',
    file: vi.fn(() => true),
    read,
    run,
    locate: (name) => '/bin/' + name,
    browsers: () => ['chromium', 'firefox', 'webkit'].map((n) => [n, '/bin/' + n]),
    ...overrides,
  };
  return { system, files, inspect: (full) => diagnose(full, system) };
}
const states = (report) => Object.fromEntries(report.checks.map((c) => [c.id, c.status]));

test('diagnóstico local só lê o ambiente e não consulta o GitHub', () => {
  const { system, inspect } = fixture();
  const result = inspect(false);
  expect(result.code).toBe(0);
  expect(result.checks.every((c) => c.status === 'ok')).toBe(true);
  expect(system.run.mock.calls.map(([, args]) => args[0])).toEqual([
    '--version',
    '--version',
    '--version',
    '-XX:-UsePerfData',
    'branch',
    '-c',
    'rev-parse',
    'rev-parse',
    'rev-parse',
  ]);
  expect(system.file).toHaveBeenCalledWith(
    join(system.home, '.local/share/epubcheck/5.4.0/epubcheck-5.4.0/epubcheck.jar')
  );
  expect(cli([], inspect).output).toContain('private-branch');
});

test('JSON não registra branch, caminhos, tokens ou erros de subprocessos', () => {
  const { inspect, system } = fixture();
  const { output } = cli(['--full', '--json'], inspect);
  expect(system.run).toHaveBeenCalledWith('gh', expect.arrayContaining(['api']));
  expect(output).not.toMatch(/private|secret-token|abc/);
  expect(states(JSON.parse(output)).github).toBe('ok');
  expect(
    cli(['--json'], () => {
      throw Error('secret-token');
    }).output
  ).not.toContain('secret-token');
  expect(cli(['--outro'], inspect).code).toBe(2);
});

test('ausência de ferramentas essenciais falha sem tentar executar comandos', () => {
  const { inspect, system } = fixture({
    locate: () => undefined,
    browsers: () => [],
    file: () => false,
  });
  const report = inspect(true);
  expect(system.run).not.toHaveBeenCalled();
  expect(report.code).toBe(1);
  expect(states(report)).toMatchObject({
    git: 'falha',
    npm: 'falha',
    gh: 'aviso',
    github: 'aviso',
    hook: 'falha',
    java: 'aviso',
    epubcheck: 'aviso',
    chromium: 'aviso',
    firefox: 'aviso',
    webkit: 'aviso',
  });
  expect(
    report.checks.filter((c) => ['aviso', 'falha'].includes(c.status)).every((c) => c.fix)
  ).toBe(true);
});

test('detecta Windows no WSL, clone montado e instalação persistente não configurada', () => {
  const { inspect } = fixture({
    root: '/mnt/c/projeto',
    env: {},
    node: '/mnt/c/node.exe',
    locate: (name) => '/mnt/c/' + name,
  });
  expect(states(inspect(false))).toMatchObject({
    node: 'falha',
    npm: 'falha',
    git: 'falha',
    clone: 'aviso',
    PLAYWRIGHT_BROWSERS_PATH: 'aviso',
  });
});

test('fora do WSL usa o cache local do EPUBCheck e ignora regras exclusivas', () => {
  const { inspect, system } = fixture({ kernel: 'linux', env: {}, nodeVersion: '26.0.0' });
  const result = inspect(false);
  expect(result.code).toBe(0);
  expect(states(result)).toMatchObject({ PLAYWRIGHT_BROWSERS_PATH: 'n/a', node: 'ok' });
  expect(system.file).toHaveBeenCalledWith(
    join(system.root, 'node_modules/.cache/epubcheck/5.4.0/epubcheck-5.4.0/epubcheck.jar')
  );
});

test('instruções divergentes, Node antigo, dependências ausentes e hook desativado', () => {
  const { files, inspect } = fixture({ nodeVersion: '22.24.0', env: { HUSKY: '0' } });
  files['AGENTS.md'] = 'outra';
  delete files['node_modules/demo/package.json'];
  expect(states(inspect(false))).toMatchObject({
    node: 'falha',
    instrucoes: 'falha',
    dependencias: 'falha',
    hook: 'falha',
  });
  expect(cli([], inspect).code).toBe(1);
});

test('avisos de Git, NVM e ferramentas opcionais não bloqueiam o uso', () => {
  const { system, inspect } = fixture({ file: (path) => !path.endsWith('nvm.sh') });
  const run = system.run;
  system.run = (cmd, args) =>
    args.includes('status')
      ? 'arquivo privado'
      : args.includes('refs/heads/main')
        ? 'outro'
        : cmd === 'gh'
          ? null
          : run(cmd, args);
  const report = inspect(true);
  expect(report.code).toBe(0);
  expect(states(report)).toMatchObject({
    alteracoes: 'aviso',
    main: 'aviso',
    github: 'aviso',
    nvm: 'aviso',
  });
});

test('não confunde a referência local ausente com a main remota atualizada', () => {
  const { system, inspect } = fixture();
  const run = system.run;
  system.run = (cmd, args) => (args.includes('refs/remotes/origin/main') ? null : run(cmd, args));
  expect(states(inspect(true))).toMatchObject({ main: 'aviso', github: 'aviso' });
});

test('a falta de permissão para executar o hook é falha mesmo com Husky instalado', () => {
  const { inspect } = fixture({
    file: (path) => !path.endsWith(join('.husky', '_', 'pre-commit')),
  });
  expect(states(inspect(false)).hook).toBe('falha');
});

test('lockfile incompatível, npm do Windows e Java antigo são identificados', () => {
  const { system, files, inspect } = fixture();
  system.env.npm_execpath = '/mnt/c/npm.cmd';
  const run = system.run;
  system.run = (cmd, args) => (cmd === '/bin/java' ? 'openjdk 1.8.0' : run(cmd, args));
  files['package-lock.json'] = '{}';
  expect(states(inspect(false))).toMatchObject({
    dependencias: 'falha',
    npm: 'falha',
    java: 'aviso',
  });
});
