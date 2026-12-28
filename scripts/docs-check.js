/**
 * Conferência dos documentos (Estabilização 13d, Decisões 93, 94 e 96).
 *
 * Lê só arquivos do repositório, sem rede, e reprova o `npm run check` quando uma regra
 * objetiva falha: links e âncoras, caminhos de código citados nos documentos ativos, órfãos
 * e índices, IDs por fila, dependências, instruções sincronizadas, release 32/33, contrato
 * dos prompts e mapas do Cartographer fora do repositório. Cada erro diz o arquivo, a linha,
 * a regra e o que fazer. As exceções ficam em `scripts/docs-check/exceptions.json`, cada uma
 * com o motivo; uma exceção sem motivo ou que deixou de ser usada também reprova.
 *
 * As funções recebem um "repositório" em memória (`{ files, exists }`), para os testes
 * montarem casos válidos e inválidos sem tocar no disco.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** Pastas que não são documentação do projeto. */
const SKIPPED_DIRS = new Set([
  '.git',
  'node_modules',
  'coverage',
  'playwright-report',
  'test-results',
]);

/** Documentos que descrevem o estado atual: os caminhos de código citados neles existem. */
export const CURRENT_STATE_DOCS = [
  /^docs\/(?!ROADMAP\.md$)[^/]+\.md$/,
  /^docs\/funcionalidades\/[^/]+\.md$/,
  /^(README|CONTRIBUTING|CLAUDE|AGENTS|SECURITY)\.md$/,
  /^prompts\/(CONTRATO|MODELO)\.md$/,
];

/** Registro histórico: preservado como foi escrito (Decisão 93). */
export const HISTORICAL_DOCS = [
  /^CHANGELOG\.md$/,
  /^DECISOES\.md$/,
  /^PLANO-DE-MELHORIAS\.md$/,
  /^docs\/ROADMAP\.md$/,
  /^prompts\/nomes\.md$/,
  /^prompts\/decisoes\//,
  /^prompts\/planejamento\/(contexto|saidas)\//,
];

export const TRACEABILITY = 'prompts/planejamento/saidas/estabilizacao-13c-rastreabilidade.md';
export const QUEUE = 'prompts/README.md';
export const ROUND = 'prompts/estabilizacao/README.md';
export const FEATURES = 'docs/FUNCIONALIDADES.md';
/** Um prompt da fila, da rodada ou do planejamento, ou na pasta antiga dos concluídos. */
const PROMPT_FILE = /^prompts\/(?:estabilizacao\/)?(abertos|feitos|planejamento)\/[^/]+\.md$/;
/** O link de um prompt executado: a versão dele num commit, com o SHA completo. */
const PINNED = /^https:\/\/github\.com\/Joshpcbrrj\/projeto-palavras\/blob\/[0-9a-f]{40}\//;
const RELEASE_PROMPTS = new Set(['32', '33']);
const CODE_PATH = /`((?:js|tests|e2e|css|scripts|docs)\/[\w./-]+\.(?:js|mjs|css|md|json|html))`/g;

const matchesAny = (patterns, file) => patterns.some((pattern) => pattern.test(file));
export const isHistorical = (file) => matchesAny(HISTORICAL_DOCS, file);

/**
 * O texto com os blocos de código cercados e o código em linha trocados por espaços, sem
 * mudar as linhas: os links dentro deles são exemplos, não referências.
 * @param {string} text
 */
