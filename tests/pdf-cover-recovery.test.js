// @vitest-environment node
/**
 * A capa que volta do PDF do Caderno (Prompt 4c, parte 3): os bytes do JPEG como estão no
 * arquivo; nos outros casos, os pixels, regravados até caberem no limite. Só vale a imagem no
 * lugar em que o gerador desenha a capa.
 */
import { jsPDF } from 'jspdf';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { describe, expect, test, vi } from 'vitest';
import { generateNotebookDocument } from '../js/pdf/notebook.js';
import { recoverNotebookFromPdf } from '../js/pdf/notebook-recovery.js';
import {
  coverCandidate,
  encodeCover,
  imageBoxes,
  jpegStreams,
  readPdfCover,
  toRgba,
} from '../js/pdf/cover-recovery.js';
import { MAX_COVER_SIZE, validateNotebook } from '../js/study/notebook.js';
import { LOSSES } from '../js/study/notebook-recovery.js';
import { JPEG_COVER, PNG_COVER } from './helpers/covers.js';
import { fullNotebook, RECOVERY_TODAY } from './helpers/notebook-recovery.js';

// O pdf.js fica mais lento com a cobertura ligada (CI).
vi.setConfig({ testTimeout: 30000 });

const pdfOf = (cover) =>
  new Uint8Array(
    generateNotebookDocument(cover ? { ...fullNotebook(), imagemCapa: cover } : fullNotebook(), {
      jsPDF,
      rasterize: null,
      hoje: RECOVERY_TODAY,
    }).doc.output('arraybuffer')
  );
const recover = (bytes, options) =>
  recoverNotebookFromPdf(bytes, {
    pdfjsLib,
    hoje: RECOVERY_TODAY,
    idioma: 'pt-BR',
    ...options,
  });

/** Um canvas falso, que anota o que foi pedido e devolve o tamanho que o teste quiser. */
function fakeCanvas(sizeOf) {
  const calls = [];
  const create = () => ({
    getContext: () => ({
      createImageData: (width, height) => ({ data: new Uint8ClampedArray(width * height * 4) }),
      putImageData: vi.fn(),
      drawImage: vi.fn(),
      fillRect: vi.fn(),
    }),
    toDataURL(type, quality) {
      calls.push({ type, quality, width: this.width });
      return `data:${type};base64,${'A'.repeat(sizeOf({ type, quality, width: this.width }))}`;
    },
  });
  return { create, calls };
}

describe('a capa volta do PDF', () => {
  test('JPEG: os mesmos bytes, com o aviso de que pode vir recomprimida', async () => {
    const { caderno, losses, changed } = await recover(pdfOf(JPEG_COVER));
    expect(caderno.imagemCapa).toBe(JPEG_COVER);
    expect(losses).toContain(LOSSES.pdfCoverChanged);
    expect(changed).toContain(LOSSES.pdfCoverChanged);
    expect(losses).not.toContain(LOSSES.pdfCover);
  });

  test('PNG: os pixels do arquivo vão para o codificador, e a capa volta', async () => {
    const encode = vi.fn(() => PNG_COVER);
    const { caderno, losses } = await recover(pdfOf(PNG_COVER), { encode });
    const [{ width, height, rgba }] = encode.mock.calls[0];
    expect([width, height]).toEqual([2, 1]);
    expect([...rgba]).toEqual([255, 0, 0, 255, 0, 0, 255, 255]);
    expect(caderno.imagemCapa).toBe(PNG_COVER);
    expect(losses).toContain(LOSSES.pdfCoverChanged);
  });

  test('a imagem que não pode ser regravada entra nas perdas', async () => {
    const { caderno, losses, changed } = await recover(pdfOf(PNG_COVER), { encode: () => null });
    expect(caderno.imagemCapa).toBeUndefined();
    expect(losses).toContain(LOSSES.pdfCover);
    expect(changed).not.toContain(LOSSES.pdfCover);
  });

  test('sem imagem de capa, nada a avisar', async () => {
    const { caderno, losses } = await recover(pdfOf(null));
    expect(caderno.imagemCapa).toBeUndefined();
    expect(losses).not.toContain(LOSSES.pdfCover);
    expect(losses).not.toContain(LOSSES.pdfCoverChanged);
  });
});

