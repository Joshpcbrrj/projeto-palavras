import { afterEach, describe, expect, test, vi } from 'vitest';
import { createRasterizer } from '../js/pdf/raster.js';

afterEach(() => {
  vi.restoreAllMocks();
});

function prepareCanvas({ contexto: context = true } = {}) {
  const calls = [];
  const ctx = {
    font: '',
    fillStyle: '',
    textBaseline: '',
    measureText: (text) => ({ width: [...text].length * 10 }),
    clearRect: vi.fn(),
    fillText: vi.fn((text, x, y) => calls.push({ texto: text, x, y })),
  };
  const canvas = {
    width: 0,
    height: 0,
    getContext: context ? vi.fn(() => ctx) : vi.fn(() => null),
    toDataURL: vi.fn(() => 'data:image/png;base64,abc'),
  };
  const createElement = document.createElement.bind(document);
  vi.spyOn(document, 'createElement').mockImplementation((name) =>
    name === 'canvas' ? canvas : createElement(name)
  );
  return { canvas, calls, ctx };
}

describe('rasterização de texto para PDF', () => {
  test('retorna null quando canvas 2D não está disponível', () => {
    prepareCanvas({ contexto: false });
    expect(createRasterizer()).toBeNull();
  });

  test('desenha texto latino com quebra de linha e estilos informados', () => {
    const { canvas, calls, ctx } = prepareCanvas();
    const rasterize = createRasterizer();
    const result = rasterize('palavra longa\noutra linha', {
      sizePt: 12,
      widthMm: 15,
      color: [1, 2, 3],
      bold: true,
    });

    expect(result).toMatchObject({
      imagem: 'data:image/png;base64,abc',
      widthMm: 15,
    });
    expect(result.heightMm).toBeGreaterThan(0);
    // Largura real do texto: a linha mais longa (13 caracteres × 10 px), em mm.
    expect(result.textWidthMm).toBeCloseTo(130 / 4 / (72 / 25.4));
    expect(result.textWidthMm).toBeLessThanOrEqual(15);
    expect(calls.map(({ texto: text }) => text)).toEqual(['palavra longa', 'outra linha']);
    expect(ctx.font).toContain('700');
    expect(ctx.fillStyle).toBe('rgb(1,2,3)');
    expect(ctx.textBaseline).toBe('middle');
    expect(ctx.clearRect).toHaveBeenCalledWith(0, 0, canvas.width, canvas.height);
  });

  test('quebra idiomas sem espaços por caractere e aceita cores e altura padrão', () => {
    const { calls, ctx } = prepareCanvas();
    const rasterize = createRasterizer();
    rasterize('日本語の文章', { widthMm: 5 });

    expect(calls.length).toBeGreaterThan(1);
    expect(calls.map(({ texto: text }) => text).join('')).toBe('日本語の文章');
    expect(ctx.font).not.toContain('700');
    expect(ctx.fillStyle).toBe('rgb(17,24,39)');
  });
});
