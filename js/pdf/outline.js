/** Marcadores (o sumário) de um PDF de fora do app, para o visualizador de arquivos (Prompt 5). */

import { chosenLevels } from '../study/page-parts.js';

/** Acima desta fração da página, o marcador começa no alto dela, e não no meio. */
const PAGE_TOP = 0.75;

/** A altura do destino na página, quando ele a informa. */
function destinationTop([, mode, ...values]) {
  if (mode?.name === 'XYZ') return values[1];
  return mode?.name === 'FitH' ? values[0] : undefined;
}

async function bookmark(pdf, { title, dest, level }) {
  try {
    const target = typeof dest === 'string' ? await pdf.getDestination(dest) : dest;
    if (!Array.isArray(target)) return null;
    const [ref] = target;
    const page = typeof ref === 'number' ? ref : await pdf.getPageIndex(ref);
    if (!(page >= 0 && page < pdf.numPages)) return null;
    const top = destinationTop(target);
    let shared = false;
    if (typeof top === 'number') {
      const [, bottom, , height] = (await pdf.getPage(page + 1)).view;
      shared = (top - bottom) / (height - bottom) < PAGE_TOP;
    }
    return { title: title.replace(/\s+/g, ' ').trim(), page, level, shared };
  } catch {
    return null;
  }
}

/**
 * @param {object} pdf documento do pdf.js
 * @returns {Promise<{title: string, page: number, level: number, shared: boolean}[]>} vazio se o
 *   PDF não tiver marcadores que levem a uma página dele
 */
export async function pdfBookmarks(pdf) {
  const outline = await pdf.getOutline().catch(() => null);
  const marks = await Promise.all(chosenLevels(outline ?? []).map((item) => bookmark(pdf, item)));
  return marks.filter(Boolean);
}
