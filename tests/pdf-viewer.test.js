/**
 * Visualizador de PDF (Prompt 25): só o canvas, com as opções de segurança, uma página por
 * vez e o pedido mais novo na frente.
 */
import { describe, expect, test, vi } from 'vitest';
import { PDF_VIEWER_OPTIONS, createPdfViewer } from '../js/ui/pdfViewer.js';

function fakeLib({ pages = 3, renderError = null, hold = [] } = {}) {
  const calls = { getDocument: [], render: [], destroyed: 0 };
  const page = (n) => ({
    number: n,
    getViewport: ({ scale }) => ({ width: 200 * scale, height: 300 * scale }),
    render: vi.fn((options) => {
      calls.render.push({ n, ...options });
      const task = { cancelled: false };
      task.promise = new Promise((resolve, reject) => {
        task.cancel = () => {
          task.cancelled = true;
          const error = new Error('cancelado');
          error.name = 'RenderingCancelledException';
          reject(error);
        };
        queueMicrotask(() => {
          if (task.cancelled || hold.includes(n)) return;
          if (renderError) reject(renderError);
          else resolve();
        });
      });
      return task;
    }),
  });
  const lib = {
    AnnotationMode: { DISABLE: 0 },
    getDocument: vi.fn((options) => {
      calls.getDocument.push(options);
      return {
        promise: Promise.resolve({
          numPages: pages,
          getPage: async (n) => page(n),
          destroy: async () => {
            calls.destroyed++;
          },
        }),
      };
    }),
  };
  return { lib, calls };
}

function canvas(width = 400) {
  const parent = document.createElement('div');
  Object.defineProperty(parent, 'clientWidth', { value: width });
  const element = document.createElement('canvas');
  element.getContext = () => ({ kind: '2d' });
  parent.append(element);
  return element;
}

describe('visualizador de PDF', () => {
  test('fechar durante o carregamento da biblioteca impede a abertura', async () => {
    const { lib } = fakeLib();
    const viewer = createPdfViewer(canvas(), { loadPdfJs: async () => lib });
    const opening = viewer.load(new Uint8Array());
    await viewer.destroy();
    expect(await opening).toBe(0);
    expect(lib.getDocument).not.toHaveBeenCalled();
  });

  test.each(['fechar', 'substituir'])('descarta A quando termina depois de %s', async (action) => {
    const { lib, calls } = fakeLib({ pages: 7 });
    const late = Promise.withResolvers();
    lib.getDocument.mockReturnValueOnce(late);
    const viewer = createPdfViewer(canvas(), { loadPdfJs: async () => lib });
    const opening = viewer.load(new Uint8Array());
    await Promise.resolve();
    expect(lib.getDocument).toHaveBeenCalledOnce();
    if (action === 'fechar') await viewer.destroy();
    else await viewer.load(new Uint8Array());
    const destroy = vi.fn();
    late.resolve({ numPages: 3, destroy });
    await opening;
    expect(viewer.pageCount).toBe(action === 'fechar' ? 0 : 7);
    expect(destroy).toHaveBeenCalledOnce();
    expect(calls.destroyed).toBe(0);
  });

  test('abre sem eval, sem XFA e com uma cópia dos bytes', async () => {
    const { lib, calls } = fakeLib();
    const viewer = createPdfViewer(canvas(), { loadPdfJs: async () => lib });
    expect(viewer.pageCount).toBe(0);
    const bytes = new Uint8Array([1, 2, 3]);
    expect(await viewer.load(bytes)).toBe(3);
    expect(viewer.pageCount).toBe(3);
    const [options] = calls.getDocument;
    expect(options).toMatchObject({ isEvalSupported: false, enableXfa: false, verbosity: 0 });
    expect(PDF_VIEWER_OPTIONS).toEqual({ isEvalSupported: false, enableXfa: false, verbosity: 0 });
    expect(options.data).not.toBe(bytes);
    expect([...options.data]).toEqual([1, 2, 3]);
  });

  test('desenha só o canvas, sem anotações, na largura da área e na densidade da tela', async () => {
    const { lib, calls } = fakeLib();
    const element = canvas(400);
    const viewer = createPdfViewer(element, { loadPdfJs: async () => lib, pixelRatio: () => 2 });
    expect(await viewer.show(1)).toBe(false);
    await viewer.load(new Uint8Array());
    expect(await viewer.show(2)).toBe(true);
    expect(calls.render).toHaveLength(1);
    expect(calls.render[0]).toMatchObject({ n: 2, annotationMode: 0 });
    expect(calls.render[0].canvasContext).toEqual({ kind: '2d' });
    // 400 px de largura com densidade 2: 800 pixels no canvas.
    expect(element.width).toBe(800);
    expect(element.height).toBe(1200);
  });

  test('sem AnnotationMode na biblioteca, usa o valor de "desligado"; largura limitada', async () => {
    const { lib, calls } = fakeLib();
    delete lib.AnnotationMode;
    const element = canvas(2000);
    const viewer = createPdfViewer(element, { loadPdfJs: async () => lib, pixelRatio: () => 1 });
    await viewer.load(new Uint8Array());
    await viewer.show(1);
    expect(calls.render[0].annotationMode).toBe(0);
    expect(element.width).toBe(900);
  });

  test('sem área medida, usa o tamanho da página e a densidade padrão', async () => {
    const { lib } = fakeLib();
    const element = document.createElement('canvas');
    element.getContext = () => null;
    const ratio = globalThis.devicePixelRatio;
    globalThis.devicePixelRatio = 0;
    try {
      const viewer = createPdfViewer(element, { loadPdfJs: async () => lib });
      await viewer.load(new Uint8Array());
      await viewer.show(1);
      expect(element.width).toBe(200);
    } finally {
      globalThis.devicePixelRatio = ratio;
    }
  });

  test('um pedido novo passa na frente do anterior', async () => {
    const { lib, calls } = fakeLib();
    const viewer = createPdfViewer(canvas(), { loadPdfJs: async () => lib });
    await viewer.load(new Uint8Array());
    const first = viewer.show(1);
    const second = viewer.show(2);
    expect(await first).toBe(false);
    expect(await second).toBe(true);
    expect(calls.render.map((r) => r.n)).toEqual([2]);
  });

  test('um desenho cancelado no meio devolve false', async () => {
    const { lib, calls } = fakeLib({ hold: [1] });
    const viewer = createPdfViewer(canvas(), { loadPdfJs: async () => lib });
    await viewer.load(new Uint8Array());
    const first = viewer.show(1);
    await vi.waitFor(() => expect(calls.render).toHaveLength(1));
    const second = viewer.show(3);
    expect(await first).toBe(false);
    expect(await second).toBe(true);
  });

  test('erro de desenho é repassado', async () => {
    const { lib } = fakeLib({ renderError: new Error('falhou') });
    const viewer = createPdfViewer(canvas(), { loadPdfJs: async () => lib });
    await viewer.load(new Uint8Array());
    await expect(viewer.show(1)).rejects.toThrow('falhou');
  });

  test('abrir outro PDF fecha o anterior; fechar o visualizador fecha o documento', async () => {
    const { lib, calls } = fakeLib();
    const load = vi.fn(async () => lib);
    const viewer = createPdfViewer(canvas(), { loadPdfJs: load });
    await viewer.load(new Uint8Array());
    await viewer.load(new Uint8Array());
    expect(load).toHaveBeenCalledOnce();
    expect(calls.destroyed).toBe(1);
    await viewer.destroy();
    expect(calls.destroyed).toBe(2);
    expect(viewer.pageCount).toBe(0);
    await viewer.destroy();
    expect(calls.destroyed).toBe(2);
  });
});

