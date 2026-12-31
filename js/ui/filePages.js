/**
 * A vista "Páginas" do visualizador de arquivos (Prompt 5): a página do PDF, com a camada de texto,
 * ou o capítulo formatado do EPUB. O elemento é um só enquanto o arquivo está aberto: a tela o
 * recoloca ao redesenhar.
 */

import { cleanExternalChapter } from './externalChapter.js';
import { createPdfViewer } from './pdfViewer.js';

function pdfPages({ pdf }, options) {
  const element = document.createElement('div');
  element.className = 'file-page file-page--pdf';
  const canvas = document.createElement('canvas');
  // O texto da página está na camada de cima.
  canvas.setAttribute('aria-hidden', 'true');
  const textLayer = document.createElement('div');
  textLayer.className = 'file-page__text';
  element.append(canvas, textLayer);
  const viewer = createPdfViewer(canvas, { ...options, textLayer });
  const ready = viewer.use(pdf);
  return {
    element,
    async show(index) {
      await ready;
      return viewer.show(index + 1);
    },
    close: () => viewer.destroy(),
  };
}

function bookPages({ book, doc }) {
  const element = document.createElement('div');
  element.className = 'file-page file-page--book';
  return {
    element,
    async show(index) {
      const wanted = new Map();
      for (const { file, anchor } of doc.parts[index].pieces) {
        if (!wanted.has(file)) wanted.set(file, new Set());
        wanted.get(file).add(anchor);
      }
      const chapters = [...wanted].map(([file, pieces]) =>
        cleanExternalChapter(book.chapter(file), {
          anchors: book.anchors(file),
          wanted: pieces,
          image: (address) => book.image(file, address),
        })
      );
      element.lang = chapters[0].idioma;
      element.replaceChildren(...chapters.map(({ conteudo }) => conteudo));
      return true;
    },
    close: () => element.replaceChildren(),
  };
}

/**
 * @param {{pdf?: object, book?: object, doc: object}} opened o arquivo aberto
 * @param {{loadPdfJs?: () => Promise<object>}} [options] carregador do pdf.js (injetável)
 * @returns {{element: HTMLElement, show: (index: number) => Promise<boolean>, close: () => void}}
 *   `show` devolve false se outro pedido passou na frente
 */
export const createFilePages = (opened, options) =>
  opened.pdf ? pdfPages(opened, options) : bookPages(opened);
