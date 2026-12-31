import { describe, expect, test, vi } from 'vitest';
import * as fflate from 'fflate';
import './helpers/pdfjs.js';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { createPackage, encodePackage } from '../js/contracts/package.js';
import { ORIGINS } from '../js/files/importer.js';
import { isAppFile, readExternalFile } from '../js/services/external-file.js';
import { pdfBookmarks } from '../js/pdf/outline.js';
import { chapter, epubFile, pdfFile } from './helpers/external-files.js';

const libraries = { loadPdfJs: async () => pdfjsLib, loadZip: async () => fflate };
const file = (content, name, type = '') => new File([content], name, { type });
const read = (chosen, options) => readExternalFile(chosen, { ...libraries, ...options });
const link = (title, href, inner = '') =>
  `<li><a href="${href}">${title}</a>${inner && `<ol>${inner}</ol>`}</li>`;

describe('PDF de fora', () => {
  test('páginas, marcadores, progresso e o material de sempre, com o documento aberto', async () => {
    const bytes = pdfFile([['Cover'], ['Chapter one', 'It was late.'], ['Chapter two']], {
      outline: [
        ['One', 2],
        ['Two', 3],
      ],
    });
    const progress = vi.fn();
    const opened = await read(file(bytes, 'my_book.pdf'), { onProgress: progress });
    expect(opened).toMatchObject({ name: 'my_book.pdf', format: 'pdf' });
    expect(opened.doc.parts.map((part) => part.text)).toEqual([
      'Cover',
      'Chapter one\nIt was late.',
      'Chapter two',
    ]);
    expect(opened.doc.rows.map((row) => row.title)).toEqual(['Cover', 'One', 'Two']);
    expect(progress.mock.calls).toEqual([
      [1, 3],
      [2, 3],
      [3, 3],
    ]);
    expect(opened.material).toMatchObject({ titulo: 'my book', origin: ORIGINS.FREE_TEXT });
    expect((await opened.pdf.getPage(1)).pageNumber).toBe(1);
    const destroy = vi.spyOn(opened.pdf, 'destroy');
    opened.close();
    expect(destroy).toHaveBeenCalledOnce();
  });

  test('sem marcadores, a lista é de páginas; o tipo informado também vale', async () => {
    const opened = await read(file(pdfFile([['One'], ['Two']]), 'sem-extensao', 'application/pdf'));
    expect(opened.doc.rows).toBeUndefined();
    opened.close();
  });

  test('cancelar no meio para a leitura e solta o documento', async () => {
    const controller = new AbortController();
    const destroyed = vi.fn();
    const lib = {
      getDocument: (options) => {
        const task = pdfjsLib.getDocument(options);
        return {
          promise: task.promise.then((pdf) => {
            const original = pdf.destroy.bind(pdf);
            pdf.destroy = () => (destroyed(), original());
            return pdf;
          }),
        };
      },
    };
    const progress = vi.fn(() => controller.abort());
    await expect(
      read(file(pdfFile([['One'], ['Two'], ['Three']]), 'a.pdf'), {
        loadPdfJs: async () => lib,
        onProgress: progress,
        signal: controller.signal,
      })
    ).rejects.toThrow();
    expect(progress).toHaveBeenCalledOnce();
    expect(destroyed).toHaveBeenCalledOnce();
  });

  test('sem texto e corrompido: as mensagens de hoje', async () => {
    await expect(read(file(pdfFile([[]]), 'foto.pdf'))).rejects.toThrow('texto selecionável');
    await expect(read(file('nada', 'ruim.pdf'))).rejects.toThrow('corrompido');
  });

  test('PDF do app não entra, nem o antigo sem o pacote (Decisão 6)', async () => {
    const pkg = createPackage({ tipo: 'palavras', titulo: 'A', idioma: 'en-US', itens: ['sun'] });
    const own = file(pdfFile([['sun']], { keywords: encodePackage(pkg) }), 'a.pdf');
    expect(await read(own)).toBeNull();
    expect(await isAppFile(own, libraries)).toBe(true);
    expect(await isAppFile(file(pdfFile([['sun']]), 'b.pdf'), libraries)).toBe(false);
    expect(await isAppFile(file('nada', 'ruim.pdf'), libraries)).toBe(false);
    const old = file(
      pdfFile([['Palavras Estudadas', '1. apple', '2. bridge', '3. morning']]),
      'antigo.pdf'
    );
    expect(await read(old)).toBeNull();
  });
});

