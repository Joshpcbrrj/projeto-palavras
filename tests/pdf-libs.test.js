import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ loadScript: vi.fn() }));

vi.mock('../js/core/dom.js', () => ({ loadScript: mocks.loadScript }));

const { CDN, CDN_INTEGRITY } = await import('../js/config.js');

/** O módulo guarda o worker já preparado: cada teste começa com um novo. */
let getJsPdf;
let getPdfJs;
beforeEach(async () => {
  vi.resetModules();
  ({ getJsPdf, getPdfJs } = await import('../js/pdf/libs.js'));
});

afterEach(() => {
  delete globalThis.jspdf;
  delete globalThis.pdfjsLib;
  mocks.loadScript.mockReset();
  vi.unstubAllGlobals();
});

/** `fetch` de mentira para o worker do pdf.js. */
function stubWorkerFetch(...responses) {
  const fetch = vi.fn();
  for (const response of responses) {
    if (response instanceof Error) fetch.mockRejectedValueOnce(response);
    else fetch.mockResolvedValueOnce(response);
  }
  vi.stubGlobal('fetch', fetch);
  return fetch;
}

const workerResponse = () => ({
  ok: true,
  arrayBuffer: async () => new TextEncoder().encode('// worker').buffer,
});

describe('carregamento sob demanda das bibliotecas PDF', () => {
  test('reutiliza jsPDF já carregado e reporta erro quando a CDN não expõe a biblioteca', async () => {
    class JsPDF {}
    globalThis.jspdf = { jsPDF: JsPDF };
    await expect(getJsPdf()).resolves.toBe(JsPDF);
    expect(mocks.loadScript).not.toHaveBeenCalled();

    delete globalThis.jspdf;
    mocks.loadScript.mockResolvedValue(undefined);
    await expect(getJsPdf()).rejects.toThrow('A biblioteca de geração de PDF não está disponível.');
  });

  test('carrega jsPDF quando necessário e propaga falha de rede', async () => {
    class JsPDF {}
    mocks.loadScript.mockImplementation(async () => {
      globalThis.jspdf = { jsPDF: JsPDF };
    });
    await expect(getJsPdf()).resolves.toBe(JsPDF);
    expect(mocks.loadScript).toHaveBeenCalledExactlyOnceWith(CDN.jsPDF, CDN_INTEGRITY.jsPDF);

    delete globalThis.jspdf;
    mocks.loadScript.mockRejectedValueOnce(new Error('offline'));
    await expect(getJsPdf()).rejects.toThrow('offline');
  });

  test('o worker do pdf.js vem conferido pelo hash, por uma URL blob:, uma vez só', async () => {
    const fetch = stubWorkerFetch(workerResponse());
    const pdfjs = { GlobalWorkerOptions: {} };
    globalThis.pdfjsLib = pdfjs;
    await expect(getPdfJs()).resolves.toBe(pdfjs);
    expect(fetch).toHaveBeenCalledExactlyOnceWith(CDN.pdfjsWorker, {
      integrity: CDN_INTEGRITY.pdfjsWorker,
    });
    expect(pdfjs.GlobalWorkerOptions.workerSrc).toMatch(/^blob:/);

    // Outra cópia do pdf.js (sem worker definido) reaproveita o mesmo worker conferido.
    const other = { GlobalWorkerOptions: {} };
    globalThis.pdfjsLib = other;
    await getPdfJs();
    expect(other.GlobalWorkerOptions.workerSrc).toBe(pdfjs.GlobalWorkerOptions.workerSrc);
    expect(fetch).toHaveBeenCalledOnce();

    pdfjs.GlobalWorkerOptions.workerSrc = 'custom-worker.js';
    globalThis.pdfjsLib = pdfjs;
    await getPdfJs();
    expect(pdfjs.GlobalWorkerOptions.workerSrc).toBe('custom-worker.js');
    expect(mocks.loadScript).not.toHaveBeenCalled();
  });

  test('worker com falha de rede ou com outro conteúdo: erro, e a próxima vez tenta de novo', async () => {
    const message = `Não foi possível carregar ${CDN.pdfjsWorker}. Verifique sua conexão.`;
    // O fetch com `integrity` rejeita quando o hash não bate; um 404 chega como resposta.
    const fetch = stubWorkerFetch(new TypeError('integrity'), { ok: false }, workerResponse());
    globalThis.pdfjsLib = { GlobalWorkerOptions: {} };
    await expect(getPdfJs()).rejects.toThrow(message);
    await expect(getPdfJs()).rejects.toThrow(message);
    await expect(getPdfJs()).resolves.toBe(globalThis.pdfjsLib);
    expect(fetch).toHaveBeenCalledTimes(3);
  });

  test('carrega o pdf.js como módulo, com SRI, e rejeita uma biblioteca indisponível', async () => {
    const pdfjs = {};
    mocks.loadScript.mockImplementation(async () => {
      globalThis.pdfjsLib = pdfjs;
    });
    await expect(getPdfJs()).resolves.toBe(pdfjs);
    expect(mocks.loadScript).toHaveBeenCalledExactlyOnceWith(CDN.pdfjs, CDN_INTEGRITY.pdfjs, {
      module: true,
    });

    delete globalThis.pdfjsLib;
    mocks.loadScript.mockResolvedValueOnce(undefined);
    await expect(getPdfJs()).rejects.toThrow('A biblioteca de leitura de PDF não está disponível.');
  });
});
