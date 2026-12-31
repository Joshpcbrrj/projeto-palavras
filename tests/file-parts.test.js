import { describe, expect, test } from 'vitest';
import {
  PART_KINDS,
  documentText,
  parseRange,
  PARTS_PER_PAGE,
  SMALL_FILE_WORDS,
  excerptText,
  fileParts,
  formatTime,
  initialSelection,
  pageOf,
  parsePosition,
  partsPage,
  rangeSelection,
  viewerFormat,
} from '../js/study/file-parts.js';

const texts = (parts) => parts.map((part) => part.text);
const titles = (parts) => parts.map((part) => part.title);

describe('formato do arquivo que o visualizador abre', () => {
  test.each([
    ['nota.txt', '', 'txt'],
    ['nota.TEXT', '', 'txt'],
    ['aula.md', '', 'md'],
    ['aula.markdown', '', 'md'],
    ['filme.srt', '', 'srt'],
    ['filme.vtt', '', 'vtt'],
    ['sem-extensao', 'text/plain', 'txt'],
    ['sem-extensao', 'text/markdown', 'md'],
    ['sem-extensao', 'text/vtt', 'vtt'],
    ['caderno.json', 'application/json', null],
    ['caderno.json', 'text/plain', null],
    ['livro.pdf', 'application/pdf', 'pdf'],
    ['livro.epub', '', 'epub'],
    ['livro', 'application/epub+zip', 'epub'],
    ['foto.png', 'image/png', null],
  ])('%s (%s) → %s', (name, type, format) => {
    expect(viewerFormat({ name, type })).toBe(format);
  });
});

describe('partes de um TXT', () => {
  test('um parágrafo por bloco, com os espaços da cifra iguais', () => {
    const source = 'G       C\nO sol entrou\n\n\n   D7   G\nE acordou\n';
    const { kind, parts } = fileParts('txt', source);
    expect(kind).toBe(PART_KINDS.PARAGRAPH);
    expect(texts(parts)).toEqual(['G       C\nO sol entrou', '   D7   G\nE acordou']);
    expect(titles(parts)).toEqual(['G C', 'D7 G']);
  });

  test('uma linha só com espaços separa parágrafos, e o CRLF não muda as partes', () => {
    expect(texts(fileParts('txt', 'um\r\n \t\r\ndois').parts)).toEqual(['um', 'dois']);
  });

  test('título longo é cortado; arquivo vazio não tem partes', () => {
    const [part] = fileParts('txt', 'a'.repeat(200)).parts;
    expect(part.title).toHaveLength(81);
    expect(part.title.endsWith('…')).toBe(true);
    expect(fileParts('txt', ' \n\n ').parts).toEqual([]);
  });
});

describe('partes de um MD', () => {
  test('uma seção por título, com o texto de antes do primeiro título', () => {
    const { kind, parts } = fileParts('md', 'Abertura\n\n# Um **forte**\ntexto\n\n## Dois\nfim\n');
    expect(kind).toBe(PART_KINDS.SECTION);
    expect(titles(parts)).toEqual(['Abertura', 'Um forte', 'Dois']);
    expect(texts(parts)).toEqual(['Abertura', '# Um **forte**\ntexto', '## Dois\nfim']);
  });

  test('um # dentro de um bloco de código não abre seção', () => {
    const source = '# Um\n```\n# comentário\n```\n~~~\n# outro\n~~~\n# Dois';
    expect(titles(fileParts('md', source).parts)).toEqual(['Um', 'Dois']);
  });

  test('sem títulos, vale por parágrafos', () => {
    const { kind, parts } = fileParts('md', 'um\n\ndois');
    expect(kind).toBe(PART_KINDS.PARAGRAPH);
    expect(texts(parts)).toEqual(['um', 'dois']);
  });
});

const SRT =
  '1\n00:00:01,000 --> 00:00:02,500\nHello <i>there</i>.\n\n' +
  '2\n00:01:03,000 --> 00:01:04,000\nGood\nmorning.\n\n' +
  '3\n01:00:00,000 --> 01:00:01,000\nBye.\n';

describe('partes de uma legenda', () => {
  test('uma fala por parte, com o tempo', () => {
    const { kind, parts } = fileParts('srt', SRT);
    expect(kind).toBe(PART_KINDS.CUE);
    expect(texts(parts)).toEqual(['Hello there.', 'Good morning.', 'Bye.']);
    expect(parts.map((part) => [part.from, part.to])).toEqual([
      [1, 2.5],
      [63, 64],
      [3600, 3601],
    ]);
  });

  test('VTT sem horas, e legenda sem tempo recusada com a mensagem de hoje', () => {
    const vtt = 'WEBVTT\n\n00:05.000 --> 00:06.000\nOi.\n';
    expect(fileParts('vtt', vtt).parts[0]).toMatchObject({ text: 'Oi.', from: 5, to: 6 });
    expect(() => fileParts('srt', 'sem tempo')).toThrow('SRT/VTT');
  });

  test('o tempo na tela', () => {
    expect(formatTime(63.9)).toBe('00:01:03');
    expect(formatTime(3600)).toBe('01:00:00');
  });
});

