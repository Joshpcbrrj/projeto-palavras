/**
 * Resumo de retomada entre sessões (OT-05). Só lê: não faz fetch, não grava e não executa a
 * próxima etapa. A fila, as decisões e o contrato continuam sendo as fontes normativas.
 *
 * Cada item sai como `confirmado`, `antigo` (comprovadamente superado ou de outra revisão) ou
 * `desconhecido` (sem fonte ou sem confirmação no GitHub). Uma consulta que falha vira
 * `desconhecido`, nunca uma aprovação.
 */
import { resolve } from 'node:path';
import { run as execute } from './doctor.js';

const REPO = 'Joshpcbrrj/projeto-palavras';
const PR_FIELDS =
  'number,state,headRefName,headRefOid,mergeCommit,isDraft,isCrossRepository,author,statusCheckRollup';
const short = (sha) => sha?.slice(0, 7) ?? 'desconhecida';
// Textos vindos do Git e do GitHub não podem mandar códigos de controle ao terminal.
const clean = (text) => text.replace(/\p{C}/gu, ' ').trim();

function parse(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/** Primeira etapa aberta da seção "Ordem" da fila. */
export function nextStep(queue) {
  const order = queue?.split(/^## Ordem\s*$/m)[1]?.split(/^## /m)[0];
  const match = order?.match(/^- \[ \] \[(.+?)\]\(([^)]+)\)/m);
  return match ? { titulo: clean(match[1]), arquivo: 'prompts/' + clean(match[2]) } : null;
}

/** Questões do dono cujo estado ainda não é "respondida". Devolve null se a tabela sumir. */
export function openQuestions(index) {
  const rows = [
    ...(index ?? '').matchAll(/^\|\s*(\d+)\s*\|\s*\[.+?\]\(([^)]+)\)\s*\|\s*([^|]+?)\s*\|/gm),
  ];
  if (!rows.length) return null;
  return rows
    .filter(([, , , state]) => !state.startsWith('respondida'))
    .map(([, , file]) => 'prompts/decisoes/' + clean(file));
}

/** Resume checks de PR (CheckRun e StatusContext) ou workflows, só com a última execução. */
export function summarize(checks, required) {
  if (!checks?.length) return { estado: 'desconhecido', falhas: [], pendentes: [] };
  const latest = new Map();
  for (const check of checks) {
    const name = [check.workflowName, check.name ?? check.context].filter(Boolean).join(' / ');
    const previous = latest.get(name);
    const time = check.startedAt ?? '';
    if (!previous || time > (previous.startedAt ?? '')) latest.set(name, check);
  }
  const falhas = [];
  const pendentes = [];
  for (const [name, check] of latest) {
    const result = (check.conclusion || check.state || '').toUpperCase();
    const status = (check.status || '').toUpperCase();
    if (['SUCCESS', 'NEUTRAL', 'SKIPPED'].includes(result)) continue;
    if ((status && status !== 'COMPLETED') || ['', 'PENDING', 'EXPECTED'].includes(result))
      pendentes.push(clean(name));
    else falhas.push(clean(name));
  }
  // Sem o workflow esperado, os outros aprovados não bastam.
  const missing = !checks.some((check) => check.workflowName === required);
  const estado = falhas.length
    ? 'reprovado'
    : pendentes.length
      ? 'pendente'
      : missing
        ? 'desconhecido'
        : 'aprovado';
  return { estado, falhas, pendentes };
}

function describe({ estado, falhas, pendentes }) {
  const names = falhas.length ? falhas : pendentes;
  return estado + (names.length ? ' (' + names.join(', ') + ')' : '');
}

