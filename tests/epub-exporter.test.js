/**
 * Geração do EPUB: estrutura válida, pacote embutido, os três modos, o mesmo
 * conteúdo visível do PDF, caracteres especiais e textos longos.
 */
import { zipSync } from 'fflate';
import { describe, expect, test, vi } from 'vitest';
import { texts, validateEpub } from './helpers/epub.js';

const { APP } = await import('../js/config.js');
const { createPackage, decodePackage } = await import('../js/contracts/package.js');
const { translate } = await import('../js/services/i18n.js');
const { splitForReading } = await import('../js/text/extract.js');
const { formatShortDate } = await import('../js/core/utils.js');
const {
  EPUB_DOWNLOAD_ERROR,
  PACKAGE_PROPERTY,
  EPUB_MIME_TYPE,
  epubDate,
  exportEpub,
  generateEpub,
  cleanXml,
  buildEpubFiles,
} = await import('../js/epub/exporter.js');

const TODAY = new Date('2026-12-03T10:20:30.456Z');
const generateFromPackage = (pkg) => validateEpub(generateEpub(pkg, { zipSync, hoje: TODAY }));
const generate = (data) => generateFromPackage(createPackage(data));
const content = (result) => result.chapters[0];

describe('estrutura, metadados e pacote embutido', () => {
  test('usa os mesmos título, idioma e metadados do PDF', () => {
    const { dc, opf } = generate({
      tipo: 'frases',
      titulo: 'Minha lição',
      idioma: 'en-US',
      itens: ['Hello.'],
    });
    expect(dc('title')).toBe('Minha lição');
    expect(dc('language')).toBe('en-US');
    expect(dc('creator')).toBe(APP.nome);
    expect(dc('contributor')).toBe(`${APP.nome} ${APP.versao}`);
    expect(dc('subject')).toBe(`${APP.nome} - frases`);
    expect(dc('date')).toBe('2026-12-03T10:20:30Z');
    expect(opf.documentElement.getAttribute('xml:lang')).toBe('en-US');
  });

  test('embute o pacote completo no OPF, como o PDF faz nas propriedades', () => {
    const pkg = createPackage({
      tipo: 'palavras',
      titulo: 'Ação & <vocabulário>',
      idioma: 'en-US',
      itens: ['apple', 'naïve'],
      contextos: ['I ate an apple.', ''],
      significados: ['maçã', ''],
      progresso: [{ revisadoEm: '2026-12-01', revisarEm: '2026-12-04', nivel: 'fraca' }, null],
      favoritos: [true, false],
      incluirFavoritos: true,
      traducao: ['maçã', 'ingênuo'],
    });
    const { opf, arquivos: files } = generateFromPackage(pkg);
    expect(opf.documentElement.getAttribute('prefix')).toMatch(/^ap: https:\/\//);
    const meta = [...opf.getElementsByTagName('meta')].find(
      (m) => m.getAttribute('property') === PACKAGE_PROPERTY
    );
    expect(decodePackage(meta.textContent)).toEqual(pkg);
    expect(decodePackage(files['OEBPS/content.opf'])).toEqual(pkg);
    expect(opf.getElementById('id-livro').textContent).toBe(`urn:aprendendo-palavras:${pkg.id}`);
  });

  test('traduz rótulos, sumário e assunto para o idioma da interface', () => {
    const result = generate({
      tipo: 'palavras',
      titulo: 'Vocabulário',
      idioma: 'en-US',
      idiomaInterface: 'ja-JP',
      itens: ['apple'],
      contextos: ['I ate an apple.'],
    });
    expect(result.navDoc.querySelector('h1').textContent).toBe('目次');
    expect(result.dc('subject')).toBe(`${APP.nome} - ${translate('palavras', 'ja-JP')}`);
    expect(content(result).querySelector('.detalhe').textContent).toBe(
      `${translate('Contexto', 'ja-JP')}: I ate an apple.`
    );
    expect(content(result).querySelector('.dica h2').textContent).toBe(
      translate('Como revisar este arquivo', 'ja-JP')
    );
  });

  test('declara o idioma do conteúdo e da tradução em cada capítulo', () => {
    const { chapters } = generate({
      tipo: 'texto',
      titulo: 'T',
      idioma: 'de-DE',
      idiomaDestino: 'pt-BR',
      texto: 'Hallo.',
      traducao: 'Olá.',
    });
    expect(chapters.map((doc) => doc.documentElement.getAttribute('xml:lang'))).toEqual([
      'de-DE',
      'pt-BR',
    ]);
  });

  test('buildEpubFiles coloca o mimetype primeiro e o OPF no lugar indicado', () => {
    const files = buildEpubFiles(
      createPackage({ tipo: 'frases', titulo: 'F', idioma: 'en-US', itens: ['A.'] }),
      { hoje: TODAY }
    );
    expect(Object.keys(files)).toEqual([
      'mimetype',
      'META-INF/container.xml',
      'OEBPS/content.opf',
      'OEBPS/nav.xhtml',
      'OEBPS/estilo.css',
      'OEBPS/conteudo.xhtml',
    ]);
    expect(files.mimetype).toBe(EPUB_MIME_TYPE);
  });
});

describe('mesmo conteúdo visível do PDF', () => {
  test('cabeçalho com tipo, idioma e a faixa Gerado em · Conteúdo · Revisar em', () => {
    const pkg = createPackage({
      tipo: 'frases',
      titulo: 'Aula 1',
      idioma: 'en-US',
      itens: ['Hello.', 'Bye.'],
      revisao: { etapa: 0, revisarEm: '2026-12-10' },
    });
    const doc = content(generateFromPackage(pkg));
    expect(doc.querySelector('h1').textContent).toBe('Aula 1');
    expect(doc.querySelector('.subtitulo').textContent).toBe('FRASES · Inglês (EUA)');
    expect(texts(doc, 'table.info th')).toEqual(['GERADO EM', 'CONTEÚDO', 'REVISAR EM']);
    expect(texts(doc, 'table.info td')).toEqual([
      formatShortDate(TODAY),
      '2 frases',
      formatShortDate('2026-12-10'),
    ]);
    expect(doc.querySelector('.rodape').textContent).toBe(
      `${APP.nome} · ${formatShortDate(TODAY)}`
    );
  });

  test('texto conta palavras e mostra "—" sem data de revisão', () => {
    const doc = content(
      generate({
        tipo: 'texto',
        titulo: 'T',
        idioma: 'pt-BR',
        texto: 'Um dois três.',
        revisao: null,
      })
    );
    expect(texts(doc, 'table.info td').slice(1)).toEqual(['3 palavras', '—']);
    expect(doc.querySelector('.subtitulo').textContent).toBe('TEXTO · Português (Brasil)');
  });

  test('itens fracos: legenda, destaque, alerta e resumo do progresso', () => {
    const doc = content(
      generate({
        tipo: 'palavras',
        titulo: 'P',
        idioma: 'en-US',
        itens: ['apple', 'pear'],
        progresso: [
          { revisadoEm: '2026-12-01', revisarEm: '2026-12-04', nivel: 'fraca' },
          { revisadoEm: '', revisarEm: '2026-12-20', nivel: 'forte' },
        ],
      })
    );
    expect(doc.querySelector('.legenda').textContent).toBe(
      'REVISAR: itens destacados precisam de atenção na próxima revisão.'
    );
    const [weak, strong] = doc.querySelectorAll('ol.itens > li');
    expect(weak.classList.contains('revisar')).toBe(true);
    expect(strong.classList.contains('revisar')).toBe(false);
    expect(texts(weak, '.detalhe')).toEqual([
      'REVISAR: este item precisa de mais prática.',
      `Última revisão: ${formatShortDate('2026-12-01')} · Revisar em: ${formatShortDate('2026-12-04')} · Nível de dificuldade: Fraca`,
    ]);
    expect(texts(strong, '.detalhe')).toEqual([
      `Revisar em: ${formatShortDate('2026-12-20')} · Nível de dificuldade: Forte`,
    ]);
  });

  test('sem itens fracos nem marcações, não há legenda de revisão', () => {
    const doc = content(generate({ tipo: 'frases', titulo: 'F', idioma: 'en-US', itens: ['A.'] }));
    expect(doc.querySelector('.legenda')).toBeNull();
  });

  test('texto com trechos marcados para revisar, sem alterar o texto', () => {
    const text = 'First sentence. Second sentence. Third sentence.\n\nOther paragraph.';
    const passages = splitForReading(text, { idioma: 'en-US' });
    const marked = passages.findIndex((t) => text.slice(t.inicio, t.fim).includes('Second'));
    const doc = content(
      generate({
        tipo: 'texto',
        titulo: 'T',
        idioma: 'en-US',
        texto: text,
        marcacoesTexto: [marked],
      })
    );
    expect(doc.querySelector('.legenda')).not.toBeNull();
    const review = doc.querySelector('p.revisar');
    expect(review.querySelector('.etiqueta').textContent).toBe('REVISAR');
    expect(review.textContent).toBe('REVISARSecond sentence.');
    expect(texts(doc, '.material > p')).toEqual([
      'First sentence.',
      'REVISARSecond sentence.',
      'Third sentence.',
      'Other paragraph.',
    ]);
  });

  test('texto bilíngue alinhado: original e tradução trecho a trecho', () => {
    const text = 'Hello there. How are you?';
    const total = splitForReading(text, { idioma: 'en-US' }).length;
    const alignedTranslation = ['Olá.', 'Como vai?'].slice(0, total);
    const doc = content(
      generate({
        tipo: 'texto',
        titulo: 'T',
        idioma: 'en-US',
        idiomaDestino: 'pt-BR',
        texto: text,
        traducaoAlinhada: alignedTranslation,
        marcacoesTexto: [0],
      })
    );
    const pairs = [...doc.querySelectorAll('.par')];
    expect(pairs).toHaveLength(total);
    expect(texts(pairs[0], '.rotulo-par')).toEqual(['Original', 'Tradução']);
    expect(pairs[0].classList.contains('revisar')).toBe(true);
    const [original, translation] = pairs[0].querySelectorAll('p:not(.rotulo-par)');
    expect(original.getAttribute('xml:lang')).toBe('en-US');
    expect(translation.getAttribute('xml:lang')).toBe('pt-BR');
    expect(translation.textContent).toBe('Olá.');
  });

  test('favoritos aparecem numa seção própria somente quando selecionada', () => {
    const data = {
      tipo: 'palavras',
      titulo: 'P',
      idioma: 'en-US',
      itens: ['apple', 'pear', 'plum'],
      favoritos: [true, false, true],
    };
    expect(content(generate(data)).querySelector('.favoritos')).toBeNull();
    const doc = content(generate({ ...data, incluirFavoritos: true }));
    expect(doc.querySelector('.favoritos h2').textContent).toBe('Minhas palavras importantes');
    expect(texts(doc, '.favoritos li')).toEqual(['apple', 'plum']);
  });

  test('atribuição da fonte com link, checklist e dica de revisão do EPUB', () => {
    const doc = content(
      generate({
        tipo: 'texto',
        titulo: 'Artigo',
        idioma: 'en-US',
        texto: 'Some text.',
        fonte: {
          nome: 'Wikipédia',
          titulo: 'Gato',
          url: 'https://pt.wikipedia.org/wiki/Gato',
          licenca: 'CC BY-SA 4.0',
        },
      })
    );
    expect(doc.querySelector('.fonte').textContent).toBe(
      'Fonte: Wikipédia — "Gato" — Licença CC BY-SA 4.0https://pt.wikipedia.org/wiki/Gato'
    );
    expect(doc.querySelector('.fonte a').getAttribute('href')).toBe(
      'https://pt.wikipedia.org/wiki/Gato'
    );
    expect(texts(doc, '.checklist li')).toEqual([
      '☐ Estudei',
      '☐ Compreendi sem consultar',
      '☐ Lembrei sem consultar',
      '☐ Preciso revisar novamente',
    ]);
    expect(doc.querySelector('.dica p').textContent).toBe(
      'Abra o Aprendendo Palavras, escolha "Ler" > "EPUB" e selecione este arquivo.'
    );
  });

  test('fonte sem título, licença nem link mostra só o nome', () => {
    const doc = content(
      generate({
        tipo: 'texto',
        titulo: 'T',
        idioma: 'en-US',
        texto: 'A.',
        fonte: { nome: 'Blog' },
      })
    );
    expect(doc.querySelector('.fonte').textContent).toBe('Fonte: Blog');
    expect(doc.querySelector('.fonte a')).toBeNull();
  });
});

describe('modos de exportação', () => {
  test('Texto: um capítulo com parágrafos, títulos e pontuação preservados', () => {
    const text =
      'Primeiro parágrafo, com vírgula; ponto e vírgula: dois-pontos!\n\n' +
      'Segunda parte\n' +
      'Segundo parágrafo... e reticências? Sim.\r\n' +
      '   \n' +
      'Terceiro — com travessão.';
    const { chapters } = generate({
      tipo: 'texto',
      titulo: 'Leitura',
      idioma: 'pt-BR',
      texto: text,
    });
    expect(chapters).toHaveLength(1);
    const [doc] = chapters;
    expect(texts(doc, '.material > p')).toEqual([
      'Primeiro parágrafo, com vírgula; ponto e vírgula: dois-pontos!',
      'Segundo parágrafo... e reticências? Sim.',
      'Terceiro — com travessão.',
    ]);
    expect(texts(doc, '.material > h2')).toEqual(['Segunda parte']);
  });

  test('Frases: todas as frases, na ordem original', () => {
    const items = ['Zebra crossing.', 'Apple pie?', 'Middle one!'];
    const doc = content(
      generate({ tipo: 'frases', titulo: 'Frases', idioma: 'en-US', itens: items })
    );
    expect(texts(doc, 'ol.itens > li > .item')).toEqual(items);
  });

  test('Palavras: lista com contexto, significado e nota apenas quando existem', () => {
    const doc = content(
      generate({
        tipo: 'palavras',
        titulo: 'Palavras',
        idioma: 'en-US',
        itens: ['apple', 'bridge', 'naïve'],
        contextos: ['I ate an apple.', '', 'A naïve idea.'],
        significados: ['maçã', '', ''],
        notas: ['', 'ponte', ''],
      })
    );
    const items = [...doc.querySelectorAll('ol.itens > li')];
    expect(items.map((li) => li.querySelector('.item').textContent)).toEqual([
      'apple',
      'bridge',
      'naïve',
    ]);
    expect(items.map((li) => texts(li, '.detalhe'))).toEqual([
      ['Contexto: I ate an apple.', 'Significado: maçã'],
      ['Nota: ponte'],
      ['Contexto: A naïve idea.'],
    ]);
  });
});

describe('tradução no fim', () => {
  test('texto: capítulo próprio com título, idioma e descrição, nos mesmos parágrafos', () => {
    const { chapters, navDoc } = generate({
      tipo: 'texto',
      titulo: 'T',
      idioma: 'en-US',
      idiomaDestino: 'pt-BR',
      texto: 'Hello.\n\nBye.',
      traducao: 'Olá.\n\nTchau.',
    });
    expect(chapters).toHaveLength(2);
    expect(chapters[1].querySelector('h1').textContent).toBe('Tradução (Português (Brasil))');
    expect(chapters[1].querySelector('.descricao').textContent).toBe(
      'Os parágrafos e títulos estão na mesma ordem do texto original.'
    );
    expect(texts(chapters[1], 'section > p:not(.descricao)')).toEqual(['Olá.', 'Tchau.']);
    expect(texts(navDoc, 'a')).toEqual(['Texto', 'Tradução']);
  });

  test('listas: as traduções com a mesma numeração do original', () => {
    const { chapters } = generate({
      tipo: 'frases',
      titulo: 'F',
      idioma: 'en-US',
      itens: ['Good morning!', 'Thanks.'],
      traducao: ['Bom dia!', ''],
    });
    expect(chapters[1].querySelector('.descricao').textContent).toBe(
      'Os números seguem a mesma ordem da lista original.'
    );
    expect(texts(chapters[1], 'ol.itens > li')).toEqual(['Bom dia!', '—']);
  });

  test('omite o capítulo quando não há tradução', () => {
    expect(
      generate({ tipo: 'frases', titulo: 'F', idioma: 'en-US', itens: ['A.'], traducao: ['', ''] })
        .chapters
    ).toHaveLength(1);
    expect(
      generate({ tipo: 'texto', titulo: 'T', idioma: 'en-US', texto: 'A.', traducao: '  \n ' })
        .chapters
    ).toHaveLength(1);
  });
});

describe('caracteres especiais e textos longos', () => {
  const special = [
    'Ação, coração, pôr-do-sol, ÁÉÍÓÚ àèìòù âêô ãõ ç ü ñ ß œ.',
    'Marcação <script>alert("x")</script> & <b>negrito</b> \'aspas\' "duplas".',
    'Emoji 🎉👩🏽‍💻 e bandeiras 🇧🇷🇯🇵.',
    '日本語のテキスト。中文文本。한국어 텍스트.',
    'Привет, мир! Ελληνικά. مرحبا بالعالم. שלום עולם.',
    'Entidades literais: &amp; &lt; &#39; ]]> <!-- comentário -->',
  ];

  test.each(['texto', 'frases', 'palavras'])('%s: conteúdo sai idêntico e escapado', (type) => {
    const data =
      type === 'texto'
        ? { tipo: type, titulo: special[1], idioma: 'pt-BR', texto: special.join('\n') }
        : { tipo: type, titulo: special[1], idioma: 'pt-BR', itens: special };
    const result = generate(data);
    const doc = content(result);
    const selector = type === 'texto' ? '.material > p' : '.item';
    expect(texts(doc, selector)).toEqual(special);
    expect(result.dc('title')).toBe(special[1]);
    expect(doc.getElementsByTagName('script')).toHaveLength(0);
    expect(doc.getElementsByTagName('b')).toHaveLength(0);
    expect(result.arquivos['OEBPS/conteudo.xhtml']).not.toContain('<script>');
  });

  test('remove caracteres proibidos no XML sem perder o resto do texto', () => {
    const result = generate({
      tipo: 'frases',
      titulo: 'Con\u0001trole',
      idioma: 'en-US',
      itens: ['A\u0000B\u0008C\u000BD\uFFFEE', 'quebra\u0007da', 'meio \uD800 solto', 'par 😀 ok'],
    });
    expect(texts(content(result), '.item')).toEqual([
      'ABCDE',
      'quebrada',
      'meio  solto',
      'par 😀 ok',
    ]);
    expect(content(result).querySelector('h1').textContent).toBe('Controle');
  });

  test('cleanXml preserva tabulação, quebras de linha e pares substitutos', () => {
    expect(cleanXml('a\tb\nc\rd 😀\u0002\uDC00')).toBe('a\tb\nc\rd 😀');
    // Substitutos isolados em qualquer posição saem; pares seguidos ficam.
    expect(cleanXml('\uD800x􏰀\uDC00y\uD83D')).toBe('x􏰀y');
    expect(cleanXml('😀😀')).toBe('😀😀');
  });

  test('o código do app não usa recursos de regex exclusivos de navegadores recentes', () => {
    // "Lookbehind" ((?<= e (?<!) quebra o carregamento no Safari anterior ao 16.4.
    const files = import.meta.glob('../js/**/*.js', {
      query: '?raw',
      import: 'default',
      eager: true,
    });
    // Garante que a busca leu os módulos de verdade (inclusive o exportador EPUB).
    expect(Object.keys(files).length).toBeGreaterThan(40);
    expect(files['../js/epub/exporter.js']).toContain('cleanXml');
    const withLookbehind = Object.entries(files)
      .filter(([, code]) => /\(\?<[=!]/.test(code))
      .map(([path]) => path);
    expect(withLookbehind).toEqual([]);
  });

  test('texto longo: milhares de parágrafos, todos presentes e na ordem', () => {
    const paragraphs = Array.from(
      { length: 3000 },
      (_, i) => `Parágrafo ${i + 1}: ação, coração e “aspas” — ${'lorem ipsum '.repeat(8).trim()}.`
    );
    const doc = content(
      generate({ tipo: 'texto', titulo: 'Longo', idioma: 'pt-BR', texto: paragraphs.join('\n\n') })
    );
    expect(texts(doc, '.material > p')).toEqual(paragraphs);
  });

  test('lista longa de frases mantém a ordem', () => {
    const items = Array.from({ length: 5000 }, (_, i) => `Frase número ${i + 1}, com acentuação.`);
    const read = texts(
      content(generate({ tipo: 'frases', titulo: 'Muitas', idioma: 'pt-BR', itens: items })),
      '.item'
    );
    expect(read).toEqual(items);
  });

  test('pacote mínimo usa idiomas padrão e continua válido', () => {
    const base = { id: 'x', titulo: 'Mínimo' };
    const text = generateFromPackage({
      ...base,
      tipo: 'texto',
      texto: 'Um.',
      traducao: 'Tradução.',
    });
    expect(text.dc('language')).toBe('und');
    expect(text.navDoc.documentElement.getAttribute('xml:lang')).toBe('pt-BR');
    expect(text.chapters[1].documentElement.getAttribute('xml:lang')).toBe('pt-BR');
  });

  test('epubDate usa UTC sem milissegundos', () => {
    expect(epubDate(new Date('2026-01-02T03:04:05.678Z'))).toBe('2026-01-02T03:04:05Z');
  });
});

describe('exportEpub', () => {
  const pkg = createPackage({ tipo: 'frases', titulo: 'F', idioma: 'en-US', itens: ['A.'] });

  test('gera, baixa com o nome pedido e devolve o nome', async () => {
    const download = vi.fn();
    const name = await exportEpub(pkg, {
      fileName: 'aula.epub',
      hoje: TODAY,
      loadZip: async () => ({ zipSync }),
      baixar: download,
    });
    expect(name).toBe('aula.epub');
    const [blob, downloadedName] = download.mock.calls[0];
    expect(downloadedName).toBe('aula.epub');
    expect(blob.type).toBe(EPUB_MIME_TYPE);
    validateEpub(new Uint8Array(await blob.arrayBuffer()));
  });

  test('converte falha de download em erro claro, mantendo a causa', async () => {
    const cause = new Error('bloqueado');
    const error = await exportEpub(pkg, {
      fileName: 'a.epub',
      loadZip: async () => ({ zipSync }),
      baixar: () => {
        throw cause;
      },
    }).catch((e) => e);
    expect(error.message).toBe(EPUB_DOWNLOAD_ERROR);
    expect(error.cause).toBe(cause);
  });

  test('não tenta baixar quando a biblioteca não carrega', async () => {
    const download = vi.fn();
    await expect(
      exportEpub(pkg, {
        fileName: 'a.epub',
        loadZip: async () => {
          throw new Error('offline');
        },
        baixar: download,
      })
    ).rejects.toThrow('offline');
    expect(download).not.toHaveBeenCalled();
  });
});
