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
import { encodePackage, createPackage } from '../js/contracts/package.js';

describe('importação de arquivos de texto e JSON', () => {
  test('texto livre vira um material do tipo texto com título do arquivo', () => {
    const m = parseText('Hello world. How are you?', 'minha_aula-de-ingles.txt');
    expect(m).toMatchObject({
      tipo: 'texto',
      origin: ORIGINS.FREE_TEXT,
      titulo: 'minha aula de ingles',
    });
    expect(parseText('A short text.', '').titulo).toBe('Texto de estudo');
  });

  test('texto livre usa o idioma detectado no texto; sem certeza, o padrão', () => {
    const portuguese =
      'O jovem saiu da casa paterna aos vinte anos, quando se sentiu capaz de enfrentar o mundo. Ele não tinha dinheiro, mas tinha coragem e um cavalo velho. Na estrada, encontrou muitos perigos e também alguns amigos.';
    expect(parseText(portuguese, 'livro.txt')).toMatchObject({
      idioma: 'pt-BR',
      idiomaOrigem: 'pt-BR',
    });
    expect(parseText('Olá.', 'curto.txt').idioma).toBe('en-US');
  });

  describe('importação de PDFs', () => {
    const page = (items) => ({
      getTextContent: vi.fn().mockResolvedValue({ items }),
    });

    test('agrupa fragmentos por linha, respeita quebras de página e ignora itens sem texto', async () => {
      const pdf = {
        numPages: 2,
        getPage: vi
          .fn()
          .mockResolvedValueOnce(
            page([
              { str: 'First', transform: [1, 0, 0, 1, 10, 100] },
              { str: 'paragraph.', transform: [1, 0, 0, 1, 40, 100], hasEOL: true },
              { str: 'Second line', transform: [1, 0, 0, 1, 10, 90] },
              { str: null, transform: [1, 0, 0, 1, 0, 90] },
            ])
          )
          .mockResolvedValueOnce(
            page([{ str: 'New page.', transform: [1, 0, 0, 1, 10, 100], hasEOL: true }])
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
      /** Instrução `showText` (44) do pdf.js: glifos com o caractere e ajustes de posição. */
      const showText = (text) => [
        44,
        [[...text].flatMap((char) => [{ unicode: char, isSpace: char === ' ' }, -40])],
      ];
      /**
       * Página que responde como o pdf.js 4: a camada de texto (`items`) e as instruções de
       * desenho (`drawn`, pares [instrução, argumentos]).
       */
      const spacedPage = (items, drawn) => ({
        getTextContent: vi.fn(() => Promise.resolve({ items })),
        getOperatorList: vi.fn(() =>
          Promise.resolve({
            fnArray: drawn.map(([operator]) => operator),
            argsArray: drawn.map(([, args]) => args),
          })
        ),
      });
      const openPage = (page) => extractPdfText({ numPages: 1, getPage: async () => page });

      test('isSpacedLine reconhece letras separadas por espaços', () => {
        expect(isSpacedLine('O h o m e m e m o c i o n a l')).toBe(true);
        expect(isSpacedLine('C A P Í T U L O 9 — I N T E L I G Ê N C I A')).toBe(true);
        expect(isSpacedLine('5 6')).toBe(false);
        expect(isSpacedLine('O homem emocionalmente burro destrói tudo o que')).toBe(false);
        expect(isSpacedLine('a b c d e palavras longas aqui e ali')).toBe(false);
      });

      test('recupera as palavras, mesmo quando um fragmento cobre duas linhas', async () => {
        const page = spacedPage(
          [
            item('5 6', 900),
            item('O h o m e m b u r r o d e s t r ó i', 100, { hasEOL: true }),
            item('t u d o o q u e c o n s t r ó i .', 80, { hasEOL: true }),
            item('Linha normal, sem espaçamento.', 60, { hasEOL: true }),
            item('u m a l i n h a q u e n ã o b a t e', 40),
          ],
          [
            showText('56'),
            [31, [12, 0, 0, 12, 10, 100]], // outra instrução (setTextMatrix) não entra
            // Uma instrução que cobre duas linhas, e outra com o glifo nulo de alguns PDFs.
            showText('O homem burro destrói tudo o que'),
            [44, [[null, { unicode: 'c' }, ...showText('onstrói.')[1][0]]]],
            showText('Linha normal, sem espaçamento.'),
            [44, []],
            showText('outro texto'),
          ]
        );
        await expect(openPage(page)).resolves.toBe(
          '5 6\nO homem burro destrói\ntudo o que constrói.\nLinha normal, sem espaçamento.\nu m a l i n h a q u e n ã o b a t e\n\n'
        );
        expect(page.getTextContent).toHaveBeenCalledOnce();
        // Só o conteúdo da página, sem as anotações (campos de formulário, comentários).
        expect(page.getOperatorList).toHaveBeenCalledExactlyOnceWith({ annotationMode: 0 });
      });

      test('repetições seguem a ordem da página', async () => {
        const page = spacedPage(
          [item('a b c d e f', 100, { hasEOL: true }), item('a b c d e f', 80)],
          [showText('ab cd ef'), showText('abc def')]
        );
        await expect(openPage(page)).resolves.toBe('ab cd ef\nabc def\n\n');
      });

      test('as quatro instruções de texto do pdf.js contam (TJ, aspas e apóstrofo)', async () => {
        const page = spacedPage(
          [item('a b c d e f', 100)],
          [[45, [[{ unicode: 'abc' }, -300, { unicode: ' ' }, { unicode: 'def' }]]]]
        );
        await expect(openPage(page)).resolves.toBe('abc def\n\n');
        const quote = spacedPage(
          [item('u v w x y z', 100)],
          [[47, [1, 2, [{ unicode: 'uvw xyz' }]]]]
        );
        await expect(openPage(quote)).resolves.toBe('uvw xyz\n\n');
      });

      test('sem linhas espaçadas, ou sem espaços nas instruções de desenho, nada muda', async () => {
        const normal = spacedPage([item('Texto comum.', 100)], []);
        await expect(openPage(normal)).resolves.toBe('Texto comum.\n\n');
        expect(normal.getOperatorList).not.toHaveBeenCalled();

        // Cada letra desenhada por uma instrução: as palavras não aparecem, a linha fica.
        const lines = [item('O h o m e m b u r r o', 100)];
        const letterByLetter = spacedPage(lines, [...'Ohomemburro'].map(showText));
        await expect(openPage(letterByLetter)).resolves.toBe('O h o m e m b u r r o\n\n');
      });
    });

    test('abre PDFs com texto selecionável e libera o documento mesmo se a metadata falhar', async () => {
      const pdf = {
        numPages: 1,
        getMetadata: vi.fn().mockRejectedValue(new Error('metadata ausente')),
        getPage: vi.fn().mockResolvedValue(
          page([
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
        origin: ORIGINS.FREE_TEXT,
      });
      expect(pdfjs.getDocument).toHaveBeenCalledWith({
        data: new Uint8Array([1, 2]),
        verbosity: 0,
        isEvalSupported: false,
        enableXfa: false,
        CMapReaderFactory: expect.any(Function),
      });
      expect(pdf.destroy).toHaveBeenCalledOnce();
    });

    test('prioriza o pacote do PDF e aceita-o em Keywords ou Subject', async () => {
      const pkg = createPackage({
        tipo: 'frases',
        titulo: 'Revisão',
        idioma: 'en-US',
        itens: ['Keep learning.'],
        id: 'embedded-package',
      });
      const metadataEntry = encodePackage(pkg);
      const pdf = {
        numPages: 0,
        getMetadata: vi.fn().mockResolvedValue({ info: { Keywords: '', Subject: metadataEntry } }),
        getPage: vi.fn(),
        destroy: vi.fn(),
      };
      const result = await parsePdf(new Uint8Array(), 'lesson.pdf', {
        getDocument: () => ({ promise: Promise.resolve(pdf) }),
      });

      expect(result).toMatchObject({
        id: 'embedded-package',
        tipo: 'frases',
        itens: ['Keep learning.'],
        origin: ORIGINS.PACKAGE,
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
        getPage: vi.fn().mockResolvedValue(page([])),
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
    const pkg = createPackage({ tipo: 'palavras', itens: ['a', 'b'] });
    const m = parseText(`qualquer coisa\n${encodePackage(pkg)}`, 'x.txt');
    expect(m).toMatchObject({ origin: ORIGINS.PACKAGE, itens: ['a', 'b'], id: pkg.id });
  });

  test('reconhece formato antigo em .txt', () => {
    const m = parseText(
      'Frases Estudadas\n1. Primeira frase aqui\n2. Segunda frase aqui',
      'antigo.txt'
    );
    expect(m).toMatchObject({ origin: ORIGINS.LEGACY, tipo: 'frases' });
  });

  test('JSON com vários materiais (exportado pela tela Revisar)', () => {
    const a = createPackage({ tipo: 'palavras', itens: ['x'] });
    const b = createPackage({ tipo: 'texto', texto: 'Olá' });
    const list = parseJson(
      JSON.stringify({ app: 'aprendendo-palavras', materiais: [a, b] }),
      'm.json'
    );
    expect(list.map((m) => m.tipo)).toEqual(['palavras', 'texto']);
  });

  test('JSON do antigo "Verificar estudo"', () => {
    const [m] = parseJson(
      JSON.stringify({ itens: ['casa', 'sol'], studyType: 'palavras' }),
      'meu_estudo.json'
    );
    expect(m).toMatchObject({ tipo: 'palavras', itens: ['casa', 'sol'], origin: ORIGINS.LEGACY });
    const [sentences] = parseJson(
      JSON.stringify({ itens: ['Good morning.'], studyType: 'frases' }),
      'f.json'
    );
    expect(sentences).toMatchObject({ tipo: 'frases', itens: ['Good morning.'] });
  });

  test('mensagens claras para arquivos que não são materiais', () => {
    expect(() => parseJson('{', 'quebrado.json')).toThrow(ImportError);
    expect(() => parseJson(JSON.stringify({ fullData: {} }), 'p.json')).toThrow('versão anterior');
    expect(() => parseJson('{"a":1}', 'x.json')).toThrow('formato reconhecido');
    expect(() => parseText('   ', 'vazio.txt')).toThrow('não contém texto');
  });

  test('readFile escolhe o leitor pela extensão', async () => {
    const txt = new File(['Bom dia. Boa noite.'], 'frases.txt', { type: 'text/plain' });
    const [m] = await readFile(txt);
    expect(m.tipo).toBe('texto');
    await expect(readFile(new File(['x'], 'foto.png', { type: 'image/png' }))).rejects.toThrow(
      'não suportado'
    );
  });

  test('readFile importa JSON e usa MIME text/plain sem depender da extensão', async () => {
    const pkg = createPackage({ tipo: 'palavras', itens: ['apple'] });
    const jsonFile = new File(
      [JSON.stringify({ app: 'aprendendo-palavras', materiais: [pkg] })],
      'backup.json',
      { type: 'application/json' }
    );
    await expect(readFile(jsonFile)).resolves.toMatchObject([
      { tipo: 'palavras', itens: ['apple'], fileName: 'backup.json' },
    ]);

    const text = new File(['A sentence.'], 'lesson.data', { type: 'text/plain' });
    await expect(readFile(text)).resolves.toMatchObject([
      { tipo: 'texto', texto: 'A sentence.', fileName: 'lesson.data' },
    ]);
  });
});

describe('readFile: legendas e arquivos sem nome', () => {
  test('converte legendas VTT em texto e usa um título genérico quando falta o nome', async () => {
    const vtt = ['WEBVTT', '', '00:00:01.000 --> 00:00:02.000', 'Hi there.', ''].join('\n');
    const [caption] = await readFile(new File([vtt], 'aula 3.vtt', { type: 'text/vtt' }));
    expect(caption).toMatchObject({ tipo: 'texto', texto: 'Hi there.', fileName: 'aula 3.vtt' });

    const [withoutName] = await readFile(new File(['Hello there.'], '', { type: 'text/plain' }));
    expect(withoutName.fileName).toBe('arquivo');
    expect(withoutName.texto).toBe('Hello there.');
  });
});
