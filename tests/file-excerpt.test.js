import { describe, expect, test } from 'vitest';
import { fileParts, rangeSelection } from '../js/study/file-parts.js';
import {
  chordsOverLyrics,
  excerptFields,
  excerptPlace,
  excerptTitle,
  suggestDestination,
} from '../js/study/file-excerpt.js';
import { bookDoc, pagesDoc } from '../js/study/page-parts.js';

const PT = 'pt-BR';
const set = (...indexes) => new Set(indexes);
const title = (doc, choice, base = 'Livro') =>
  excerptTitle(base, excerptPlace(doc, { selected: set(), free: '', ...choice }, PT), PT);
const pages = (n, marks) => pagesDoc(Array(n).fill('Texto\n'), marks);
const book = () =>
  bookDoc(
    ['capa', 'a', 'b', 'c'].map((file) => ({ file, anchor: null, text: `Texto ${file}` })),
    ['a', 'b', 'c'].map((file) => ({ title: `Cap. ${file}`, file, anchor: null, level: 0 }))
  );

describe('título do trecho', () => {
  test('o arquivo inteiro, sem seleção ou com tudo marcado, fica com o nome dele', () => {
    const doc = pages(3);
    expect(title(doc, {})).toBe('Livro');
    expect(title(doc, { selected: rangeSelection(0, 2) })).toBe('Livro');
  });

  test('páginas: uma, seguidas, separadas e muitas', () => {
    const doc = pages(12);
    expect(title(doc, { selected: set(6) })).toBe('Livro — página 7');
    expect(title(doc, { selected: set(4, 2, 3) })).toBe('Livro — páginas 3 a 5');
    expect(title(doc, { selected: set(0, 2, 3) })).toBe('Livro — páginas 1, 3 a 4');
    expect(title(doc, { selected: set(0, 2, 4, 6) })).toBe('Livro — trechos escolhidos');
  });

  test('um marcador inteiro e os capítulos usam os nomes do arquivo', () => {
    const doc = pages(6, [
      { title: 'Acordes', page: 1, level: 0 },
      { title: 'Ritmos', page: 4, level: 0 },
    ]);
    expect(title(doc, { selected: set(1, 2, 3) })).toBe('Livro — Acordes');
    expect(title(doc, { selected: set(1, 2) })).toBe('Livro — páginas 2 a 3');
    expect(title(book(), { selected: set(1, 2) })).toBe('Livro — Cap. a a Cap. b');
    expect(title(book(), { selected: set(1, 3) })).toBe('Livro — Cap. a, Cap. c');
  });

  test('uma seção com as mesmas páginas do capítulo fica com o nome dela', () => {
    const doc = pages(4, [
      { title: 'Cap 2', page: 1, level: 0 },
      { title: '2.1', page: 1, level: 1 },
      { title: 'Cap 3', page: 2, level: 0 },
    ]);
    expect(title(doc, { selected: set(1) })).toBe('Livro — 2.1');
  });

  test('falas, parágrafos e seções', () => {
    const cue = (n) => `${n}\n00:00:0${n},000 --> 00:00:0${n},500\nOi ${n}\n`;
    const srt = fileParts('srt', [1, 2, 3].map(cue).join('\n'));
    expect(title(srt, { selected: set(0) })).toBe('Livro — fala 1');
    expect(title(srt, { selected: set(0, 1) })).toBe('Livro — falas 1 a 2');
    const txt = fileParts('txt', 'a\n\nb\n\nc');
    expect(title(txt, { selected: set(1) })).toBe('Livro — parágrafo 2');
    expect(title(txt, { selected: set(1, 2) })).toBe('Livro — parágrafos 2 a 3');
    const md = fileParts('md', '# Um\na\n# Dois\nb\n# Três\nc');
    expect(title(md, { selected: set(1) })).toBe('Livro — Dois');
  });

  test('seleção livre: a página ou o capítulo dela, ou só "trecho"', () => {
    expect(title(pages(9), { free: 'x', freePart: 6 })).toBe('Livro — página 7');
    expect(title(book(), { free: 'x', freePart: 1 })).toBe('Livro — Cap. a');
    expect(title(fileParts('txt', 'a\n\nb'), { free: 'a', freePart: 0 })).toBe('Livro — trecho');
  });

  test('um título comprido cabe no limite, e um capítulo sem nome usa o número', () => {
    expect([...title(pages(3), { selected: set(0) }, '𝄞'.repeat(300))].length).toBeLessThan(201);
    expect(title(pages(3), { selected: set(0) }, 'x'.repeat(300))).toMatch(/x… — página 1$/);
    const blank = bookDoc(
      ['a', 'b'].map((file) => ({ file, anchor: null, text: '', image: true })),
      []
    );
    expect(title(blank, { selected: set(1) })).toBe('Livro — Parte 2');
  });
});