describe('seleção', () => {
  const doc = fileParts('srt', SRT);

  test('arquivo pequeno abre todo selecionado; acima do limite, nada', () => {
    const words = (n) => fileParts('txt', Array(n).fill('sol').join(' '));
    expect([...initialSelection(words(SMALL_FILE_WORDS))]).toEqual([0]);
    expect(initialSelection(words(SMALL_FILE_WORDS + 1)).size).toBe(0);
  });

  test('intervalo com as duas pontas', () => {
    expect([...rangeSelection(1, 2)]).toEqual([1, 2]);
    expect(rangeSelection(0, -1).size).toBe(0);
  });

  test('posição por número ou por tempo; fora do arquivo, null', () => {
    expect(parsePosition('2', doc)).toBe(1);
    expect(parsePosition(' 1 ', doc)).toBe(0);
    expect(parsePosition('00:01:03', doc)).toBe(1);
    expect(parsePosition('1:03', doc)).toBe(1);
    // Entre duas falas: o começo do intervalo vai para a seguinte, e o fim, para a anterior.
    expect(parsePosition('0:30', doc)).toBe(1);
    expect(parsePosition('0:30', doc, { end: true })).toBe(0);
    for (const wrong of ['', '0', '4', 'abc', '1:2:3:4', '9:00:00'])
      expect(parsePosition(wrong, doc)).toBeNull();
    expect(parsePosition('9:00:00', doc, { end: true })).toBe(2);
    expect(parsePosition('0:00', doc, { end: true })).toBeNull();
  });

  test('o tempo só vale nas legendas', () => {
    expect(parsePosition('0:01', fileParts('txt', 'um\n\ndois'))).toBeNull();
  });

  test('o trecho segue a ordem do arquivo e guarda as linhas em branco entre vizinhas', () => {
    const txt = fileParts('txt', 'um\n\n\ndois\n\ntrês\n\nquatro');
    expect(excerptText(txt, new Set([1, 0]))).toBe('um\n\n\ndois');
    expect(excerptText(txt, new Set([3, 0]))).toBe('um\n\nquatro');
    expect(excerptText(txt, new Set())).toBe('');
    expect(excerptText(doc, new Set([0, 1]))).toBe('Hello there.\nGood morning.');
  });
});

describe('páginas da lista de partes', () => {
  test('uma lista longa sai em páginas, e a parte sabe a página dela', () => {
    const doc = fileParts('txt', Array.from({ length: 120 }, (_, i) => `p${i}`).join('\n\n'));
    expect(partsPage(doc, 0)).toMatchObject({ first: 0, last: PARTS_PER_PAGE - 1, pages: 3 });
    expect(partsPage(doc, 2)).toMatchObject({ first: 100, last: 119, pages: 3 });
    expect(partsPage(doc, 2).parts).toHaveLength(20);
    expect(pageOf(99)).toBe(1);
    expect(pageOf(100)).toBe(2);
  });
});

describe('intervalo escrito pela pessoa', () => {
  const doc = fileParts('srt', SRT);
  test('número ou tempo, em qualquer ordem', () => {
    expect([...parseRange('1', '2', doc)]).toEqual([0, 1]);
    expect([...parseRange('3', '2', doc)]).toEqual([1, 2]);
    expect([...parseRange('0:00', '1:03', doc)]).toEqual([0, 1]);
    expect([...parseRange('1:03', '0:00', doc)]).toEqual([0, 1]);
  });
  test('falas coladas: o tempo mostrado é o da própria fala, e não o fim da anterior', () => {
    const glued = fileParts(
      'srt',
      '1\n00:01:00,000 --> 00:01:03,000\nUm.\n\n2\n00:01:03,000 --> 00:01:05,000\nDois.\n\n3\n00:01:05,400 --> 00:01:09,000\nTrês.\n'
    );
    expect([...parseRange('1:03', '1:04', glued)]).toEqual([1]);
    expect([...parseRange('1:05', '1:05', glued)]).toEqual([2]);
    // No meio de uma fala, ela entra.
    expect([...parseRange('1:01', '1:03', glued)]).toEqual([0, 1]);
  });
  test('um tempo entre duas falas, sem nenhuma dentro, ou uma ponta inválida: null', () => {
    expect(parseRange('0:30', '0:40', doc)).toBeNull();
    expect(parseRange('1', '9', doc)).toBeNull();
    expect(parseRange('x', '2', doc)).toBeNull();
  });
});

test('MD: crases que abrem e fecham na mesma linha não escondem os títulos seguintes', () => {
  const md = '# A\n```npm i```\n# B\n```js\n# comentário\n``` ainda dentro\n# outro\n```\n# C\ny';
  expect(titles(fileParts('md', md).parts)).toEqual(['A', 'B', 'C']);
});

test('o texto inteiro: o original no TXT e no MD; só as falas na legenda', () => {
  expect(documentText(fileParts('txt', '  um\r\n\r\ndois\n'))).toBe('  um\n\ndois\n');
  expect(documentText(fileParts('srt', SRT))).toBe('Hello there.\nGood morning.\nBye.');
});
