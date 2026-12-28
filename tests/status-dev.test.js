import { expect, test } from 'vitest';
import { cli, collect, format, nextStep, openQuestions, summarize } from '../scripts/status-dev.js';

const HEAD = 'a'.repeat(40);
const MAIN = 'b'.repeat(40);
const OLD = 'c'.repeat(40);
const PR_HEAD = 'd'.repeat(40);
const QUEUE =
  '- [ ] [Fora](fora.md)\n\n## Ordem\n\n- [x] [A](a.md)\n- [ ] [OT-06 — CI](abertos/ot-06.md)\n- [ ] [B](b.md)\n\n## Fim\n';
const QUESTIONS =
  '| 09 | [Feita](09.md) | respondida | X |\n| 10 | [Tipos](10-tipos.md) | em parte | Y |\n';
const ok = (workflowName, name) => ({
  workflowName,
  name,
  status: 'COMPLETED',
  conclusion: 'SUCCESS',
});
const pull = (overrides) => ({
  number: 8,
  state: 'OPEN',
  headRefOid: HEAD,
  isDraft: false,
  isCrossRepository: false,
  author: { is_bot: false },
  statusCheckRollup: [ok('CI', 'Node 24')],
  ...overrides,
});

/** Estado padrão: main limpa e atualizada, logo depois de um merge conferido. */
function state(overrides = {}) {
  const s = {
    branch: 'main',
    head: MAIN,
    dirty: '',
    main: MAIN,
    origin: MAIN,
    remote: MAIN,
    ahead: '0',
    behind: '0',
    own: [],
    open: [],
    merged: pull({ number: 7, state: 'MERGED', headRefOid: PR_HEAD }),
    runs: [ok('CI'), ok('pages-build-deployment')],
    updated: true,
    queue: QUEUE,
    questions: QUESTIONS,
    gh: true,
    ...overrides,
  };
  const calls = [];
  const run = (command, args) => {
    calls.push([command, ...args]);
    const line = args.join(' ');
    if (command === 'gh') {
      if (!s.gh) return null;
      if (line.endsWith('--jq .sha')) return s.remote;
      if (line.endsWith('/pulls'))
        return JSON.stringify([{ number: 7, merge_commit_sha: s.remote }]);
      if (line.startsWith('pr view')) return JSON.stringify(s.merged);
      if (line.startsWith('run list')) return JSON.stringify(s.runs);
      return JSON.stringify(line.includes('--head') ? s.own : s.open);
    }
    if (line.endsWith('HEAD') && args[0] === 'rev-parse') return s.head;
    if (line.endsWith('refs/heads/main')) return s.main;
    if (line.endsWith('refs/remotes/origin/main')) return s.origin;
    if (args[0] === 'branch') return s.branch;
    if (line.includes('status')) return s.dirty;
    if (args[0] === 'log') return '2026-12-28 feat: x\u001b[31m';
    if (args[0] === 'rev-list') return args[2].startsWith('origin') ? s.ahead : s.behind;
    if (args[0] === 'merge-base') return s.updated ? '' : null;
    if (args[0] === 'show') return line.includes('decisoes') ? s.questions : s.queue;
    return null;
  };
  const report = collect(run);
  return { report, calls, item: (id) => report.itens.find((entry) => entry.id === id) };
}

test('pós-merge conferido libera a próxima etapa e liga cada evidência à revisão', () => {
  const { report, item } = state();
  expect(report.bloqueios).toEqual([]);
  expect(report.proxima).toEqual({
    titulo: 'OT-06 — CI',
    arquivo: 'prompts/abertos/ot-06.md',
    permitida: true,
  });
  expect(item('ci-merge')).toMatchObject({ estado: 'confirmado', revisao: PR_HEAD });
  expect(item('ci-main').revisao).toBe(MAIN);
  expect(item('pages').revisao).toBe(MAIN);
  expect(item('decisoes').texto).toContain('10-tipos.md');
  expect(item('decisoes').texto).not.toContain('09.md');
  expect(format(report)).toContain('sem bloqueios detectados');
});

test('branch suja bloqueia sem revelar os arquivos, e diretório limpo não aprova testes', () => {
  const dirty = state({ branch: 'chore/x', dirty: 'M segredo.txt\n?? outro.txt' });
  expect(dirty.item('alteracoes').texto).toContain('2 caminho(s)');
  expect(JSON.stringify(dirty.report)).not.toContain('segredo');
  expect(dirty.report.proxima.permitida).toBe(false);
  const { item } = state();
  expect(item('alteracoes').texto).toContain('não indica testes aprovados');
  expect(item('testes-locais').estado).toBe('desconhecido');
});

test('PR aberto mostra os checks da revisão dele e espera o dono', () => {
  const branch = { branch: 'chore/x', head: HEAD, ahead: '1' };
  const { report, item } = state({ ...branch, own: [pull()], open: [pull()] });
  expect(item('ci-pr')).toMatchObject({ estado: 'confirmado', revisao: HEAD });
  expect(report.pendencias).toEqual(['Revisar e mesclar o PR #8.']);
  expect(report.proxima.permitida).toBe(false);

  const dirty = state({ ...branch, dirty: 'M a', own: [pull()] });
  expect(dirty.item('ci-pr').texto).toContain('não cobrem as alterações');

  const other = state({ ...branch, own: [pull({ headRefOid: OLD })] });
  expect(other.item('ci-pr')).toMatchObject({ estado: 'antigo', revisao: OLD });

  const failed = { ...ok('CI', 'Node 22'), conclusion: 'FAILURE' };
  const red = state({ ...branch, own: [pull({ statusCheckRollup: [failed] })] });
  expect(red.item('ci-pr').texto).toContain('reprovado (CI / Node 22)');
  expect(red.report.pendencias).toEqual([]);

  const draft = state({ ...branch, own: [pull({ isDraft: true })] });
  expect(draft.item('pr').texto).toContain('rascunho');
  expect(draft.report.pendencias).toEqual([]);
});

