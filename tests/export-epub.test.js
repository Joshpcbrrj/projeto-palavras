/**
 * Exportação EPUB: estrutura válida (OCF/OPF/XHTML), os três modos, caracteres
 * especiais, textos longos, tradução opcional e tratamento de erros.
 */
import { readFileSync } from 'node:fs';
import { unzipSync, zipSync } from 'fflate';
import { beforeEach, describe, expect, test, vi } from 'vitest';

const { APP, CDN } = await import('../js/config.js');
const { criarPacote } = await import('../js/pdf/format.js');
const { nomeBaseKit } = await import('../js/services/export.js');
const { chavesDoCatalogo, traduzir } = await import('../js/services/i18n.js');
const { settings } = await import('../js/services/settings.js');
const {
  ERRO_BIBLIOTECA_EPUB,
  ERRO_DOWNLOAD_EPUB,
  TIPO_MIME_EPUB,
  carregarFflate,
  dataEpub,
  exportarMaterialEpub,
  gerarEpub,
  limparXml,
  montarArquivosEpub,
} = await import('../js/services/export-epub.js');
const { AVISO_SEM_TRADUTOR_EPUB } = await import('../js/services/export.js');

const HOJE = new Date('2026-12-03T10:20:30.456Z');
const NS_DC = 'http://purl.org/dc/elements/1.1/';

beforeEach(() => {
  localStorage.clear();
  settings._resetar();
});

/** Lê o documento XML/XHTML e falha se ele não for bem formado. */
function lerXml(conteudo, tipo = 'application/xhtml+xml') {
  const doc = new DOMParser().parseFromString(conteudo, tipo);
  const erro = doc.getElementsByTagName('parsererror')[0];
  if (erro) throw new Error(`XML inválido: ${erro.textContent}`);
  return doc;
}

/**
 * Valida o EPUB gerado como um leitor faria: OCF (mimetype primeiro e sem compressão),
 * container, OPF com os metadados obrigatórios, manifesto, spine, nav e XHTML bem formado.
 * @returns {{ arquivos: Record<string, string>, opf: Document, capitulos: Document[] }}
 */
function validarEpub(bytes) {
  const visao = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  expect(visao.getUint32(0, true)).toBe(0x04034b50); // cabeçalho local do ZIP
  expect(visao.getUint16(8, true)).toBe(0); // método 0 = sem compressão
  const tamanhoNome = visao.getUint16(26, true);
  expect(visao.getUint16(28, true)).toBe(0); // sem campo extra
  const decodificar = (parte) => new TextDecoder().decode(parte);
  expect(decodificar(bytes.subarray(30, 30 + tamanhoNome))).toBe('mimetype');
  const inicio = 30 + tamanhoNome;
  expect(decodificar(bytes.subarray(inicio, inicio + TIPO_MIME_EPUB.length))).toBe(TIPO_MIME_EPUB);

  const arquivos = Object.fromEntries(
    Object.entries(unzipSync(bytes)).map(([caminho, dados]) => [caminho, decodificar(dados)])
  );
  expect(Object.keys(arquivos)[0]).toBe('mimetype');

  const container = lerXml(arquivos['META-INF/container.xml'], 'application/xml');
  const caminhoOpf = container.getElementsByTagName('rootfile')[0].getAttribute('full-path');
  expect(caminhoOpf).toBe('OEBPS/content.opf');
  const opf = lerXml(arquivos[caminhoOpf], 'application/xml');
  const pacoteXml = opf.documentElement;
  expect(pacoteXml.getAttribute('version')).toBe('3.0');

  const dc = (nome) => opf.getElementsByTagNameNS(NS_DC, nome)[0]?.textContent;
  const identificador = opf.getElementById(pacoteXml.getAttribute('unique-identifier'));
  expect(identificador?.textContent).toMatch(/^urn:aprendendo-palavras:/);
  expect(dc('title')).toBeTruthy();
  expect(dc('language')).toBeTruthy();
  const modificado = [...opf.getElementsByTagName('meta')].find(
    (meta) => meta.getAttribute('property') === 'dcterms:modified'
  );
  expect(modificado?.textContent).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/);

  const manifesto = new Map(
    [...opf.getElementsByTagName('item')].map((item) => [item.getAttribute('id'), item])
  );
  for (const item of manifesto.values()) {
    expect(arquivos).toHaveProperty(`OEBPS/${item.getAttribute('href')}`);
  }
  const nav = [...manifesto.values()].filter((item) => item.getAttribute('properties') === 'nav');
  expect(nav).toHaveLength(1);
  const docNav = lerXml(arquivos[`OEBPS/${nav[0].getAttribute('href')}`]);
  const links = [...docNav.getElementsByTagName('a')].map((a) => a.getAttribute('href'));

  const capitulos = [...opf.getElementsByTagName('itemref')].map((ref) => {
    const item = manifesto.get(ref.getAttribute('idref'));
    expect(item).toBeDefined();
    expect(links).toContain(item.getAttribute('href'));
    return lerXml(arquivos[`OEBPS/${item.getAttribute('href')}`]);
  });
  expect(capitulos.length).toBeGreaterThan(0);
  return { arquivos, opf, capitulos, docNav, dc };
}