describe('o lugar da capa', () => {
  const place = { scale: 1, offset: 0, height: 842 };
  const mm = (value) => (value * 72) / 25.4;
  const box = (x, top, width, height) => ({
    id: 'a',
    x: mm(x),
    y: 842 - mm(top + height),
    width: mm(width),
    height: mm(height),
  });

  test('centrada, com a largura ou a altura da capa, no alto', () => {
    expect(coverCandidate([box(18, 30, 174, 60)], place)).not.toBeNull();
    expect(coverCandidate([box(75, 30, 60, 110)], place)).not.toBeNull();
  });

  test('o título e os campos desenhados como imagem não são a capa', () => {
    expect(coverCandidate([box(30, 80, 150, 14)], place)).toBeNull();
    expect(coverCandidate([box(18, 150, 174, 8)], place)).toBeNull();
    expect(coverCandidate([box(18, 30, 60, 110)], place)).toBeNull();
  });

  test('a posição segue as transformações, o salvar e o restaurar', () => {
    const OPS = {
      save: 1,
      restore: 2,
      transform: 3,
      paintImageXObject: 4,
      paintFormXObjectBegin: 5,
      paintFormXObjectEnd: 6,
    };
    const list = {
      fnArray: [1, 3, 4, 2, 5, 4, 6, 4, 99],
      argsArray: [
        null,
        [10, 0, 0, 20, 5, 6],
        ['a'],
        null,
        [[2, 0, 0, 2, 0, 0], null],
        ['b'],
        null,
        ['c'],
        null,
      ],
    };
    expect(imageBoxes(list, OPS)).toEqual([
      { id: 'a', x: 5, y: 6, width: 10, height: 20 },
      { id: 'b', x: 0, y: 0, width: 2, height: 2 },
      { id: 'c', x: 0, y: 0, width: 1, height: 1 },
    ]);
    list.argsArray[4] = [null, null];
    expect(imageBoxes(list, OPS)[1].width).toBe(1);
  });
});

describe('os JPEG guardados no PDF', () => {
  const latin = (text) => Uint8Array.from(text, (c) => c.charCodeAt(0));
  const jpeg = '\xff\xd8\xff\xe0abcdefgh\xff\xd9';
  const object = (extra, body = jpeg, length = body.length) =>
    latin(
      `1 0 obj\n<</Width 4 /Height 3 /Length ${length} /Filter /DCTDecode ${extra}>>\nstream\r\n${body}\nendstream`
    );

  test('lê o tamanho e os bytes', () => {
    expect(jpegStreams(object(''))).toEqual([{ width: 4, height: 3, bytes: latin(jpeg) }]);
  });

  test.each([
    ['sem o começo de um JPEG', object('', 'x'.repeat(14))],
    ['com o tamanho em outro objeto', object('', jpeg, '5 0 R')],
    ['cortado', object('', jpeg, 900)],
    ['sem stream', latin('<</Filter /DCTDecode>>')],
    ['sem JPEG', latin('nada')],
  ])('ignora: %s', (_name, bytes) => {
    expect(jpegStreams(bytes)).toEqual([]);
  });
});