export function stripCode(text) {
  const blank = (chunk) => chunk.replace(/[^\n]/g, ' ');
  return text.replace(/^(```|~~~)[^\n]*\n[\s\S]*?^\1[^\n]*$/gm, blank).replace(/`[^`\n]+`/g, blank);
}

/**
 * Aplica a troca até o texto não mudar mais: uma remoção só pode juntar pedaços que formam
 * de novo o padrão (como `<<a>b>` ou `<!<!---->--`).
 * @param {string} text
 * @param {RegExp} pattern
 */
export function removeAll(text, pattern) {
  let previous;
  let current = text;
  do {
    previous = current;
    current = current.replace(pattern, '');
  } while (current !== previous);
  return current;
}

/**
 * A âncora que o GitHub gera para um título.
 * @param {string} heading
 */
export function githubSlug(heading) {
  return removeAll(heading.replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1'), /<[^<>]*>/g)
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\p{M}\s_-]/gu, '')
    .replace(/\s/g, '-');
}

/**
 * As âncoras de um documento Markdown: títulos (com o sufixo -1, -2 das repetições) e
 * `<a id>`/`<a name>`.
 * @param {string} text
 */
export function anchorsOf(text) {
  const anchors = new Set();
  const seen = new Map();
  for (const line of text.replace(/^(```|~~~)[^\n]*\n[\s\S]*?^\1[^\n]*$/gm, '').split('\n')) {
    const heading = /^#{1,6}\s+(.*?)\s*#*\s*$/.exec(line);
    if (heading) {
      const base = githubSlug(heading[1].replace(/`/g, ''));
      const count = seen.get(base) ?? 0;
      seen.set(base, count + 1);
      anchors.add(count ? `${base}-${count}` : base);
    }
    for (const id of line.matchAll(/<a\s+(?:id|name)="([^"]+)"/g)) anchors.add(id[1]);
  }
  return anchors;
}

/**
 * Links relativos de um documento, com a linha de cada um.
 * @param {string} text
 * @returns {{ line: number, target: string }[]}
 */
export function linksOf(text) {
  const links = [];
  stripCode(text)
    .split('\n')
    .forEach((content, index) => {
      for (const match of content.matchAll(/\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g)) {
        const target = match[1];
        if (/^[a-z][a-z0-9+.-]*:/i.test(target)) continue;
        links.push({ line: index + 1, target });
      }
    });
  return links;
}

const lineOf = (text, index) => text.slice(0, index).split('\n').length;

/** Junta caminhos com `/`, resolvendo `.` e `..` a partir da raiz do repositório. */
function resolveFrom(file, target) {
  return path.posix.normalize(path.posix.join(path.posix.dirname(file), target));
}

/** O caminho no repositório de um link relativo ou fixado num commit. */
const promptPath = (file, target) =>
  PINNED.test(target) ? target.replace(PINNED, '') : resolveFrom(file, target);

const safeDecode = (value) => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

/**
 * Links e âncoras: o arquivo de destino existe e a âncora existe nele. Um link para um
 * prompt que saiu da pasta lembra do link do commit.
 */
export function checkLinks(repo) {
  const problems = [];
  for (const [file, text] of repo.files) {
    for (const { line, target } of linksOf(text)) {
      const [rawPath, rawAnchor] = target.split('#');
      const targetPath = rawPath ? resolveFrom(file, safeDecode(rawPath)) : file;
      if (rawPath && !repo.exists(targetPath)) {
        problems.push({
          rule: 'link',
          file,
          line,
          detail: target,
          message: PROMPT_FILE.test(targetPath)
            ? 'o prompt não existe aqui: corrija o nome ou, se ele foi executado e apagado, use o link do commit (prompts/CONTRATO.md)'
            : 'o arquivo de destino não existe: corrija o caminho ou o nome',
        });
        continue;
      }
      if (rawAnchor === undefined || !targetPath.endsWith('.md')) continue;
      const anchor = safeDecode(rawAnchor).toLowerCase();
      if (!repo.files.has(targetPath) || anchorsOf(repo.files.get(targetPath)).has(anchor))
        continue;
      problems.push({
        rule: 'anchor',
        file,
        line,
        detail: target,
        message: `a âncora #${anchor} não existe em ${targetPath}: confira o título de destino`,
      });
    }
  }
  return problems;
}

