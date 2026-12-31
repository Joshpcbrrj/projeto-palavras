/** Marcadores (o sumário) de um PDF de fora do app, para o visualizador de arquivos (Prompt 5). */

import { chosenLevels } from '../study/page-parts.js';

/** Até esta fração da altura da página, o marcador começa no alto dela, e não no meio. */
const PAGE_TOP = 0.25;

/**
 * O marcador começa no meio da página? O destino vem nas medidas da página sem girar: numa página
 * girada, a altura na tela sai da coluna, que nem todo destino informa.
 */
function startsMidPage([, mode, ...values], page) {
  let left = page.view[0];
  let top;
  if (mode?.name === 'XYZ') [left, top] = values;
  else if (mode?.name === 'FitH') [top] = values;
  const sideways = page.rotate % 180 !== 0;
  if (typeof top !== 'number') return false;
  if (sideways && (mode.name !== 'XYZ' || typeof left !== 'number')) return false;
  const viewport = page.getViewport({ scale: 1 });
  const [, y] = viewport.convertToViewportPoint(left ?? page.view[0], top);
  return y / viewport.height > PAGE_TOP;
}

const cleanTitle = (title) => title.replace(/\s+/g, ' ').trim();

async function bookmark(pdf, { title, dest, level }) {
  try {
    const target = typeof dest === 'string' ? await pdf.getDestination(dest) : dest;
    if (!Array.isArray(target)) return null;
    const [ref] = target;
    const page = typeof ref === 'number' ? ref : await pdf.getPageIndex(ref);
    if (!(page >= 0 && page < pdf.numPages)) return null;
    const shared = startsMidPage(target, await pdf.getPage(page + 1));
    return { title: cleanTitle(title), page, level, shared };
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
  const items = chosenLevels(outline ?? []);
  const marks = await Promise.all(items.map((item) => bookmark(pdf, item)));
  // Um grupo sem destino próprio começa onde começa o primeiro de dentro dele.
  return marks.flatMap((mark, i) => {
    if (mark || items[i].level) return mark ?? [];
    const end = items.findIndex((item, n) => n > i && !item.level);
    const first = marks.slice(i + 1, end < 0 ? undefined : end).find(Boolean);
    return first ? { ...first, title: cleanTitle(items[i].title), level: 0 } : [];
  });
}