export function collect(run = execute) {
  const git = (...args) => run('git', args);
  const gh = (...args) => parse(run('gh', args));
  const itens = [];
  const bloqueios = [];
  const pendencias = [];
  const add = (id, estado, texto, revisao) =>
    itens.push({ id, estado, texto, ...(revisao ? { revisao } : {}) });

  const head = git('rev-parse', '--verify', 'HEAD');
  if (!head) throw new Error('Git indisponível');
  const branch = git('branch', '--show-current');
  const status = git('-c', 'core.fsmonitor=false', 'status', '--porcelain');
  const dirty = status ? status.split('\n').length : 0;
  const main = git('rev-parse', '--verify', 'refs/heads/main');
  const origin = git('rev-parse', '--verify', 'refs/remotes/origin/main');

  add('branch', branch === null ? 'desconhecido' : 'confirmado', branch || 'HEAD destacado');
  if (!branch) bloqueios.push('Volte para uma branch antes de continuar.');
  add(
    'alteracoes',
    status === null ? 'desconhecido' : 'confirmado',
    status === null
      ? 'Estado do diretório indisponível'
      : dirty
        ? dirty + ' caminho(s) com alterações sem commit'
        : 'Diretório limpo (não indica testes aprovados)'
  );
  if (status === null) bloqueios.push('Confira git status.');
  else if (dirty) bloqueios.push('Revise as alterações sem commit antes de trocar de etapa.');
  const log = git('log', '-1', '--format=%cs %s');
  add('commit', log ? 'confirmado' : 'desconhecido', clean(log ?? 'Indisponível'), head);

  // main: a referência local só é confirmada quando bate com o GitHub.
  const remote = run('gh', ['api', 'repos/' + REPO + '/commits/main', '--jq', '.sha']);
  const current = Boolean(remote && remote === origin && remote === main);
  add(
    'main',
    current ? 'confirmado' : remote ? 'antigo' : 'desconhecido',
    current
      ? 'main e origin/main correspondem ao GitHub'
      : remote
        ? 'main ' +
          short(main) +
          ' e origin/main ' +
          short(origin) +
          '; no GitHub, ' +
          short(remote)
        : 'main ' + short(main) + ' e origin/main ' + short(origin) + ', sem confirmação no GitHub',
    remote || origin
  );
  if (!remote) bloqueios.push('GitHub indisponível. Confira gh auth status e a rede.');
  else if (!current)
    bloqueios.push('Atualize a main (git fetch origin main e git pull --ff-only).');

  const count = (range) => {
    const value = git('rev-list', '--count', range);
    return value === null ? null : Number(value);
  };
  const ahead = origin ? count('origin/main..HEAD') : null;
  const behind = origin ? count('HEAD..origin/main') : null;
  add(
    'base',
    ahead === null || behind === null ? 'desconhecido' : current ? 'confirmado' : 'desconhecido',
    ahead === null || behind === null
      ? 'Comparação com origin/main indisponível'
      : ahead + ' commit(s) à frente e ' + behind + ' atrás da origin/main local',
    origin
  );
  if (ahead === null || behind === null) bloqueios.push('Compare a branch com a origin/main.');
  else if (behind && current) bloqueios.push('A branch está atrás da origin/main.');

  // PR da branch e outros PRs abertos.
  const working = branch && branch !== 'main';
  const list = (...args) => gh('pr', 'list', '--repo', REPO, ...args);
  const own = working
    ? list('--head', branch, '--state', 'all', '--json', PR_FIELDS)?.filter(
        (item) => !item.isCrossRepository
      )
    : [];
  const pr = own?.find((item) => item.state === 'OPEN') ?? own?.[0];
  const open = list('--state', 'open', '--json', 'number,author,headRefName,isCrossRepository');
  if (!own) add('pr', 'desconhecido', 'PR da branch indisponível');
  else if (!pr)
    add('pr', 'confirmado', working ? 'Nenhum PR desta branch' : 'Não se aplica à main');
  else {
    const same = pr.headRefOid === head;
    add(
      'pr',
      same ? 'confirmado' : 'antigo',
      '#' +
        pr.number +
        ' ' +
        { OPEN: 'aberto', MERGED: 'mesclado', CLOSED: 'fechado sem merge' }[pr.state] +
        (pr.isDraft ? ' (rascunho)' : '') +
        (same ? '' : ', em revisão diferente do HEAD local'),
      pr.headRefOid
    );
    const checks = summarize(pr.statusCheckRollup, 'CI');
    add(
      'ci-pr',
      checks.estado === 'desconhecido' ? 'desconhecido' : same ? 'confirmado' : 'antigo',
      'Checks do PR #' +
        pr.number +
        ': ' +
        describe(checks) +
        (dirty ? '; não cobrem as alterações sem commit' : ''),
      pr.headRefOid
    );
    if (pr.state === 'OPEN') {
      bloqueios.push('O PR #' + pr.number + ' precisa ser mesclado e conferido.');
      if (!same) bloqueios.push('Compare o HEAD local com a revisão do PR #' + pr.number + '.');
      if (checks.estado === 'aprovado' && !pr.isDraft)
        pendencias.push('Revisar e mesclar o PR #' + pr.number + '.');
      else if (checks.estado !== 'aprovado')
        bloqueios.push('Checks do PR #' + pr.number + ': ' + checks.estado + '.');
    }
  }
  if (working && ahead && pr?.state !== 'OPEN')
    bloqueios.push('A branch tem commits fora da origin/main sem PR aberto.');
  if (!open) add('prs-abertos', 'desconhecido', 'Lista de PRs abertos indisponível');
  else {
    add(
      'prs-abertos',
      'confirmado',
      open.length ? open.map((item) => '#' + item.number).join(', ') : 'Nenhum'
    );
    for (const item of open.filter((item) => item.number !== pr?.number)) {
      pendencias.push('Avaliar o PR aberto #' + item.number + '.');
      // Um PR por vez no projeto; os de robôs e de forks não param a fila.
      if (!item.author?.is_bot && !item.isCrossRepository)
        bloqueios.push('Há outro PR aberto: #' + item.number + '.');
    }
  }

  // Conferência após o merge, na revisão que está na main do GitHub.
  const linked = remote && gh('api', 'repos/' + REPO + '/commits/' + remote + '/pulls');
  const number = linked?.find?.((item) => item.merge_commit_sha === remote)?.number;
  const merged = number && gh('pr', 'view', String(number), '--repo', REPO, '--json', PR_FIELDS);
  if (!merged) {
    add('merge', 'desconhecido', 'PR do último commit da main não identificado', remote);
    if (remote) bloqueios.push('Confira a origem do último commit da main.');
  } else {
    add('merge', 'confirmado', 'PR #' + number + ' mesclado na main', remote);
    const checks = summarize(merged.statusCheckRollup, 'CI');
    add(
      'ci-merge',
      checks.estado === 'desconhecido' ? 'desconhecido' : 'confirmado',
      'Checks do PR #' + number + ': ' + describe(checks),
      merged.headRefOid
    );
    const runs = gh(
      ...['run', 'list', '--repo', REPO, '--branch', 'main', '--commit', remote],
      ...['--json', 'workflowName,status,conclusion,startedAt']
    );
    const workflows = summarize(runs, 'CI');
    const pages = summarize(
      runs?.filter((item) => item.workflowName === 'pages-build-deployment'),
      'pages-build-deployment'
    );
    add(
      'ci-main',
      workflows.estado === 'desconhecido' ? 'desconhecido' : 'confirmado',
      'Workflows da main: ' + describe(workflows),
      remote
    );
    add(
      'pages',
      pages.estado === 'desconhecido' ? 'desconhecido' : 'confirmado',
      'Publicação do Pages: ' + pages.estado,
      remote
    );
    // Contrato: com a branch em dia no merge, os checks do PR valem para a main.
    const updated = git('merge-base', '--is-ancestor', remote + '^1', remote + '^2') !== null;
    if (checks.estado !== 'aprovado')
      bloqueios.push('Confira os checks do PR #' + number + ' já mesclado.');
    if (pages.estado !== 'aprovado') bloqueios.push('Confira a publicação do Pages.');
    if (workflows.estado === 'reprovado' || (!updated && workflows.estado !== 'aprovado'))
      bloqueios.push('Confira os workflows da main.');
  }
  add('testes-locais', 'desconhecido', 'O projeto não registra o resultado do npm run check local');

  const show = (path) => (origin ? git('show', 'origin/main:' + path) : null);
  const source = remote === origin && remote ? 'confirmado' : remote ? 'antigo' : 'desconhecido';
  const questions = openQuestions(show('prompts/decisoes/README.md'));
  add(
    'decisoes',
    questions ? source : 'desconhecido',
    !questions
      ? 'Índice de decisões indisponível'
      : questions.length
        ? 'Ainda sem resposta completa: ' + questions.join(', ')
        : 'Todas respondidas',
    origin
  );
  const step = nextStep(show('prompts/README.md'));
  add(
    'fila',
    step ? source : 'desconhecido',
    step ? step.titulo + ' (' + step.arquivo + ')' : 'Próxima etapa não identificada',
    origin
  );
  if (!step) bloqueios.push('Confira a ordem em prompts/README.md.');
  return {
    itens,
    pendencias,
    bloqueios,
    proxima: step && { ...step, permitida: bloqueios.length === 0 },
  };
}

