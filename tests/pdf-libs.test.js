import { afterEach, describe, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ loadScript: vi.fn() }));

vi.mock('../js/core/dom.js', () => ({ loadScript: mocks.loadScript }));

const { getJsPdf, getPdfJs } = await import('../js/pdf/libs.js');
const { CDN, CDN_INTEGRITY } = await import('../js/config.js');

afterEach(() => {
  delete globalThis.jspdf;
  delete globalThis.pdfjsLib;
  mocks.loadScript.mockReset();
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

  test('configura o worker PDF.js apenas quando ainda não foi definido', async () => {
    const pdfjs = { GlobalWorkerOptions: {} };
    globalThis.pdfjsLib = pdfjs;
    await expect(getPdfJs()).resolves.toBe(pdfjs);
    expect(pdfjs.GlobalWorkerOptions.workerSrc).toContain('pdf.worker.min.js');

    pdfjs.GlobalWorkerOptions.workerSrc = 'custom-worker.js';
    await getPdfJs();
    expect(pdfjs.GlobalWorkerOptions.workerSrc).toBe('custom-worker.js');
    expect(mocks.loadScript).not.toHaveBeenCalled();
  });

  test('carrega PDF.js sob demanda e rejeita uma biblioteca indisponível', async () => {
    const pdfjs = {};
    mocks.loadScript.mockImplementation(async () => {
      globalThis.pdfjsLib = pdfjs;
    });
    await expect(getPdfJs()).resolves.toBe(pdfjs);
    expect(mocks.loadScript).toHaveBeenCalledExactlyOnceWith(CDN.pdfjs, CDN_INTEGRITY.pdfjs);

    delete globalThis.pdfjsLib;
    mocks.loadScript.mockResolvedValueOnce(undefined);
    await expect(getPdfJs()).rejects.toThrow('A biblioteca de leitura de PDF não está disponível.');
  });
});
