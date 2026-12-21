import { readFileSync } from 'node:fs';

import { describe, expect, test } from 'vitest';

import {
  baseProblems,
  bump,
  consistencyProblems,
  describeEdits,
  planBump,
  publishedFiles,
  readVersions,
  run,
  stepType,
  suggestBump,
  unreleasedSection,
} from '../scripts/version.js';

const UNRELEASED_ENTRY = '### Corrigido\n\n- Uma correção.\n';

/** Um projeto sintético na versão dada, com o que cada arquivo tem de verdade. */
function project(version = '3.49.1', { unreleased = UNRELEASED_ENTRY } = {}) {
  return {
    'package.json': `{\n  "name": "aprendendo-palavras",\n  "version": "${version}",\n  "devDependencies": {\n    "vite": "^8.4.0"\n  }\n}\n`,
    'package-lock.json': `{\n  "name": "aprendendo-palavras",\n  "version": "${version}",\n  "lockfileVersion": 3,\n  "packages": {\n    "": {\n      "name": "aprendendo-palavras",\n      "version": "${version}",\n      "license": "MIT"\n    },\n    "node_modules/vite": {\n      "version": "8.4.0"\n    }\n  }\n}\n`,
    'js/config.js': `export const APP = {\n  nome: 'Aprendendo Palavras',\n  versao: '${version}',\n};\n`,
    'sw.js': `const VERSION = 'v${version}';\nconst APP_FILES = [\n  './',\n  './index.html',\n  './js/main.js',\n  './css/base/reset.css',\n];\n`,
    'CHANGELOG.md': `# Changelog\n\n## [Não lançado]\n\n${unreleased}\n## [${version}] - 2026-12-20\n\n### Corrigido\n\n- Antes.\n`,
  };
}

/** O ambiente do comando com disco em memória e um git simulado. */
function environment(files, { base = null, changed = [], untracked = [], branch = 'x' } = {}) {
  const out = [];
  const err = [];
  const disk = { ...files };
  const baseFiles = base ? project(base) : null;
  return {
    disk,
    out,
    err,
    env: {
      read: (file) => disk[file],
      write: (file, text) => {
        disk[file] = text;
      },
      git: (command, ...args) => {
        if (command === 'show') {
          if (!baseFiles) throw new Error('unknown revision');
          return baseFiles[args[0].split(':')[1]];
        }
        if (command === 'merge-base') return 'abc123\n';
        if (command === 'diff') return changed.join('\n');
        if (command === 'ls-files') return untracked.join('\n');
        if (command === 'rev-parse') return `${branch}\n`;
        throw new Error(command);
      },
      today: () => '2026-12-21',
      log: (line) => out.push(line),
      error: (line) => err.push(line),
    },
  };
}

const read = (files) => (file) => files[file];

