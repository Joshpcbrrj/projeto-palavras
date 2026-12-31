import { spawnSync } from 'node:child_process';
import { accessSync, constants, readFileSync, realpathSync, statfsSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { availableParallelism, freemem, homedir, release, totalmem } from 'node:os';
import { delimiter, join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
function read(path) {
  try {
    return readFileSync(path, 'utf8');
  } catch {
    return null;
  }
}
function file(path, mode = constants.R_OK) {
  try {
    accessSync(path, mode);
    return statSync(path).isFile();
  } catch {
    return false;
  }
}
function locate(name) {
  for (const dir of (process.env.PATH || '').split(delimiter)) {
    for (const suffix of process.platform === 'win32' ? ['.exe', '.cmd', ''] : ['']) {
      const path = resolve(dir, name + suffix);
      if (file(path, constants.X_OK)) return realpathSync(path);
    }
  }
}
export function run(command, args) {
  const result = spawnSync(command, args, {
    cwd: root,
    encoding: 'utf8',
    timeout: 5000,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: {
      ...process.env,
      GIT_OPTIONAL_LOCKS: '0',
      GIT_TERMINAL_PROMPT: '0',
      GH_PROMPT_DISABLED: '1',
      GH_NO_UPDATE_NOTIFIER: '1',
      npm_config_offline: 'true',
      npm_config_logs_max: '0',
      npm_config_update_notifier: 'false',
    },
  });
  return result.status === 0 ? result.stdout.trim() : null;
}
function browsers() {
  // O playwright-core da raiz pode pertencer a outra ferramenta.
  try {
    const req = createRequire(import.meta.url);
    const pw = createRequire(req.resolve('@playwright/test'))('playwright');
    return ['chromium', 'firefox', 'webkit'].map((name) => [name, pw[name].executablePath()]);
  } catch {
    return [];
  }
}
const windows = (path) => /^(?:\/mnt\/[a-z]\/|[a-z]:[\\/])|\.(?:exe|cmd|bat)$/i.test(path);
const gib = (n) => (n / 2 ** 30).toFixed(1);
const version = (s) => s?.match(/\b\d+\.\d+(?:\.\d+)?/)?.[0];
const local = {
  env: process.env,
  platform: process.platform,
  kernel: release(),
  home: homedir(),
  node: process.execPath,
  nodeVersion: process.versions.node,
  root,
  locate,
  run,
  read,
  file,
  browsers,
};

export function diagnose(full = false, system = local) {
  const {
    env,
    platform,
    kernel,
    home,
    node,
    nodeVersion,
    root,
    locate,
    run,
    read,
    file,
    browsers,
  } = system;
  const checks = [];
  const add = (id, status, message, fix) =>
    checks.push({ id, status, message, ...(fix ? { fix } : {}) });
  function check(id, good, message, fix, level = 'aviso') {
    add(id, good ? 'ok' : level, message, good ? null : fix);
  }
  const skip = (id) => add(id, 'n/a', 'Não se aplica neste ambiente.');
  const wsl = Boolean(env.WSL_DISTRO_NAME || env.WSL_INTEROP || /microsoft/i.test(kernel));
  const distro = wsl ? (/wsl2/i.test(kernel) ? 'WSL2' : 'WSL') : '';
  add('sistema', 'ok', [platform, distro].filter(Boolean).join(' '));
  check(
    'clone',
    !wsl || !windows(root),
    windows(root) ? 'Caminho do Windows' : 'Caminho local',
    'Use um clone em ~/projetos no Linux.'
  );
  add('cpu', 'ok', availableParallelism() + ' CPUs disponíveis');
  add('memoria', 'ok', gib(freemem()) + ' GiB livres de ' + gib(totalmem()) + ' GiB');
  try {
    const disk = statfsSync(root);
    check(
      'disco',
      disk.bavail > 0,
      gib(disk.bavail * disk.bsize) + ' GiB disponíveis',
      'Libere espaço no volume do clone.',
      'falha'
    );
  } catch {
    add('disco', 'aviso', 'Volume inacessível.', 'Confira as permissões do clone.');
  }
  const text = (name) => read(join(root, name));
  const preferred = text('.nvmrc')?.trim();
  const major = Number(nodeVersion.split('.')[0]);
  check(
    'node',
    major >= 24 && !(wsl && windows(node)),
    nodeVersion,
    'Use Node.js 24+ nativo do ambiente.',
    'falha'
  );
  check(
    'nvmrc',
    preferred === '24',
    'Padrão local ' + (preferred === '24' ? '24' : 'divergente'),
    'Confira .nvmrc na raiz.'
  );
  if (platform === 'win32') skip('nvm');
  else
    check(
      'nvm',
      file(join(env.NVM_DIR || join(home, '.nvm'), 'nvm.sh')),
      'Instalação do NVM',
      'Confira NVM_DIR e carregue o nvm.sh se usar NVM.'
    );
  const tools = {};
  for (const name of ['npm', 'git', 'gh', 'java']) {
    const path = locate(name);
    const foreign = wsl && (windows(path) || (name === 'npm' && windows(env.npm_execpath)));
    const required = ['npm', 'git'].includes(name);
    const args = name === 'java' ? ['-XX:-UsePerfData', '--version'] : ['--version'];
    const npmVersion = env.npm_config_user_agent?.match(/^npm\/([\d.]+)/)?.[1];
    const v =
      path && !foreign
        ? name === 'npm' && npmVersion
          ? npmVersion
          : version(run(path, args))
        : null;
    tools[name] = v;
    check(
      name,
      v && (name !== 'java' || parseInt(v) >= 11),
      foreign ? 'Ferramenta do Windows' : v || 'Versão indisponível',
      foreign
        ? 'Priorize o executável Linux no PATH.'
        : name === 'java'
          ? 'Confira Java 11+ para o EPUBCheck.'
          : 'Confira a instalação de ' + name + ' e o PATH.',
      required ? 'falha' : 'aviso'
    );
  }
  function manifest(name) {
    try {
      return JSON.parse(text(name));
    } catch {
      return null;
    }
  }
  const pkg = manifest('package.json'),
    lock = manifest('package-lock.json')?.packages;
  const deps = Object.entries({ ...pkg?.dependencies, ...pkg?.devDependencies });
  const missing = deps.filter(([name, range]) => {
    const key = 'node_modules/' + name;
    const expected = lock?.[key]?.version;
    return (
      !expected ||
      (lock['']?.dependencies?.[name] ?? lock['']?.devDependencies?.[name]) !== range ||
      manifest(key + '/package.json')?.version !== expected
    );
  });
  check(
    'dependencias',
    deps.length && !missing.length,
    missing.length + ' divergências em ' + deps.length + ' dependências diretas',
    'Confira package-lock.json e rode npm ci.',
    'falha'
  );
  const git = (...args) => (tools.git ? run('git', args) : null);
  const branch = git('branch', '--show-current');
  check(
    'branch',
    branch,
    branch ? 'Branch ativa' : branch === '' ? 'HEAD destacado' : 'Git indisponível',
    'Confira git status -sb.'
  );
  const changes = git('-c', 'core.fsmonitor=false', 'status', '--porcelain');
  check(
    'alteracoes',
    changes === '',
    changes === null ? 'Estado desconhecido' : changes ? 'Há alterações' : 'Diretório limpo',
    'Revise git status antes de trocar de branch.'
  );
  const main = git('rev-parse', '--verify', 'refs/heads/main');
  const origin = git('rev-parse', '--verify', 'refs/remotes/origin/main');
  check(
    'main',
    main && origin === main,
    !main
      ? 'main local ausente'
      : !origin
        ? 'origin/main local ausente'
        : main === origin
          ? 'Referências locais iguais'
          : 'Referências locais diferentes',
    'Confira git fetch origin main e compare as referências.'
  );
  const hooks = git('rev-parse', '--git-path', 'hooks/pre-commit');
  check(
    'hook',
    hooks &&
      resolve(root, hooks) === join(root, '.husky/_/pre-commit') &&
      file(resolve(root, hooks), constants.X_OK) &&
      file(join(root, '.husky/pre-commit')) &&
      env.HUSKY !== '0',
    'Pre-commit do Husky',
    'Confira core.hooksPath, permissões e npm run prepare.',
    'falha'
  );
  const source = text('CLAUDE.md');
  check(
    'instrucoes',
    source && source === text('AGENTS.md'),
    'CLAUDE.md e AGENTS.md',
    'Preserve edições próprias em CLAUDE.md antes de npm run instructions:sync.',
    'falha'
  );
  const epub = text('scripts/epubcheck.js')?.match(/const VERSION = '([\d.]+)'/)?.[1];
  const base = env.WSL_DISTRO_NAME
    ? join(home, '.local/share/epubcheck')
    : join(root, 'node_modules/.cache/epubcheck');
  check(
    'epubcheck',
    epub && file(join(base, epub, 'epubcheck-' + epub, 'epubcheck.jar')),
    epub || 'Versão desconhecida',
    'Rode npm run epubcheck para instalar e validar.'
  );
  if (wsl)
    check(
      'PLAYWRIGHT_BROWSERS_PATH',
      env.PLAYWRIGHT_BROWSERS_PATH === join(home, '.local/share/ms-playwright'),
      'Diretório persistente',
      'Use export PLAYWRIGHT_BROWSERS_PATH="$HOME/.local/share/ms-playwright".'
    );
  else skip('PLAYWRIGHT_BROWSERS_PATH');
  const engines = new Map(browsers());
  for (const name of ['chromium', 'firefox', 'webkit']) {
    check(
      name,
      engines.has(name) && file(engines.get(name), constants.X_OK),
      'Executável do navegador',
      'Confira a pasta e rode npx playwright install ' + name + '.'
    );
  }
  if (full) {
    const remote =
      tools.gh &&
      run('gh', ['api', 'repos/Joshpcbrrj/projeto-palavras/commits/main', '--jq', '.sha']);
    check(
      'github',
      remote && remote === origin,
      !remote
        ? 'Consulta indisponível'
        : remote === origin
          ? 'origin/main corresponde ao GitHub'
          : 'origin/main diverge do GitHub',
      'Confira gh auth status e git fetch origin main.'
    );
  }
  return { checks, code: checks.some((c) => c.status === 'falha') ? 1 : 0, branch };
}

export function cli(args, inspect = diagnose) {
  const json = args.includes('--json');
  try {
    if (args.some((arg) => !['--json', '--full'].includes(arg))) throw Error();
    const { checks, code, branch } = inspect(args.includes('--full'));
    const output = json
      ? JSON.stringify({ code, checks })
      : checks
          .map(
            ({ id, status, message, fix }) =>
              '[' +
              status +
              '] ' +
              id +
              ' — ' +
              (id === 'branch' && branch ? branch : message) +
              (fix ? ' → ' + fix : '')
          )
          .join('\n');
    return { output, code };
  } catch {
    const error = 'Verifique o ambiente e use apenas --json e --full.';
    return { output: json ? JSON.stringify({ code: 2, error }) : error, code: 2 };
  }
}
if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename) {
  const { output, code } = cli(process.argv.slice(2));
  console.log(output);
  process.exitCode = code;
}
