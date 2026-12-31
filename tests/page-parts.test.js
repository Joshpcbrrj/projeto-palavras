import { describe, expect, test } from 'vitest';
import {
  PART_KINDS,
  documentText,
  excerptText,
  initialSelection,
  parseRange,
  rowAt,
  rowsPage,
  fileParts,
} from '../js/study/file-parts.js';
import { bookDoc, chosenLevels, pagesDoc } from '../js/study/page-parts.js';

const rows = (doc) => doc.rows.map(({ title, from, to, level }) => [title, from, to, level]);

describe('PDF: páginas', () => {
  const texts = ['Um\nlinha\n', '', 'Três\n', 'Quatro\n'];

  test('sem marcadores: uma linha por página, e a página em branco conserva o número', () => {
    const doc = pagesDoc(texts);
    expect(doc.kind).toBe(PART_KINDS.PAGE);
    expect(doc.parts.map((part) => part.title)).toEqual(['Um', '', 'Três', 'Quatro']);
    expect(rowsPage(doc, 0).rows.map((row) => [row.from, row.to])).toEqual([
      [0, 0],
      [1, 1],
      [2, 2],
      [3, 3],
    ]);
    expect(documentText(doc)).toBe('Um\nlinha\n\n\nTrês\n\nQuatro\n\n');
  });

  test('o trecho: páginas vizinhas como no original, e a página em branco não deixa buraco', () => {
    const doc = pagesDoc(texts);
    expect(excerptText(doc, new Set([2, 3]))).toBe('Três\n\nQuatro');
    expect(excerptText(doc, new Set([1, 3]))).toBe('Quatro');
    expect([...parseRange('2', '3', doc)]).toEqual([1, 2]);
    expect(initialSelection(doc).size).toBe(4);
  });

  test('marcadores: cada um até o próximo do mesmo nível, e as páginas antes do primeiro', () => {
    const doc = pagesDoc(Array(12).fill('Texto\n'), [
      { title: 'Um', page: 2, level: 0 },
      { title: 'Um.1', page: 3, level: 1 },
      { title: 'Um.2', page: 5, level: 1 },
      { title: 'Dois', page: 8, level: 0 },
    ]);
    expect(rows(doc)).toEqual([
      ['Texto', 0, 1, 0],
      ['Um', 2, 7, 0],
      ['Um.1', 3, 4, 1],
      ['Um.2', 5, 7, 1],
      ['Dois', 8, 11, 0],
    ]);
    expect(rowAt(doc, 6)).toBe(3);
    expect(rowAt(doc, 2)).toBe(1);
  });

  test('um marcador que começa no meio da página divide essa página com o anterior', () => {
    const marks = (shared) => [
      { title: 'A', page: 0, level: 0 },
      { title: 'B', page: 2, level: 0, shared },
    ];
    expect(rows(pagesDoc(Array(4).fill('x\n'), marks(true)))[0]).toEqual(['A', 0, 2, 0]);
    expect(rows(pagesDoc(Array(4).fill('x\n'), marks(false)))[0]).toEqual(['A', 0, 1, 0]);
  });

  test('as páginas antes do primeiro marcador ficam também com a página dividida', () => {
    const doc = pagesDoc(Array(4).fill('x\n'), [{ title: 'A', page: 2, level: 0, shared: true }]);
    expect(rows(doc)).toEqual([
      ['x', 0, 2, 0],
      ['A', 2, 3, 0],
    ]);
  });

  test('dois marcadores na mesma página e fora de ordem', () => {
    const doc = pagesDoc(Array(3).fill('x\n'), [
      { title: 'C', page: 1, level: 0 },
      { title: 'A', page: 0, level: 0 },
      { title: 'B', page: 0, level: 0 },
    ]);
    expect(rows(doc)).toEqual([
      ['A', 0, 0, 0],
      ['B', 0, 0, 0],
      ['C', 1, 2, 0],
    ]);
  });
});

describe('os níveis mostrados de um sumário', () => {
  const item = (title, items = []) => ({ title, items });
  test('os dois primeiros, sem o título único que só embrulha o livro', () => {
    const inner = [item('A', [item('A1', [item('A1a')])]), item('B')];
    const names = (items) => chosenLevels(items).map(({ title, level }) => [title, level]);
    const expected = [
      ['A', 0],
      ['A1', 1],
      ['B', 0],
    ];
    expect(names(inner)).toEqual(expected);
    expect(names([item('O livro', inner)])).toEqual(expected);
    expect(names([item('Só um')])).toEqual([['Só um', 0]]);
    expect(names([])).toEqual([]);
  });
});

