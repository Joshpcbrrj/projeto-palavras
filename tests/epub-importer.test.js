/**
 * Abertura de EPUBs: ida e volta dos EPUBs do app (pacote embutido), EPUBs de
 * outras fontes (texto dos capítulos na ordem de leitura) e erros de leitura.
 */
import { deflateSync, inflateSync, strToU8, unzipSync, zipSync } from 'fflate';
import { describe, expect, test, vi } from 'vitest';

const { criarPacote, criarRevisao } = await import('../js/pdf/format.js');
const { ErroImportacao, ORIGENS } = await import('../js/pdf/importer.js');
const { gerarEpub } = await import('../js/epub/exporter.js');
const {
  ehArquivoEpub,
  ehSoSumario,
  extrairTextoCapitulo,
  idiomaDoEpub,
  interpretarEpub,
  lerArquivoEpub,
  resolverCaminho,
} = await import('../js/epub/importer.js');
const { ERRO_BIBLIOTECA_EPUB, obterFflate } = await import('../js/epub/libs.js');
const { CDN } = await import('../js/config.js');

const abrir = (bytes, nome = 'material.epub') => interpretarEpub(bytes, nome, { unzipSync });
const idaEVolta = (pacote) => abrir(gerarEpub(pacote, { zipSync }));

/** Monta um EPUB "de fora do app" a partir de arquivos { caminho: texto }. */
function epubExterno(arquivos, { comMimetype = true } = {}) {
  const entradas = comMimetype ? { mimetype: [strToU8('application/epub+zip'), { level: 0 }] } : {};
  for (const [caminho, conteudo] of Object.entries(arquivos)) entradas[caminho] = strToU8(conteudo);
  return zipSync(entradas);
}

const CONTAINER = (caminho) => `<?xml version="1.0"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
<rootfiles><rootfile full-path="${caminho}" media-type="application/oebps-package+xml"/></rootfiles>
</container>`;

