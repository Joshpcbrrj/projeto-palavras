/**
 * Geração do EPUB: estrutura válida, pacote embutido, os três modos, o mesmo
 * conteúdo visível do PDF, caracteres especiais e textos longos.
 */
import { zipSync } from 'fflate';
import { describe, expect, test, vi } from 'vitest';
import { textos, validarEpub } from './helpers/epub.js';

const { APP } = await import('../js/config.js');
const { criarPacote, decodificarPacote } = await import('../js/pdf/format.js');
const { traduzir } = await import('../js/services/i18n.js');
const { dividirParaLeitura } = await import('../js/text/extract.js');
const { formatarDataCurta } = await import('../js/core/utils.js');
const {
  ERRO_DOWNLOAD_EPUB,
  PROPRIEDADE_PACOTE,
  TIPO_MIME_EPUB,
  dataEpub,
  exportarEpub,
  gerarEpub,
  limparXml,
  montarArquivosEpub,
} = await import('../js/epub/exporter.js');

const HOJE = new Date('2026-12-03T10:20:30.456Z');
const gerarDoPacote = (pacote) => validarEpub(gerarEpub(pacote, { zipSync, hoje: HOJE }));
const gerar = (dados) => gerarDoPacote(criarPacote(dados));
const conteudo = (resultado) => resultado.capitulos[0];

