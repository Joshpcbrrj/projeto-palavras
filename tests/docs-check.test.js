import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, expect, test } from 'vitest';

import {
  anchorsOf,
  applyExceptions,
  checkCartographer,
  checkCodePaths,
  checkDependencies,
  checkDocs,
  checkIds,
  checkInstructions,
  checkLinks,
  checkOrphans,
  checkPromptContracts,
  checkRelease,
  dependenciesOf,
  formatProblem,
  githubSlug,
  isHistorical,
  linksOf,
  main,
  removeAll,
  stripCode,
  QUEUE,
  ROUND,
  TRACEABILITY,
} from '../scripts/docs-check.js';

/** Um repositório em memória: os documentos e, à parte, os outros arquivos que existem. */
function repoOf(files, others = [], dirs = []) {
  const map = new Map(Object.entries(files));
  const all = new Set([...map.keys(), ...others]);
  return { files: map, dirs, exists: (file) => all.has(file) };
}

const prompt = (title, done = false, extra = '') =>
  `# ${title}\n\n**Critério da revisão de qualidade (Decisão 94)** — foco.\n\n- [${done ? 'x' : ' '}] Feito\n\n${extra}\n`;

/** O link de um prompt executado e apagado: a versão dele num commit. */
const pinned = (file) =>
  `https://github.com/Joshpcbrrj/projeto-palavras/blob/${'a1'.repeat(20)}/prompts/${file}`;

/** Uma fila mínima válida: o 1 feito, o 3 e o 13a abertos, a etapa 13 da rodada aberta. */
function queueRepo(overrides = {}) {
  return repoOf({
    [QUEUE]: [
      '# Prompts',
      `- [x] [1 — CSS](${pinned('feitos/01-css.md')})`,
      '- [ ] [3 — Fluxo](abertos/03-fluxo.md)',
      '- [ ] [13a — Tipos](abertos/13a-tipos.md)',
    ].join('\n'),
    [TRACEABILITY]: [
      '## 5. Rastreabilidade',
      '| ID  | Arquivo |',
      '| --- | ------- |',
      '| 3   | [03-fluxo](../../prompts/abertos/03-fluxo.md) |',
      '| 13a | [13a-tipos](../../prompts/abertos/13a-tipos.md) |',
    ].join('\n'),
    [ROUND]: [
      '| Etapa | Dependência |',
      '| --- | --- |',
      `| [12 — Funcionalidades](${pinned('estabilizacao/feitos/12-funcionalidades.md')}) | 11 |`,
      '| [13 — Consistência](abertos/13-consistencia.md) | 12 |',
    ].join('\n'),
    'prompts/abertos/03-fluxo.md': prompt('PROMPT 3', false, 'Depende do Prompt 1.'),
    'prompts/abertos/13a-tipos.md': prompt('PROMPT 13a', false, 'Depende dos Prompts 1 e 3.'),
    'prompts/estabilizacao/abertos/13-consistencia.md': '# 13\n\n- [ ] Feito\n',
    ...overrides,
  });
}

describe('leitura do Markdown', () => {
  test('a âncora segue o GitHub, com acentos, crases, links e títulos repetidos', () => {
    expect(githubSlug('Número antigo → número novo (Decisão 81m, 17/12/2026)')).toBe(
      'número-antigo--número-novo-decisão-81m-17122026'
    );
    expect(githubSlug('[Ordem](x.md) e `código`')).toBe('ordem-e-código');
    const anchors = anchorsOf('# Testes\n## Testes\n```\n# não é título\n```\n<a id="livre"></a>');
    expect([...anchors]).toEqual(['testes', 'testes-1', 'livre']);
  });

  test('a remoção repete até não sobrar o padrão, mesmo com pedaços que se juntam', () => {
    expect(removeAll('a<<b>script>c', /<[^<>]*>/g)).toBe('ac');
    expect(githubSlug('Título <<b>script> final')).toBe('título--final');
  });

  test('os links dentro de código são exemplos e não contam', () => {
    const text = 'Ver [a](a.md).\n```md\n[b](b.md)\n```\n`[c](c.md)` e [site](https://x.org)';
    expect(stripCode(text).split('\n')).toHaveLength(text.split('\n').length);
    expect(linksOf(text)).toEqual([{ line: 1, target: 'a.md' }]);
  });

  test('o histórico fica de fora das regras de estado atual', () => {
    expect(isHistorical('prompts/decisoes/01-formato.md')).toBe(true);
    expect(isHistorical('DECISOES.md')).toBe(true);
    expect(isHistorical('docs/plans/PLANO-DE-MELHORIAS.md')).toBe(true);
    expect(isHistorical('docs/plans/PLANO-EVOLUCAO.md')).toBe(false);
    expect(isHistorical('docs/ARQUITETURA.md')).toBe(false);
  });
});