describe('campos que o arquivo informa', () => {
  const info = { title: 'Dom Casmurro', author: 'Machado de Assis' };
  const fields = (doc, choice, given = info) =>
    excerptFields(given, excerptPlace(doc, { selected: set(), free: '', ...choice }, PT));

  test('EPUB: o autor, o livro e o capítulo do sumário', () => {
    expect(fields(book(), { selected: set(1) })).toEqual({
      autor: 'Machado de Assis',
      livro: 'Dom Casmurro',
      obra: 'Dom Casmurro',
      capitulo: 'Cap. a',
    });
  });

  test('PDF: as páginas, e o capítulo só quando é um marcador inteiro', () => {
    const doc = pages(6, [{ title: 'Ritmos', page: 3, level: 0 }]);
    expect(fields(doc, { selected: set(3, 4, 5) }, {})).toEqual({
      paginas: '4–6',
      capitulo: 'Ritmos',
    });
    expect(fields(doc, { selected: set(0, 4) }, {})).toEqual({ paginas: '1, 5' });
    // As páginas antes do primeiro marcador não têm nome no arquivo.
    expect(fields(doc, { selected: set(0, 1, 2) }, {})).toEqual({ paginas: '1–3' });
  });

  test('nada é inventado: sem dados, sem campos; o arquivo inteiro não tem capítulo', () => {
    expect(fields(fileParts('txt', 'a\n\nb'), { selected: set(0) }, {})).toEqual({});
    expect(fields(book(), {}, {})).toEqual({});
    // A capa não está no sumário: o nome dela saiu do texto.
    expect(fields(book(), { selected: set(0) }, {})).toEqual({});
  });

  test('um valor maior que o limite do campo é encurtado', () => {
    expect(fields(pages(2), {}, { author: 'x'.repeat(300) }).autor).toHaveLength(200);
  });
});

describe('sugestão do destino', () => {
  const chords = 'G       C\nO sol entrou';
  const suggest = (options) => suggestDestination({ format: 'txt', text: 'Oi.', ...options });

  test('acordes sobre a letra sugerem Letra, mesmo com outro Caderno aberto', () => {
    expect(suggest({ text: chords, notebookTypes: ['livro'] })).toEqual({
      type: 'letra',
      reason: 'chords',
    });
  });

  test('só a linha de acordes com um verso embaixo conta', () => {
    expect(chordsOverLyrics(chords)).toBe(true);
    expect(chordsOverLyrics('G7')).toBe(false);
    expect(chordsOverLyrics('G7\nC7')).toBe(false);
    expect(chordsOverLyrics('G7\n\nTexto')).toBe(false);
    expect(chordsOverLyrics('Um texto comum.')).toBe(false);
  });

  test('uma linha solta parecida com acorde, num texto comum, não é cifra', () => {
    expect(chordsOverLyrics('Texto.\n\nD3\npara mais detalhes, veja.')).toBe(false);
    expect(chordsOverLyrics('Nota G7\n\nG7\n\nA\nábaco, 12')).toBe(false);
    const prose = Array(40).fill('Uma linha comum de texto.').join('\n');
    expect(chordsOverLyrics(`D3\nfigura um\n${prose}\nD4\nfigura dois`)).toBe(false);
    // Uma música com um acorde só em cada linha.
    expect(chordsOverLyrics('G7\nO sol entrou\nC7\nE acordou')).toBe(true);
  });

  test.each(['srt', 'vtt'])('%s sugere o estudo', (format) => {
    expect(suggest({ format, notebookTypes: ['musica'] })).toEqual({ type: null });
  });

  test('o tipo do Caderno aberto; vários, só se forem do mesmo tipo (D3)', () => {
    const poem = { type: 'poema', reason: 'notebook' };
    expect(suggest({ notebookTypes: ['poesia'] })).toEqual(poem);
    expect(suggest({ notebookTypes: ['poesia', 'poesia'] })).toEqual(poem);
    expect(suggest({ notebookTypes: ['poesia', 'livro'] })).toEqual({ type: null });
    expect(suggest({ format: 'epub', notebookTypes: ['poesia', 'livro'] }).type).toBe('trecho');
  });

  test('Idiomas e Frases são estudo; o Misto aceita tudo e não diz nada', () => {
    expect(suggest({ format: 'epub', notebookTypes: ['idiomas'] })).toEqual({ type: null });
    expect(suggest({ format: 'epub', notebookTypes: ['frases'] })).toEqual({ type: null });
    expect(suggest({ format: 'epub', notebookTypes: ['misto'] })).toEqual({
      type: 'trecho',
      reason: 'book',
    });
  });

  test.each(['txt', 'md', 'pdf'])('sem Caderno, %s sugere o estudo (D2)', (format) => {
    expect(suggest({ format })).toEqual({ type: null });
  });
});
