import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { availableParallelism, tmpdir, totalmem } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });

export function changes(read = git) {
  try {
    const base = read('merge-base', 'origin/main', 'HEAD').trim();
    if (!base) throw new Error('merge-base vazio');
    const tracked = read('diff', '--no-renames', '--name-only', '-z', base, '--');
    const added = read('ls-files', '--others', '--exclude-standard', '-z');
    return [...new Set((tracked + added).split('\0').filter(Boolean))];
  } catch (cause) {
    throw new Error('Base Git ou alterações indisponíveis. Confira git fetch origin main.', {
      cause,
    });
  }
}

export function reminders(files) {
  const matches = (pattern) => files.some((file) => pattern.test(file));
  const notes = [];
  if (matches(/^(js\/|css\/|index\.html|sw\.js|manifest\.json|e2e\/)/))
    notes.push(
      'npm run test:e2e com axe. Para telas alteradas, repetir cada spec afetada separadamente no WebKit (--repeat-each=5).'
    );
  for (const file of files.filter((f) => /^e2e\/.*\.spec\.js$/.test(f) && existsSync(f)))
    notes.push(
      'npx playwright test ' +
        JSON.stringify(file) +
        ' --project=webkit --project=webkit-celular --repeat-each=5'
    );
  if (matches(/pdf|epub|notebook|caderno|^js\/(files|contracts)\//i))
    notes.push('npm run epubcheck e conferir PDF e EPUB juntos.');
  if (matches(/^(index\.html|sw\.js|manifest\.json|js\/|css\/)/))
    notes.push('Conferir APP_FILES, versão e CHANGELOG.');
  return notes;
}

export function run(command, args, env = process.env, spawn = spawnSync) {
  const start = performance.now();
  const result = spawn(command, args, { stdio: 'inherit', env });
  const ms = Math.round(performance.now() - start);
  console.log(command, ...args, '—', ms, 'ms');
  if (result.error) throw result.error;
  if (result.status !== 0)
    throw Object.assign(new Error('Falha em ' + command + ' ' + args.join(' ')), {
      status: result.status ?? 1,
    });
  return ms;
}

export function quick(files, execute = run) {
  console.log('Verificação parcial. Antes do commit e PR, execute npm run check.');
  const sources = files.filter((f) => f.endsWith('.js'));
  if (
    sources.some((f) => !existsSync(f)) ||
    files.some((f) => /^(package(-lock)?\.json|vitest.config.js|tests\/setup.js)$/.test(f))
  ) {
    execute('npm', ['test']);
  } else if (sources.length) {
    execute('vitest', ['related', '--run', ...sources.map((f) => resolve(f))]);
  } else console.log('Sem JavaScript alterado. Nenhum teste relacionado executado.');
  if (files.some((f) => f.endsWith('.md'))) execute('npm', ['run', 'docs:check']);
}

function nodeBin(major) {
  if (process.versions.node.split('.')[0] === String(major)) return resolve(process.execPath, '..');
  const root = join(process.env.NVM_DIR || join(process.env.HOME, '.nvm'), 'versions', 'node');
  const version = readdirSync(root)
    .filter((v) => v.startsWith('v' + major + '.'))
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
    .at(-1);
  if (!version) throw new Error('Instale o Node ' + major + ' pelo NVM.');
  return join(root, version, 'bin');
}

export function matrix(find = nodeBin, execute = run) {
  const environments = [22, 24].map((major) => {
    const bin = find(major);
    const env = { ...process.env, PATH: bin + ':' + process.env.PATH };
    if (
      !existsSync(join(bin, 'npm')) ||
      execFileSync(join(bin, 'node'), ['-p', 'process.versions.node.split(".")[0]'], {
        encoding: 'utf8',
      }).trim() !== String(major)
    )
      throw new Error('Confira Node e npm ' + major);
    return env;
  });
  validate(environments, execute);
}

export function validate(environments, execute) {
  for (const env of environments) {
    execute('node', ['-v'], env);
    execute('npm', ['run', 'check'], env);
  }
  execute('npm', ['run', 'docs:impact'], environments[1]);
}

export function cases(report, browser) {
  if (!browser)
    return report.testResults.flatMap((file) =>
      file.assertionResults.map((test) => [test.fullName, test.duration ?? 0])
    );
  function walk(suite) {
    return [
      ...suite.specs.flatMap((spec) =>
        spec.tests.map((test) => [
          test.projectName + ' ' + spec.file + ' ' + spec.title,
          test.results.reduce((sum, r) => sum + r.duration, 0),
        ])
      ),
      ...(suite.suites ?? []).flatMap(walk),
    ];
  }
  return report.suites.flatMap(walk);
}

export function compare(current, previous) {
  if (
    !previous ||
    previous.key !== current.key ||
    Object.keys(current.times).some((name) => !Number.isFinite(previous.times?.[name]))
  )
    return 'Sem referência compatível';
  return Object.entries(current.times)
    .map(([name, time]) => name + ' ' + (time - previous.times[name]) + ' ms')
    .join(', ');
}

export function benchmark(options, execute = run) {
  if (options.some((option) => !['--history', '--e2e'].includes(option)))
    throw new Error('Use --history ou --e2e.');
  const browsers = options.includes('--e2e') ? ['chromium', 'firefox', 'webkit'] : [];
  const history = options.includes('--history')
    ? git('rev-parse', '--git-path', 'ot04-times.json').trim()
    : null;
  const folder = mkdtempSync(join(tmpdir(), 'local-checks-'));
  const output = join(folder, 'results.json');
  const times = {},
    counts = {};
  try {
    for (const suite of ['vitest', ...browsers]) {
      const browser = suite !== 'vitest';
      times[suite] = browser
        ? execute(
            'npm',
            [
              'run',
              'test:e2e',
              '--',
              '--project=' + suite,
              '--project=' + suite + '-celular',
              '--reporter=list,json',
            ],
            { ...process.env, PLAYWRIGHT_JSON_OUTPUT_FILE: output }
          )
        : execute('npm', [
            'test',
            '--',
            '--reporter=default',
            '--reporter=json',
            '--outputFile.json=' + output,
          ]);
      const slow = cases(JSON.parse(readFileSync(output, 'utf8')), browser);
      rmSync(output);
      if (!slow.length) throw new Error('Suíte vazia: ' + suite);
      counts[suite] = [
        slow.length,
        createHash('sha256')
          .update(JSON.stringify(slow.map(([name]) => name).sort()))
          .digest('hex'),
      ];
      console.log(
        suite,
        slow.length,
        'casos. Mais demorados (ms)',
        slow.sort((a, b) => b[1] - a[1]).slice(0, 5)
      );
    }
    const key = JSON.stringify([
      process.version,
      process.platform,
      process.arch,
      availableParallelism(),
      totalmem(),
      Boolean(process.env.CI),
      counts,
      ...['vitest', '@playwright/test'].map(
        (name) => JSON.parse(readFileSync('node_modules/' + name + '/package.json', 'utf8')).version
      ),
    ]);
    const current = { key, times };
    console.log('Tempos (ms)', times);
    if (history) {
      console.log(
        compare(current, existsSync(history) ? JSON.parse(readFileSync(history, 'utf8')) : null)
      );
      writeFileSync(history, JSON.stringify(current));
    }
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const [mode, ...options] = process.argv.slice(2);
    if (mode === 'benchmark') benchmark(options);
    else {
      const files = changes();
      for (const note of reminders(files)) console.log(note);
      if (mode === 'quick') quick(files);
      else if (mode === 'pr') matrix();
      else throw new Error('Modo desconhecido');
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = error.status || error.cause?.status || 1;
  }
}