test('commits sem PR, PR de outra branch e branch atrasada bloqueiam', () => {
  const branch = { branch: 'chore/x', head: HEAD };
  expect(state({ ...branch, ahead: '1' }).report.bloqueios.join()).toContain('sem PR aberto');
  expect(state({ ...branch, behind: '2' }).report.bloqueios.join()).toContain('atrás');
  expect(state({ open: [pull()] }).report.bloqueios.join()).toContain('outro PR aberto: #8');
  const bot = state({ open: [pull({ author: { is_bot: true } })] });
  expect(bot.report.proxima.permitida).toBe(true);
  expect(bot.report.pendencias).toHaveLength(1);
});

test('main desatualizada marca a fila como antiga', () => {
  const both = state({ head: OLD, main: OLD, origin: OLD });
  expect(both.item('main')).toMatchObject({ estado: 'antigo', revisao: MAIN });
  expect(both.item('fila')).toMatchObject({ estado: 'antigo', revisao: OLD });
  expect(both.report.bloqueios.join()).toContain('Atualize a main');
  // Só a main local atrasada: a fila da origin/main continua confirmada.
  const local = state({ main: OLD });
  expect(local.item('main').estado).toBe('antigo');
  expect(local.item('fila').estado).toBe('confirmado');
  expect(local.report.proxima.permitida).toBe(false);
});

test('gh indisponível deixa o GitHub desconhecido e não libera a próxima etapa', () => {
  const { report, item } = state({ gh: false });
  for (const id of ['main', 'prs-abertos', 'merge', 'fila'])
    expect(item(id).estado).toBe('desconhecido');
  expect(item('branch').estado).toBe('confirmado');
  expect(item('ci-main')).toBeUndefined();
  expect(report.bloqueios.join()).toContain('GitHub indisponível');
  expect(report.proxima.permitida).toBe(false);
  expect(state({ gh: false, branch: 'chore/x' }).item('pr').estado).toBe('desconhecido');
});

test('o pós-merge exige o Pages e, se a branch estava atrasada, os workflows da main', () => {
  const running = { workflowName: 'CI', status: 'in_progress', conclusion: '' };
  const runs = [running, ok('pages-build-deployment')];
  expect(state({ runs }).report.proxima.permitida).toBe(true);
  expect(state({ runs, updated: false }).report.proxima.permitida).toBe(false);
  expect(state({ runs: [ok('CI')] }).report.bloqueios.join()).toContain('Pages');
  const failed = [{ ...ok('CI'), conclusion: 'failure' }, ok('pages-build-deployment')];
  expect(state({ runs: failed }).report.bloqueios.join()).toContain('workflows da main');
  const merged = pull({ statusCheckRollup: [] });
  expect(state({ merged }).report.bloqueios.join()).toContain('já mesclado');
});

test('checks: ausência não aprova e vale a execução mais recente', () => {
  expect(summarize([], 'CI').estado).toBe('desconhecido');
  expect(summarize([ok('CodeQL', 'js')], 'CI').estado).toBe('desconhecido');
  const first = { ...ok('CI', 'a'), conclusion: 'FAILURE', startedAt: '1' };
  const again = { ...ok('CI', 'a'), startedAt: '2' };
  expect(summarize([again, first], 'CI').estado).toBe('aprovado');
  expect(summarize([ok('CI', 'a'), { context: 'x', state: 'PENDING' }], 'CI')).toMatchObject({
    estado: 'pendente',
    pendentes: ['x'],
  });
  expect(summarize([ok('CI', 'a'), { context: 'x', state: 'ERROR' }], 'CI').falhas).toEqual(['x']);
});

test('fila e decisões ilegíveis viram desconhecido', () => {
  expect(nextStep('- [ ] [Fora](fora.md)')).toBeNull();
  expect(openQuestions(null)).toBeNull();
  const { report, item } = state({ queue: null, questions: null });
  expect(item('fila').estado).toBe('desconhecido');
  expect(item('decisoes').estado).toBe('desconhecido');
  expect(report.proxima).toBeNull();
  expect(format(report)).toContain('Não identificada');
});

test('só usa comandos de leitura e remove códigos de controle', () => {
  const { calls, report } = state({ branch: 'chore/x', own: [pull()] });
  const allowed =
    /^(git (rev-parse|branch --show-current|-c core\.fsmonitor=false status|log|rev-list|merge-base|show) ?|gh (api repos|pr list|pr view|run list) ?)/;
  for (const call of calls) expect(call.join(' ')).toMatch(allowed);
  expect(format(report)).not.toContain('\u001b');
});

test('a linha de comando aceita só --json e não expõe erros brutos', () => {
  const { report } = state();
  expect(JSON.parse(cli(['--json'], () => report).output)).toEqual(report);
  expect(cli([], () => report)).toEqual({ output: format(report), code: 0 });
  expect(cli(['--fetch'], () => report).code).toBe(2);
  const failure = cli(['--json'], () => {
    throw new Error('/home/pessoa/token');
  });
  expect(failure.code).toBe(2);
  expect(failure.output).not.toContain('pessoa');
  expect(() => collect(() => null)).toThrow('Git indisponível');
});