/** Caminhos de código e de testes citados entre crases nos documentos do estado atual. */
export function checkCodePaths(repo) {
  const problems = [];
  for (const [file, text] of repo.files) {
    if (!matchesAny(CURRENT_STATE_DOCS, file)) continue;
    const prose = text.replace(/^(```|~~~)[^\n]*\n[\s\S]*?^\1[^\n]*$/gm, (c) =>
      c.replace(/[^\n]/g, ' ')
    );
    for (const match of prose.matchAll(CODE_PATH)) {
      if (repo.exists(match[1])) continue;
      problems.push({
        rule: 'code-path',
        file,
        line: lineOf(prose, match.index),
        detail: match[1],
        message:
          'o arquivo citado não existe: atualize o caminho ou registre a exceção com o motivo',
      });
    }
  }
  return problems;
}

/** Os links de um documento já resolvidos a partir dele. */
const linkedFrom = (repo, file) =>
  new Set(
    linksOf(repo.files.get(file) ?? '')
      .map(({ target }) => target.split('#')[0])
      .filter(Boolean)
      .map((target) => resolveFrom(file, safeDecode(target)))
  );

/** Arquivos de uma pasta (sem subpastas) que estão no repositório em memória. */
const filesIn = (repo, dir) =>
  [...repo.files.keys()].filter(
    (file) => path.posix.dirname(file) === dir && file !== `${dir}/README.md`
  );

/**
 * Órfãos e índices: cada página de `docs/funcionalidades/` está no índice; cada prompt
 * aberto está na fila e na rastreabilidade; cada etapa aberta da rodada, na tabela dela.
 */
export function checkOrphans(repo) {
  const problems = [];
  const indexes = [
    { dir: 'docs/funcionalidades', index: FEATURES, what: 'no índice das funcionalidades' },
    { dir: 'prompts/abertos', index: QUEUE, what: 'na ordem da fila' },
    { dir: 'prompts/abertos', index: TRACEABILITY, what: 'na rastreabilidade dos IDs' },
    { dir: 'prompts/estabilizacao/abertos', index: ROUND, what: 'na tabela da rodada' },
  ];
  for (const { dir, index, what } of indexes) {
    if (!repo.files.has(index)) continue;
    const linked = linkedFrom(repo, index);
    for (const file of filesIn(repo, dir)) {
      if (linked.has(file)) continue;
      problems.push({
        rule: 'orphan',
        file,
        line: 1,
        detail: index,
        message: `o arquivo não aparece ${what} (${index}): acrescente a linha ou mova o arquivo`,
      });
    }
  }
  return problems;
}

const idOfFile = (file) => /^(?:E)?0*(\d+[a-z]?)-/.exec(path.posix.basename(file))?.[1];
const normalizeId = (id) => id.replace(/^0+(?=\d)/, '');

/**
 * A tabela da rastreabilidade (seção 5): ID, arquivo e linha de cada prompt.
 * @returns {{ id: string, file: string, open: boolean, line: number }[]}
 */
export function traceabilityRows(repo) {
  const text = repo.files.get(TRACEABILITY);
  if (!text) return [];
  const rows = [];
  text.split('\n').forEach((content, index) => {
    const row = /^\|\s*(\d+[a-z]?)\s*\|\s*\[[^\]]*\]\(([^)]+)\)/.exec(content);
    if (!row) return;
    const file = promptPath(TRACEABILITY, row[2]);
    const open = !PINNED.test(row[2]) && file.includes('/abertos/');
    rows.push({ id: row[1], file, open, line: index + 1 });
  });
  return rows;
}

/**
 * Os prompts da fila, na ordem: estado, ID, arquivo e linha. Os feitos apontam para o
 * commit. Os da numeração antiga repetem IDs de hoje, mas vêm antes na lista: vale o último.
 * @returns {{ done: boolean, id: string, file: string, line: number }[]}
 */
export function queueItems(repo) {
  const text = repo.files.get(QUEUE);
  if (!text) return [];
  const items = [];
  text.split('\n').forEach((content, index) => {
    const item = /^- \[( |x)\] \[(\d+[a-z]?) — [^\]]*\]\(([^)]+)\)/.exec(content);
    if (!item) return;
    const file = promptPath(QUEUE, item[3]);
    if (!PROMPT_FILE.test(file)) return;
    items.push({ done: item[1] === 'x', id: item[2], file, line: index + 1 });
  });
  return items;
}

/**
 * IDs por fila: na rastreabilidade, cada ID é único e bate com o nome do arquivo; nenhum
 * prompt executado fica no repositório; os abertos da fila são os mesmos da tabela. Na rodada de
 * Estabilização, cada etapa é única e bate com o arquivo. O mesmo número em filas
 * diferentes (Estabilização 13 e Prompt 13) não é conflito.
 */
export function checkIds(repo) {
  const problems = checkExecutedPrompts(repo);
  const rows = traceabilityRows(repo);
  const seen = new Map();
  for (const row of rows) {
    if (seen.has(row.id)) {
      problems.push({
        rule: 'id',
        file: TRACEABILITY,
        line: row.line,
        detail: row.id,
        message: `o ID ${row.id} se repete nesta fila (linha ${seen.get(row.id)}): cada ID aparece uma vez`,
      });
    }
    seen.set(row.id, row.line);
    const fileId = idOfFile(row.file);
    if (fileId && normalizeId(fileId) !== row.id) {
      problems.push({
        rule: 'id',
        file: TRACEABILITY,
        line: row.line,
        detail: row.id,
        message: `o ID ${row.id} aponta para ${path.posix.basename(row.file)}: o nome do arquivo deve começar pelo ID`,
      });
    }
  }

  const open = queueItems(repo).filter((item) => !item.done);
  const openInTable = new Set(rows.filter((row) => row.open).map((r) => r.id));
  for (const item of open) {
    if (rows.length && !openInTable.has(item.id)) {
      problems.push({
        rule: 'id',
        file: QUEUE,
        line: item.line,
        detail: item.id,
        message: `o Prompt ${item.id} está aberto na fila, mas não está aberto na rastreabilidade: atualize a linha dele`,
      });
    }
  }
  const openInQueue = new Set(open.map((item) => item.id));
  for (const row of rows) {
    if (row.open && open.length && !openInQueue.has(row.id)) {
      problems.push({
        rule: 'id',
        file: TRACEABILITY,
        line: row.line,
        detail: row.id,
        message: `o ID ${row.id} está aberto na rastreabilidade, mas não na fila: confira a ordem e a pasta`,
      });
    }
  }

  const round = repo.files.get(ROUND);
  if (round) {
    const stages = new Map();
    round.split('\n').forEach((content, index) => {
      const stage = /^\|\s*\[(\d+) — [^\]]*\]\(([^)]+)\)/.exec(content);
      if (!stage) return;
      const [, id, link] = stage;
      const file = promptPath(ROUND, link);
      if (!PROMPT_FILE.test(file)) return;
      if (stages.has(id)) {
        problems.push({
          rule: 'id',
          file: ROUND,
          line: index + 1,
          detail: id,
          message: `a etapa ${id} se repete na rodada (linha ${stages.get(id)})`,
        });
      }
      stages.set(id, index + 1);
      if (idOfFile(file) !== undefined && normalizeId(idOfFile(file)) !== normalizeId(id)) {
        problems.push({
          rule: 'id',
          file: ROUND,
          line: index + 1,
          detail: id,
          message: `a etapa ${id} aponta para ${path.posix.basename(file)}: o nome do arquivo deve começar pelo número`,
        });
      }
    });
  }
  return problems;
}

/**
 * Todo prompt executado é apagado (Decisão 103): nenhum fica em `feitos/`, nem em `abertos/`
 * ou no planejamento com "Feito" marcado, e um item `[x]` da fila aponta para a versão do commit.
 */
function checkExecutedPrompts(repo) {
  const problems = [];
  for (const [file, text] of repo.files) {
    const folder = PROMPT_FILE.exec(file)?.[1];
    if (!folder) continue;
    const box = /^- \[x\] Feito\s*$/m.exec(text);
    if (folder !== 'feitos' && !box) continue;
    problems.push({
      rule: 'id',
      file,
      line: box ? lineOf(text, box.index) : 1,
      detail: box ? box[0].trim() : 'feitos/',
      message:
        'o prompt foi executado: apague o arquivo e troque os links pelos do commit (prompts/CONTRATO.md, Decisão 103)',
    });
  }
  for (const item of queueItems(repo)) {
    if (!item.done || !repo.files.has(item.file)) continue;
    problems.push({
      rule: 'id',
      file: QUEUE,
      line: item.line,
      detail: item.id,
      message: `o Prompt ${item.id} está marcado como feito, mas o arquivo continua no repositório: apague-o ou desmarque a linha`,
    });
  }
  return problems;
}

/**
 * As dependências escritas numa frase "Depende do(s) Prompt(s) …".
 * @param {string} text
 * @returns {{ id: string, line: number }[]}
 */
export function dependenciesOf(text) {
  const dependencies = [];
  for (const sentence of text.matchAll(/\bDepende\s[^.\n]*/g)) {
    for (const list of sentence[0].matchAll(
      /\bPrompts?\s+(\d+[a-z]?(?:\s*(?:,|\be\b)\s*\d+[a-z]?)*)/g
    )) {
      for (const id of list[1].split(/\s*(?:,|\be\b)\s*/)) {
        dependencies.push({ id, line: lineOf(text, sentence.index) });
      }
    }
  }
  return dependencies;
}

/**
 * Dependências: cada Prompt citado na frase "Depende…" de um prompt aberto existe na fila
 * e vem antes dele (ou já foi feito). Uma dependência que vem depois é um ciclo indevido.
 */
export function checkDependencies(repo) {
  const problems = [];
  const items = queueItems(repo);
  const position = new Map(items.map((item, index) => [item.id, index]));
  for (const item of items.filter((entry) => !entry.done)) {
    const text = repo.files.get(item.file);
    if (!text) continue;
    for (const dependency of dependenciesOf(text)) {
      if (!position.has(dependency.id)) {
        problems.push({
          rule: 'dependency',
          file: item.file,
          line: dependency.line,
          detail: `Prompt ${dependency.id}`,
          message: `a dependência Prompt ${dependency.id} não está na fila: corrija o número`,
        });
      } else if (position.get(dependency.id) > position.get(item.id)) {
        problems.push({
          rule: 'dependency',
          file: item.file,
          line: dependency.line,
          detail: `Prompt ${dependency.id}`,
          message: `o Prompt ${item.id} depende do ${dependency.id}, que vem depois na fila: ciclo indevido`,
        });
      }
    }
  }
  return problems;
}

/** `CLAUDE.md` e `AGENTS.md` são iguais (a fonte é o `CLAUDE.md`). */
export function checkInstructions(repo) {
  const source = repo.files.get('CLAUDE.md');
  const mirror = repo.files.get('AGENTS.md');
  if (source === undefined || source === mirror) return [];
  return [
    {
      rule: 'instructions',
      file: 'AGENTS.md',
      line: 1,
      detail: 'CLAUDE.md',
      message: 'AGENTS.md difere de CLAUDE.md: edite o CLAUDE.md e rode npm run instructions:sync',
    },
  ];
}

/** Só os Prompts 32 e 33 abrem PR contra `release/4.0.0`, e os dois dizem isso. */
export function checkRelease(repo) {
  const problems = [];
  for (const item of queueItems(repo).filter((entry) => !entry.done)) {
    const text = repo.files.get(item.file);
    if (!text) continue;
    const mention = /contra `?release\/4\.0\.0`?/.exec(text);
    if (RELEASE_PROMPTS.has(item.id) && !mention) {
      problems.push({
        rule: 'release',
        file: item.file,
        line: 1,
        detail: 'release/4.0.0',
        message:
          'os Prompts 32 e 33 abrem PR contra `release/4.0.0`: escreva isso no Git do prompt',
      });
    }
    if (!RELEASE_PROMPTS.has(item.id) && mention) {
      problems.push({
        rule: 'release',
        file: item.file,
        line: lineOf(text, mention.index),
        detail: mention[0],
        message: 'só os Prompts 32 e 33 abrem PR contra `release/4.0.0`; os outros vão para a main',
      });
    }
  }
  return problems;
}

/** Cada prompt aberto tem a caixa "Feito" e o critério da Decisão 94 (contrato e modelo). */
export function checkPromptContracts(repo) {
  const problems = [];
  for (const dir of ['prompts/abertos', 'prompts/estabilizacao/abertos']) {
    for (const file of filesIn(repo, dir)) {
      const text = repo.files.get(file);
      if (!/^- \[ \] Feito\s*$/m.test(text)) {
        problems.push({
          rule: 'prompt-contract',
          file,
          line: 1,
          detail: '- [ ] Feito',
          message: 'falta a caixa "- [ ] Feito" logo abaixo do título (prompts/MODELO.md)',
        });
      }
      if (
        dir === 'prompts/abertos' &&
        !text.includes('Critério da revisão de qualidade (Decisão 94)')
      ) {
        problems.push({
          rule: 'prompt-contract',
          file,
          line: 1,
          detail: 'Decisão 94',
          message:
            'falta o "Critério da revisão de qualidade (Decisão 94)" da linha do ID na rastreabilidade',
        });
      }
    }
  }
  return problems;
}

/**
 * Cartographer: o CONTRIBUTING guarda a orientação local, e nenhum mapa fica no
 * repositório (CLAUDE.md; a skill global não é alterada).
 */
export function checkCartographer(repo) {
  const problems = [];
  const guide = repo.files.get('CONTRIBUTING.md');
  if (guide !== undefined && !anchorsOf(guide).has('cartographer-e-revisões-estruturais')) {
    problems.push({
      rule: 'cartographer',
      file: 'CONTRIBUTING.md',
      line: 1,
      detail: 'Cartographer e revisões estruturais',
      message: 'falta a seção "Cartographer e revisões estruturais", que guarda a orientação local',
    });
  }
  for (const dir of repo.dirs ?? []) {
    if (!/(^|\/)\.?cartographer[^/]*$/i.test(dir)) continue;
    problems.push({
      rule: 'cartographer',
      file: dir,
      line: 1,
      detail: dir,
      message: 'mapas do Cartographer ficam fora do repositório: apague a pasta',
    });
  }
  return problems;
}

export const RULES = [
  checkLinks,
  checkCodePaths,
  checkOrphans,
  checkIds,
  checkDependencies,
  checkInstructions,
  checkRelease,
  checkPromptContracts,
  checkCartographer,
];

/**
 * Aplica as exceções: cada uma (regra, arquivo e trecho) cala os problemas iguais. Uma
 * exceção sem motivo, ou que não calou nada, vira problema.
 * @param {object[]} problems
 * @param {{ rule: string, file: string, detail: string, reason: string }[]} exceptions
 */
export function applyExceptions(problems, exceptions) {
  const used = new Set();
  const kept = problems.filter((problem) => {
    const index = exceptions.findIndex(
      (exception) =>
        exception.rule === problem.rule &&
        exception.file === problem.file &&
        exception.detail === problem.detail
    );
    if (index === -1) return true;
    used.add(index);
    return false;
  });
  exceptions.forEach((exception, index) => {
    if (!exception.reason?.trim()) {
      kept.push({
        rule: 'exception',
        file: 'scripts/docs-check/exceptions.json',
        line: 1,
        detail: `${exception.rule} ${exception.file} ${exception.detail}`,
        message: 'a exceção precisa de um motivo (campo "reason")',
      });
    } else if (!used.has(index)) {
      kept.push({
        rule: 'exception',
        file: 'scripts/docs-check/exceptions.json',
        line: 1,
        detail: `${exception.rule} ${exception.file} ${exception.detail}`,
        message: 'a exceção não é mais usada: apague-a',
      });
    }
  });
  return kept;
}

/** Roda todas as regras e as exceções. */
export function checkDocs(repo, exceptions = []) {
  return applyExceptions(
    RULES.flatMap((rule) => rule(repo)),
    exceptions
  );
}

/** Uma linha legível por problema. */
export const formatProblem = (problem) =>
  `${problem.file}:${problem.line} [${problem.rule}] ${problem.detail} — ${problem.message}`;

/** Lê o repositório do disco: os `.md` e as pastas, fora das que não são do projeto. */
export function loadRepo(root) {
  const files = new Map();
  const dirs = [];
  const walk = (dir) => {
    for (const entry of readdirSync(path.join(root, dir), { withFileTypes: true })) {
      if (SKIPPED_DIRS.has(entry.name)) continue;
      const relative = dir ? `${dir}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        dirs.push(relative);
        walk(relative);
      } else if (entry.name.endsWith('.md')) {
        files.set(relative, readFileSync(path.join(root, relative), 'utf8').replace(/\r\n/g, '\n'));
      }
    }
  };
  walk('');
  return { files, dirs, exists: (file) => existsSync(path.join(root, file)) };
}

export const EXCEPTIONS_FILE = 'scripts/docs-check/exceptions.json';

/** Executa a conferência e devolve o código de saída. */
export function main(root = process.cwd(), log = console) {
  const repo = loadRepo(root);
  const exceptions = JSON.parse(readFileSync(path.join(root, EXCEPTIONS_FILE), 'utf8'));
  const problems = checkDocs(repo, exceptions);
  if (problems.length === 0) {
    log.log(`docs-check: ${repo.files.size} documentos conferidos, sem problemas.`);
    return 0;
  }
  for (const problem of problems) log.error(formatProblem(problem));
  log.error(`docs-check: ${problems.length} problema(s). Regras e exceções: CONTRIBUTING.md.`);
  return 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main();
}
