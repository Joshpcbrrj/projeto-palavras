import { describe, expect, test, vi } from 'vitest';
import {
  ImportError,
  ORIGINS,
  isSpacedLine,
  extractPdfText,
  parseJson,
  parsePdf,
  parseText,
  readFile,
} from '../js/pdf/importer.js';
import { encodePackage, createPackage } from '../js/pdf/format.js';

describe('importação de arquivos de texto e JSON', () => {
  test('texto livre vira um material do tipo texto com título do arquivo', () => {
    const m = parseText('Hello world. How are you?', 'minha_aula-de-ingles.txt');
    expect(m).toMatchObject({
      tipo: 'texto',
      origem: ORIGINS.TEXTO_LIVRE,
      titulo: 'minha aula de ingles',
    });
    expect(parseText('A short text.', '').titulo).toBe('Texto de estudo');
  });

  test('texto livre usa o idioma detectado no texto; sem certeza, o padrão', () => {
    const portugues =
      'O jovem saiu da casa paterna aos vinte anos, quando se sentiu capaz de enfrentar o mundo. Ele não tinha dinheiro, mas tinha coragem e um cavalo velho. Na estrada, encontrou muitos perigos e também alguns amigos.';
    expect(parseText(portugues, 'livro.txt')).toMatchObject({
      idioma: 'pt-BR',
      idiomaOrigem: 'pt-BR',
    });
    expect(parseText('Olá.', 'curto.txt').idioma).toBe('en-US');
  });

  describe('importação de PDFs', () => {
    const pagina = (items) => ({
      getTextContent: vi.fn().mockResolvedValue({ items }),
    });

    test('agrupa fragmentos por linha, respeita quebras de página e ignora itens sem texto', async () => {
      const pdf = {
        numPages: 2,
        getPage: vi
          .fn()
          .mockResolvedValueOnce(
            pagina([
              { str: 'First', transform: [1, 0, 0, 1, 10, 100] },
              { str: 'paragraph.', transform: [1, 0, 0, 1, 40, 100], hasEOL: true },
              { str: 'Second line', transform: [1, 0, 0, 1, 10, 90] },
              { str: null, transform: [1, 0, 0, 1, 0, 90] },
            ])
          )
          .mockResolvedValueOnce(
            pagina([{ str: 'New page.', transform: [1, 0, 0, 1, 10, 100], hasEOL: true }])
          ),
      };

      await expect(extractPdfText(pdf)).resolves.toBe(
        'First paragraph.\nSecond line\n\nNew page.\n\n'
      );
      expect(pdf.getPage).toHaveBeenNthCalledWith(1, 1);
      expect(pdf.getPage).toHaveBeenNthCalledWith(2, 2);
    });

    describe('PDFs com espaçamento entre letras', () => {
      const item = (str, y, extra = {}) => ({ str, transform: [12, 0, 0, 12, 10, y], ...extra });
      /** Página que responde como o pdf.js 2.x: itens combinados ou não, conforme a opção. */
      const paginaEspacada = (combinados, separados) => ({
        getTextContent: vi.fn((opcoes) =>
          Promise.resolve({ items: opcoes?.disableCombineTextItems ? separados : combinados })
        ),
      });
      const abrirPagina = (pagina) => extractPdfText({ numPages: 1, getPage: async () => pagina });

      test('ehLinhaEspacada reconhece letras separadas por espaços', () => {
        expect(isSpacedLine('O h o m e m e m o c i o n a l')).toBe(true);
        expect(isSpacedLine('C A P Í T U L O 9 — I N T E L I G Ê N C I A')).toBe(true);
        expect(isSpacedLine('5 6')).toBe(false);
        expect(isSpacedLine('O homem emocionalmente burro destrói tudo o que')).toBe(false);
        expect(isSpacedLine('a b c d e palavras longas aqui e ali')).toBe(false);
      });

      test('recupera as palavras, mesmo quando um fragmento cobre duas linhas', async () => {
        const pagina = paginaEspacada(
          [
            item('5 6', 900),
            item('O h o m e m b u r r o d e s t r ó i', 100, { hasEOL: true }),
            item('t u d o o q u e c o n s t r ó i .', 80, { hasEOL: true }),
            item('Linha normal, sem espaçamento.', 60, { hasEOL: true }),
            item('u m a l i n h a q u e n ã o b a t e', 40),
          ],
          [
            item('56', 900),
            item('', 100, { hasEOL: true }),
            item('O homem burro destrói', 100),
            item('tudo o que constrói.', 100),
            item('Linha normal, sem espaçamento.', 60),
            item('outro texto', 40),
          ]
        );
        await expect(abrirPagina(pagina)).resolves.toBe(
          '5 6\nO homem burro destrói\ntudo o que constrói.\nLinha normal, sem espaçamento.\nu m a l i n h a q u e n ã o b a t e\n\n'
        );
        expect(pagina.getTextContent).toHaveBeenCalledTimes(2);
      });

      test('repetições seguem a ordem da página', async () => {
        const pagina = paginaEspacada(
          [item('a b c d e f', 100, { hasEOL: true }), item('a b c d e f', 80)],
          [item('ab cd ef', 100), item('abc def', 80)]
        );
        await expect(abrirPagina(pagina)).resolves.toBe('ab cd ef\nabc def\n\n');
      });

      test('sem linhas espaçadas, ou com pdf.js que ignora a opção, nada muda', async () => {
        const normal = paginaEspacada([item('Texto comum.', 100)], []);
        await expect(abrirPagina(normal)).resolves.toBe('Texto comum.\n\n');
        expect(normal.getTextContent).toHaveBeenCalledOnce();

        const linhas = [item('O h o m e m b u r r o', 100)];
        const novo = paginaEspacada(linhas, linhas);
        await expect(abrirPagina(novo)).resolves.toBe('O h o m e m b u r r o\n\n');
      });
    });

    test('abre PDFs com texto selecionável e libera o documento mesmo se a metadata falhar', async () => {
      const pdf = {
        numPages: 1,
        getMetadata: vi.fn().mockRejectedValue(new Error('metadata ausente')),
        getPage: vi.fn().mockResolvedValue(
          pagina([
            { str: 'A useful reading.', transform: [1, 0, 0, 1, 10, 100], hasEOL: true },
            { str: 'A second sentence.', transform: [1, 0, 0, 1, 10, 80], hasEOL: true },
          ])
        ),
        destroy: vi.fn(),
      };
      const pdfjs = { getDocument: vi.fn(() => ({ promise: Promise.resolve(pdf) })) };

      const material = await parsePdf(new Uint8Array([1, 2]), 'lesson.pdf', pdfjs);
      expect(material).toMatchObject({
        tipo: 'texto',
        titulo: 'lesson',
        texto: 'A useful reading.\nA second sentence.',
        origem: ORIGINS.TEXTO_LIVRE,
      });
      expect(pdfjs.getDocument).toHaveBeenCalledWith({
        data: new Uint8Array([1, 2]),
        verbosity: 0,
        isEvalSupported: false,
      });
      expect(pdf.destroy).toHaveBeenCalledOnce();
    });

    test('prioriza o pacote do PDF e aceita-o em Keywords ou Subject', async () => {
      const pacote = createPackage({
        tipo: 'frases',
        titulo: 'Revisão',
        idioma: 'en-US',
        itens: ['Keep learning.'],
        id: 'embedded-package',
      });
      const metadado = encodePackage(pacote);
      const pdf = {
        numPages: 0,
        getMetadata: vi.fn().mockResolvedValue({ info: { Keywords: '', Subject: metadado } }),
        getPage: vi.fn(),
        destroy: vi.fn(),
      };
      const resultado = await parsePdf(new Uint8Array(), 'lesson.pdf', {
        getDocument: () => ({ promise: Promise.resolve(pdf) }),
      });

      expect(resultado).toMatchObject({
        id: 'embedded-package',
        tipo: 'frases',
        itens: ['Keep learning.'],
        origem: ORIGINS.PACOTE,
      });
      expect(pdf.getPage).not.toHaveBeenCalled();
      expect(pdf.destroy).toHaveBeenCalledOnce();
    });

    test('apresenta erros claros para PDF corrompido e arquivo sem texto selecionável', async () => {
      await expect(
        parsePdf(new Uint8Array(), 'broken.pdf', {
          getDocument: () => ({ promise: Promise.reject(new Error('broken')) }),
        })
      ).rejects.toThrow('pode estar corrompido');

      const pdf = {
        numPages: 1,
        getMetadata: vi.fn().mockResolvedValue({ info: {} }),
        getPage: vi.fn().mockResolvedValue(pagina([])),
        destroy: vi.fn(),
      };
      await expect(
        parsePdf(new Uint8Array(), 'scan.pdf', {
          getDocument: () => ({ promise: Promise.resolve(pdf) }),
        })
      ).rejects.toThrow('não tem texto selecionável');
      expect(pdf.destroy).toHaveBeenCalledOnce();
    });
  });

  test('reconhece pacote embutido em texto', () => {
    const pacote = createPackage({ tipo: 'palavras', itens: ['a', 'b'] });
    const m = parseText(`qualquer coisa\n${encodePackage(pacote)}`, 'x.txt');
    expect(m).toMatchObject({ origem: ORIGINS.PACOTE, itens: ['a', 'b'], id: pacote.id });
  });

  test('reconhece formato antigo em .txt', () => {
    const m = parseText(
      'Frases Estudadas\n1. Primeira frase aqui\n2. Segunda frase aqui',
      'antigo.txt'
    );
    expect(m).toMatchObject({ origem: ORIGINS.LEGADO, tipo: 'frases' });
  });

  test('JSON com vários materiais (exportado pela tela Revisar)', () => {
    const a = createPackage({ tipo: 'palavras', itens: ['x'] });
    const b = createPackage({ tipo: 'texto', texto: 'Olá' });
    const lista = parseJson(
      JSON.stringify({ app: 'aprendendo-palavras', materiais: [a, b] }),
      'm.json'
    );
    expect(lista.map((m) => m.tipo)).toEqual(['palavras', 'texto']);
  });

  test('JSON do antigo "Verificar estudo"', () => {
    const [m] = parseJson(
      JSON.stringify({ itens: ['casa', 'sol'], tipoEstudo: 'palavras' }),
      'meu_estudo.json'
    );
    expect(m).toMatchObject({ tipo: 'palavras', itens: ['casa', 'sol'], origem: ORIGINS.LEGADO });
    const [frases] = parseJson(
      JSON.stringify({ itens: ['Good morning.'], tipoEstudo: 'frases' }),
      'f.json'
    );
    expect(frases).toMatchObject({ tipo: 'frases', itens: ['Good morning.'] });
  });

  test('mensagens claras para arquivos que não são materiais', () => {
    expect(() => parseJson('{', 'quebrado.json')).toThrow(ImportError);
    expect(() => parseJson(JSON.stringify({ dadosCompletos: {} }), 'p.json')).toThrow(
      'versão anterior'
    );
    expect(() => parseJson('{"a":1}', 'x.json')).toThrow('formato reconhecido');
    expect(() => parseText('   ', 'vazio.txt')).toThrow('não contém texto');
  });

  test('lerArquivo escolhe o leitor pela extensão', async () => {
    const txt = new File(['Bom dia. Boa noite.'], 'frases.txt', { type: 'text/plain' });
    const [m] = await readFile(txt);
    expect(m.tipo).toBe('texto');
    await expect(readFile(new File(['x'], 'foto.png', { type: 'image/png' }))).rejects.toThrow(
      'não suportado'
    );
  });

  test('lerArquivo importa JSON e usa MIME text/plain sem depender da extensão', async () => {
    const pacote = createPackage({ tipo: 'palavras', itens: ['apple'] });
    const arquivoJson = new File(
      [JSON.stringify({ app: 'aprendendo-palavras', materiais: [pacote] })],
      'backup.json',
      { type: 'application/json' }
    );
    await expect(readFile(arquivoJson)).resolves.toMatchObject([
      { tipo: 'palavras', itens: ['apple'], nomeArquivo: 'backup.json' },
    ]);

    const texto = new File(['A sentence.'], 'lesson.data', { type: 'text/plain' });
    await expect(readFile(texto)).resolves.toMatchObject([
      { tipo: 'texto', texto: 'A sentence.', nomeArquivo: 'lesson.data' },
    ]);
  });
});

describe('lerArquivo: legendas e arquivos sem nome', () => {
  test('converte legendas VTT em texto e usa um título genérico quando falta o nome', async () => {
    const vtt = ['WEBVTT', '', '00:00:01.000 --> 00:00:02.000', 'Hi there.', ''].join('\n');
    const [legenda] = await readFile(new File([vtt], 'aula 3.vtt', { type: 'text/vtt' }));
    expect(legenda).toMatchObject({ tipo: 'texto', texto: 'Hi there.', nomeArquivo: 'aula 3.vtt' });

    const [semNome] = await readFile({ type: 'text/plain', text: async () => 'Hello there.' });
    expect(semNome.nomeArquivo).toBe('arquivo');
    expect(semNome.texto).toBe('Hello there.');
  });
});
