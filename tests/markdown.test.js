import { describe, expect, test } from 'vitest';
import { html } from '../js/core/dom.js';
import {
  FORMATS,
  formatSelection,
  markdownHtml,
  markdownText,
  parseMarkdown,
  toMarkdown,
} from '../js/core/markdown.js';

const text = (texto, style = {}) => ({ texto, ...style });

describe('parseMarkdown: blocos', () => {
  test('títulos de nível 1 a 3', () => {
    expect(parseMarkdown('# Um\n## Dois\n### Três')).toEqual([
      { tipo: 'titulo', nivel: 1, trechos: [text('Um')] },
      { tipo: 'titulo', nivel: 2, trechos: [text('Dois')] },
      { tipo: 'titulo', nivel: 3, trechos: [text('Três')] },
    ]);
  });

  test('#### e # sem espaço ficam como texto', () => {
    expect(parseMarkdown('#### Quatro\n#hashtag')).toEqual([
      { tipo: 'paragrafo', linhas: [[text('#### Quatro')], [text('#hashtag')]] },
    ]);
  });

  test('parágrafos separados por linha em branco; quebra simples vira linha nova', () => {
    expect(parseMarkdown('Linha 1\nLinha 2\n\n\nOutro')).toEqual([
      { tipo: 'paragrafo', linhas: [[text('Linha 1')], [text('Linha 2')]] },
      { tipo: 'paragrafo', linhas: [[text('Outro')]] },
    ]);
  });

  test('texto vazio ou só espaços não tem blocos', () => {
    expect(parseMarkdown('')).toEqual([]);
    expect(parseMarkdown('  \n\t\n')).toEqual([]);
    expect(parseMarkdown(undefined)).toEqual([]);
  });

  test('lista com marcador (-, * e +) e continuação recuada', () => {
    expect(parseMarkdown('- um\n* dois\n  continua\n+ três')).toEqual([
      {
        tipo: 'lista',
        ordenada: false,
        itens: [
          { marcado: null, trechos: [text('um')] },
          { marcado: null, trechos: [text('dois continua')] },
          { marcado: null, trechos: [text('três')] },
        ],
      },
    ]);
  });

  test('lista numerada guarda o número inicial', () => {
    expect(parseMarkdown('3. três\n4) quatro')).toEqual([
      {
        tipo: 'lista',
        ordenada: true,
        inicio: 3,
        itens: [
          { marcado: null, trechos: [text('três')] },
          { marcado: null, trechos: [text('quatro')] },
        ],
      },
    ]);
  });

  test('checkbox marcado e desmarcado, misturado com marcador', () => {
    expect(parseMarkdown('- [ ] comprar\n- [x] feito\n- [X] feito\n- normal')).toEqual([
      {
        tipo: 'lista',
        ordenada: false,
        itens: [
          { marcado: false, trechos: [text('comprar')] },
          { marcado: true, trechos: [text('feito')] },
          { marcado: true, trechos: [text('feito')] },
          { marcado: null, trechos: [text('normal')] },
        ],
      },
    ]);
  });

  test('trocar de tipo de lista começa outra lista; parágrafo depois da lista', () => {
    const blocks = parseMarkdown('- a\n1. b\nfim');
    expect(blocks.map((b) => b.tipo)).toEqual(['lista', 'lista', 'paragrafo']);
    expect(blocks[1].ordenada).toBe(true);
  });

  test('título interrompe parágrafo e lista', () => {
    expect(parseMarkdown('texto\n# T\n- a\n## U').map((b) => b.tipo)).toEqual([
      'paragrafo',
      'titulo',
      'lista',
      'titulo',
    ]);
  });

  test('o que parece Markdown mas não é fica como texto', () => {
    const source = '> citação\n```js\ncódigo\n```\n| a | b |\n-sem espaço\n1.sem espaço\n---';
    const [block] = parseMarkdown(source);
    expect(block.tipo).toBe('paragrafo');
    expect(block.linhas.map((l) => l.map((t) => t.texto).join(''))).toEqual(source.split('\n'));
  });

  test('CRLF é tratado como quebra de linha', () => {
    expect(parseMarkdown('a\r\nb')).toEqual([
      { tipo: 'paragrafo', linhas: [[text('a')], [text('b')]] },
    ]);
  });
});