describe('links e âncoras', () => {
  test('aceita link e âncora existentes, inclusive na mesma página', () => {
    const repo = repoOf(
      {
        'a.md': '# Início\n[b](docs/b.md#parte) [aqui](#início) [img](img.png)',
        'docs/b.md': '## Parte',
      },
      ['img.png']
    );
    expect(checkLinks(repo)).toEqual([]);
  });

  test('acusa arquivo e âncora ausentes, com a linha', () => {
    const repo = repoOf({ 'a.md': 'texto\n[x](nada.md) [y](b.md#falta)', 'b.md': '# Outra' });
    expect(checkLinks(repo).map(formatProblem)).toEqual([
      'a.md:2 [link] nada.md — o arquivo de destino não existe: corrija o caminho ou o nome',
      'a.md:2 [anchor] b.md#falta — a âncora #falta não existe em b.md: confira o título de destino',
    ]);
  });

  test('o link para um prompt apagado lembra do link do commit, que passa', () => {
    const repo = repoOf({
      'prompts/README.md': `[3](abertos/03-fluxo.md) [1](${pinned('abertos/01-css.md')})`,
    });
    const problems = checkLinks(repo);
    expect(problems).toHaveLength(1);
    expect(problems[0].message).toMatch(/executado e apagado, use o link do commit/);
  });
});

describe('caminhos de código', () => {
  test('confere só os documentos do estado atual, fora dos blocos de código', () => {
    const cited = 'Ver `js/core/dom.js` e `js/velho.js`.\n```\n`js/exemplo.js`\n```';
    const repo = repoOf(
      { 'docs/ARQUITETURA.md': cited, 'DECISOES.md': cited, 'prompts/abertos/03-fluxo.md': cited },
      ['js/core/dom.js']
    );
    expect(checkCodePaths(repo)).toEqual([
      expect.objectContaining({ file: 'docs/ARQUITETURA.md', line: 1, detail: 'js/velho.js' }),
    ]);
  });
});

describe('órfãos e índices', () => {
  test('aceita páginas e prompts listados', () => {
    const repo = queueRepo({
      'docs/FUNCIONALIDADES.md': '[t](funcionalidades/theme.md)',
      'docs/funcionalidades/theme.md': '# Tema',
    });
    expect(checkOrphans(repo)).toEqual([]);
  });

  test('acusa página fora do índice e prompt fora da fila e da tabela', () => {
    const repo = queueRepo({
      'docs/FUNCIONALIDADES.md': '# Índice',
      'docs/funcionalidades/theme.md': '# Tema',
      'prompts/abertos/99-sobra.md': prompt('PROMPT 99'),
    });
    expect(checkOrphans(repo).map((p) => [p.file, p.detail])).toEqual([
      ['docs/funcionalidades/theme.md', 'docs/FUNCIONALIDADES.md'],
      ['prompts/abertos/99-sobra.md', QUEUE],
      ['prompts/abertos/99-sobra.md', TRACEABILITY],
    ]);
  });
});