describe('versão nos cinco lugares', () => {
  test('lê o package.json, as duas linhas do lockfile, o config, o sw e o CHANGELOG', () => {
    expect(readVersions(read(project()))).toEqual({
      'package.json': '3.49.1',
      'package-lock.json': ['3.49.1', '3.49.1'],
      'js/config.js': '3.49.1',
      'sw.js': '3.49.1',
      'CHANGELOG.md': '3.49.1',
    });
  });

  test('o projeto de verdade está igual nos cinco lugares e no CHANGELOG', () => {
    const real = (file) => readFileSync(file, 'utf8');
    expect(consistencyProblems(readVersions(real), real('CHANGELOG.md'))).toEqual([]);
  });

  test('a versão de uma dependência no lockfile não conta como a do projeto', () => {
    expect(readVersions(read(project()))['package-lock.json']).not.toContain('8.4.0');
  });

  test('tudo igual: nenhum problema', () => {
    const files = project();
    expect(consistencyProblems(readVersions(read(files)), files['CHANGELOG.md'])).toEqual([]);
  });

  test('cada lugar divergente aparece com o arquivo, a regra e o que fazer', () => {
    const files = project();
    files['js/config.js'] = files['js/config.js'].replace('3.49.1', '3.49.0');
    files['sw.js'] = files['sw.js'].replace('3.49.1', '3.50.0');
    files['package-lock.json'] = files['package-lock.json'].replace('3.49.1', '3.48.0');
    files['CHANGELOG.md'] = files['CHANGELOG.md'].replace('## [3.49.1]', '## [3.49.0]');
    const problems = consistencyProblems(readVersions(read(files)), files['CHANGELOG.md']);
    expect(problems.map((p) => `${p.file} ${p.rule}`)).toEqual([
      'package-lock.json lockfile',
      'js/config.js version',
      'sw.js version',
      'CHANGELOG.md changelog',
    ]);
    expect(problems[1].message).toBe('APP.versao é 3.49.0, esperada 3.49.1 (a do package.json)');
    expect(problems[3].message).toContain('"## [3.49.1] - AAAA-MM-DD"');
  });

  test('lockfile com uma linha só da versão do projeto', () => {
    const files = project();
    files['package-lock.json'] = files['package-lock.json'].replace(
      /("": \{\n\s*)"name": "aprendendo-palavras",\n/,
      '$1'
    );
    const problems = consistencyProblems(readVersions(read(files)), files['CHANGELOG.md']);
    expect(problems).toEqual([
      expect.objectContaining({
        rule: 'lockfile',
        message: expect.stringContaining('achadas 1'),
      }),
    ]);
  });

  test('package.json sem versão válida para a conferência no primeiro problema', () => {
    const files = project('3.49');
    expect(consistencyProblems(readVersions(read(files)), files['CHANGELOG.md'])).toEqual([
      expect.objectContaining({ file: 'package.json', rule: 'version' }),
    ]);
    const missing = { ...project(), 'package.json': '{}' };
    expect(consistencyProblems(readVersions(read(missing)), missing['CHANGELOG.md'])).toEqual([
      expect.objectContaining({ message: expect.stringContaining('(nenhuma)') }),
    ]);
  });

  test('CHANGELOG sem "Não lançado" e sem seção da versão', () => {
    const files = { ...project(), 'CHANGELOG.md': '# Changelog\n', 'sw.js': '' };
    const problems = consistencyProblems(readVersions(read(files)), files['CHANGELOG.md']);
    expect(problems.map((p) => p.message)).toEqual([
      'VERSION é ausente, esperada 3.49.1 (a do package.json)',
      'falta a seção "## [Não lançado]" no topo',
      expect.stringContaining('a primeira versão lançada é ausente'),
    ]);
  });
});

describe('subidas', () => {
  test('correção, funcionalidade e incompatível', () => {
    expect(bump('3.49.1', 'patch')).toBe('3.49.2');
    expect(bump('3.49.1', 'minor')).toBe('3.50.0');
    expect(bump('3.49.1', 'major')).toBe('4.0.0');
  });

  test('só um passo conta como subida', () => {
    expect(stepType('3.49.1', '3.50.0')).toBe('minor');
    expect(stepType('3.49.1', '4.0.0')).toBe('major');
    expect(stepType('3.49.1', '3.49.2')).toBe('patch');
    expect(stepType('3.49.1', '3.51.0')).toBeNull();
    expect(stepType('3.49.1', '3.50.1')).toBeNull();
  });

  test('a branch só sugere', () => {
    expect(suggestBump('feat/x')).toBe('minor');
    expect(suggestBump('fix/x')).toBe('patch');
    expect(suggestBump('docs/x')).toBeNull();
  });

  test('"Não lançado" com e sem entradas, com CRLF', () => {
    expect(unreleasedSection(project()['CHANGELOG.md']).trim()).toBe(UNRELEASED_ENTRY.trim());
    expect(unreleasedSection(project('3.49.1', { unreleased: '' })['CHANGELOG.md']).trim()).toBe(
      ''
    );
    expect(unreleasedSection('# C\r\n\r\n## [Não lançado]\r\n\r\n- a\r\n').trim()).toBe('- a');
    expect(unreleasedSection('# C\n')).toBeNull();
  });
});

describe('arquivos publicados (Decisão 62)', () => {
  test('index.html, manifest.json, sw.js e o APP_FILES', () => {
    expect([...publishedFiles(project()['sw.js'])].sort()).toEqual([
      'css/base/reset.css',
      'index.html',
      'js/main.js',
      'manifest.json',
      'sw.js',
    ]);
    expect([...publishedFiles('')]).toEqual(['index.html', 'manifest.json', 'sw.js']);
  });
});

describe('a branch contra a base', () => {
  const published = publishedFiles(project()['sw.js']);
  const check = (current, changed, changelog = project(current)['CHANGELOG.md'], branch) =>
    baseProblems({
      base: '3.49.1',
      current,
      changed,
      published,
      changelog,
      baseRef: 'origin/main',
      branch,
    });
  const released = (version) => project(version, { unreleased: '' })['CHANGELOG.md'];

  test('correção: arquivo publicado e subida do terceiro número', () => {
    expect(check('3.49.2', ['js/main.js', 'CHANGELOG.md'], released('3.49.2'))).toEqual([]);
  });

  test('funcionalidade e incompatível também passam com um passo', () => {
    expect(check('3.50.0', ['index.html', 'CHANGELOG.md'], released('3.50.0'))).toEqual([]);
    expect(check('4.0.0', ['sw.js', 'CHANGELOG.md'], released('4.0.0'))).toEqual([]);
  });

  test('arquivo publicado sem subida pede a versão, com a dica da branch', () => {
    const problems = check(
      '3.49.1',
      ['js/main.js', 'css/base/reset.css', 'index.html', 'sw.js', 'CHANGELOG.md'],
      released('3.49.1'),
      'feat/x'
    );
    expect(problems).toEqual([
      expect.objectContaining({
        rule: 'bump',
        message: expect.stringMatching(
          /js\/main\.js, css\/base\/reset\.css, index\.html….*version:plan -- minor/
        ),
      }),
    ]);
  });

  test('pulo de versão reprova e diz as três opções', () => {
    const problems = check('3.51.0', ['js/main.js', 'CHANGELOG.md'], released('3.51.0'));
    expect(problems[0].message).toContain('use 3.49.2, 3.50.0 ou 4.0.0');
  });

  test('versão menor que a da base: a branch está atrás', () => {
    expect(check('3.49.0', ['docs/a.md'])).toEqual([
      expect.objectContaining({ rule: 'base', message: expect.stringContaining('atualize') }),
    ]);
  });

  test('PR do app com "Não lançado" ainda cheio', () => {
    const problems = check('3.49.2', ['js/main.js', 'CHANGELOG.md']);
    expect(problems).toEqual([
      expect.objectContaining({ rule: 'changelog', message: expect.stringContaining('move') }),
    ]);
  });

  test('documentação isolada: mesma versão e entrada em "Não lançado"', () => {
    expect(check('3.49.1', ['docs/a.md', 'scripts/x.js', 'CHANGELOG.md'])).toEqual([]);
  });

  test('documentação isolada com versão subida reprova', () => {
    expect(check('3.49.2', ['docs/a.md', 'CHANGELOG.md'])).toEqual([
      expect.objectContaining({ rule: 'docs-only' }),
    ]);
  });

  test('mudança sem CHANGELOG reprova; sem mudança, nada a conferir', () => {
    expect(check('3.49.1', ['docs/a.md'])).toEqual([
      expect.objectContaining({ rule: 'changelog', message: expect.stringContaining('Não') }),
    ]);
    expect(check('3.49.2', ['js/main.js'], released('3.49.2'))).toEqual([
      expect.objectContaining({ message: expect.stringContaining('versão nova') }),
    ]);
    expect(check('3.49.1', [])).toEqual([]);
  });
});

describe('simulação e aplicação', () => {
  test('a simulação troca só os números e põe a seção da versão sob "Não lançado"', () => {
    const edits = planBump(read(project()), '3.50.0', '2026-12-21');
    const after = Object.fromEntries([...edits].map(([file, { after }]) => [file, after]));
    expect(readVersions(read(after))).toEqual({
      'package.json': '3.50.0',
      'package-lock.json': ['3.50.0', '3.50.0'],
      'js/config.js': '3.50.0',
      'sw.js': '3.50.0',
      'CHANGELOG.md': '3.50.0',
    });
    expect(after['package-lock.json']).toContain('"version": "8.4.0"');
    expect(after['CHANGELOG.md']).toContain(
      '## [Não lançado]\n\n## [3.50.0] - 2026-12-21\n\n### Corrigido\n\n- Uma correção.'
    );
    expect(unreleasedSection(after['CHANGELOG.md']).trim()).toBe('');
  });

  test('a diferença mostra arquivo, linha e as linhas trocadas', () => {
    const edits = planBump(read(project()), '3.49.2', '2026-12-21');
    const lines = describeEdits(edits);
    expect(lines.slice(0, 3)).toEqual([
      'package.json:3',
      '-   "version": "3.49.1",',
      '+   "version": "3.49.2",',
    ]);
    expect(lines).toContain('CHANGELOG.md:5');
    expect(lines).toContain('+ ## [3.49.2] - 2026-12-21');
    expect(lines.filter((line) => line.startsWith('package-lock.json:'))).toEqual([
      'package-lock.json:3',
      'package-lock.json:8',
    ]);
  });

  test('arquivo sem mudança não aparece', () => {
    expect(describeEdits(new Map([['a', { before: 'x\n', after: 'x\n' }]]))).toEqual([]);
  });
});

describe('comandos', () => {
  test('check: tudo igual e branch de documentação', () => {
    const { env, out, err } = environment(project(), {
      base: '3.49.1',
      changed: ['docs/a.md', 'CHANGELOG.md'],
      untracked: ['docs/b.md'],
      branch: 'docs/x',
    });
    expect(run(['check'], env)).toBe(0);
    expect(err).toEqual([]);
    expect(out).toEqual(['version: 3.49.1 igual nos cinco lugares e no CHANGELOG.']);
  });

  test('check sem a base (CI rasa): avisa e confere só os cinco lugares', () => {
    const { env, out } = environment(project());
    expect(run(['check'], env)).toBe(0);
    expect(out[0]).toContain('sem a origin/main');
  });

  test('check com --base confere contra a release', () => {
    const { env, out } = environment(project(), { base: '3.49.1' });
    expect(run(['check', '--base', 'origin/release/4.0.0'], env)).toBe(0);
    expect(out).toHaveLength(1);
  });

  test('check reprova com uma linha legível por problema', () => {
    const files = project();
    files['sw.js'] = files['sw.js'].replace('v3.49.1', 'v3.49.0');
    const { env, err } = environment(files, { base: '3.49.1' });
    expect(run(['check'], env)).toBe(1);
    expect(err).toEqual([
      'sw.js [version] — VERSION é 3.49.0, esperada 3.49.1 (a do package.json)',
      'version: 1 problema(s).',
    ]);
  });

  test('check reprova o arquivo publicado sem subida', () => {
    const { env, err } = environment(project(), {
      base: '3.49.1',
      changed: ['js/main.js', 'CHANGELOG.md'],
      branch: 'fix/x',
    });
    expect(run(['check'], env)).toBe(1);
    expect(err[0]).toContain('npm run version:plan -- patch');
  });

  test('comando desconhecido mostra o uso', () => {
    const { env, err } = environment(project());
    expect(run(['bump'], env)).toBe(1);
    expect(err[0]).toMatch(/^uso:/);
  });

  test('plan sem tipo pede a subida e sugere pela branch', () => {
    const { env, err } = environment(project(), { base: '3.49.1', branch: 'feat/x' });
    expect(run(['plan'], env)).toBe(1);
    expect(err[0]).toContain('pela branch, minor');
    const plain = environment(project(), { base: '3.49.1', branch: 'chore/x' });
    expect(run(['plan'], plain.env)).toBe(1);
    expect(plain.err[0]).not.toContain('pela branch');
  });

  test('plan mostra a diferença e não grava', () => {
    const files = project();
    const { env, out, disk } = environment(files, { base: '3.49.1' });
    expect(run(['plan', 'minor'], env)).toBe(0);
    expect(out).toContain('+   "version": "3.50.0",');
    expect(out.at(-1)).toBe('version: 3.49.1 → 3.50.0 (minor), simulação; nada foi gravado.');
    expect(disk).toEqual(files);
  });

  test('apply grava os cinco arquivos e preserva as edições locais', () => {
    const files = project();
    files['sw.js'] = files['sw.js'].replace("'./js/main.js',", "'./js/main.js',\n  './js/new.js',");
    files['CHANGELOG.md'] = files['CHANGELOG.md'].replace(
      '- Uma correção.',
      '- Uma correção.\n- Edição ainda sem commit.'
    );
    const { env, out, disk } = environment(files, { base: '3.49.1' });
    expect(run(['apply', 'patch'], env)).toBe(0);
    expect(readVersions((file) => disk[file])).toEqual({
      'package.json': '3.49.2',
      'package-lock.json': ['3.49.2', '3.49.2'],
      'js/config.js': '3.49.2',
      'sw.js': '3.49.2',
      'CHANGELOG.md': '3.49.2',
    });
    expect(disk['sw.js']).toContain("'./js/new.js'");
    expect(disk['CHANGELOG.md']).toContain('- Edição ainda sem commit.');
    expect(out.at(-1)).toContain('nenhum commit, tag ou push foi feito');
  });

  test('apply duas vezes não sobe de novo', () => {
    const { env, err, disk } = environment(project(), { base: '3.49.1' });
    expect(run(['apply', 'major'], env)).toBe(0);
    expect(disk['package.json']).toContain('"4.0.0"');
    expect(run(['apply', 'major'], env)).toBe(1);
    expect(err[0]).toContain('já subiu de 3.49.1 para 4.0.0');
    expect(disk['package.json']).toContain('"4.0.0"');
  });

  test('apply recusa lugares divergentes e "Não lançado" vazio, sem gravar', () => {
    const files = project();
    files['js/config.js'] = files['js/config.js'].replace('3.49.1', '3.49.0');
    const divergent = environment(files, { base: '3.49.1' });
    expect(run(['apply', 'patch'], divergent.env)).toBe(1);
    expect(divergent.err.at(-1)).toContain('nada foi gravado');
    expect(divergent.disk).toEqual(files);

    const empty = environment(project('3.49.1', { unreleased: '' }), { base: '3.49.1' });
    expect(run(['apply', 'patch'], empty.env)).toBe(1);
    expect(empty.err[0]).toContain('"Não lançado" está vazio');
  });

  test('apply sem a base ainda sobe, com o aviso; o tipo depois de --base não conta', () => {
    const { env, out, disk } = environment(project());
    expect(run(['apply', '--base', 'patch', 'minor'], env)).toBe(0);
    expect(out[0]).toContain('sem a patch');
    expect(disk['package.json']).toContain('"3.50.0"');
  });
});
