/**
 * Impacto nos documentos (Estabilização 13d, Decisão 93).
 *
 * Sem argumentos: compara a branch com a `origin/main` (commits, mudanças sem commit e
 * arquivos novos) e lista os documentos que o PR precisa revisar, dizendo se eles já
 * mudaram. Também avisa, só nas linhas acrescentadas dos documentos ativos, os termos que
 * pedem uma conferência de sentido ("lição", uso sem rede, limites das vozes). Não reprova:
 * quem abre o PR atualiza os documentos ou justifica na seção "Documentation impact".
 *
 * Com `--pr-body <arquivo>`: confere que a seção "Documentation impact" do texto do PR foi
 * preenchida (a CI passa o texto pelo evento do PR, sem chamar a API). Reprova se faltar.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { addedLines } from './patch-coverage.js';
import { isHistorical, removeAll } from './docs-check.js';

/**
 * Os arquivos alterados de um `git diff --name-status`, com o estado (A, M, D, R…).
 * Um arquivo renomeado conta como apagado no caminho antigo e criado no novo.
 * @param {string} nameStatus
 * @returns {{ status: string, file: string }[]}
 */
export function changedFiles(nameStatus) {
  const changes = [];
  for (const line of nameStatus.split('\n')) {
    const [status, ...paths] = line.trim().split('\t');
    if (!status || paths.length === 0) continue;
    if (status.startsWith('R')) {
      changes.push({ status: 'D', file: paths[0] }, { status: 'A', file: paths[1] });
    } else {
      changes.push({ status: status[0], file: paths[0] });
    }
  }
  return changes;
}

const FORMAT_CODE =
  /^js\/(contracts|files|pdf|epub)\/|^js\/study\/(notebook[\w-]*|content-file)\.js$/;
const PUBLISHED = /^(index\.html|sw\.js|manifest\.json)$/;
const TOOLING =
  /^(scripts\/|\.github\/|\.husky\/|package\.json$|eslint\.config\.js$|vitest\.config\.js$|playwright\.config\.js$)/;
const APP_CODE = /^(js|css)\/.+\.(js|css)$/;

/**
 * O que cada arquivo alterado pede para revisar.
 * @param {{ status: string, file: string }[]} changes
 * @param {Map<string, string>} featurePages páginas de `docs/funcionalidades/` e o texto delas
 * @returns {{ trigger: string, docs: string[], covered: boolean, hint: string }[]}
 */
export function impactSignals(changes, featurePages) {
  const changed = new Set(changes.map((change) => change.file));
  const touched = (docs) =>
    docs.some((doc) => changed.has(doc) || [...changed].some((f) => f.startsWith(doc)));
  const signals = [];
  const add = (trigger, docs, hint) =>
    signals.push({ trigger, docs, covered: touched(docs), hint });

  for (const { status, file } of changes) {
    if (/^js\/.+\.js$/.test(file)) {
      const pages = [...featurePages]
        .filter(([, text]) => text.includes(file))
        .map(([page]) => page);
      add(
        file,
        pages.length ? pages : ['docs/funcionalidades/', 'docs/ARQUITETURA.md'],
        pages.length
          ? 'a página da funcionalidade cita este módulo'
          : 'nenhuma página cita o módulo: confira a funcionalidade afetada e a ARQUITETURA'
      );
    }
    if (FORMAT_CODE.test(file)) {
      add(
        file,
        ['docs/FORMATO-'],
        'formato, Caderno ou livro: o FORMATO-* e a matriz de preservação'
      );
    }
    if (APP_CODE.test(file) && status === 'A') {
      add(file, ['sw.js'], 'arquivo novo do app: entra no APP_FILES do sw.js');
    }
    if (PUBLISHED.test(file)) {
      add(file, ['CHANGELOG.md'], 'arquivo publicado do app: versão e CHANGELOG (Decisão 62)');
    }
    if (TOOLING.test(file)) {
      add(file, ['CONTRIBUTING.md'], 'ferramenta ou fluxo: o CONTRIBUTING descreve o comando');
    }
    if (
      /^prompts\/(abertos|feitos|estabilizacao\/(abertos|feitos))\/[^/]+\.md$/.test(file) &&
      status !== 'M'
    ) {
      add(
        file,
        [
          'prompts/README.md',
          'prompts/planejamento/saidas/estabilizacao-13c-rastreabilidade.md',
          'prompts/estabilizacao/README.md',
        ],
        'prompt criado, movido ou apagado: a fila, a rodada e a rastreabilidade'
      );
    }
  }
  return signals;
}