describe('IDs por fila', () => {
  test('aceita a fila válida e o mesmo número em filas diferentes', () => {
    const repo = queueRepo({
      [QUEUE]: [
        `- [x] [13 — Antigo](${pinned('feitos/13-antigo.md')})`,
        `- [x] [1 — CSS](${pinned('abertos/01-css.md')})`,
        '- [ ] [3 — Fluxo](abertos/03-fluxo.md)',
        '- [ ] [13a — Tipos](abertos/13a-tipos.md)',
        '- [ ] [13 — Livre](abertos/13-livre.md)',
      ].join('\n'),
      [TRACEABILITY]: [
        '| 3   | [03-fluxo](../../prompts/abertos/03-fluxo.md) |',
        '| 13  | [13-livre](../../prompts/abertos/13-livre.md) |',
        '| 13a | [13a-tipos](../../prompts/abertos/13a-tipos.md) |',
      ].join('\n'),
      'prompts/abertos/13-livre.md': prompt('PROMPT 13'),
    });
    expect(checkIds(repo)).toEqual([]);
  });

  test('acusa ID repetido, nome trocado, caixa errada e fila diferente da tabela', () => {
    const repo = queueRepo({
      [TRACEABILITY]: [
        '| 3   | [03-fluxo](../../prompts/abertos/03-fluxo.md) |',
        '| 3   | [03-fluxo](../../prompts/abertos/03-fluxo.md) |',
        '| 4   | [13a-tipos](../../prompts/abertos/13a-tipos.md) |',
      ].join('\n'),
      'prompts/abertos/03-fluxo.md': prompt('PROMPT 3', true),
    });
    const messages = checkIds(repo).map((p) => p.message);
    expect(messages).toEqual([
      expect.stringMatching(/^o prompt foi executado: apague o arquivo/),
      'o ID 3 se repete nesta fila (linha 1): cada ID aparece uma vez',
      'o ID 4 aponta para 13a-tipos.md: o nome do arquivo deve começar pelo ID',
      'o Prompt 13a está aberto na fila, mas não está aberto na rastreabilidade: atualize a linha dele',
      'o ID 4 está aberto na rastreabilidade, mas não na fila: confira a ordem e a pasta',
    ]);
  });

  test('acusa o prompt executado que continua no repositório (Decisão 103)', () => {
    const repo = queueRepo({
      [QUEUE]: [
        '- [x] [3 — Fluxo](abertos/03-fluxo.md)',
        '- [ ] [13a — Tipos](abertos/13a-tipos.md)',
      ].join('\n'),
      [TRACEABILITY]: `| 3 | [03-fluxo](${pinned('abertos/03-fluxo.md')}) |
| 13a | [13a-tipos](../../prompts/abertos/13a-tipos.md) |`,
      'prompts/feitos/02-telas.md': '# 2',
      'prompts/planejamento/01-auditoria.md': '# 1\n\n- [x] Feito\n',
      'prompts/planejamento/05-ciclo.md': '# 5, que se repete',
      'prompts/estabilizacao/abertos/13-consistencia.md': '# 13\n\n- [x] Feito\n',
    });
    expect(checkIds(repo).map((p) => [p.file, p.line, p.detail])).toEqual([
      ['prompts/estabilizacao/abertos/13-consistencia.md', 3, '- [x] Feito'],
      ['prompts/feitos/02-telas.md', 1, 'feitos/'],
      ['prompts/planejamento/01-auditoria.md', 3, '- [x] Feito'],
      [QUEUE, 1, '3'],
    ]);
  });

  test('na rodada, acusa etapa repetida e arquivo trocado, também nos links do commit', () => {
    const repo = queueRepo({
      [ROUND]: [
        '| [Etapa fora da pasta](README.md) | 0 |',
        '| [11 — Outra](../README.md) | 0 |',
        `| [12 — Funcionalidades](${pinned('estabilizacao/feitos/12-funcionalidades.md')}) | 11 |`,
        '| [12 — De novo](abertos/13-consistencia.md) | 12 |',
      ].join('\n'),
    });
    expect(checkIds(repo).map((p) => p.message)).toEqual([
      'a etapa 12 se repete na rodada (linha 3)',
      'a etapa 12 aponta para 13-consistencia.md: o nome do arquivo deve começar pelo número',
    ]);
  });
});

describe('dependências', () => {
  test('lê a frase "Depende" com listas e ignora o resto do texto', () => {
    expect(
      dependenciesOf(
        'Dependencies no CDN.\nDepende dos Prompts 3, 7 e 13a, do ciclo 05. Prompt 9 não.'
      )
    ).toEqual([
      { id: '3', line: 2 },
      { id: '7', line: 2 },
      { id: '13a', line: 2 },
    ]);
  });

  test('aceita dependência feita ou anterior na fila', () => {
    expect(checkDependencies(queueRepo())).toEqual([]);
  });

  test('acusa dependência ausente e ciclo indevido', () => {
    const repo = queueRepo({
      'prompts/abertos/03-fluxo.md': prompt('PROMPT 3', false, 'Depende dos Prompts 13a e 77.'),
    });
    expect(checkDependencies(repo).map((p) => p.message)).toEqual([
      'o Prompt 3 depende do 13a, que vem depois na fila: ciclo indevido',
      'a dependência Prompt 77 não está na fila: corrija o número',
    ]);
  });
});