describe('os pixels', () => {
  test('RGB, RGBA e preto e branco viram RGBA; outro tipo não', () => {
    expect([...toRgba({ width: 1, height: 1, kind: 2, data: [1, 2, 3] }).rgba]).toEqual([
      1, 2, 3, 255,
    ]);
    expect([...toRgba({ width: 1, height: 1, kind: 3, data: [1, 2, 3, 4] }).rgba]).toEqual([
      1, 2, 3, 4,
    ]);
    expect([...toRgba({ width: 2, height: 1, kind: 1, data: [0b01000000] }).rgba]).toEqual([
      0, 0, 0, 255, 255, 255, 255, 255,
    ]);
    expect(toRgba({ width: 1, height: 1, kind: 9, data: [1] })).toBeNull();
    expect(toRgba(null)).toBeNull();
  });

  const image = { width: 1000, height: 500, rgba: new Uint8ClampedArray(1000 * 500 * 4) };

  test('cabe em PNG: sem perda', () => {
    const { create, calls } = fakeCanvas(() => 100);
    expect(encodeCover(image, create)).toMatch(/^data:image\/png/);
    expect(calls).toHaveLength(1);
  });

  test('não cabe: baixa a qualidade e, depois, o tamanho, sem desistir', () => {
    const { create, calls } = fakeCanvas(({ type, width }) =>
      type === 'image/jpeg' && width < 1000 ? 100 : MAX_COVER_SIZE
    );
    expect(encodeCover(image, create)).toMatch(/^data:image\/jpeg/);
    expect(calls[0].type).toBe('image/png');
    expect(calls.at(-1).width).toBeLessThan(1000);
    expect(calls.filter((c) => c.width === 1000).length).toBeGreaterThan(2);
  });

  test('sem canvas, ou nada coube: null', () => {
    expect(encodeCover(image, () => ({ getContext: () => null }))).toBeNull();
    expect(encodeCover(image, fakeCanvas(() => MAX_COVER_SIZE).create)).toBeNull();
  });
});

describe('readPdfCover', () => {
  const OPS = { save: 1, restore: 2, transform: 3, paintImageXObject: 4 };
  const page = (object, id = 'img') => ({
    getOperatorList: async () => ({
      fnArray: [3, 4],
      argsArray: [[493.2, 0, 0, 170, 51, 580], [id]],
    }),
    objs: { get: (_id, done) => done(object) },
    commonObjs: { get: (_id, done) => done(object) },
    view: [0, 0, 595.28, 841.89],
  });
  const calibration = { scale: 1, offset: 0 };
  const read = async (object, options = {}, id) => {
    const pdf = { getPage: async () => page(object, id) };
    return (await readPdfCover(pdf, { OPS, calibration, ...options })).image;
  };
  const pixels = { width: 1, height: 1, kind: 2, data: [1, 2, 3] };

  test('o JPEG do mesmo tamanho tem preferência; dois iguais no tamanho, não', async () => {
    const jpeg = { width: 1, height: 1, bytes: new Uint8Array([255, 216, 255, 1]) };
    const encode = vi.fn(() => 'pixels');
    expect(await read(pixels, { jpegs: [jpeg], encode })).toBe('data:image/jpeg;base64,/9j/AQ==');
    expect(await read(pixels, { jpegs: [jpeg, jpeg], encode })).toBe('pixels');
    const huge = { ...jpeg, bytes: new Uint8Array(MAX_COVER_SIZE) };
    expect(await read(pixels, { jpegs: [huge], encode })).toBe('pixels');
  });

  test('imagem comum a várias páginas, e imagem que o leitor não abriu', async () => {
    const encode = () => 'pixels';
    expect(await read(pixels, { encode }, 'g_img')).toBe('pixels');
    expect(await read(null, { encode })).toBeNull();
  });

  test('a página que não dá para ler não derruba a recuperação', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const pdf = { getPage: async () => Promise.reject(new Error('x')) };
    expect(await readPdfCover(pdf, { OPS, calibration })).toEqual({ image: null, standard: false });
  });

  test('capa padrão com o título desenhado como imagem: não havia capa a perder', async () => {
    const standard = page(pixels);
    standard.getOperatorList = async () => ({
      fnArray: [3, 4],
      argsArray: [[425, 0, 0, 40, 85.04, 600], ['img']],
    });
    const pdf = { getPage: async () => standard };
    expect(await readPdfCover(pdf, { OPS, calibration })).toEqual({ image: null, standard: true });
  });
});

test('as capas de teste são válidas no Caderno', () => {
  for (const cover of [JPEG_COVER, PNG_COVER]) {
    expect(validateNotebook({ ...fullNotebook(), imagemCapa: cover }).imagemCapa).toBe(cover);
  }
});

test('um "restore" a mais no PDF não quebra a leitura das posições', () => {
  const OPS = { restore: 1, transform: 2, paintImageXObject: 3 };
  const list = { fnArray: [1, 2, 3], argsArray: [null, [4, 0, 0, 3, 10, 20], ['capa']] };
  expect(imageBoxes(list, OPS)).toEqual([{ id: 'capa', x: 10, y: 20, width: 4, height: 3 }]);
});
