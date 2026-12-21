/**
 * Versão do app (Estabilização 13e, Decisão 62).
 *
 * A versão fica em cinco lugares: `package.json`, as duas linhas do projeto no
 * `package-lock.json`, `APP.versao` em `js/config.js` e `VERSION` no `sw.js`; o CHANGELOG
 * tem a seção dela no topo, logo depois de "Não lançado".
 *
 *   npm run version:check                  confere os cinco lugares e o CHANGELOG; com a
 *                                          `origin/main`, também se a branch subiu a versão
 *                                          quando um arquivo publicado mudou (e só então)
 *   npm run version:plan -- patch|minor|major   mostra o que mudaria, sem gravar
 *   npm run version:apply -- patch|minor|major  troca só os números e move "Não lançado"
 *
 * `--base <ref>` troca a `origin/main` (por exemplo, `origin/release/4.0.0` nos Prompts 32 e
 * 33). Nenhum comando faz commit, tag, push ou publicação. Sem a base (clone raso da CI),
 * a comparação é pulada com um aviso.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const UNRELEASED = 'Não lançado';
export const BUMPS = ['patch', 'minor', 'major'];

const PACKAGE = /^ {2}"version": "([^"]+)"/m;
const LOCK = /("name": "aprendendo-palavras",\s*\n\s*"version": ")([^"]+)(")/g;
const CONFIG = /versao: '([^']+)'/;
const SW = /const VERSION = 'v([^']+)'/;
const RELEASED = /^## \[(\d+\.\d+\.\d+)\]/m;
const SEMVER = /^(\d+)\.(\d+)\.(\d+)$/;

/**
 * Os números da versão em cada lugar (null quando o padrão não aparece).
 * @param {(file: string) => string} read
 */
export function readVersions(read) {
  const lock = [...read('package-lock.json').matchAll(LOCK)].map((match) => match[2]);
  return {
    'package.json': PACKAGE.exec(read('package.json'))?.[1] ?? null,
    'package-lock.json': lock,
    'js/config.js': CONFIG.exec(read('js/config.js'))?.[1] ?? null,
    'sw.js': SW.exec(read('sw.js'))?.[1] ?? null,
    'CHANGELOG.md': RELEASED.exec(read('CHANGELOG.md'))?.[1] ?? null,
  };
}

/**
 * O texto da seção "Não lançado" do CHANGELOG, sem o título (null se ela faltar).
 * @param {string} changelog
 */
export function unreleasedSection(changelog) {
  const match = /^## \[Não lançado\]\s*$([\s\S]*?)(?=^## \[|(?![\s\S]))/m.exec(
    changelog.replace(/\r\n/g, '\n')
  );
  return match ? match[1] : null;
}

/**
 * Os cinco lugares e o CHANGELOG dizem a mesma versão.
 * @param {ReturnType<typeof readVersions>} versions
 * @param {string} changelog
 * @returns {{ file: string, rule: string, message: string }[]}
 */
export function consistencyProblems(versions, changelog) {
  const problems = [];
  const version = versions['package.json'];
  if (!version || !SEMVER.test(version)) {
    return [
      {
        file: 'package.json',
        rule: 'version',
        message: `"version" ausente ou fora do formato X.Y.Z (${version ?? 'nenhuma'})`,
      },
    ];
  }
  const lock = versions['package-lock.json'];
  if (lock.length !== 2) {
    problems.push({
      file: 'package-lock.json',
      rule: 'lockfile',
      message: `esperadas 2 linhas da versão do projeto, achadas ${lock.length}: rode npm install para refazer o lockfile`,
    });
  }
  lock
    .filter((found) => found !== version)
    .forEach((found) =>
      problems.push({
        file: 'package-lock.json',
        rule: 'lockfile',
        message: `versão ${found}, esperada ${version} (as duas linhas do projeto)`,
      })
    );
  const places = [
    ['js/config.js', 'APP.versao'],
    ['sw.js', 'VERSION'],
  ];
  for (const [file, name] of places) {
    if (versions[file] !== version) {
      problems.push({
        file,
        rule: 'version',
        message: `${name} é ${versions[file] ?? 'ausente'}, esperada ${version} (a do package.json)`,
      });
    }
  }
  if (unreleasedSection(changelog) === null) {
    problems.push({
      file: 'CHANGELOG.md',
      rule: 'changelog',
      message: `falta a seção "## [${UNRELEASED}]" no topo`,
    });
  }
  if (versions['CHANGELOG.md'] !== version) {
    problems.push({
      file: 'CHANGELOG.md',
      rule: 'changelog',
      message: `a primeira versão lançada é ${versions['CHANGELOG.md'] ?? 'ausente'}, esperada ${version}: a seção "## [${version}] - AAAA-MM-DD" vem logo depois de "${UNRELEASED}"`,
    });
  }
  return problems;
}

/**
 * A versão seguinte.
 * @param {string} version
 * @param {'patch'|'minor'|'major'} type
 */
export function bump(version, type) {
  const [, major, minor, patch] = SEMVER.exec(version).map(Number);
  if (type === 'major') return `${major + 1}.0.0`;
  if (type === 'minor') return `${major}.${minor + 1}.0`;
  return `${major}.${minor}.${patch + 1}`;
}