describe('camada de texto (Prompt 5)', () => {
  function withText() {
    const { lib, calls } = fakeLib();
    calls.layers = [];
    lib.TextLayer = class {
      constructor(options) {
        calls.layers.push({ ...options, cancelled: false });
        this.call = calls.layers.at(-1);
      }
      async render() {
        this.call.container.append(`texto ${this.call.textContentSource}`);
      }
      cancel() {
        this.call.cancelled = true;
      }
    };
    return { lib, calls };
  }
  const pdf = (calls) => ({
    numPages: 2,
    getPage: async (n) => ({
      getViewport: ({ scale }) => ({ width: 200 * scale, height: 300 * scale }),
      render: (options) => {
        calls.render.push(options);
        return { promise: Promise.resolve(), cancel() {} };
      },
      streamTextContent: () => n,
    }),
    destroy: vi.fn(),
  });

  test('usa um documento já aberto e põe o texto sobre a página, na medida da tela', async () => {
    const { lib, calls } = withText();
    const layer = document.createElement('div');
    const page = canvas(400);
    const viewer = createPdfViewer(page, {
      loadPdfJs: async () => lib,
      pixelRatio: () => 2,
      textLayer: layer,
    });
    const opened = pdf(calls);
    await viewer.use(opened);
    expect(await viewer.show(1)).toBe(true);
    expect(page.width).toBe(800);
    expect(page.style.width).toBe('400px');
    expect(layer.style.getPropertyValue('--scale-factor')).toBe('2');
    expect(calls.layers[0].viewport.width).toBe(400);
    expect(layer.textContent).toBe('texto 1');
    await viewer.show(2);
    expect(layer.textContent).toBe('texto 2');
    expect(calls.layers[0].cancelled).toBe(true);
    expect(lib.getDocument).not.toHaveBeenCalled();
  });

  test('fechar enquanto a biblioteca carrega não deixa o documento em uso', async () => {
    const { lib, calls } = withText();
    let ready;
    const viewer = createPdfViewer(canvas(), {
      loadPdfJs: () => new Promise((resolve) => (ready = () => resolve(lib))),
    });
    const using = viewer.use(pdf(calls));
    await viewer.destroy();
    ready();
    await using;
    expect(await viewer.show(1)).toBe(false);
  });
});