describe('estrutura, metadados e pacote embutido', () => {
  test('usa os mesmos título, idioma e metadados do PDF', () => {
    const { dc, opf } = gerar({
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
    const pacote = criarPacote({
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
    const { opf, arquivos } = gerarDoPacote(pacote);
    expect(opf.documentElement.getAttribute('prefix')).toMatch(/^ap: https:\/\//);
    const meta = [...opf.getElementsByTagName('meta')].find(
      (m) => m.getAttribute('property') === PROPRIEDADE_PACOTE
    );
    expect(decodificarPacote(meta.textContent)).toEqual(pacote);
    expect(decodificarPacote(arquivos['OEBPS/content.opf'])).toEqual(pacote);
    expect(opf.getElementById('id-livro').textContent).toBe(`urn:aprendendo-palavras:${pacote.id}`);
  });

  test('traduz rótulos, sumário e assunto para o idioma da interface', () => {
    const resultado = gerar({
      tipo: 'palavras',
      titulo: 'Vocabulário',
      idioma: 'en-US',
      idiomaInterface: 'ja-JP',
      itens: ['apple'],
      contextos: ['I ate an apple.'],
    });
    expect(resultado.docNav.querySelector('h1').textContent).toBe('目次');
    expect(resultado.dc('subject')).toBe(`${APP.nome} - ${traduzir('palavras', 'ja-JP')}`);
    expect(conteudo(resultado).querySelector('.detalhe').textContent).toBe(
      `${traduzir('Contexto', 'ja-JP')}: I ate an apple.`
    );
    expect(conteudo(resultado).querySelector('.dica h2').textContent).toBe(
      traduzir('Como revisar este arquivo', 'ja-JP')
    );
  });

  test('declara o idioma do conteúdo e da tradução em cada capítulo', () => {
    const { capitulos } = gerar({
      tipo: 'texto',
      titulo: 'T',
      idioma: 'de-DE',
      idiomaDestino: 'pt-BR',
      texto: 'Hallo.',
      traducao: 'Olá.',
    });
    expect(capitulos.map((doc) => doc.documentElement.getAttribute('xml:lang'))).toEqual([
      'de-DE',
      'pt-BR',
    ]);
  });

  test('montarArquivosEpub coloca o mimetype primeiro e o OPF no lugar indicado', () => {
    const arquivos = montarArquivosEpub(
      criarPacote({ tipo: 'frases', titulo: 'F', idioma: 'en-US', itens: ['A.'] }),
      { hoje: HOJE }
    );
    expect(Object.keys(arquivos)).toEqual([
      'mimetype',
      'META-INF/container.xml',
      'OEBPS/content.opf',
      'OEBPS/nav.xhtml',
      'OEBPS/estilo.css',
      'OEBPS/conteudo.xhtml',
    ]);
    expect(arquivos.mimetype).toBe(TIPO_MIME_EPUB);
  });
});

describe('mesmo conteúdo visível do PDF', () => {
  test('cabeçalho com tipo, idioma e a faixa Gerado em · Conteúdo · Revisar em', () => {
    const pacote = criarPacote({
      tipo: 'frases',
      titulo: 'Aula 1',
      idioma: 'en-US',
      itens: ['Hello.', 'Bye.'],
      revisao: { etapa: 0, revisarEm: '2026-12-10' },
    });
    const doc = conteudo(gerarDoPacote(pacote));
    expect(doc.querySelector('h1').textContent).toBe('Aula 1');
    expect(doc.querySelector('.subtitulo').textContent).toBe('FRASES · Inglês (EUA)');
    expect(textos(doc, 'table.info th')).toEqual(['GERADO EM', 'CONTEÚDO', 'REVISAR EM']);
    expect(textos(doc, 'table.info td')).toEqual([
      formatarDataCurta(HOJE),
      '2 frases',
      formatarDataCurta('2026-12-10'),
    ]);
    expect(doc.querySelector('.rodape').textContent).toBe(
      `${APP.nome} · ${formatarDataCurta(HOJE)}`
    );
  });

  test('texto conta palavras e mostra "—" sem data de revisão', () => {
    const doc = conteudo(
      gerar({ tipo: 'texto', titulo: 'T', idioma: 'pt-BR', texto: 'Um dois três.', revisao: null })
    );
    expect(textos(doc, 'table.info td').slice(1)).toEqual(['3 palavras', '—']);
    expect(doc.querySelector('.subtitulo').textContent).toBe('TEXTO · Português (Brasil)');
  });

  test('itens fracos: legenda, destaque, alerta e resumo do progresso', () => {
    const doc = conteudo(
      gerar({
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
    const [fraca, forte] = doc.querySelectorAll('ol.itens > li');
    expect(fraca.classList.contains('revisar')).toBe(true);
    expect(forte.classList.contains('revisar')).toBe(false);
    expect(textos(fraca, '.detalhe')).toEqual([
      'REVISAR: este item precisa de mais prática.',
      `Última revisão: ${formatarDataCurta('2026-12-01')} · Revisar em: ${formatarDataCurta('2026-12-04')} · Nível de dificuldade: Fraca`,
    ]);
    expect(textos(forte, '.detalhe')).toEqual([
      `Revisar em: ${formatarDataCurta('2026-12-20')} · Nível de dificuldade: Forte`,
    ]);
  });

  test('sem itens fracos nem marcações, não há legenda de revisão', () => {
    const doc = conteudo(gerar({ tipo: 'frases', titulo: 'F', idioma: 'en-US', itens: ['A.'] }));
    expect(doc.querySelector('.legenda')).toBeNull();
  });

  test('texto com trechos marcados para revisar, sem alterar o texto', () => {
    const texto = 'First sentence. Second sentence. Third sentence.\n\nOther paragraph.';
    const trechos = dividirParaLeitura(texto, { idioma: 'en-US' });
    const marcado = trechos.findIndex((t) => texto.slice(t.inicio, t.fim).includes('Second'));
    const doc = conteudo(
      gerar({ tipo: 'texto', titulo: 'T', idioma: 'en-US', texto, marcacoesTexto: [marcado] })
    );
    expect(doc.querySelector('.legenda')).not.toBeNull();
    const revisar = doc.querySelector('p.revisar');
    expect(revisar.querySelector('.etiqueta').textContent).toBe('REVISAR');
    expect(revisar.textContent).toBe('REVISARSecond sentence.');
    expect(textos(doc, '.material > p')).toEqual([
      'First sentence.',
      'REVISARSecond sentence.',
      'Third sentence.',
      'Other paragraph.',
    ]);
  });

  test('texto bilíngue alinhado: original e tradução trecho a trecho', () => {
    const texto = 'Hello there. How are you?';
    const total = dividirParaLeitura(texto, { idioma: 'en-US' }).length;
    const traducaoAlinhada = ['Olá.', 'Como vai?'].slice(0, total);
    const doc = conteudo(
      gerar({
        tipo: 'texto',
        titulo: 'T',
        idioma: 'en-US',
        idiomaDestino: 'pt-BR',
        texto,
        traducaoAlinhada,
        marcacoesTexto: [0],
      })
    );
    const pares = [...doc.querySelectorAll('.par')];
    expect(pares).toHaveLength(total);
    expect(textos(pares[0], '.rotulo-par')).toEqual(['Original', 'Tradução']);
    expect(pares[0].classList.contains('revisar')).toBe(true);
    const [original, traducao] = pares[0].querySelectorAll('p:not(.rotulo-par)');
    expect(original.getAttribute('xml:lang')).toBe('en-US');
    expect(traducao.getAttribute('xml:lang')).toBe('pt-BR');
    expect(traducao.textContent).toBe('Olá.');
  });

  test('favoritos aparecem numa seção própria somente quando selecionada', () => {
    const dados = {
      tipo: 'palavras',
      titulo: 'P',
      idioma: 'en-US',
      itens: ['apple', 'pear', 'plum'],
      favoritos: [true, false, true],
    };
    expect(conteudo(gerar(dados)).querySelector('.favoritos')).toBeNull();
    const doc = conteudo(gerar({ ...dados, incluirFavoritos: true }));
    expect(doc.querySelector('.favoritos h2').textContent).toBe('Minhas palavras importantes');
    expect(textos(doc, '.favoritos li')).toEqual(['apple', 'plum']);
  });

  test('atribuição da fonte com link, checklist e dica de revisão do EPUB', () => {
    const doc = conteudo(
      gerar({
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
    expect(textos(doc, '.checklist li')).toEqual([
      '☐ Estudei',
      '☐ Compreendi sem consultar',
      '☐ Lembrei sem consultar',
      '☐ Preciso revisar novamente',
    ]);
    expect(doc.querySelector('.dica p').textContent).toBe(
      'Abra o Aprendendo Palavras, escolha "Revisar arquivo" e selecione este EPUB.'
    );
  });

  test('fonte sem título, licença nem link mostra só o nome', () => {
    const doc = conteudo(
      gerar({ tipo: 'texto', titulo: 'T', idioma: 'en-US', texto: 'A.', fonte: { nome: 'Blog' } })
    );
    expect(doc.querySelector('.fonte').textContent).toBe('Fonte: Blog');
    expect(doc.querySelector('.fonte a')).toBeNull();
  });
});

describe('modos de exportação', () => {
  test('Texto: um capítulo com parágrafos, títulos e pontuação preservados', () => {
    const texto =
      'Primeiro parágrafo, com vírgula; ponto e vírgula: dois-pontos!\n\n' +
      'Segunda parte\n' +
      'Segundo parágrafo... e reticências? Sim.\r\n' +
      '   \n' +
      'Terceiro — com travessão.';
    const { capitulos } = gerar({ tipo: 'texto', titulo: 'Leitura', idioma: 'pt-BR', texto });
    expect(capitulos).toHaveLength(1);
    const [doc] = capitulos;
    expect(textos(doc, '.material > p')).toEqual([
      'Primeiro parágrafo, com vírgula; ponto e vírgula: dois-pontos!',
      'Segundo parágrafo... e reticências? Sim.',
      'Terceiro — com travessão.',
    ]);
    expect(textos(doc, '.material > h2')).toEqual(['Segunda parte']);
  });

  test('Frases: todas as frases, na ordem original', () => {
    const itens = ['Zebra crossing.', 'Apple pie?', 'Middle one!'];
    const doc = conteudo(gerar({ tipo: 'frases', titulo: 'Frases', idioma: 'en-US', itens }));
    expect(textos(doc, 'ol.itens > li > .item')).toEqual(itens);
  });

  test('Palavras: lista com contexto, significado e nota apenas quando existem', () => {
    const doc = conteudo(
      gerar({
        tipo: 'palavras',
        titulo: 'Palavras',
        idioma: 'en-US',
        itens: ['apple', 'bridge', 'naïve'],
        contextos: ['I ate an apple.', '', 'A naïve idea.'],
        significados: ['maçã', '', ''],
        notas: ['', 'ponte', ''],
      })
    );
    const itens = [...doc.querySelectorAll('ol.itens > li')];
    expect(itens.map((li) => li.querySelector('.item').textContent)).toEqual([
      'apple',
      'bridge',
      'naïve',
    ]);
    expect(itens.map((li) => textos(li, '.detalhe'))).toEqual([
      ['Contexto: I ate an apple.', 'Significado: maçã'],
      ['Nota: ponte'],
      ['Contexto: A naïve idea.'],
    ]);
  });
});

describe('tradução no fim', () => {
  test('texto: capítulo próprio com título, idioma e descrição, nos mesmos parágrafos', () => {
    const { capitulos, docNav } = gerar({
      tipo: 'texto',
      titulo: 'T',
      idioma: 'en-US',
      idiomaDestino: 'pt-BR',
      texto: 'Hello.\n\nBye.',
      traducao: 'Olá.\n\nTchau.',
    });
    expect(capitulos).toHaveLength(2);
    expect(capitulos[1].querySelector('h1').textContent).toBe('Tradução (Português (Brasil))');
    expect(capitulos[1].querySelector('.descricao').textContent).toBe(
      'Os parágrafos e títulos estão na mesma ordem do texto original.'
    );
    expect(textos(capitulos[1], 'section > p:not(.descricao)')).toEqual(['Olá.', 'Tchau.']);
    expect(textos(docNav, 'a')).toEqual(['Texto', 'Tradução']);
  });

  test('listas: as traduções com a mesma numeração do original', () => {
    const { capitulos } = gerar({
      tipo: 'frases',
      titulo: 'F',
      idioma: 'en-US',
      itens: ['Good morning!', 'Thanks.'],
      traducao: ['Bom dia!', ''],
    });
    expect(capitulos[1].querySelector('.descricao').textContent).toBe(
      'Os números seguem a mesma ordem da lista original.'
    );
    expect(textos(capitulos[1], 'ol.itens > li')).toEqual(['Bom dia!', '—']);
  });

  test('omite o capítulo quando não há tradução', () => {
    expect(
      gerar({ tipo: 'frases', titulo: 'F', idioma: 'en-US', itens: ['A.'], traducao: ['', ''] })
        .capitulos
    ).toHaveLength(1);
    expect(
      gerar({ tipo: 'texto', titulo: 'T', idioma: 'en-US', texto: 'A.', traducao: '  \n ' })
        .capitulos
    ).toHaveLength(1);
  });
});

describe('caracteres especiais e textos longos', () => {
  const especiais = [
    'Ação, coração, pôr-do-sol, ÁÉÍÓÚ àèìòù âêô ãõ ç ü ñ ß œ.',
    'Marcação <script>alert("x")</script> & <b>negrito</b> \'aspas\' "duplas".',
    'Emoji 🎉👩🏽‍💻 e bandeiras 🇧🇷🇯🇵.',
    '日本語のテキスト。中文文本。한국어 텍스트.',
    'Привет, мир! Ελληνικά. مرحبا بالعالم. שלום עולם.',
    'Entidades literais: &amp; &lt; &#39; ]]> <!-- comentário -->',
  ];

  test.each(['texto', 'frases', 'palavras'])('%s: conteúdo sai idêntico e escapado', (tipo) => {
    const dados =
      tipo === 'texto'
        ? { tipo, titulo: especiais[1], idioma: 'pt-BR', texto: especiais.join('\n') }
        : { tipo, titulo: especiais[1], idioma: 'pt-BR', itens: especiais };
    const resultado = gerar(dados);
    const doc = conteudo(resultado);
    const seletor = tipo === 'texto' ? '.material > p' : '.item';
    expect(textos(doc, seletor)).toEqual(especiais);
    expect(resultado.dc('title')).toBe(especiais[1]);
    expect(doc.getElementsByTagName('script')).toHaveLength(0);
    expect(doc.getElementsByTagName('b')).toHaveLength(0);
    expect(resultado.arquivos['OEBPS/conteudo.xhtml']).not.toContain('<script>');
  });

  test('remove caracteres proibidos no XML sem perder o resto do texto', () => {
    const resultado = gerar({
      tipo: 'frases',
      titulo: 'Con\u0001trole',
      idioma: 'en-US',
      itens: ['A\u0000B\u0008C\u000BD\uFFFEE', 'quebra\u0007da', 'meio \uD800 solto', 'par 😀 ok'],
    });
    expect(textos(conteudo(resultado), '.item')).toEqual([
      'ABCDE',
      'quebrada',
      'meio  solto',
      'par 😀 ok',
    ]);
    expect(conteudo(resultado).querySelector('h1').textContent).toBe('Controle');
  });

  test('limparXml preserva tabulação, quebras de linha e pares substitutos', () => {
    expect(limparXml('a\tb\nc\rd 😀\u0002\uDC00')).toBe('a\tb\nc\rd 😀');
    // Substitutos isolados em qualquer posição saem; pares seguidos ficam.
    expect(limparXml('\uD800x􏰀\uDC00y\uD83D')).toBe('x􏰀y');
    expect(limparXml('😀😀')).toBe('😀😀');
  });

  test('o código do app não usa recursos de regex exclusivos de navegadores recentes', () => {
    // "Lookbehind" ((?<= e (?<!) quebra o carregamento no Safari anterior ao 16.4.
    const arquivos = import.meta.glob('../js/**/*.js', {
      query: '?raw',
      import: 'default',
      eager: true,
    });
    // Garante que a busca leu os módulos de verdade (inclusive o exportador EPUB).
    expect(Object.keys(arquivos).length).toBeGreaterThan(40);
    expect(arquivos['../js/epub/exporter.js']).toContain('limparXml');
    const comLookbehind = Object.entries(arquivos)
      .filter(([, codigo]) => /\(\?<[=!]/.test(codigo))
      .map(([caminho]) => caminho);
    expect(comLookbehind).toEqual([]);
  });

  test('texto longo: milhares de parágrafos, todos presentes e na ordem', () => {
    const paragrafos = Array.from(
      { length: 3000 },
      (_, i) => `Parágrafo ${i + 1}: ação, coração e “aspas” — ${'lorem ipsum '.repeat(8).trim()}.`
    );
    const doc = conteudo(
      gerar({ tipo: 'texto', titulo: 'Longo', idioma: 'pt-BR', texto: paragrafos.join('\n\n') })
    );
    expect(textos(doc, '.material > p')).toEqual(paragrafos);
  });

  test('lista longa de frases mantém a ordem', () => {
    const itens = Array.from({ length: 5000 }, (_, i) => `Frase número ${i + 1}, com acentuação.`);
    const lidos = textos(
      conteudo(gerar({ tipo: 'frases', titulo: 'Muitas', idioma: 'pt-BR', itens })),
      '.item'
    );
    expect(lidos).toEqual(itens);
  });

  test('pacote mínimo usa idiomas padrão e continua válido', () => {
    const base = { id: 'x', titulo: 'Mínimo' };
    const texto = gerarDoPacote({ ...base, tipo: 'texto', texto: 'Um.', traducao: 'Tradução.' });
    expect(texto.dc('language')).toBe('und');
    expect(texto.docNav.documentElement.getAttribute('xml:lang')).toBe('pt-BR');
    expect(texto.capitulos[1].documentElement.getAttribute('xml:lang')).toBe('pt-BR');
  });

  test('dataEpub usa UTC sem milissegundos', () => {
    expect(dataEpub(new Date('2026-01-02T03:04:05.678Z'))).toBe('2026-01-02T03:04:05Z');
  });
});

describe('exportarEpub', () => {
  const pacote = criarPacote({ tipo: 'frases', titulo: 'F', idioma: 'en-US', itens: ['A.'] });

  test('gera, baixa com o nome pedido e devolve o nome', async () => {
    const baixar = vi.fn();
    const nome = await exportarEpub(pacote, {
      nomeArquivo: 'aula.epub',
      hoje: HOJE,
      carregarZip: async () => ({ zipSync }),
      baixar,
    });
    expect(nome).toBe('aula.epub');
    const [blob, nomeBaixado] = baixar.mock.calls[0];
    expect(nomeBaixado).toBe('aula.epub');
    expect(blob.type).toBe(TIPO_MIME_EPUB);
    validarEpub(new Uint8Array(await blob.arrayBuffer()));
  });

  test('converte falha de download em erro claro, mantendo a causa', async () => {
    const causa = new Error('bloqueado');
    const erro = await exportarEpub(pacote, {
      nomeArquivo: 'a.epub',
      carregarZip: async () => ({ zipSync }),
      baixar: () => {
        throw causa;
      },
    }).catch((e) => e);
    expect(erro.message).toBe(ERRO_DOWNLOAD_EPUB);
    expect(erro.cause).toBe(causa);
  });

  test('não tenta baixar quando a biblioteca não carrega', async () => {
    const baixar = vi.fn();
    await expect(
      exportarEpub(pacote, {
        nomeArquivo: 'a.epub',
        carregarZip: async () => {
          throw new Error('offline');
        },
        baixar,
      })
    ).rejects.toThrow('offline');
    expect(baixar).not.toHaveBeenCalled();
  });
});
