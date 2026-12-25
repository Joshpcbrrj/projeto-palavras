import { APP } from '../config.js';
import { readLessonTag, normalize } from '../study/notebook-recovery.js';
import { NOTE_MARKS } from './notes.js';
import { MM_PER_PT, MARGIN } from './layout.js';

/** Tamanhos (pt) e posições (mm) do gerador, usados para reconhecer cada papel do texto. */
export const SIZE = {
  etiqueta: 9,
  palavra: 11.5,
  detail: 9,
  number: 9,
  frase: 12,
  sentenceNumber: 8.5,
  texto: 11.5,
  textTitle: 13,
  revisar: 8,
  caption: 8.5,
  aligned: 10.5,
  pairLabel: 8,
  fonte: 8.5,
  pageTitle: 16,
  description: 9.5,
  infoLabel: 7,
  infoValue: 10,
  footer: 8,
  calendarDay: 8,
  calendarMark: 12,
};
export const near = (a, b, tolerance = 0.45) => Math.abs(a - b) <= tolerance;
/** Limite das colunas da grade de palavras sem detalhes (três colunas de 58 mm). */
export const column = (x) => (x < MARGIN + 56 ? 0 : x < MARGIN + 114 ? 1 : 2);

/** Itens de texto de todas as páginas, com posição em unidades do PDF. */
export async function pdfItems(pdf) {
  const pages = [];
  for (let number = 1; number <= pdf.numPages; number++) {
    const page = await pdf.getPage(number);
    const [x0, y0, x1, y1] = page.view;
    // Com as marcas de conteúdo das notas (E02): a ênfase de cada palavra e os blocos que
    // viraram imagem (`NOTE_MARKS` em `js/pdf/notes.js`).
    const { items } = await page.getTextContent({ includeMarkedContent: true });
    const marks = [];
    let figures = 0;
    const texts = [];
    for (const item of items) {
      if (item.type === 'beginMarkedContent' || item.type === 'beginMarkedContentProps') {
        marks.push(item.tag);
        if (item.tag === NOTE_MARKS.imagem) figures++;
      } else if (item.type === 'endMarkedContent') marks.pop();
      else texts.push({ ...item, marca: marks.at(-1) ?? null });
    }
    // Retângulos dos links internos: dizem quais palavras das notas são links (E02).
    const annotations = await page.getAnnotations();
    pages.push({
      number,
      width: x1 - x0,
      height: y1 - y0,
      figures,
      links: annotations
        .filter((a) => a.subtype === 'Link' && a.rect)
        .map(({ rect }) => ({
          x0: rect[0] - x0,
          x1: rect[2] - x0,
          y0: y1 - rect[3],
          y1: y1 - rect[1],
        })),
      itens: texts
        .filter((item) => typeof item.str === 'string' && item.str.trim())
        .map((item) => ({
          str: item.str,
          x: item.transform[4] - x0,
          y: y1 - item.transform[5],
          width: item.width,
          size: Math.hypot(item.transform[2], item.transform[3]) || item.height,
          marca: item.marca,
        })),
    });
  }
  return pages;
}

/** Agrupa os itens de uma página em linhas (mesma altura), da esquerda para a direita. */
export function pageLines(items, tolerance) {
  const sorted = [...items].sort((a, b) => a.y - b.y || a.x - b.x);
  const lines = [];
  for (const item of sorted) {
    const line = lines.at(-1);
    if (line && Math.abs(line.y - item.y) <= tolerance) line.itens.push(item);
    else lines.push({ y: item.y, itens: [item] });
  }
  return lines.map((line) => {
    const lineItems = line.itens.sort((a, b) => a.x - b.x);
    return {
      y: line.y,
      x: lineItems[0].x,
      size: Math.max(...lineItems.map((i) => i.size)),
      itens: lineItems,
      texto: normalize(lineItems.map((i) => i.str).join(' ')),
    };
  });
}

/** Título da lição (18 pt) sobre a etiqueta (9 pt): a razão não muda com a escala. */
const TITLE_RATIO = 18 / SIZE.etiqueta;

/**
 * A linha com o lugar da etiqueta de uma lição no PDF do gerador: a primeira da página, com a
 * linha seguinte (o título) do dobro do tamanho. Só pelo lugar e pela razão dos tamanhos, para
 * valer antes da calibração; o texto da pessoa no topo de uma página continua sendo texto.
 * @param {{size: number}[]} lines linhas de uma página, de cima para baixo
 * @returns {object|null} a primeira linha, ou null
 */
export function tagShapedLine(lines) {
  const [first, second] = lines;
  return first && second && near(second.size / first.size, TITLE_RATIO, 0.15) ? first : null;
}

/**
 * Calibração: a etiqueta da primeira lição tem tamanho 9 e começa na margem de 18 mm. Daí
 * saem a escala (unidades do PDF por pt) e o deslocamento horizontal. Só conta a etiqueta no
 * lugar dela (`tagShapedLine`): um título "CONTEÚDO 6" na capa não calibra. Sem etiqueta,
 * vale a página A4 sem deslocamento.
 */
export function calibrate(pages, labels) {
  for (const page of pages) {
    const line = tagShapedLine(pageLines(page.itens, 2));
    if (line && readLessonTag(line.texto, labels)) {
      const scale = line.size / SIZE.etiqueta;
      return { scale, offset: line.x - (MARGIN / MM_PER_PT) * scale };
    }
  }
  return { scale: pages[0].width / 595.28, offset: 0 };
}

/** Converte as linhas para mm e pt do gerador. */
export function normalizePage(page, { scale, offset }) {
  const mm = (value) => (value / scale) * MM_PER_PT;
  const links = page.links.map((link) => ({
    x0: mm(link.x0 - offset),
    x1: mm(link.x1 - offset),
    y0: mm(link.y0),
    y1: mm(link.y1),
  }));
  const items = page.itens.map((item) => {
    const x = mm(item.x - offset);
    const y = mm(item.y);
    const width = mm(item.width);
    const center = x + width / 2;
    const link = links.find((l) => center >= l.x0 && center <= l.x1 && y >= l.y0 && y <= l.y1);
    return { ...item, x, y, width, size: item.size / scale, link: link ?? null };
  });
  return {
    number: page.number,
    figures: page.figures,
    heightMm: mm(page.height),
    lines: pageLines(items, 1.2),
  };
}

/** Rodapé "Aprendendo Palavras · data" e "Página X de N": fora da recuperação. */
export function withoutFooter(page) {
  const limit = page.heightMm - MARGIN - 2;
  return page.lines.filter(
    (line) =>
      !(
        line.y > limit &&
        near(line.size, SIZE.footer, 0.6) &&
        (line.texto.startsWith(APP.nome) || /\d+\D+\d+$/.test(line.texto))
      )
  );
}