describe('marcadores do PDF', () => {
  const pdf = (outline, more = {}) => ({
    numPages: 9,
    getOutline: async () => outline,
    getDestination: async (name) => (name === 'cap' ? [{ num: 4 }, { name: 'Fit' }] : null),
    getPageIndex: async ({ num }) => {
      if (num > 8) throw new Error('sem página');
      return num;
    },
    getPage: async () => ({
      rotate: 0,
      view: [0, 0, 600, 800],
      getViewport: () => ({ height: 800, convertToViewportPoint: (x, y) => [x, 800 - y] }),
    }),
    ...more,
  });
  const mark = (title, dest, items = []) => ({ title, dest, items });

  test('destino por nome, por número e com a altura; os que não levam a uma página saem', async () => {
    const marks = await pdfBookmarks(
      pdf([
        mark('  Nome \n longo ', 'cap'),
        mark('Número', [5, { name: 'XYZ' }, 0, 780]),
        mark('Meio', [{ num: 6 }, { name: 'XYZ' }, 0, 300]),
        mark('Meio H', [{ num: 7 }, { name: 'FitH' }, 300]),
        mark('Link', null),
        mark('Sumiu', 'outro'),
        mark('Fora', [{ num: 99 }, { name: 'Fit' }]),
        mark('Além', [20, { name: 'Fit' }]),
      ])
    );
    expect(marks).toEqual([
      { title: 'Nome longo', page: 4, level: 0, shared: false },
      { title: 'Número', page: 5, level: 0, shared: false },
      { title: 'Meio', page: 6, level: 0, shared: true },
      { title: 'Meio H', page: 7, level: 0, shared: true },
    ]);
  });

  test('um grupo sem destino começa na página do primeiro de dentro dele', async () => {
    const to = (num) => [{ num }, { name: 'Fit' }];
    const marks = await pdfBookmarks(
      pdf([
        mark('Intro', to(0)),
        mark('Parte I', null, [mark('Cap. 1', to(2)), mark('Cap. 2', to(4))]),
        mark('Fim', to(7)),
      ])
    );
    expect(marks.map(({ title, page, level }) => [title, page, level])).toEqual([
      ['Intro', 0, 0],
      ['Parte I', 2, 0],
      ['Cap. 1', 2, 1],
      ['Cap. 2', 4, 1],
      ['Fim', 7, 0],
    ]);
  });

  test('numa página girada, a altura é a da tela; sem a coluna, não dá para saber', async () => {
    const rotated = {
      getPage: async () => ({
        rotate: 90,
        view: [0, 0, 600, 800],
        getViewport: () => ({ height: 600, convertToViewportPoint: (x, y) => [y, x] }),
      }),
    };
    const marks = await pdfBookmarks(
      pdf(
        [
          mark('Alto', [{ num: 1 }, { name: 'XYZ' }, 0, 10]),
          mark('Meio', [{ num: 2 }, { name: 'XYZ' }, 400, 790]),
          mark('Sem coluna', [{ num: 3 }, { name: 'FitH' }, 10]),
          mark('Coluna vazia', [{ num: 4 }, { name: 'XYZ' }, null, 10]),
        ],
        rotated
      )
    );
    expect(marks.map(({ shared }) => shared)).toEqual([false, true, false, false]);
    const upright = await pdfBookmarks(
      pdf([
        mark('Sem coluna', [{ num: 1 }, { name: 'XYZ' }, null, 300]),
        mark('Grupo no fim', null, [
          mark('Sem página', null),
          mark('Dentro', [{ num: 2 }, { name: 'Fit' }]),
        ]),
      ])
    );
    expect(upright.map(({ title, shared }) => [title, shared])).toEqual([
      ['Sem coluna', true],
      ['Grupo no fim', false],
      ['Dentro', false],
    ]);
  });

  test('sem marcadores ou com o sumário quebrado: nenhum', async () => {
    expect(await pdfBookmarks(pdf(null))).toEqual([]);
    const broken = pdf(null, { getOutline: () => Promise.reject(new Error('x')) });
    expect(await pdfBookmarks(broken)).toEqual([]);
  });
});