/** Que subida leva `from` a `to`, ou null se não for um passo só. */
export function stepType(from, to) {
  return BUMPS.find((type) => bump(from, type) === to) ?? null;
}

function compare(a, b) {
  const pa = a.split('.').map(Number);
  const pb = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) if (pa[i] !== pb[i]) return pa[i] - pb[i];
  return 0;
}

/**
 * Os arquivos publicados do app: `index.html`, `manifest.json`, `sw.js` e a lista
 * `APP_FILES` do `sw.js` (Decisão 62).
 * @param {string} sw
 */
export function publishedFiles(sw) {
  const list = /const APP_FILES = \[([\s\S]*?)\];/.exec(sw)?.[1] ?? '';
  const files = [...list.matchAll(/'\.\/([^']+)'/g)].map((match) => match[1]);
  return new Set(['index.html', 'manifest.json', 'sw.js', ...files]);
}

/** A subida sugerida pelo prefixo da branch, só como dica. */
export function suggestBump(branch) {
  if (/^feat\//.test(branch)) return 'minor';
  if (/^fix\//.test(branch)) return 'patch';
  return null;
}

/**
 * A branch contra a base: arquivo publicado alterado pede uma subida de um passo; sem ele,
 * a versão fica igual à da base e a entrada vai em "Não lançado".
 * @param {{ base: string, current: string, changed: string[], published: Set<string>,
 *   changelog: string, baseRef: string, branch?: string }} options
 */
export function baseProblems({ base, current, changed, published, changelog, baseRef, branch }) {
  const problems = [];
  const app = changed.filter((file) => published.has(file));
  const hint = suggestBump(branch ?? '');
  const command = `npm run version:plan -- ${hint ?? 'patch|minor|major'}`;
  if (compare(current, base) < 0) {
    return [
      {
        file: 'package.json',
        rule: 'base',
        message: `a versão ${current} é anterior à da ${baseRef} (${base}): atualize a branch com a ${baseRef}`,
      },
    ];
  }
  if (app.length > 0) {
    if (current === base) {
      problems.push({
        file: 'package.json',
        rule: 'bump',
        message: `arquivo publicado mudou (${app.slice(0, 3).join(', ')}${app.length > 3 ? '…' : ''}) e a versão continua ${base}: suba a versão (${command})`,
      });
    } else if (!stepType(base, current)) {
      problems.push({
        file: 'package.json',
        rule: 'bump',
        message: `de ${base} para ${current} não é uma subida só (correção, funcionalidade ou incompatível): use ${bump(base, 'patch')}, ${bump(base, 'minor')} ou ${bump(base, 'major')}`,
      });
    }
    if ((unreleasedSection(changelog) ?? '').trim()) {
      problems.push({
        file: 'CHANGELOG.md',
        rule: 'changelog',
        message: `o PR muda o app: as entradas de "${UNRELEASED}" vão para a seção da versão nova (npm run version:apply move)`,
      });
    }
  } else if (current !== base) {
    problems.push({
      file: 'package.json',
      rule: 'docs-only',
      message: `nenhum arquivo publicado mudou e a versão foi de ${base} para ${current}: volte para ${base} e ponha a entrada em "${UNRELEASED}" (Decisão 62)`,
    });
  }
  if (changed.length > 0 && !changed.includes('CHANGELOG.md')) {
    problems.push({
      file: 'CHANGELOG.md',
      rule: 'changelog',
      message: `toda mudança entra no CHANGELOG: ${app.length ? 'na seção da versão nova' : `em "${UNRELEASED}"`}`,
    });
  }
  return problems;
}

/**
 * As trocas que a subida faz, arquivo por arquivo, sem gravar. Só os números mudam; o
 * restante de cada arquivo (inclusive edições ainda sem commit) fica como está.
 * @param {(file: string) => string} read
 * @param {string} to
 * @param {string} date AAAA-MM-DD
 * @returns {Map<string, { before: string, after: string }>}
 */
export function planBump(read, to, date) {
  const edits = new Map();
  const replace = (file, transform) => {
    const before = read(file);
    edits.set(file, { before, after: transform(before) });
  };
  replace('package.json', (text) => text.replace(PACKAGE, `  "version": "${to}"`));
  replace('package-lock.json', (text) => text.replace(LOCK, `$1${to}$3`));
  replace('js/config.js', (text) => text.replace(CONFIG, `versao: '${to}'`));
  replace('sw.js', (text) => text.replace(SW, `const VERSION = 'v${to}'`));
  replace('CHANGELOG.md', (text) =>
    text.replace(
      /^## \[Não lançado\][ \t]*\r?\n/m,
      (heading) => `${heading}\n## [${to}] - ${date}\n`
    )
  );
  return edits;
}

/** As linhas que mudam, no formato `arquivo:linha` com `-` e `+`. */
export function describeEdits(edits) {
  const lines = [];
  for (const [file, { before, after }] of edits) {
    const a = before.split('\n');
    const b = after.split('\n');
    if (a.length === b.length) {
      a.forEach((line, index) => {
        if (line !== b[index]) lines.push(`${file}:${index + 1}`, `- ${line}`, `+ ${b[index]}`);
      });
      continue;
    }
    let start = 0;
    while (start < a.length && a[start] === b[start]) start++;
    let endA = a.length - 1;
    let endB = b.length - 1;
    while (endA >= start && endB >= start && a[endA] === b[endB]) {
      endA--;
      endB--;
    }
    lines.push(`${file}:${start + 1}`);
    for (let i = start; i <= endA; i++) lines.push(`- ${a[i]}`);
    for (let i = start; i <= endB; i++) lines.push(`+ ${b[i]}`);
  }
  return lines;
}

function format(problem) {
  return `${problem.file} [${problem.rule}] — ${problem.message}`;
}

/**
 * Executa um comando. `env` traz o disco, o git e a data, para os testes rodarem sem rede.
 * @param {string[]} args
 * @param {{ read: (file: string) => string, write: (file: string, text: string) => void,
 *   git: (...args: string[]) => string, today: () => string,
 *   log: (line: string) => void, error: (line: string) => void }} env
 * @returns {number} código de saída
 */
export function run(args, env) {
  const [command, ...rest] = args;
  const baseIndex = rest.indexOf('--base');
  const baseRef = baseIndex >= 0 ? rest[baseIndex + 1] : 'origin/main';
  const type = rest.find(
    (arg, index) => BUMPS.includes(arg) && (baseIndex < 0 || index !== baseIndex + 1)
  );
  const changelog = env.read('CHANGELOG.md');
  const versions = readVersions(env.read);
  const problems = consistencyProblems(versions, changelog);
  const current = versions['package.json'];

  let base = null;
  try {
    base = readVersions((file) =>
      file === 'CHANGELOG.md' ? '' : env.git('show', `${baseRef}:${file}`)
    )['package.json'];
  } catch {
    env.log(`version: sem a ${baseRef} (git fetch); comparação com a base pulada.`);
  }

  if (command === 'check') {
    if (base && problems.length === 0) {
      const mergeBase = env.git('merge-base', baseRef, 'HEAD').trim();
      const changed = [
        ...env.git('diff', '--name-only', mergeBase).split('\n'),
        ...env.git('ls-files', '--others', '--exclude-standard').split('\n'),
      ].filter(Boolean);
      const branch = env.git('rev-parse', '--abbrev-ref', 'HEAD').trim();
      problems.push(
        ...baseProblems({
          base,
          current,
          changed,
          published: publishedFiles(env.read('sw.js')),
          changelog,
          baseRef,
          branch,
        })
      );
    }
    if (problems.length) {
      problems.forEach((problem) => env.error(format(problem)));
      env.error(`version: ${problems.length} problema(s).`);
      return 1;
    }
    env.log(`version: ${current} igual nos cinco lugares e no CHANGELOG.`);
    return 0;
  }

  if (command !== 'plan' && command !== 'apply') {
    env.error('uso: node scripts/version.js check|plan|apply [patch|minor|major] [--base <ref>]');
    return 1;
  }
  if (problems.length) {
    problems.forEach((problem) => env.error(format(problem)));
    env.error('version: acerte a versão nos cinco lugares antes de subir; nada foi gravado.');
    return 1;
  }
  if (!type) {
    const hint = suggestBump(env.git('rev-parse', '--abbrev-ref', 'HEAD').trim());
    env.error(
      `version: diga a subida (patch, minor ou major)${hint ? `; pela branch, ${hint}` : ''}. A classificação é de quem abre o PR (Decisão 62).`
    );
    return 1;
  }
  if (base && current !== base) {
    env.error(
      `version: a versão já subiu de ${base} para ${current} nesta branch; nada foi gravado.`
    );
    return 1;
  }
  if (!(unreleasedSection(changelog) ?? '').trim()) {
    env.error(
      `version: "${UNRELEASED}" está vazio no CHANGELOG; escreva a entrada antes de subir. Nada foi gravado.`
    );
    return 1;
  }
  const target = bump(current, type);
  const edits = planBump(env.read, target, env.today());
  describeEdits(edits).forEach((line) => env.log(line));
  if (command === 'plan') {
    env.log(`version: ${current} → ${target} (${type}), simulação; nada foi gravado.`);
    return 0;
  }
  for (const [file, { after }] of edits) env.write(file, after);
  env.log(
    `version: ${current} → ${target} (${type}) gravada em 5 arquivos. Confira e faça o commit; nenhum commit, tag ou push foi feito.`
  );
  return 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = process.cwd();
  process.exitCode = run(process.argv.slice(2), {
    read: (file) => readFileSync(path.join(root, file), 'utf8'),
    write: (file, text) => writeFileSync(path.join(root, file), text),
    git: (...gitArgs) =>
      execFileSync('git', gitArgs, {
        cwd: root,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      }),
    today: () => {
      const now = new Date();
      const pad = (n) => String(n).padStart(2, '0');
      return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    },
    log: (line) => console.log(line),
    error: (line) => console.error(line),
  });
}