describe('parseMarkdown: trechos', () => {
  const inline = (source) => parseMarkdown(source)[0].linhas[0];

  test('negrito, itálico e os dois', () => {
    expect(inline('a **b** *c* _d_ ***e*** f')).toEqual([
      text('a '),
      text('b', { negrito: true }),
      text(' '),
      text('c', { italico: true }),
      text(' '),
      text('d', { italico: true }),
      text(' '),
      text('e', { negrito: true, italico: true }),
      text(' f'),
    ]);
  });

  test('itálico dentro de negrito', () => {
    expect(inline('**a *b* c**')).toEqual([
      text('a ', { negrito: true }),
      text('b', { negrito: true, italico: true }),
      text(' c', { negrito: true }),
    ]);
  });

  test('marcadores sem par, com espaço por dentro ou no meio da palavra ficam literais', () => {
    expect(inline('2 * 3 * 4')).toEqual([text('2 * 3 * 4')]);
    expect(inline('**aberto')).toEqual([text('**aberto')]);
    expect(inline('** a**')).toEqual([text('** a**')]);
    expect(inline('snake_case_name')).toEqual([text('snake_case_name')]);
    expect(inline('*')).toEqual([text('*')]);
  });

  test('barra invertida escapa os sinais', () => {
    expect(inline('\\*não\\* \\[x\\] \\\\ \\a')).toEqual([text('*não* [x] \\ \\a')]);
  });

  test('HTML e <script> são texto', () => {
    expect(inline('<b>oi</b><script>alert(1)</script>')).toEqual([
      text('<b>oi</b><script>alert(1)</script>'),
    ]);
  });

  test('link interno para lição e para nota, com o título', () => {
    expect(inline('Ver [a letra](#licao:l7 "Lição 3 · Yesterday") e [nota](#nota:n1)')).toEqual([
      text('Ver '),
      text('a letra', { link: { destino: 'licao', id: 'l7', titulo: 'Lição 3 · Yesterday' } }),
      text(' e '),
      text('nota', { link: { destino: 'nota', id: 'n1', titulo: '' } }),
    ]);
  });

  test('link dentro de negrito leva o estilo', () => {
    expect(inline('**[x](#nota:n1 "Nota 1 · A")**')).toEqual([
      text('x', { negrito: true, link: { destino: 'nota', id: 'n1', titulo: 'Nota 1 · A' } }),
    ]);
  });

  test('link externo vira texto com o endereço visível', () => {
    expect(inline('[site](https://exemplo.com "t") fim')).toEqual([
      text('site (https://exemplo.com) fim'),
    ]);
    expect(inline('[js](javascript:alert(1))')).toEqual([text('js (javascript:alert(1))')]);
  });

  test('colchetes sem link e link sem texto ficam literais', () => {
    expect(inline('[só colchetes] e [](#nota:n1)')).toEqual([
      text('[só colchetes] e [](#nota:n1)'),
    ]);
  });
});

describe('toMarkdown: o modelo volta para o texto', () => {
  test.each([
    '# Um\n\n## Dois\n\n### Três',
    'Linha 1\nLinha 2\n\nOutro',
    '- um\n- dois\n\n3. três\n4. quatro',
    '- [ ] comprar\n- [x] feito\n- normal',
    'a **b** *c* ***e*** [x](#licao:l7 "Lição 3 · Yesterday") [n](#nota:n1)',
    '**a *b* c**',
  ])('ida e volta: %s', (source) => {
    const model = parseMarkdown(source);
    expect(parseMarkdown(toMarkdown(model))).toEqual(model);
  });

  test.each([
    [[text('a', { negrito: true }), text('b', { italico: true })]],
    [[text('a', { italico: true }), text('b', { negrito: true })]],
    [[text('x'), text('y', { negrito: true, italico: true }), text('z', { italico: true })]],
  ])('ênfases coladas continuam separadas na ida e volta (%#)', (spans) => {
    const model = [{ tipo: 'paragrafo', linhas: [spans] }];
    expect(parseMarkdown(toMarkdown(model))).toEqual(model);
  });

  test('o espaço na ponta de uma ênfase sai para fora dela, com o mesmo texto', () => {
    const model = [{ tipo: 'paragrafo', linhas: [[text('a ', { negrito: true }), text('b')]] }];
    expect(toMarkdown(model)).toBe('**a** b');
  });

  test('escapa os sinais do texto literal', () => {
    const model = parseMarkdown('2 \\* 3 \\[x\\] # não\\_título');
    expect(toMarkdown(model)).toBe('2 \\* 3 \\[x\\] # não\\_título');
    expect(parseMarkdown(toMarkdown(model))).toEqual(model);
  });

  test('início de linha que viraria bloco é escapado', () => {
    const model = [
      {
        tipo: 'paragrafo',
        linhas: [[text('# não é título')], [text('- nem lista')], [text('1. nem esta')]],
      },
    ];
    expect(parseMarkdown(toMarkdown(model))).toEqual(model);
  });

  test('aspas no título do link são trocadas para não quebrar o link', () => {
    const model = [
      {
        tipo: 'paragrafo',
        linhas: [[text('x', { link: { destino: 'licao', id: 'l1', titulo: 'Lição 1 · "A"' } })]],
      },
    ];
    expect(parseMarkdown(toMarkdown(model))[0].linhas[0][0].link.titulo).toBe("Lição 1 · 'A'");
  });
});

describe('markdownText', () => {
  test('texto corrido sem marcação, para busca e resumo', () => {
    expect(markdownText(parseMarkdown('# T\n\n**a** [b](#nota:n1)\n- [x] c'))).toBe('T\na b\nc');
  });
});