function opf({ titulo = 'Livro', idioma = 'en', itens, spine, guia = '' }) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="uid">
<metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
<dc:identifier id="uid">isbn-123</dc:identifier>
<dc:title>${titulo}</dc:title>
<dc:language>${idioma}</dc:language>
</metadata>
<manifest>${itens.map(([id, href, extra = '']) => `<item id="${id}" href="${href}" media-type="application/xhtml+xml"${extra}/>`).join('')}
<item id="img" href="img/capa.jpg" media-type="image/jpeg"/></manifest>
<spine>${spine.map((id) => `<itemref idref="${id}"/>`).join('')}</spine>
${guia}
</package>`;
}

const xhtml = (corpo) => `<?xml version="1.0" encoding="UTF-8"?>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops">
<head><title>Capítulo</title><style>p { color: red; }</style></head>
<body>${corpo}</body></html>`;

describe('EPUBs gerados pelo app: ida e volta com fidelidade total', () => {
  test('palavras com contexto, significado, nota, progresso, favoritos e tradução', async () => {
    const pacote = criarPacote({
      tipo: 'palavras',
      titulo: 'Vocabulário — ação & coração',
      idioma: 'en-US',
      idiomaDestino: 'pt-BR',
      idiomaInterface: 'fr-FR',
      itens: ['apple', 'naïve', 'café'],
      contextos: ['I ate an apple.', '', 'Un café, por favor.'],
      significados: ['maçã', 'ingênuo', ''],
      notas: ['', 'com trema', ''],
      progresso: [
        { revisadoEm: '2026-12-01', revisarEm: '2026-12-04', nivel: 'fraca' },
        null,
        null,
      ],
      favoritos: [true, false, true],
      incluirFavoritos: true,
      traducao: ['maçã', 'ingênuo', 'café'],
      revisao: criarRevisao({ etapa: 2, revisarEm: '2026-12-10', historico: ['2026-12-03'] }),
      preferenciasEstudo: { modo: 'flashcards', velocidade: 0.9 },
    });
    expect(await idaEVolta(pacote)).toEqual({
      ...pacote,
      nomeArquivo: 'material.epub',
      origem: ORIGENS.PACOTE,
    });
  });

  test('frases na ordem original e com a data de revisão', async () => {
    const pacote = criarPacote({
      tipo: 'frases',
      titulo: 'Frases',
      idioma: 'es-ES',
      itens: ['¿Dónde está la estación?', 'Muchas gracias.', 'Buenos días.'],
      revisao: criarRevisao({ etapa: 1, revisarEm: '2027-01-15' }),
    });
    const material = await idaEVolta(pacote);
    expect(material.itens).toEqual(pacote.itens);
    expect(material.revisao).toEqual(pacote.revisao);
  });

  test('texto longo, com escrita não latina, trechos marcados e tradução alinhada', async () => {
    const texto = Array.from({ length: 800 }, (_, i) => `第${i + 1}段。日本語の文章です。`).join(
      '\n\n'
    );
    const pacote = criarPacote({
      tipo: 'texto',
      titulo: '長い文章',
      idioma: 'ja-JP',
      texto,
      marcacoesTexto: [0, 3],
      fonte: { nome: 'Blog', url: 'https://exemplo.com/a' },
    });
    expect(await idaEVolta(pacote)).toMatchObject({
      texto,
      marcacoesTexto: [0, 3],
      fonte: pacote.fonte,
      origem: ORIGENS.PACOTE,
    });
  });

  test('caracteres especiais voltam idênticos', async () => {
    const itens = ['<script>alert(1)</script>', 'A & B "C" \'D\'', '🎉 emoji', 'Привет'];
    const pacote = criarPacote({ tipo: 'frases', titulo: '<T&>', idioma: 'ru-RU', itens });
    expect((await idaEVolta(pacote)).itens).toEqual(itens);
    expect((await idaEVolta(pacote)).titulo).toBe('<T&>');
  });
});

describe('EPUBs de outras fontes: texto dos capítulos', () => {
  const livro = () =>
    epubExterno({
      'META-INF/container.xml': CONTAINER('conteudo/livro.opf'),
      'conteudo/livro.opf': opf({
        titulo: 'Livro &amp; Cia',
        idioma: 'en',
        itens: [
          ['nav', 'nav.xhtml', ' properties="nav"'],
          ['c1', 'Texto/cap%201.xhtml'],
          ['c2', 'Texto/cap2.xhtml'],
          ['ausente', 'Texto/nao-existe.xhtml'],
        ],
        spine: ['nav', 'c2', 'c1', 'ausente', 'inexistente'],
      }),
      'conteudo/nav.xhtml': xhtml('<nav epub:type="toc"><ol><li>Capítulo 1</li></ol></nav>'),
      'conteudo/Texto/cap 1.xhtml': xhtml(
        '<h1>Capítulo 1</h1><p>Primeiro   parágrafo&#160;com espaços.</p><p>Linha um<br/>linha dois</p><script>ignorar()</script><p><ruby>漢<rt>kan</rt></ruby>字</p>'
      ),
      'conteudo/Texto/cap2.xhtml': xhtml(
        '<nav epub:type="toc"><p>Sumário interno</p></nav><section><h2>Prólogo</h2><div><p>Antes de tudo.</p></div><pre>  código\n  preservado</pre></section>'
      ),
      'conteudo/img/capa.jpg': 'binário',
    });

  test('segue a ordem de leitura, ignora sumário, scripts e imagens', async () => {
    const material = await abrir(livro(), 'livro.epub');
    expect(material).toMatchObject({
      tipo: 'texto',
      titulo: 'Livro & Cia',
      idioma: 'en-US',
      idiomaOrigem: 'en-US',
      origem: ORIGENS.TEXTO_LIVRE,
      nomeArquivo: 'livro.epub',
    });
    expect(material.texto).toContain('Prólogo');
    expect(material.texto.indexOf('Prólogo')).toBeLessThan(material.texto.indexOf('Capítulo 1'));
    expect(material.texto).toContain('Primeiro parágrafo com espaços.');
    expect(material.texto).toContain('Linha um\nlinha dois');
    expect(material.texto).toContain('漢字');
    expect(material.texto).not.toContain('ignorar()');
    expect(material.texto).not.toContain('Sumário interno');
    expect(material.texto).not.toContain('color: red');
  });

  test('sem título nem idioma conhecido, usa o nome do arquivo e o idioma padrão', async () => {
    const bytes = epubExterno({
      'META-INF/container.xml': CONTAINER('book.opf'),
      'book.opf': opf({ titulo: '', idioma: 'xx', itens: [['c', 'c.html']], spine: ['c'] }),
      // HTML não estrito (tag sem fechar) também é lido.
      'c.html': '<html><body><p>Texto solto<br>com quebra</p></body></html>',
    });
    const material = await abrir(bytes, 'meu_livro.epub');
    expect(material.titulo).toBe('meu livro');
    expect(material.idioma).toBe('en-US');
    expect(material.texto).toBe('Texto solto\ncom quebra');
  });

  test('extrairTextoCapitulo junta blocos com uma linha em branco no máximo', async () => {
    expect(
      extrairTextoCapitulo(xhtml('<p>Um</p><p></p><p></p><div><p>Dois</p></div><hr/><p>Três</p>'))
    ).toBe('Um\n\nDois\n\nTrês');
  });

  test('capítulo sem body usa o documento inteiro', async () => {
    expect(extrairTextoCapitulo('<?xml version="1.0"?><doc xmlns="urn:x"><p>Solto</p></doc>')).toBe(
      'Solto'
    );
  });

  const PORTUGUES =
    'O jovem saiu da casa paterna aos vinte anos, quando se sentiu capaz de enfrentar o mundo. Ele não tinha dinheiro, mas tinha coragem e um cavalo velho. Na estrada, encontrou muitos perigos e também alguns amigos.';

  /** Livro convertido de MOBI: sumário como capítulo comum, apontado no `guide`. */
  const convertido = ({ idioma = 'en', sumario }) =>
    epubExterno({
      'META-INF/container.xml': CONTAINER('content.opf'),
      'content.opf': opf({
        idioma,
        itens: [
          ['c1', 'index_split_000.html'],
          ['c2', 'index_split_001.html'],
        ],
        spine: ['c1', 'c2'],
        guia: '<guide><reference href="index_split_001.html#filepos9" title="Table of Contents" type="toc"/></guide>',
      }),
      'index_split_000.html': xhtml(`<p>${PORTUGUES}</p>`),
      'index_split_001.html': xhtml(sumario),
    });

  test('livro convertido: ignora o sumário do guide e corrige o idioma declarado', async () => {
    const material = await abrir(
      convertido({
        sumario:
          '<p id="filepos9"><b>Table of Contents</b></p><p><a href="index_split_000.html">Start</a></p>',
      })
    );
    expect(material.texto).toBe(PORTUGUES);
    // O OPF diz "en", mas o texto é claramente português.
    expect(material).toMatchObject({ idioma: 'pt-BR', idiomaOrigem: 'pt-BR' });
  });

  test('cópias do sumário (só links, mesmo título) também saem; outras páginas de links ficam', async () => {
    const sumario = (destino) =>
      xhtml(`<p><b>Table of Contents</b></p><p><a href="${destino}">Start</a></p>`);
    const bytes = epubExterno({
      'META-INF/container.xml': CONTAINER('content.opf'),
      'content.opf': opf({
        itens: [
          ['c1', 'texto.html'],
          ['copia', 'copia.html'],
          ['links', 'links.html'],
          ['toc', 'toc.html'],
        ],
        spine: ['c1', 'copia', 'links', 'toc'],
        guia: '<guide><reference href="toc.html" type="toc"/></guide>',
      }),
      'texto.html': xhtml(`<p>${PORTUGUES}</p>`),
      'copia.html': sumario('OEBPS/Text/titlepage.xhtml'),
      'links.html': xhtml('<p>Leia também</p><p><a href="https://exemplo.org">Outro livro</a></p>'),
      'toc.html': sumario('texto.html'),
    });
    expect((await abrir(bytes)).texto).toBe(`${PORTUGUES}\n\nLeia também\n\nOutro livro`);
  });

  test('capítulo apontado como sumário, mas com texto próprio, é mantido', async () => {
    const extra = 'Epílogo com bastante texto. '.repeat(10);
    const material = await abrir(
      convertido({ sumario: `<p><a href="index_split_000.html">Início</a></p><p>${extra}</p>` })
    );
    expect(material.texto).toContain('Epílogo com bastante texto.');
    expect(material.texto).toContain('Início');
  });

  test('idioma declarado coerente com o texto mantém a variante (pt-PT)', async () => {
    const material = await abrir(convertido({ idioma: 'pt-PT', sumario: '<p>Fim.</p>' }));
    expect(material.idioma).toBe('pt-PT');
    expect(material.texto).toContain('Fim.');
  });

  test('EPUB 3: ignora o sumário apontado nos landmarks', async () => {
    const bytes = epubExterno({
      'META-INF/container.xml': CONTAINER('OEBPS/pacote.opf'),
      'OEBPS/pacote.opf': opf({
        itens: [
          ['nav', 'nav.xhtml', ' properties="nav"'],
          ['sumario', 'texto/sumario.xhtml'],
          ['c1', 'texto/c1.xhtml'],
        ],
        spine: ['sumario', 'c1'],
      }),
      'OEBPS/nav.xhtml': xhtml(
        '<nav epub:type="toc"><ol><li><a href="texto/c1.xhtml">Um</a></li></ol></nav><nav epub:type="landmarks"><ol><li><a epub:type="toc" href="texto/sumario.xhtml#inicio">Sumário</a></li><li><a href="texto/c1.xhtml">Começo</a></li></ol></nav>'
      ),
      'OEBPS/texto/sumario.xhtml': xhtml(
        '<h1 id="inicio">Sumário</h1><ol><li><a href="c1.xhtml">Capítulo um</a></li></ol>'
      ),
      'OEBPS/texto/c1.xhtml': xhtml('<h1>Capítulo um</h1><p>Era uma vez.</p>'),
    });
    expect((await abrir(bytes)).texto).toBe('Capítulo um\n\nEra uma vez.');
  });

  test('ehSoSumario exige links e pouco texto fora deles', async () => {
    expect(ehSoSumario(xhtml('<p>Sumário</p><p><a href="a.html">A</a></p>'))).toBe(true);
    expect(ehSoSumario(xhtml('<p>Só texto, sem links.</p>'))).toBe(false);
    expect(ehSoSumario(xhtml(`<p><a href="a.html">A</a></p><p>${'x'.repeat(201)}</p>`))).toBe(
      false
    );
  });
});

describe('erros de leitura', () => {
  const esperarErro = async (bytes, mensagem) => {
    const erro = await abrir(bytes, 'livro.epub').catch((e) => e);
    expect(erro).toBeInstanceOf(ErroImportacao);
    expect(erro.message).toBe(mensagem);
  };

  test('arquivo corrompido', async () => {
    await esperarErro(
      new Uint8Array([1, 2, 3, 4]),
      'Não foi possível abrir "livro.epub". O EPUB pode estar corrompido.'
    );
  });

  test('sem container, OPF ausente ou OPF inválido', async () => {
    const invalido = '"livro.epub" não é um EPUB válido (estrutura não reconhecida).';
    await esperarErro(epubExterno({ 'a.xhtml': xhtml('<p>A</p>') }), invalido);
    await esperarErro(epubExterno({ 'META-INF/container.xml': '<container' }), invalido);
    await esperarErro(epubExterno({ 'META-INF/container.xml': CONTAINER('falta.opf') }), invalido);
    await esperarErro(
      epubExterno({ 'META-INF/container.xml': CONTAINER('x.opf'), 'x.opf': '<package><oops' }),
      invalido
    );
  });

  test('EPUB protegido por DRM', async () => {
    await esperarErro(
      epubExterno({
        'META-INF/container.xml': CONTAINER('x.opf'),
        'META-INF/encryption.xml':
          '<encryption xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><EncryptedData/></encryption>',
        'x.opf': opf({ itens: [['c', 'c.xhtml']], spine: ['c'] }),
        'c.xhtml': 'cifrado',
      }),
      '"livro.epub" é protegido por DRM e não pode ser aberto. Use um EPUB sem proteção.'
    );
  });

  test('EPUB só com imagens', async () => {
    await esperarErro(
      epubExterno({
        'META-INF/container.xml': CONTAINER('x.opf'),
        'x.opf': opf({ itens: [['c', 'c.xhtml']], spine: ['c'] }),
        'c.xhtml': xhtml('<img src="img/capa.jpg" alt=""/>'),
      }),
      '"livro.epub" não tem texto legível (pode conter só imagens).'
    );
  });
});

describe('lerArquivoEpub', () => {
  test('lê um File .epub com a biblioteca carregada sob demanda', async () => {
    const pacote = criarPacote({ tipo: 'frases', titulo: 'F', idioma: 'en-US', itens: ['A.'] });
    const arquivo = new File([gerarEpub(pacote, { zipSync })], 'aula.epub', {
      type: 'application/epub+zip',
    });
    const carregarZip = vi.fn(async () => ({ unzipSync }));
    const [material] = await lerArquivoEpub(arquivo, { carregarZip });
    expect(material).toMatchObject({ id: pacote.id, nomeArquivo: 'aula.epub' });
    expect(carregarZip).toHaveBeenCalledOnce();
  });

  test('recusa arquivos que não são EPUB, sem carregar a biblioteca', async () => {
    const carregarZip = vi.fn();
    await expect(
      lerArquivoEpub(new File(['%PDF'], 'aula.pdf', { type: 'application/pdf' }), { carregarZip })
    ).rejects.toThrow(
      '"aula.pdf" não é um arquivo EPUB. Use a área de PDF e outros arquivos para este formato.'
    );
    await expect(lerArquivoEpub(new File([''], ''), { carregarZip })).rejects.toThrow(
      '"arquivo" não é um arquivo EPUB.'
    );
    expect(carregarZip).not.toHaveBeenCalled();
  });

  test('reconhece EPUB pela extensão ou pelo tipo', () => {
    expect(ehArquivoEpub({ name: 'LIVRO.EPUB' })).toBe(true);
    expect(ehArquivoEpub({ name: 'sem-extensao', type: 'application/epub+zip' })).toBe(true);
    expect(ehArquivoEpub({ name: 'a.pdf', type: 'application/pdf' })).toBe(false);
    expect(ehArquivoEpub(undefined)).toBe(false);
  });
});

describe('auxiliares', () => {
  test('idiomaDoEpub mapeia dc:language para os idiomas do app', () => {
    expect(idiomaDoEpub('en-US')).toBe('en-US');
    expect(idiomaDoEpub('EN-gb')).toBe('en-GB');
    expect(idiomaDoEpub('fr')).toBe('fr-FR');
    expect(idiomaDoEpub('pt_PT')).toBe('pt-PT');
    expect(idiomaDoEpub('xx')).toBe('');
    expect(idiomaDoEpub('')).toBe('');
    expect(idiomaDoEpub(undefined)).toBe('');
  });

  test('resolverCaminho resolve relativos, escapes e fragmentos', () => {
    expect(resolverCaminho('OEBPS/content.opf', 'Text/a.xhtml')).toBe('OEBPS/Text/a.xhtml');
    expect(resolverCaminho('OEBPS/content.opf', '../x.xhtml')).toBe('x.xhtml');
    expect(resolverCaminho('OEBPS/content.opf', './a%20b.xhtml#cap')).toBe('OEBPS/a b.xhtml');
    expect(resolverCaminho('content.opf', 'a%E0%A4%A.xhtml')).toBe('a%E0%A4%A.xhtml');
  });
});

describe('carregamento sob demanda do fflate', () => {
  test('rejeita módulo incompleto e falha de rede, e tenta de novo depois', async () => {
    const semUnzip = vi.fn(async () => ({ zipSync }));
    await expect(obterFflate(semUnzip)).rejects.toThrow(ERRO_BIBLIOTECA_EPUB);
    expect(semUnzip).toHaveBeenCalledWith(CDN.fflate);
    // A compactação da cópia do Caderno (P10) também é exigida.
    const semDeflate = vi.fn(async () => ({ zipSync, unzipSync }));
    await expect(obterFflate(semDeflate)).rejects.toThrow(ERRO_BIBLIOTECA_EPUB);

    const offline = vi.fn(async () => {
      throw new Error('offline');
    });
    const erro = await obterFflate(offline).catch((e) => e);
    expect(erro.message).toBe(ERRO_BIBLIOTECA_EPUB);
    expect(erro.cause.message).toBe('offline');
  });

  test('carrega uma vez e reaproveita o módulo', async () => {
    const modulo = { zipSync, unzipSync, deflateSync, inflateSync };
    const importar = vi.fn(async () => modulo);
    await expect(obterFflate(importar)).resolves.toBe(modulo);
    await expect(obterFflate(importar)).resolves.toBe(modulo);
    expect(importar).toHaveBeenCalledOnce();
  });
});