/** Os termos que pedem conferência de sentido nas linhas novas dos documentos ativos. */
export const SEMANTIC_TERMS = [
  {
    pattern: /(?<!\p{L})li(ção|ções)(?!\p{L})/iu,
    hint: 'texto novo usa "Conteúdo" (CLAUDE.md); só os rótulos que a recuperação lê e as citações ficam com "lição"',
  },
  {
    pattern: /\b(sem rede|sem internet|offline)\b/i,
    hint: 'até o Prompt 40, não prometer uso sem rede do app nem da voz (Decisão 54)',
  },
  {
    pattern: /\bvoz(es)?\b.*\b(online|nuvem|local|locais)\b|\b(online|nuvem)\b.*\bvoz(es)?\b/i,
    hint: 'limites das vozes: autorização antes da voz online e escolha só durante a visita (Decisão 89)',
  },
];

/**
 * Avisos de sentido nas linhas acrescentadas dos documentos ativos (fora do histórico).
 * @param {Map<string, Set<number>>} added
 * @param {(file: string) => string} read
 */
export function semanticWarnings(added, read) {
  const warnings = [];
  for (const [file, lines] of added) {
    if (!file.endsWith('.md') || isHistorical(file)) continue;
    const text = read(file).split('\n');
    for (const line of [...lines].sort((a, b) => a - b)) {
      const content = text[line - 1] ?? '';
      for (const { pattern, hint } of SEMANTIC_TERMS) {
        if (pattern.test(content)) warnings.push({ file, line, hint });
      }
    }
  }
  return warnings;
}

export const PR_SECTION = 'Documentation impact';

/**
 * A seção "Documentation impact" do texto do PR está preenchida (sem contar os comentários
 * do modelo).
 * @param {string} body
 */
export function checkPrBody(body) {
  const section = new RegExp(
    `^##\\s+${PR_SECTION}\\s*$([\\s\\S]*?)(?=^##\\s|(?![\\s\\S]))`,
    'm'
  ).exec((body ?? '').replace(/\r\n/g, '\n'));
  if (!section) return `falta a seção "## ${PR_SECTION}" no texto do PR (modelo do PR)`;
  const content = removeAll(section[1], /<!--[\s\S]*?-->/g).trim();
  if (!content) {
    return `a seção "${PR_SECTION}" está vazia: liste os documentos atualizados ou justifique a ausência de impacto`;
  }
  return null;
}

/** Monta o relatório local. */
export function report(signals, warnings) {
  const lines = [];
  const open = signals.filter((signal) => !signal.covered);
  if (signals.length === 0)
    lines.push('docs-impact: nenhum arquivo alterado pede revisão de documentos.');
  for (const signal of signals) {
    lines.push(
      `${signal.covered ? 'ok ' : 'rev'} ${signal.trigger} → ${signal.docs.join(', ')} (${signal.hint})`
    );
  }
  for (const warning of warnings) {
    lines.push(`aviso ${warning.file}:${warning.line} — ${warning.hint}`);
  }
  if (open.length || warnings.length) {
    lines.push(
      `docs-impact: ${open.length} revisão(ões) e ${warnings.length} aviso(s). Atualize os documentos ou justifique em "${PR_SECTION}" no PR.`
    );
  }
  return lines;
}

function run(root, args) {
  if (args[0] === '--pr-body') {
    const problem = checkPrBody(readFileSync(args[1], 'utf8'));
    if (problem) {
      console.error(`docs-impact: ${problem}.`);
      return 1;
    }
    console.log(`docs-impact: a seção "${PR_SECTION}" está preenchida.`);
    return 0;
  }
  const git = (...gitArgs) => execFileSync('git', gitArgs, { cwd: root, encoding: 'utf8' });
  let base;
  try {
    base = git('merge-base', 'origin/main', 'HEAD').trim();
  } catch {
    console.warn('docs-impact: sem a origin/main (git fetch origin main); conferência pulada.');
    return 0;
  }
  const untracked = git('ls-files', '--others', '--exclude-standard').split('\n').filter(Boolean);
  const changes = [
    ...changedFiles(git('diff', '--name-status', '-M', base)),
    ...untracked.map((file) => ({ status: 'A', file })),
  ];
  const read = (file) => readFileSync(path.join(root, file), 'utf8');
  const featurePages = new Map(
    git('ls-files', 'docs/funcionalidades')
      .split('\n')
      .filter((file) => file.endsWith('.md'))
      .map((file) => [file, read(file)])
  );
  const added = addedLines(git('diff', '-U0', base, '--', '*.md'));
  for (const file of untracked.filter((name) => name.endsWith('.md'))) {
    added.set(
      file,
      new Set(
        read(file)
          .split('\n')
          .map((_, index) => index + 1)
      )
    );
  }
  for (const line of report(impactSignals(changes, featurePages), semanticWarnings(added, read))) {
    console.log(line);
  }
  return 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = run(process.cwd(), process.argv.slice(2));
}