describe('markdownHtml', () => {
  const render = (source, options) => String(markdownHtml(parseMarkdown(source), options));

  test('desenha os blocos com o nível de título deslocado', () => {
    expect(render('# T\n\ntexto\nlinha\n\n- a\n\n2. b', { tituloBase: 2 })).toBe(
      '<h2>T</h2><p>texto<br/>linha</p><ul><li>a</li></ul><ol start="2"><li>b</li></ol>'
    );
  });

  test('negrito e itálico; HTML do texto escapado', () => {
    expect(render('**<b>** *x* ***y***')).toBe(
      '<p><strong>&lt;b&gt;</strong> <em>x</em> <strong><em>y</em></strong></p>'
    );
  });

  test('ol sem start quando começa em 1', () => {
    expect(render('1. a')).toBe('<ol><li>a</li></ol>');
  });

  test('checkbox e link pelas funções de quem desenha', () => {
    const out = render('- [x] [ir](#licao:l1 "Lição 1 · A")\n- [ ] b', {
      checkbox: (marked) => html`<span>${marked ? '[x]' : '[ ]'}</span> `,
      link: (span, inner) => html`<a href="#${span.link.id}">${inner}</a>`,
    });
    expect(out).toBe(
      '<ul class="tarefas"><li><span>[x]</span> <a href="#l1">ir</a></li><li><span>[ ]</span> b</li></ul>'
    );
  });

  test('sem função de link, o link sai como texto', () => {
    expect(render('[ir](#nota:n1)')).toBe('<p>ir</p>');
  });
});

describe('formatSelection: a barra de formatação do editor', () => {
  const apply = (marked, format, extra) => {
    // "|" marca o início e o fim da seleção.
    const start = marked.indexOf('|');
    const end = marked.indexOf('|', start + 1) - 1;
    const text = marked.replace(/\|/g, '');
    const result = formatSelection(text, start, end, format, extra);
    return `${result.texto.slice(0, result.inicio)}|${result.texto.slice(result.inicio, result.fim)}|${result.texto.slice(result.fim)}`;
  };

  test('negrito e itálico envolvem a seleção; sem seleção, o cursor fica no meio', () => {
    expect(apply('um |dois| três', FORMATS.BOLD)).toBe('um **|dois|** três');
    expect(apply('um |dois| três', FORMATS.ITALIC)).toBe('um *|dois|* três');
    expect(apply('um ||', FORMATS.BOLD)).toBe('um **||**');
  });

  test('títulos trocam o nível das linhas selecionadas', () => {
    expect(apply('a\n|Hoje|\nb', FORMATS.H1)).toBe('a\n|# Hoje|\nb');
    expect(apply('|## Hoje|', FORMATS.H3)).toBe('|### Hoje|');
  });

  test('listas: marcador, número e checkbox em cada linha; de novo, tira', () => {
    expect(apply('|a\nb|', FORMATS.BULLETS)).toBe('|- a\n- b|');
    expect(apply('|a\nb|', FORMATS.NUMBERED)).toBe('|1. a\n2. b|');
    expect(apply('x|a|', FORMATS.TASKS)).toBe('|- [ ] xa|');
    expect(apply('|- a\n- b|', FORMATS.BULLETS)).toBe('|a\nb|');
    expect(apply('|1. a|', FORMATS.BULLETS)).toBe('|- a|');
  });

  test('link: o texto selecionado (ou o título do destino) com o endereço e o título', () => {
    const target = { href: '#licao:l1', titulo: 'Lição 1 · Viagem' };
    expect(apply('ver |isto|', FORMATS.LINK, target)).toBe(
      'ver |[isto](#licao:l1 "Lição 1 · Viagem")|'
    );
    expect(apply('ver ||', FORMATS.LINK, target)).toBe(
      'ver |[Lição 1 · Viagem](#licao:l1 "Lição 1 · Viagem")|'
    );
    expect(apply('||', FORMATS.LINK, { href: '#nota:n', titulo: 'Nota 1 · "A" [b]' })).toBe(
      "|[Nota 1 · 'A' \\[b\\]](#nota:n \"Nota 1 · 'A' [b]\")|"
    );
  });
});

test('casos de borda: barra no fim, lista numerada sem início e o checkbox padrão', () => {
  expect(parseMarkdown('a\\')).toEqual([{ tipo: 'paragrafo', linhas: [[{ texto: 'a\\' }]] }]);
  expect(
    toMarkdown([
      { tipo: 'lista', ordenada: true, itens: [{ marcado: null, trechos: [{ texto: 'x' }] }] },
    ])
  ).toBe('1. x');
  const div = document.createElement('div');
  div.innerHTML = String(markdownHtml(parseMarkdown('- [x] a\n- [ ] b')));
  expect(div.textContent).toContain('[x] a');
  expect(div.textContent).toContain('[ ] b');
});