describe('EPUB: capítulos', () => {
  const piece = (file, text, anchor = null) => ({ file, anchor, text });
  const entry = (title, file, anchor = null, level = 0) => ({ title, file, anchor, level });

  test('com sumário: o arquivo sem entrada continua o capítulo anterior', () => {
    const doc = bookDoc(
      [piece('a', 'Capa'), piece('b', 'Um'), piece('c', 'Mais'), piece('d', 'Dois')],
      [entry('Cap. 1', 'b'), entry('Cap. 2', 'd')]
    );
    expect(doc.kind).toBe(PART_KINDS.CHAPTER);
    expect(doc.parts.map((part) => [part.title, part.text])).toEqual([
      ['Capa', 'Capa'],
      ['Cap. 1', 'Um\n\nMais'],
      ['Cap. 2', 'Dois'],
    ]);
    expect(doc.parts[1].pieces).toEqual([
      { file: 'b', anchor: null },
      { file: 'c', anchor: null },
    ]);
    expect(documentText(doc)).toBe('Capa\n\nUm\n\nMais\n\nDois');
    expect(excerptText(doc, new Set([1, 2]))).toBe('Um\n\nMais\n\nDois');
  });

  test('dois capítulos no mesmo arquivo; uma âncora que não existe vale o começo do arquivo', () => {
    const doc = bookDoc(
      [piece('a', ''), piece('a', 'Um', 'x'), piece('a', 'Dois', 'y'), piece('b', 'Três')],
      [entry('1', 'a', 'x'), entry('2', 'a', 'y'), entry('3', 'b', 'sumiu')]
    );
    expect(doc.parts.map((part) => [part.title, part.text])).toEqual([
      ['1', 'Um'],
      ['2', 'Dois'],
      ['3', 'Três'],
    ]);
  });

  test('entradas repetidas, para fora da leitura ou com a âncora perdida não criam capítulos', () => {
    const doc = bookDoc(
      [piece('a', 'Um')],
      [entry('1', 'a'), entry('Perdida', 'a', 'sumiu'), entry('Fora', 'z')]
    );
    expect(rows(doc)).toEqual([['1', 0, 0, 0]]);
  });

  test('uma parte cobre os capítulos dentro dela, mesmo sem texto próprio', () => {
    const doc = bookDoc(
      [piece('p', ''), piece('a', 'Um'), piece('b', 'Dois'), piece('c', 'Fim')],
      [entry('Parte I', 'p'), entry('1', 'a', null, 1), entry('2', 'b', null, 1), entry('Fim', 'c')]
    );
    expect(rows(doc)).toEqual([
      ['Parte I', 0, 2, 0],
      ['1', 1, 1, 1],
      ['2', 2, 2, 1],
      ['Fim', 3, 3, 0],
    ]);
    expect(excerptText(doc, new Set([0, 1]))).toBe('Um');
  });

  test('um sumário que não leva a nenhum arquivo da leitura vale como sem sumário', () => {
    const doc = bookDoc([piece('a', 'Um'), piece('b', 'Dois')], [entry('Velho', 'sumiu')]);
    expect(rows(doc)).toEqual([
      ['Um', 0, 0, 0],
      ['Dois', 1, 1, 0],
    ]);
  });

  test('uma página só com imagem fica no capítulo em que está, ou sozinha antes do primeiro', () => {
    const image = (file) => ({ ...piece(file, ''), image: true });
    const doc = bookDoc([image('capa'), piece('a', 'Um'), image('mapa')], [entry('1', 'a')]);
    expect(doc.parts.map((part) => [part.title, part.pieces.map(({ file }) => file)])).toEqual([
      ['', ['capa']],
      ['1', ['a', 'mapa']],
    ]);
  });

  test('sem sumário: um capítulo por arquivo com texto, com a primeira linha no nome', () => {
    const doc = bookDoc([piece('a', ''), piece('b', 'Começo\nTexto'), piece('c', 'Fim')], []);
    expect(doc.parts.map((part) => part.title)).toEqual(['Começo', 'Fim']);
  });
});

test('os outros formatos: uma linha por parte', () => {
  const doc = fileParts('txt', 'Um\n\nDois');
  expect(rowsPage(doc, 0)).toEqual({
    rows: [
      { title: 'Um', from: 0, to: 0, level: 0 },
      { title: 'Dois', from: 1, to: 1, level: 0 },
    ],
    first: 0,
    pages: 1,
  });
  expect(rowAt(doc, 1)).toBe(1);
});