describe('EPUB de fora', () => {
  const files = {
    'one.xhtml': chapter('<h1>One</h1><p>First text.</p>'),
    'two.xhtml': chapter(
      '<p>End of one.</p><h2 id="b">Two</h2><p>Second.</p><h2><a name="c"/>Three</h2><p>Last.</p>'
    ),
  };
  const texts = (opened) => opened.doc.parts.map((part) => [part.title, part.text]);
  const expected = [
    ['Chapter 1', 'One\n\nFirst text.\n\nEnd of one.'],
    ['Chapter 2', 'Two\n\nSecond.'],
    ['Chapter 3', 'Three\n\nLast.'],
  ];

  test('sumário do EPUB 3, com capítulos no mesmo arquivo', async () => {
    const nav =
      link('Chapter 1', 'one.xhtml') +
      link('Chapter 2', 'two.xhtml#b') +
      link(' Chapter\n3 ', 'two.xhtml#c');
    const opened = await read(file(epubFile(files, { nav }), 'book.epub'));
    expect(opened.format).toBe('epub');
    expect(texts(opened)).toEqual(expected);
    expect(opened.material).toMatchObject({ titulo: 'The Book', idioma: 'en-US' });
    opened.close();
  });

  test('sumário do EPUB 2 (NCX), com um grupo sem endereço', async () => {
    const point = (title, src, inner = '') =>
      `<navPoint><navLabel><text>${title}</text></navLabel><content src="${src}"/>${inner}</navPoint>`;
    const ncx =
      point('Chapter 1', 'one.xhtml') +
      point('Chapter 2', 'two.xhtml#b') +
      point('Chapter 3', 'two.xhtml#c');
    expect(texts(await read(file(epubFile(files, { ncx }), 'b.epub')))).toEqual(expected);
    const nav = `<li><span>Part I</span><ol>${link('Chapter 1', 'one.xhtml')}${link('Chapter 2', 'two.xhtml#b')}</ol></li>${link('Chapter 3', 'two.xhtml#c')}`;
    const grouped = await read(file(epubFile(files, { nav }), 'b.epub'));
    expect(grouped.doc.rows.map((row) => [row.title, row.from, row.to, row.level])).toEqual([
      ['Part I', 0, 1, 0],
      ['Chapter 1', 0, 0, 1],
      ['Chapter 2', 1, 1, 1],
      ['Chapter 3', 2, 2, 0],
    ]);
  });

  test('sumário com entrada sem nome, âncora com escape e escape inválido', async () => {
    const names = {
      'a.xhtml': chapter('<p id="é">One.</p><p id="%zz">Two.</p>'),
    };
    const nav = `<li></li>${link('A', 'a.xhtml#%C3%A9')}${link('B', 'a.xhtml#%zz')}`;
    const opened = await read(file(epubFile(names, { nav }), 'b.epub'));
    expect(texts(opened)).toEqual([
      ['A', 'One.'],
      ['B', 'Two.'],
    ]);
  });

  test('um documento de navegação sem sumário cai no NCX, e um só com o endereço interno vale ele', async () => {
    const ncx =
      '<navPoint><navLabel><text>All</text></navLabel><content src="one.xhtml"/></navPoint>';
    const bytes = epubFile(files, { ncx, nav: ' ' });
    expect((await read(file(bytes, 'b.epub'))).doc.parts.map((part) => part.title)).toEqual([
      'All',
    ]);
    const plain = epubFile({ ...files, 'nav.xhtml': chapter('<nav><ol/></nav>') });
    expect((await read(file(plain, 'b.epub'))).doc.parts).toHaveLength(2);
  });

  test('texto num formato antigo do app dentro de um EPUB não entra (Decisão 6)', async () => {
    const old = epubFile({
      'a.xhtml': chapter('<p>Palavras Estudadas</p><p>1. apple</p><p>2. bridge</p><p>3. sun</p>'),
    });
    expect(await read(file(old, 'a.epub'))).toBeNull();
  });

  test('sem sumário, um capítulo por arquivo', async () => {
    const opened = await read(file(epubFile(files), 'b.epub'));
    expect(opened.doc.parts.map((part) => part.title)).toEqual(['One', 'End of one.']);
  });

  test('imagem: só a de dentro do arquivo', async () => {
    const image = new Uint8Array([1, 2, 3]);
    const opened = await read(file(epubFile({ ...files, 'i/a b.png': image }), 'b.epub'));
    expect(opened.book.image('OPS/one.xhtml', 'i/a%20b.png')).toEqual(image);
    expect(opened.book.image('OPS/one.xhtml', 'https://example.com/a.png')).toBeNull();
    expect(opened.book.image('OPS/one.xhtml', '//example.com/a.png')).toBeNull();
    expect(opened.book.image('OPS/one.xhtml', 'falta.png')).toBeNull();
  });

  test('uma imagem quebrada fica de fora sem derrubar o capítulo', async () => {
    const bytes = epubFile({ ...files, 'ok.png': new Uint8Array([1]) });
    const broken = {
      ...fflate,
      unzipSync: (data, options) => {
        if (options.filter({ name: 'OPS/ok.png' })) throw new Error('invalid block type');
        return fflate.unzipSync(data, options);
      },
    };
    const opened = await read(file(bytes, 'b.epub'), { loadZip: async () => broken });
    expect(opened.book.image('OPS/one.xhtml', 'ok.png')).toBeNull();
  });

  test('uma página só com imagem entra no livro', async () => {
    const plate = { 'one.xhtml': files['one.xhtml'], 'plate.xhtml': chapter('<img src="m.png"/>') };
    const opened = await read(file(epubFile(plate, { nav: link('A', 'one.xhtml') }), 'b.epub'));
    expect(opened.doc.parts[0].pieces.map((piece) => piece.file)).toEqual([
      'OPS/one.xhtml',
      'OPS/plate.xhtml',
    ]);
  });

  test('abre num navegador sem AbortSignal.throwIfAborted (Chrome 98 e 99)', async () => {
    const { signal } = new AbortController();
    Object.defineProperty(signal, 'throwIfAborted', { value: undefined });
    const opened = await read(file(epubFile(files), 'b.epub'), { signal });
    expect(opened.doc.parts).toHaveLength(2);
    const pdfOpened = await read(file(pdfFile([['One']]), 'a.pdf'), { signal });
    pdfOpened.close();
  });

  test('DRM, sem texto e arquivo quebrado: as mensagens de hoje', async () => {
    const drm = epubFile(files, { extra: { 'META-INF/encryption.xml': '<EncryptedData/>' } });
    await expect(read(file(drm, 'a.epub'))).rejects.toThrow('DRM');
    const blank = epubFile({ 'a.xhtml': chapter('<p></p>') });
    await expect(read(file(blank, 'a.epub'))).rejects.toThrow('texto legível');
    await expect(read(file('nada', 'a.epub'))).rejects.toThrow('corrompido');
  });

  test('EPUB do app não entra', async () => {
    const pkg = createPackage({ tipo: 'palavras', titulo: 'A', idioma: 'en-US', itens: ['sun'] });
    const own = file(epubFile(files, { meta: `<meta>${encodePackage(pkg)}</meta>` }), 'a.epub');
    expect(await read(own)).toBeNull();
    expect(await isAppFile(own, libraries)).toBe(true);
    expect(await isAppFile(file(epubFile(files), 'b.epub'), libraries)).toBe(false);
    expect(await isAppFile(file('nada', 'b.epub'), libraries)).toBe(false);
  });
});