describe('instruções, release, contrato e Cartographer', () => {
  test('instruções iguais passam e diferentes reprovam', () => {
    expect(checkInstructions(repoOf({ 'CLAUDE.md': 'a', 'AGENTS.md': 'a' }))).toEqual([]);
    expect(checkInstructions(repoOf({ 'CLAUDE.md': 'a', 'AGENTS.md': 'b' }))).toHaveLength(1);
  });

  test('só os Prompts 32 e 33 vão contra release/4.0.0', () => {
    const release = (id, text) => ({
      [QUEUE]: `- [ ] [${id} — X](abertos/${id}-x.md)`,
      [`prompts/abertos/${id}-x.md`]: text,
    });
    expect(checkRelease(repoOf(release('32', 'Abrir PR contra `release/4.0.0`.')))).toEqual([]);
    expect(checkRelease(repoOf(release('5', 'PR contra a main.')))).toEqual([]);
    expect(checkRelease(repoOf(release('33', 'PR contra a main.')))[0].message).toMatch(/32 e 33/);
    expect(checkRelease(repoOf(release('5', 'Abrir PR contra release/4.0.0.')))[0].line).toBe(1);
  });

  test('o prompt aberto tem a caixa "Feito" e o critério da Decisão 94', () => {
    expect(checkPromptContracts(queueRepo())).toEqual([]);
    const repo = repoOf({
      'prompts/abertos/05-x.md': '# 5\n',
      'prompts/estabilizacao/abertos/14-y.md': '# 14\n- [ ] Feito\n',
    });
    expect(checkPromptContracts(repo).map((p) => p.detail)).toEqual(['- [ ] Feito', 'Decisão 94']);
  });

  test('a orientação local fica no CONTRIBUTING e nenhum mapa no repositório', () => {
    const guide = { 'CONTRIBUTING.md': '## Cartographer e revisões estruturais' };
    expect(checkCartographer(repoOf(guide, [], ['docs', 'scripts']))).toEqual([]);
    const problems = checkCartographer(
      repoOf({ 'CONTRIBUTING.md': '# Outro' }, [], ['.cartographer'])
    );
    expect(problems.map((p) => p.file)).toEqual(['CONTRIBUTING.md', '.cartographer']);
  });
});

describe('exceções e execução', () => {
  const problem = {
    rule: 'code-path',
    file: 'docs/A.md',
    line: 3,
    detail: 'docs/en/x.md',
    message: 'm',
  };

  test('a exceção com motivo cala o problema igual', () => {
    const exceptions = [
      { rule: 'code-path', file: 'docs/A.md', detail: 'docs/en/x.md', reason: 'Prompt 36' },
    ];
    expect(applyExceptions([problem], exceptions)).toEqual([]);
  });

  test('exceção sem motivo ou sem uso reprova', () => {
    const exceptions = [
      { rule: 'code-path', file: 'docs/A.md', detail: 'docs/en/x.md', reason: ' ' },
      { rule: 'link', file: 'docs/B.md', detail: 'y.md', reason: 'antigo' },
    ];
    expect(applyExceptions([problem], exceptions).map((p) => p.message)).toEqual([
      'a exceção precisa de um motivo (campo "reason")',
      'a exceção não é mais usada: apague-a',
    ]);
  });

  test('checkDocs junta as regras', () => {
    expect(checkDocs(queueRepo())).toEqual([]);
  });

  test('sem rede: lê o disco, falha de forma legível e passa depois da correção', () => {
    const root = mkdtempSync(join(tmpdir(), 'docs-check-'));
    const write = (file, text) => {
      mkdirSync(dirname(join(root, file)), { recursive: true });
      writeFileSync(join(root, file), text);
    };
    const output = { log: [], error: [] };
    const log = { log: (line) => output.log.push(line), error: (line) => output.error.push(line) };
    try {
      write('scripts/docs-check/exceptions.json', '[]');
      write('README.md', 'Ver [guia](CONTRIBUTING.md#testes).\r\n');
      write('CONTRIBUTING.md', '## Cartographer e revisões estruturais\n');
      mkdirSync(join(root, 'node_modules', 'x'), { recursive: true });
      writeFileSync(join(root, 'node_modules', 'x', 'a.md'), '[quebrado](nada.md)');
      expect(main(root, log)).toBe(1);
      expect(output.error[0]).toBe(
        'README.md:1 [anchor] CONTRIBUTING.md#testes — a âncora #testes não existe em CONTRIBUTING.md: confira o título de destino'
      );
      write('CONTRIBUTING.md', '## Cartographer e revisões estruturais\n## Testes\n');
      expect(main(root, log)).toBe(0);
      expect(output.log.at(-1)).toBe('docs-check: 2 documentos conferidos, sem problemas.');
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  test('o repositório atual passa na conferência', () => {
    const lines = [];
    expect(main(process.cwd(), { log: (l) => lines.push(l), error: (l) => lines.push(l) })).toBe(0);
  });
});