export function format({ itens, pendencias, bloqueios, proxima }) {
  const section = (title, lines) => [
    '',
    title,
    ...(lines.length ? lines.map((line) => '- ' + line) : ['- Nada identificado']),
  ];
  return [
    ...itens.map(
      ({ id, estado, texto, revisao }) =>
        '[' + estado + '] ' + id + ': ' + texto + (revisao ? ' @ ' + short(revisao) : '')
    ),
    ...section('Pendências do dono', pendencias),
    ...section('Bloqueios', bloqueios),
    ...section('Próxima etapa', [
      !proxima
        ? 'Não identificada'
        : proxima.permitida
          ? proxima.titulo + ': sem bloqueios detectados (' + proxima.arquivo + ')'
          : 'Resolver os bloqueios. Na fila da origin/main está ' + proxima.titulo,
      'Antes de executar, confira partes, ciclo 05 e pré-condições em prompts/CONTRATO.md.',
    ]),
  ].join('\n');
}

export function cli(args, inspect = collect) {
  const json = args.includes('--json');
  try {
    if (args.some((arg) => arg !== '--json')) throw new Error('argumento');
    const report = inspect();
    return { output: json ? JSON.stringify(report) : format(report), code: 0 };
  } catch {
    const error = 'Resumo indisponível. Confira o Git e use apenas --json.';
    return { output: json ? JSON.stringify({ error }) : error, code: 2 };
  }
}

if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename) {
  const { output, code } = cli(process.argv.slice(2));
  console.log(output);
  process.exitCode = code;
}