const gerar = (dados) => validarEpub(gerarEpub(criarPacote(dados), { zipSync, hoje: HOJE }));
const textos = (doc, seletor) => [...doc.querySelectorAll(seletor)].map((no) => no.textContent);

describe('estrutura e metadados do EPUB', () => {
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

  test('usa o id do pacote como identificador e o texto como assunto no singular', () => {
    const pacote = criarPacote({ tipo: 'texto', titulo: 'T', idioma: 'fr-FR', texto: 'Salut.' });
    const { opf, dc } = validarEpub(gerarEpub(pacote, { zipSync, hoje: HOJE }));
    expect(opf.getElementById('id-livro').textContent).toBe(`urn:aprendendo-palavras:${pacote.id}`);
    expect(dc('subject')).toBe(`${APP.nome} - texto`);
  });

  test('traduz rótulos, sumário e assunto para o idioma da interface', () => {
    const { docNav, dc, capitulos } = gerar({
      tipo: 'palavras',
      titulo: 'Vocabulário',
      idioma: 'en-US',
      idiomaInterface: 'ja-JP',
      itens: ['apple'],
      contextos: ['I ate an apple.'],
    });
    expect(docNav.querySelector('h1').textContent).toBe('目次');
    expect(dc('subject')).toBe(`${APP.nome} - ${traduzir('palavras', 'ja-JP')}`);
    expect(capitulos[0].querySelector('.rotulo').textContent).toBe(
      `${traduzir('Contexto', 'ja-JP')}:`
    );
  });

  test('declara o idioma do conteúdo em cada capítulo', () => {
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
    expect(doc.querySelector('h1').textContent).toBe('Leitura');
    expect(textos(doc, 'section > p:not(.gerado)')).toEqual([
      'Primeiro parágrafo, com vírgula; ponto e vírgula: dois-pontos!',
      'Segundo parágrafo... e reticências? Sim.',
      'Terceiro — com travessão.',
    ]);
    expect(textos(doc, 'h2')).toEqual(['Segunda parte']);
  });

  test('Frases: todas as frases, na ordem original', () => {
    const itens = ['Zebra crossing.', 'Apple pie?', 'Middle one!', 'Apple pie?'];
    const { capitulos } = gerar({ tipo: 'frases', titulo: 'Frases', idioma: 'en-US', itens });
    expect(capitulos).toHaveLength(1);
    expect(textos(capitulos[0], 'ol.itens > li > .item')).toEqual(
      criarPacote({ tipo: 'frases', itens }).itens
    );
  });

  test('Palavras: lista com contexto, significado e nota apenas quando existem', () => {
    const { capitulos } = gerar({
      tipo: 'palavras',
      titulo: 'Palavras',
      idioma: 'en-US',
      itens: ['apple', 'bridge', 'naïve'],
      contextos: ['I ate an apple.', '', 'A naïve idea.'],
      significados: ['maçã', '', ''],
      notas: ['', 'ponte', ''],
    });
    const itens = [...capitulos[0].querySelectorAll('ol.itens > li')];
    expect(itens.map((li) => li.querySelector('.item').textContent)).toEqual([
      'apple',
      'bridge',
      'naïve',
    ]);
    expect(itens.map((li) => textos(li, '.meta'))).toEqual([
      ['Significado: maçã', 'Contexto: I ate an apple.'],
      ['Nota: ponte'],
      ['Contexto: A naïve idea.'],
    ]);
  });

  test('Palavras sem nenhum contexto continuam válidas', () => {
    const { capitulos } = gerar({
      tipo: 'palavras',
      titulo: 'Soltas',
      idioma: 'en-US',
      itens: ['one', 'two'],
    });
    expect(capitulos[0].querySelectorAll('.meta')).toHaveLength(0);
  });
});

