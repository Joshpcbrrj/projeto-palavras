/**
 * Visualizador de PDF (Prompt 25): desenha uma página por vez num `<canvas>`, com o pdf.js
 * (`js/pdf/libs.js`, versão fixa e conferida por SRI). O visualizador de arquivos (Prompt 5) o usa
 * com um documento já aberto e com a camada de texto, para a seleção livre.
 *
 * Segurança (decisão do Prompt 25): sem camada de anotações (os links do PDF não funcionam aqui),
 * sem scripts do PDF (o `pdf.scripting` não é carregado) e sem XFA, e com `isEvalSupported: false`,
 * para o pdf.js não gerar código a partir das fontes. Nada do arquivo vira HTML: a camada de texto
 * só escreve texto. O Gerenciar Caderno só desenha PDFs gerados pelo próprio app a partir do
 * Caderno validado, e sem a camada de texto.
 */

import { getPdfJs } from '../pdf/libs.js';

/** Opções do `getDocument` (conferidas em teste). */
export const PDF_VIEWER_OPTIONS = Object.freeze({
  isEvalSupported: false,
  enableXfa: false,
  verbosity: 0,
});

/** `AnnotationMode.DISABLE` do pdf.js: a página é desenhada sem as anotações. */
const ANNOTATIONS_DISABLED = 0;
/** Largura máxima da página na tela, em pixels de CSS. */
const MAX_WIDTH = 900;

/**
 * Cria o visualizador de um canvas.
 * @param {HTMLCanvasElement} canvas
 * @param {object} [options]
 * @param {() => Promise<object>} [options.loadPdfJs] carregador do pdf.js (injetável)
 * @param {() => number} [options.pixelRatio] densidade da tela
 * @param {HTMLElement} [options.textLayer] recebe o texto da página, por cima do desenho
 */
export function createPdfViewer(
  canvas,
  { loadPdfJs = getPdfJs, pixelRatio = () => globalThis.devicePixelRatio || 1, textLayer } = {}
) {
  let lib = null;
  let pdf = null;
  let borrowed = false;
  let task = null;
  let layer = null;
  let turn = 0;
  let loadTurn = 0;

  const stopTask = () => {
    task?.cancel();
    task = null;
    layer?.cancel();
    layer = null;
  };

  /** Fecha o documento anterior, menos o que é de outro (`use`). */
  const replace = async (next, isBorrowed) => {
    turn++;
    stopTask();
    const previous = borrowed ? null : pdf;
    pdf = next;
    borrowed = isBorrowed;
    await previous?.destroy();
  };

  /** O texto da página, na medida dela na tela. */
  const drawText = async (page, scale) => {
    textLayer.replaceChildren();
    textLayer.style.setProperty('--scale-factor', String(scale));
    layer = new lib.TextLayer({
      textContentSource: page.streamTextContent(),
      container: textLayer,
      viewport: page.getViewport({ scale }),
    });
    await layer.render();
  };

  return {
    /** Abre os bytes de um PDF (uma cópia: o pdf.js transfere o buffer para o worker). */
    async load(bytes) {
      const mine = ++loadTurn;
      const library = lib ?? (await loadPdfJs());
      if (mine !== loadTurn) return 0;
      lib = library;
      const next = await lib.getDocument({ data: bytes.slice(), ...PDF_VIEWER_OPTIONS }).promise;
      if (mine !== loadTurn) {
        await next.destroy();
        return 0;
      }
      await replace(next, false);
      return next.numPages;
    },

    /** Usa um documento já aberto, que continua sendo de quem o abriu. */
    async use(opened) {
      const mine = ++loadTurn;
      const library = await loadPdfJs();
      if (mine !== loadTurn) return;
      lib = library;
      await replace(opened, true);
    },

    get pageCount() {
      return pdf?.numPages ?? 0;
    },

    /**
     * Desenha uma página (1 é a primeira). Um pedido novo cancela o anterior.
     * @returns {Promise<boolean>} false se outro pedido passou na frente
     */
    async show(number) {
      if (!pdf) return false;
      const mine = ++turn;
      stopTask();
      const page = await pdf.getPage(number);
      if (mine !== turn) return false;
      const base = page.getViewport({ scale: 1 });
      const width = Math.min(canvas.parentElement?.clientWidth || base.width, MAX_WIDTH);
      const scale = width / base.width;
      const viewport = page.getViewport({ scale: scale * pixelRatio() });
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      if (textLayer) canvas.style.width = `${width}px`;
      const current = page.render({
        canvasContext: canvas.getContext('2d'),
        viewport,
        annotationMode: lib.AnnotationMode?.DISABLE ?? ANNOTATIONS_DISABLED,
      });
      task = current;
      try {
        await Promise.all([current.promise, textLayer && drawText(page, scale)]);
      } catch (error) {
        if (mine !== turn || error?.name === 'RenderingCancelledException') return false;
        throw error;
      } finally {
        if (task === current) task = null;
      }
      return mine === turn;
    },

    /** Fecha o documento aberto. */
    async destroy() {
      loadTurn++;
      await replace(null, false);
    },
  };
}
