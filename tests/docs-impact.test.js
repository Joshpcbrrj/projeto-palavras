import { describe, expect, test } from 'vitest';

import {
  changedFiles,
  checkPrBody,
  impactSignals,
  report,
  semanticWarnings,
} from '../scripts/docs-impact.js';

describe('arquivos alterados', () => {
  test('lê o --name-status, e a renomeação vira saída e entrada', () => {
    const status =
      'M\tjs/a.js\nR087\tprompts/abertos/03-x.md\tprompts/feitos/03-x.md\n\nA\tcss/b.css';
    expect(changedFiles(status)).toEqual([
      { status: 'M', file: 'js/a.js' },
      { status: 'D', file: 'prompts/abertos/03-x.md' },
      { status: 'A', file: 'prompts/feitos/03-x.md' },
      { status: 'A', file: 'css/b.css' },
    ]);
  });
});

describe('sinais de impacto', () => {
  const pages = new Map([['docs/funcionalidades/theme.md', 'Código: `js/ui/theme.js`.']]);

  test('o módulo citado aponta a página; revisada, conta como coberta', () => {
    const signals = impactSignals(
      [
        { status: 'M', file: 'js/ui/theme.js' },
        { status: 'M', file: 'docs/funcionalidades/theme.md' },
      ],
      pages
    );
    expect(signals).toEqual([
      expect.objectContaining({ docs: ['docs/funcionalidades/theme.md'], covered: true }),
    ]);
  });

  test('cada tipo de arquivo pede a sua revisão, sem cobertura', () => {
    const signals = impactSignals(
      [
        { status: 'A', file: 'js/pdf/novo.js' },
        { status: 'M', file: 'sw.js' },
        { status: 'M', file: 'scripts/x.js' },
        { status: 'A', file: 'prompts/feitos/03-x.md' },
        { status: 'M', file: 'prompts/abertos/04-y.md' },
        { status: 'M', file: 'README.md' },
      ],
      pages
    );
    expect(signals.map((s) => [s.trigger, s.docs[0], s.covered])).toEqual([
      ['js/pdf/novo.js', 'docs/funcionalidades/', false],
      ['js/pdf/novo.js', 'docs/FORMATO-', false],
      ['js/pdf/novo.js', 'sw.js', true],
      ['sw.js', 'CHANGELOG.md', false],
      ['scripts/x.js', 'CONTRIBUTING.md', false],
      ['prompts/feitos/03-x.md', 'prompts/README.md', false],
    ]);
  });
});

describe('avisos de sentido', () => {
  const texts = {
    'docs/a.md':
      'Abra as Lições, não a eleição.\nUse sem rede.\nA voz online pede autorização.\nTudo certo.',
    'DECISOES.md': 'A lição antiga.',
    'js/a.js': 'lição',
  };
  const read = (file) => texts[file];

  test('avisa só nas linhas novas dos documentos ativos', () => {
    const added = new Map([
      ['docs/a.md', new Set([4, 3, 2, 1])],
      ['DECISOES.md', new Set([1])],
      ['js/a.js', new Set([1])],
    ]);
    expect(semanticWarnings(added, read).map((w) => [w.line, w.hint.slice(0, 20)])).toEqual([
      [1, 'texto novo usa "Cont'],
      [2, 'até o Prompt 40, não'],
      [3, 'limites das vozes: a'],
    ]);
  });

  test('o relatório marca o que falta e o que já foi revisado', () => {
    expect(report([], [])).toEqual([
      'docs-impact: nenhum arquivo alterado pede revisão de documentos.',
    ]);
    const lines = report(
      [
        { trigger: 'a.js', docs: ['d.md'], covered: true, hint: 'h' },
        { trigger: 'b.js', docs: ['e.md'], covered: false, hint: 'h' },
      ],
      [{ file: 'docs/a.md', line: 2, hint: 'w' }]
    );
    expect(lines).toEqual([
      'ok  a.js → d.md (h)',
      'rev b.js → e.md (h)',
      'aviso docs/a.md:2 — w',
      'docs-impact: 1 revisão(ões) e 1 aviso(s). Atualize os documentos ou justifique em "Documentation impact" no PR.',
    ]);
  });
});

describe('texto do PR', () => {
  test('aceita a seção preenchida, também no fim do texto', () => {
    expect(
      checkPrBody(
        '## What\n\nx\n\n## Documentation impact\n\nNo impact: only tests.\n\n## Checklist'
      )
    ).toBeNull();
    expect(checkPrBody('## Documentation impact\r\n<!-- dica -->\r\nUpdated docs/a.md')).toBeNull();
  });

  test('reprova a seção ausente ou só com o comentário do modelo', () => {
    expect(checkPrBody('## What\n\nx')).toMatch(/falta a seção/);
    expect(checkPrBody('## Documentation impact\n<!<!-- a -->-- b -->')).toMatch(/está vazia/);
    expect(checkPrBody(undefined)).toMatch(/falta a seção/);
    expect(
      checkPrBody('## Documentation impact\n\n<!-- liste -->\n\n## Checklist\n- [x] a')
    ).toMatch(/está vazia/);
  });
});