describe('tradução opcional', () => {
  test('acrescenta um capítulo de tradução ao texto, no idioma de destino', () => {
    const { capitulos, docNav } = gerar({
      tipo: 'texto',
      titulo: 'T',
      idioma: 'en-US',
      texto: 'Hello.\n\nBye.',
      traducao: 'Olá.\n\nTchau.',
    });
    expect(capitulos).toHaveLength(2);
    expect(textos(capitulos[1], 'section > p')).toEqual(['Olá.', 'Tchau.']);
    expect(textos(docNav, 'a')).toEqual(['Texto', 'Tradução']);
  });

  test('lista item e tradução lado a lado, marcando o idioma de origem', () => {
    const { capitulos } = gerar({
      tipo: 'frases',
      titulo: 'F',
      idioma: 'en-US',
      itens: ['Good morning!', 'Thanks.'],
      traducao: ['Bom dia!', ''],
    });
    const itens = [...capitulos[1].querySelectorAll('li')];
    expect(
      itens.map((li) => [
        li.querySelector('.item').textContent,
        li.querySelector('.meta').textContent,
      ])
    ).toEqual([
      ['Good morning!', 'Bom dia!'],
      ['Thanks.', '—'],
    ]);
    expect(itens[0].querySelector('.item').getAttribute('xml:lang')).toBe('en-US');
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
    const { capitulos, dc, arquivos } = gerar(dados);
    const seletor = tipo === 'texto' ? 'section > p:not(.gerado)' : '.item';
    expect(textos(capitulos[0], seletor)).toEqual(criarPacote(dados).itens || especiais);
    expect(dc('title')).toBe(especiais[1]);
    expect(capitulos[0].getElementsByTagName('script')).toHaveLength(0);
    expect(capitulos[0].getElementsByTagName('b')).toHaveLength(0);
    expect(arquivos['OEBPS/conteudo.xhtml']).not.toContain('<script>');
  });

  test('remove caracteres proibidos no XML sem perder o resto do texto', () => {
    const { capitulos } = gerar({
      tipo: 'frases',
      titulo: 'Con\u0001trole',
      idioma: 'en-US',
      itens: ['A\u0000B\u0008C\u000BD￾E', 'quebra\u0007da', 'meio \uD800 solto', 'par 😀 ok'],
    });
    expect(textos(capitulos[0], '.item')).toEqual([
      'ABCDE',
      'quebrada',
      'meio  solto',
      'par 😀 ok',
    ]);
    expect(capitulos[0].querySelector('h1').textContent).toBe('Controle');
  });

  test('limparXml preserva tabulação, quebras de linha e pares substitutos', () => {
    expect(limparXml('a\tb\nc\rd 😀\u0002\uDC00')).toBe('a\tb\nc\rd 😀');
  });

  test('texto longo: milhares de parágrafos, todos presentes e na ordem', () => {
    const paragrafos = Array.from(
      { length: 3000 },
      (_, i) => `Parágrafo ${i + 1}: ação, coração e “aspas” — ${'lorem ipsum '.repeat(8).trim()}.`
    );
    const { capitulos } = gerar({
      tipo: 'texto',
      titulo: 'Longo',
      idioma: 'pt-BR',
      texto: paragrafos.join('\n\n'),
    });
    expect(textos(capitulos[0], 'section > p:not(.gerado)')).toEqual(paragrafos);
  });

  test('lista longa de frases mantém a ordem', () => {
    const itens = Array.from({ length: 5000 }, (_, i) => `Frase número ${i + 1}, com acentuação.`);
    const { capitulos } = gerar({ tipo: 'frases', titulo: 'Muitas', idioma: 'pt-BR', itens });
    const lidos = textos(capitulos[0], '.item');
    expect(lidos).toHaveLength(criarPacote({ tipo: 'frases', itens }).itens.length);
    expect(lidos[0]).toBe('Frase número 1, com acentuação.');
  });

  test('pacote mínimo usa idiomas padrão e continua válido', () => {
    const base = { id: 'x', titulo: 'Mínimo' };
    const texto = validarEpub(
      gerarEpub(
        { ...base, tipo: 'texto', texto: undefined, traducao: 'Tradução.' },
        { zipSync, hoje: HOJE }
      )
    );
    expect(texto.dc('language')).toBe('und');
    expect(texto.docNav.documentElement.getAttribute('xml:lang')).toBe('pt-BR');
    expect(texto.capitulos[1].documentElement.getAttribute('xml:lang')).toBe('pt-BR');
    expect(texto.capitulos[0].querySelectorAll('section > p:not(.gerado)')).toHaveLength(0);

    const semItens = validarEpub(
      gerarEpub({ ...base, tipo: 'palavras', idioma: 'en-US' }, { zipSync, hoje: HOJE })
    );
    expect(semItens.capitulos[0].querySelectorAll('li')).toHaveLength(0);
  });

  test('dataEpub usa UTC sem milissegundos', () => {
    expect(dataEpub(new Date('2026-01-02T03:04:05.678Z'))).toBe('2026-01-02T03:04:05Z');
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

describe('exportarMaterialEpub', () => {
  const zip = async () => ({ zipSync });

  test('usa a mesma origem de dados do PDF e baixa o arquivo .epub', async () => {
    const baixar = vi.fn();
    const etapas = [];
    const dados = {
      tipo: 'frases',
      titulo: 'Aula',
      idioma: 'en-US',
      itens: ['Hello.'],
      traducao: ['Olá.'],
    };
    const resultado = await exportarMaterialEpub(dados, {
      traduzir: false,
      carregarZip: zip,
      baixar,
      hoje: HOJE,
      aoEtapa: (etapa) => etapas.push(etapa),
    });
    expect(etapas).toEqual(['Gerando EPUB…']);
    expect(resultado.aviso).toBe('');
    expect(resultado.pacote.traducao).toBeUndefined();
    expect(resultado.nome).toBe(`${nomeBaseKit(resultado.pacote, HOJE)}.epub`);
    const [blob, nome] = baixar.mock.calls[0];
    expect(nome).toBe(resultado.nome);
    expect(blob.type).toBe(TIPO_MIME_EPUB);
    const { capitulos } = validarEpub(new Uint8Array(await blob.arrayBuffer()));
    expect(capitulos).toHaveLength(1);
  });

  test('respeita o nome de arquivo pedido e inclui a tradução existente', async () => {
    const baixar = vi.fn();
    const resultado = await exportarMaterialEpub(
      { tipo: 'frases', titulo: 'Aula', idioma: 'en-US', itens: ['Hello.'] },
      {
        traduzir: true,
        conhecidas: new Map([['Hello.', 'Olá.']]),
        nomeArquivo: 'meu.epub',
        carregarZip: zip,
        baixar,
      }
    );
    expect(resultado.nome).toBe('meu.epub');
    expect(resultado.pacote.traducao).toEqual(['Olá.']);
  });

  test('avisa, no texto do EPUB, quando o tradutor não está disponível', async () => {
    const api = { availability: vi.fn(async () => 'unavailable'), create: vi.fn() };
    const resultado = await exportarMaterialEpub(
      { tipo: 'texto', titulo: 'T', idioma: 'en-US', texto: 'Hello.' },
      { traduzir: true, api, carregarZip: zip, baixar: vi.fn() }
    );
    expect(resultado.aviso).toBe(AVISO_SEM_TRADUTOR_EPUB);
  });

  test('avisa, no texto do EPUB, quando a tradução falha', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const api = {
      availability: vi.fn(async () => 'available'),
      create: vi.fn(async () => ({
        translate: vi.fn(async () => {
          throw new Error('cota');
        }),
      })),
    };
    const resultado = await exportarMaterialEpub(
      { tipo: 'frases', titulo: 'T', idioma: 'en-US', itens: ['Hello.'] },
      { traduzir: true, api, carregarZip: zip, baixar: vi.fn() }
    );
    expect(resultado.aviso).toContain('O EPUB saiu sem a tradução.');
  });

  test('rejeita material vazio sem carregar a biblioteca', async () => {
    const carregarZip = vi.fn(zip);
    await expect(
      exportarMaterialEpub({ tipo: 'frases', itens: [] }, { carregarZip, baixar: vi.fn() })
    ).rejects.toThrow('Não há conteúdo para exportar.');
    expect(carregarZip).not.toHaveBeenCalled();
  });

  test('propaga falha ao carregar a biblioteca sem tentar baixar', async () => {
    const baixar = vi.fn();
    await expect(
      exportarMaterialEpub(
        { tipo: 'frases', titulo: 'F', idioma: 'en-US', itens: ['A.'] },
        {
          traduzir: false,
          carregarZip: async () => {
            throw new Error(ERRO_BIBLIOTECA_EPUB);
          },
          baixar,
        }
      )
    ).rejects.toThrow(ERRO_BIBLIOTECA_EPUB);
    expect(baixar).not.toHaveBeenCalled();
  });

  test('converte falha de download em erro claro, mantendo a causa', async () => {
    const causa = new Error('bloqueado');
    const erro = await exportarMaterialEpub(
      { tipo: 'frases', titulo: 'F', idioma: 'en-US', itens: ['A.'] },
      {
        traduzir: false,
        carregarZip: zip,
        baixar: () => {
          throw causa;
        },
      }
    ).catch((e) => e);
    expect(erro.message).toBe(ERRO_DOWNLOAD_EPUB);
    expect(erro.cause).toBe(causa);
  });
});

describe('carregamento sob demanda do fflate', () => {
  test('rejeita módulo sem zipSync e falha de rede, e tenta de novo depois', async () => {
    const semZip = vi.fn(async () => ({}));
    await expect(carregarFflate(semZip)).rejects.toThrow(ERRO_BIBLIOTECA_EPUB);
    expect(semZip).toHaveBeenCalledWith(CDN.fflate);

    const offline = vi.fn(async () => {
      throw new Error('offline');
    });
    const erro = await carregarFflate(offline).catch((e) => e);
    expect(erro.message).toBe(ERRO_BIBLIOTECA_EPUB);
    expect(erro.cause.message).toBe('offline');
    expect(offline).toHaveBeenCalledOnce();
  });

  test('carrega uma vez e reaproveita o módulo', async () => {
    const modulo = { zipSync };
    const importar = vi.fn(async () => modulo);
    await expect(carregarFflate(importar)).resolves.toBe(modulo);
    await expect(carregarFflate(importar)).resolves.toBe(modulo);
    expect(importar).toHaveBeenCalledOnce();
  });
});

describe('integração com o projeto', () => {
  test('a CDN usa a mesma versão fixa do fflate dos testes e é guardada pelo service worker', () => {
    const pacote = JSON.parse(readFileSync('package.json', 'utf8'));
    const versao = pacote.devDependencies.fflate;
    expect(versao).toMatch(/^\d+\.\d+\.\d+$/);
    expect(CDN.fflate).toBe(`https://cdn.jsdelivr.net/npm/fflate@${versao}/esm/browser.js`);
    expect(readFileSync('sw.js', 'utf8')).toContain(`'${CDN.fflate}'`);
  });

  test('botão e mensagens do EPUB existem em todos os idiomas da interface', () => {
    for (const idioma of ['en-US', 'es-ES', 'fr-FR', 'ja-JP', 'zh-CN', 'ru-RU', 'it-IT']) {
      const chaves = new Set(chavesDoCatalogo(idioma));
      for (const chave of ['📚 Exportar EPUB', 'Gerando EPUB…', 'Sumário', ERRO_DOWNLOAD_EPUB]) {
        expect(chaves.has(chave)).toBe(true);
      }
      expect(traduzir('Sumário', idioma)).not.toBe('Sumário');
      expect(traduzir('EPUB gerado: aula.epub', idioma)).toContain('aula.epub');
    }
  });
});
