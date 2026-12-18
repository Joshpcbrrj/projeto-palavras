/**
 * Geração dos PDFs de estudo (palavras, frases e textos).
 *
 * Cada PDF tem um layout legível para impressão e, nas propriedades do
 * documento, o pacote de dados que permite ao app reabri-lo para revisão.
 */

import { APP, LANGUAGES, TYPES, typeName } from '../config.js';
import { fileTimestamp, formatShortDate, slug } from '../core/utils.js';
import { countWords, splitForReading, looksLikeTitle, passageParagraphs } from '../text/extract.js';
import { translate } from '../services/i18n.js';
import { contentFieldLines, contentTypeName, reopenTip } from '../study/content-file.js';
import { encodePackage } from './format.js';
import { getJsPdf } from './libs.js';
import { createRasterizer } from './raster.js';

export const A4 = { width: 210, height: 297 };
export const MARGIN = 18;
export const CONTENT_WIDTH = A4.width - MARGIN * 2;
const FOOTER = 14;
const MM_PER_PT = 25.4 / 72;

export const COLOR = {
  primary: [109, 40, 217],
  primaryLight: [237, 233, 254],
  texto: [17, 24, 39],
  soft: [100, 116, 139],
  linha: [226, 232, 240],
  background: [248, 250, 252],
  revisar: [194, 65, 12],
  reviewBackground: [255, 237, 213],
  // Item já estudado numa lição anterior do Caderno (P5f): a cor vem com o aviso em texto.
  repetida: [15, 118, 110],
  white: [255, 255, 255],
};

const REPLACEMENTS = [
  [/[\u2018\u2019\u201A\u2032]/g, "'"],
  [/[\u201C\u201D\u201E\u2033]/g, '"'],
  [/[\u2013\u2014\u2212]/g, '-'],
  [/…/g, '...'],
  [/[\u2022\u25CF]/g, '·'],
  [/[\u00A0\u2007\u202F]/g, ' '],
  [/[\u200B-\u200D\uFEFF]/g, ''],
];

// Caracteres que as fontes padrão do PDF (Latin-1) não conseguem desenhar.
const NON_LATIN1 = /[^\t\n\r\x20-\x7E\xA0-\xFF]/;
const NON_LATIN1_GLOBAL = new RegExp(NON_LATIN1.source, 'g');

/** Adapta o texto às fontes padrão do PDF (Latin-1). */
export function toLatin1(text) {
  let result = String(text ?? '');
  for (const [regex, change] of REPLACEMENTS) result = result.replace(regex, change);
  return result;
}

export function fitsLatin1(text) {
  return !NON_LATIN1.test(toLatin1(text));
}

export function pdfFileName(pkg, date = new Date()) {
  const prefix = {
    [TYPES.WORDS]: 'palavras',
    [TYPES.SENTENCES]: 'frases',
    [TYPES.TEXT]: 'texto',
  }[pkg.tipo];
  return `${prefix}_${slug(pkg.titulo, 30)}_${fileTimestamp(date)}.pdf`;
}

export function label(text, pkg) {
  return translate(text, pkg.idiomaInterface || 'pt-BR');
}

function pdfTypeName(pkg, plural = true) {
  return label(typeName(pkg.tipo, { plural }), pkg);
}

/** Nome do tipo no cabeçalho: o do conteúdo avulso ("Diário"); sem ele, o do modo, como sempre. */
const headerTypeName = (pkg) => contentTypeName(pkg) ?? pdfTypeName(pkg, pkg.tipo !== TYPES.TEXT);

/** Tamanho das linhas "Rótulo: valor" (idioma, campos e etiquetas). */
const EXTRA_SIZE = 9;

/**
 * Uma linha "Rótulo: valor" (E03): no início da lição do Caderno e dos campos do conteúdo
 * avulso. O rótulo sai sempre em texto; um valor fora do Latin-1 sai como imagem ao lado dele
 * (o rasterizador de `js/pdf/raster.js`), então a recuperação acha o rótulo sem valor e
 * registra a perda.
 */
/** Tamanho da linha "Tipo: …" no início do conteúdo do Caderno; a recuperação a reconhece por ele. */
export const TYPE_LINE_SIZE = 12;

export function drawExtraLine(esc, name, value) {
  const style = { size: EXTRA_SIZE, color: COLOR.soft };
  if (fitsLatin1(value) || !esc.rasterize) {
    const block = esc.block(`${name}: ${value}`, style);
    esc.ensureSpace(block.height);
    block.draw(MARGIN, esc.y);
    esc.y += block.height + 0.5;
    return;
  }
  const head = esc.block(`${name}:`, style);
  const body = esc.block(value, { ...style, width: CONTENT_WIDTH - head.width - 2 });
  const height = Math.max(head.height, body.height);
  esc.ensureSpace(height);
  head.draw(MARGIN, esc.y);
  body.draw(MARGIN + head.width + 2, esc.y);
  esc.y += height + 0.5;
}

/** Os campos do conteúdo avulso, antes do corpo (sem campos, nada). */
function drawContentFields(esc, pkg) {
  const lines = contentFieldLines(pkg);
  for (const [name, value] of lines) drawExtraLine(esc, name, value);
  if (lines.length) esc.y += 3;
}

export function pdfDate(date, pkg) {
  return formatShortDate(date, pkg.idiomaInterface || 'pt-BR');
}

export class Writer {
  constructor(doc, rasterize) {
    this.doc = doc;
    this.rasterize = rasterize;
    this.y = MARGIN;
    /**
     * Links internos que só podem ser criados depois (P5f): o aviso de um item repetido
     * aponta para a lição de origem, que pode ainda não ter página.
     * @type {{page: number, x: number, y: number, width: number, height: number, destino: string}[]}
     */
    this.links = [];
    /**
     * Mapa de páginas do Caderno (Prompt 24): página → índices dos itens (ou parágrafos, no
     * Texto) desenhados nela. Só o PDF do Caderno liga (`trackItems`); nos avulsos fica null.
     * @type {Map<number, Set<number>>|null}
     */
    this.itemPages = null;
    /** Início das seções sem itens do material (tradução, favoritos): `{page, secao}`. */
    this.sections = [];
  }

  get page() {
    return this.doc.getCurrentPageInfo().pageNumber;
  }

  /** Começa o mapa de páginas de um material (PDF do Caderno, uma vez por lição). */
  trackItems() {
    this.itemPages = new Map();
    this.sections = [];
  }

  /** Encerra o mapa do material e devolve o que foi anotado. */
  stopTracking() {
    const result = { itemPages: this.itemPages, sections: this.sections };
    this.itemPages = null;
    this.sections = [];
    return result;
  }

  /**
   * Anota que o item `index` aparece na página atual. Só com o mapa ligado e antes das
   * seções sem itens: a tradução desenha a lista de novo, e ela não conta como os itens.
   */
  markItem(index) {
    if (!this.itemPages || this.sections.length) return;
    if (!this.itemPages.has(this.page)) this.itemPages.set(this.page, new Set());
    this.itemPages.get(this.page).add(index);
  }

  /** Anota que uma seção sem itens começa na página atual (só com o mapa ligado). */
  markSection(section) {
    if (this.itemPages) this.sections.push({ page: this.page, secao: section });
  }

  /** Desenha os detalhes de um item e guarda a posição dos que levam link. */
  drawDetails(details, x, y) {
    let detailY = y;
    for (const block of details) {
      block.draw(x, detailY);
      if (block.link) {
        this.links.push({
          page: this.page,
          x,
          y: detailY,
          width: block.width,
          height: block.height,
          destino: block.link,
        });
      }
      detailY += block.height + 1;
    }
  }

  get limit() {
    return A4.height - MARGIN - FOOTER;
  }

  newPage() {
    this.doc.addPage();
    this.y = MARGIN;
  }

  ensureSpace(height) {
    if (this.y + height > this.limit) this.newPage();
  }

  fonte({ size = 11, bold = false, color = COLOR.texto } = {}) {
    this.doc.setFont('helvetica', bold ? 'bold' : 'normal');
    this.doc.setFontSize(size);
    this.doc.setTextColor(...color);
  }

  /**
   * Prepara um bloco de texto com quebra de linha, devolvendo a altura (mm)
   * e uma função para desenhá-lo. Usa imagem quando o texto não cabe em Latin-1.
   */
  block(
    text,
    { size = 11, bold = false, color = COLOR.texto, width = CONTENT_WIDTH, lineHeight = 1.4 } = {}
  ) {
    const doc = this.doc;
    if (!fitsLatin1(text) && this.rasterize) {
      const img = this.rasterize(text, {
        sizePt: size,
        widthMm: width,
        color,
        bold,
        lineHeight,
      });
      return {
        height: img.heightMm,
        width: img.textWidthMm ?? img.widthMm,
        draw: (x, y) => doc.addImage(img.imagem, 'PNG', x, y, img.widthMm, img.heightMm),
      };
    }
    this.fonte({ size, bold, color });
    const lines = doc.splitTextToSize(toLatin1(text).replace(NON_LATIN1_GLOBAL, '?'), width);
    const stepValue = size * MM_PER_PT * lineHeight;
    return {
      height: lines.length * stepValue,
      width: Math.max(0, ...lines.map((line) => doc.getTextWidth(line))),
      draw: (x, y) => {
        this.fonte({ size, bold, color });
        lines.forEach((line, i) => doc.text(line, x, y + i * stepValue, { baseline: 'top' }));
      },
    };
  }
}

function drawHeader(esc, pkg, today) {
  const { doc } = esc;
  const language = LANGUAGES[pkg.idioma];
  const locale = pkg.idiomaInterface || 'pt-BR';

  doc.setFillColor(...COLOR.primary);
  doc.rect(0, 0, A4.width, 34, 'F');

  // O título ocupa uma única linha no cabeçalho; títulos longos são abreviados.
  const titleText = pkg.titulo.length > 48 ? `${pkg.titulo.slice(0, 47).trimEnd()}…` : pkg.titulo;
  const title = esc.block(titleText, {
    size: 20,
    bold: true,
    color: COLOR.white,
    lineHeight: 1.2,
  });
  title.draw(MARGIN, 9);

  const type = headerTypeName(pkg).toLocaleUpperCase(locale);
  const subtitle = esc.block(`${type} · ${label(language?.nome || pkg.idioma, pkg)}`, {
    size: 10,
    color: [221, 214, 254],
    width: CONTENT_WIDTH,
  });
  subtitle.draw(MARGIN, 9 + Math.min(title.height, 9) + 3);

  // Faixa de informações
  esc.y = 42;
  const amount =
    pkg.tipo === TYPES.TEXT
      ? `${countWords(pkg.texto)} ${label('palavras', pkg)}`
      : `${pkg.itens.length} ${pdfTypeName(pkg, true)}`;
  const info = [
    [label('Gerado em', pkg), pdfDate(today, pkg)],
    [label('Conteúdo', pkg), amount],
    [label('Revisar em', pkg), pkg.revisao ? pdfDate(pkg.revisao.revisarEm, pkg) : '—'],
  ];
  doc.setFillColor(...COLOR.background);
  doc.setDrawColor(...COLOR.linha);
  doc.roundedRect(MARGIN, esc.y, CONTENT_WIDTH, 15, 2.5, 2.5, 'FD');
  const columnWidth = CONTENT_WIDTH / info.length;
  info.forEach(([label, value], i) => {
    const x = MARGIN + 5 + i * columnWidth;
    esc
      .block(label.toLocaleUpperCase(locale), {
        size: 7.5,
        color: COLOR.soft,
        width: columnWidth - 8,
      })
      .draw(x, esc.y + 3.5);
    esc
      .block(value, {
        size: 10.5,
        bold: true,
        width: columnWidth - 8,
      })
      .draw(x, esc.y + 8);
  });
  esc.y += 23;
}

function itemDetails(esc, index, metadata, width, pkg) {
  const {
    contextos: contexts = [],
    significados: meanings = [],
    notas: notes = [],
    progresso: progress = [],
    repetidos: repeated = [],
  } = metadata;
  const lines = [
    contexts[index] ? `${label('Contexto', pkg)}: ${contexts[index]}` : '',
    meanings[index] ? `${label('Significado', pkg)}: ${meanings[index]}` : '',
    notes[index] ? `${label('Nota', pkg)}: ${notes[index]}` : '',
  ];
  const review = progress[index];
  if (review) {
    if (review.nivel === 'fraca') {
      lines.push(
        `${label('Revisar', pkg).toLocaleUpperCase(pkg.idiomaInterface || 'pt-BR')}: ${label('este item precisa de mais prática.', pkg)}`
      );
    }
    lines.push(
      [
        review.revisadoEm
          ? `${label('Última revisão', pkg)}: ${pdfDate(review.revisadoEm, pkg)}`
          : '',
        review.revisarEm ? `${label('Revisar em', pkg)}: ${pdfDate(review.revisarEm, pkg)}` : '',
        review.nivel
          ? `${label('Nível de dificuldade', pkg)}: ${label(review.nivel === 'fraca' ? 'Fraca' : 'Forte', pkg)}`
          : '',
      ]
        .filter(Boolean)
        .join(' · ')
    );
  }
  const blocks = lines.filter(Boolean).map((line) =>
    esc.block(line, {
      size: 9,
      bold: line.startsWith(
        label('Revisar', pkg).toLocaleUpperCase(pkg.idiomaInterface || 'pt-BR')
      ),
      color: line.startsWith(
        label('Revisar', pkg).toLocaleUpperCase(pkg.idiomaInterface || 'pt-BR')
      )
        ? COLOR.revisar
        : COLOR.soft,
      width,
      lineHeight: 1.3,
    })
  );
  // Aviso do item repetido (P5f), em texto além da cor, com link para a lição de origem.
  if (repeated[index]) {
    const notice = esc.block(repeated[index].aviso, {
      size: 9,
      bold: true,
      color: COLOR.repetida,
      width,
      lineHeight: 1.3,
    });
    blocks.push({ ...notice, link: repeated[index].origem.id });
  }
  return blocks;
}

function drawWords(esc, items, metadata = {}, pkg) {
  const hasDetails = ['contextos', 'significados', 'notas', 'progresso', 'repetidos'].some(
    (field) => metadata[field]?.some(Boolean)
  );
  if (hasDetails) {
    const { doc } = esc;
    items.forEach((item, i) => {
      const textWidth = CONTENT_WIDTH - 18;
      const word = esc.block(item, {
        size: 11.5,
        bold: true,
        color: metadata.repetidos?.[i] ? COLOR.repetida : COLOR.texto,
        width: textWidth,
        lineHeight: 1.25,
      });
      const details = itemDetails(esc, i, metadata, textWidth, pkg);
      const detailsHeight = details.reduce((height, block) => height + block.height + 1, 0);
      const height = word.height + detailsHeight + 5;
      const review = metadata.progresso?.[i]?.nivel === 'fraca';
      esc.ensureSpace(height);
      esc.markItem(i);
      doc.setFillColor(...(review ? COLOR.reviewBackground : COLOR.background));
      doc.roundedRect(MARGIN, esc.y - 1, CONTENT_WIDTH, height, 2, 2, 'F');
      esc.fonte({ size: 9, bold: true, color: COLOR.primary });
      doc.text(`${i + 1}.`, MARGIN + 7, esc.y + 0.4, { baseline: 'top' });
      word.draw(MARGIN + 12, esc.y);
      esc.drawDetails(details, MARGIN + 12, esc.y + word.height + 1.5);
      esc.y += height + 1.5;
    });
    return;
  }

  const { doc } = esc;
  const columns = 3;
  const columnWidth = CONTENT_WIDTH / columns;
  const textWidth = columnWidth - 12;
  let i = 0;
  while (i < items.length) {
    const line = items.slice(i, i + columns).map((item, k) => ({
      number: i + k + 1,
      block: esc.block(item, { size: 11.5, width: textWidth, lineHeight: 1.25 }),
    }));
    const height = Math.max(...line.map((c) => c.block.height)) + 3.2;
    esc.ensureSpace(height);
    line.forEach((cell) => esc.markItem(cell.number - 1));
    if ((i / columns) % 2 === 0) {
      doc.setFillColor(...COLOR.background);
      doc.rect(MARGIN, esc.y - 1.2, CONTENT_WIDTH, height, 'F');
    }
    line.forEach((cell, k) => {
      const x = MARGIN + k * columnWidth + 2;
      esc.fonte({ size: 9, bold: true, color: COLOR.primary });
      doc.text(`${cell.number}.`, x + 7, esc.y + 0.4, { baseline: 'top', align: 'right' });
      cell.block.draw(x + 9, esc.y);
    });
    esc.y += height;
    i += columns;
  }
}

function drawSentences(esc, items, metadata = {}, pkg) {
  const { doc } = esc;
  items.forEach((item, i) => {
    const block = esc.block(item, {
      size: 12,
      color: metadata.repetidos?.[i] ? COLOR.repetida : COLOR.texto,
      width: CONTENT_WIDTH - 12,
      lineHeight: 1.4,
    });
    const details = itemDetails(esc, i, metadata, CONTENT_WIDTH - 12, pkg);
    const detailsHeight = details.reduce((height, detail) => height + detail.height + 1, 0);
    const height = block.height + detailsHeight + 5;
    const review = metadata.progresso?.[i]?.nivel === 'fraca';
    esc.ensureSpace(height);
    esc.markItem(i);
    doc.setFillColor(...(review ? COLOR.reviewBackground : COLOR.primaryLight));
    doc.circle(MARGIN + 3.6, esc.y + 2.4, 3.6, 'F');
    esc.fonte({ size: 8.5, bold: true, color: review ? COLOR.revisar : COLOR.primary });
    doc.text(review ? '!' : String(i + 1), MARGIN + 3.6, esc.y + 2.4, {
      baseline: 'middle',
      align: 'center',
    });
    block.draw(MARGIN + 11, esc.y);
    esc.drawDetails(details, MARGIN + 11, esc.y + block.height + 1.5);
    esc.y += height;
    if (i < items.length - 1) {
      doc.setDrawColor(...COLOR.linha);
      doc.line(MARGIN + 11, esc.y - 2.5, MARGIN + CONTENT_WIDTH, esc.y - 2.5);
    }
  });
}

function drawMarkedText(esc, text, language, textMarks, pkg) {
  const original = String(text).replace(/\r\n?/g, '\n');
  const passages = splitForReading(original, { idioma: language });
  const marks = new Set(textMarks);
  let passageIndex = 0;
  let paragraphStart = 0;
  // Posição do parágrafo entre as linhas com conteúdo (`textParagraphs`), para o mapa.
  let ordinal = -1;

  for (const [i, paragraph] of original.split('\n').entries()) {
    const paragraphEnd = paragraphStart + paragraph.length;
    if (!paragraph.trim()) {
      esc.y += 3;
      paragraphStart = paragraphEnd + 1;
      continue;
    }
    ordinal++;

    while (passageIndex < passages.length && passages[passageIndex].inicio < paragraphStart) {
      passageIndex++;
    }
    const parts = [];
    while (passageIndex < passages.length && passages[passageIndex].inicio < paragraphEnd) {
      parts.push({ ...passages[passageIndex], indice: passageIndex });
      passageIndex++;
    }
    const hasReview = parts.some((part) => marks.has(part.indice));

    if (i > 0 && looksLikeTitle(paragraph) && !hasReview) {
      const title = esc.block(paragraph, { size: 13, bold: true, color: COLOR.primary });
      esc.y += 2;
      esc.ensureSpace(title.height + 12);
      esc.markItem(ordinal);
      title.draw(MARGIN, esc.y);
      esc.y += title.height + 2;
      paragraphStart = paragraphEnd + 1;
      continue;
    }

    if (!hasReview) {
      const block = esc.block(paragraph, { size: 11.5, lineHeight: 1.55 });
      if (block.height <= esc.limit - MARGIN) {
        esc.ensureSpace(block.height);
        esc.markItem(ordinal);
        block.draw(MARGIN, esc.y);
        esc.y += block.height + 2.5;
      } else {
        for (const sentence of parts) {
          const part = esc.block(original.slice(sentence.inicio, sentence.fim), {
            size: 11.5,
            lineHeight: 1.55,
          });
          esc.ensureSpace(part.height);
          esc.markItem(ordinal);
          part.draw(MARGIN, esc.y);
          esc.y += part.height;
        }
        esc.y += 2.5;
      }
      paragraphStart = paragraphEnd + 1;
      continue;
    }

    for (const part of parts) {
      const passageText = original.slice(part.inicio, part.fim);
      const block = esc.block(passageText, { size: 11.5, lineHeight: 1.55 });
      if (marks.has(part.indice)) {
        const height = block.height + 9;
        esc.ensureSpace(height);
        esc.markItem(ordinal);
        esc.doc.setFillColor(...COLOR.reviewBackground);
        esc.doc.roundedRect(MARGIN, esc.y - 1, CONTENT_WIDTH, height, 2, 2, 'F');
        const review = esc.block(
          label('Revisar', pkg).toLocaleUpperCase(pkg.idiomaInterface || 'pt-BR'),
          { size: 8, bold: true, color: COLOR.revisar }
        );
        review.draw(MARGIN + 4, esc.y + 1);
        block.draw(MARGIN + 4, esc.y + 4);
        esc.y += height + 2.5;
      } else {
        esc.ensureSpace(block.height);
        esc.markItem(ordinal);
        block.draw(MARGIN, esc.y);
        esc.y += block.height + 1;
      }
    }
    esc.y += 1.5;
    paragraphStart = paragraphEnd + 1;
  }
}

function drawText(
  esc,
  text,
  { idioma: language, marcacoesTexto: textMarks = [], pacote: pkg } = {}
) {
  if (textMarks.length) {
    drawMarkedText(esc, text, language, textMarks, pkg);
    return;
  }
  const paragraphs = String(text).replace(/\r/g, '').split(/\n/);
  // Posição do parágrafo entre as linhas com conteúdo (`textParagraphs`), para o mapa.
  let ordinal = -1;
  for (const [i, paragraph] of paragraphs.entries()) {
    if (!paragraph.trim()) {
      esc.y += 3;
      continue;
    }
    ordinal++;
    // Títulos de seção (textos longos são divididos em seções) em destaque.
    if (i > 0 && looksLikeTitle(paragraph)) {
      const title = esc.block(paragraph, { size: 13, bold: true, color: COLOR.primary });
      esc.y += 2;
      esc.ensureSpace(title.height + 12); // não deixa o título sozinho no fim da página
      esc.markItem(ordinal);
      title.draw(MARGIN, esc.y);
      esc.y += title.height + 2;
      continue;
    }
    // Parágrafos longos são divididos linha a linha para quebrar páginas corretamente.
    const block = esc.block(paragraph, { size: 11.5, lineHeight: 1.55 });
    if (block.height <= esc.limit - MARGIN) {
      esc.ensureSpace(block.height);
      esc.markItem(ordinal);
      block.draw(MARGIN, esc.y);
      esc.y += block.height + 2.5;
      continue;
    }
    const sentences = paragraph.match(/[^.!?。！？]+[.!?。！？]*\s*/gu) || [paragraph];
    for (const sentence of sentences) {
      const part = esc.block(sentence, { size: 11.5, lineHeight: 1.55 });
      esc.ensureSpace(part.height);
      esc.markItem(ordinal);
      part.draw(MARGIN, esc.y);
      esc.y += part.height;
    }
    esc.y += 2.5;
  }
}

function drawAlignedText(esc, pkg) {
  const passages = splitForReading(pkg.texto, {
    idioma: pkg.idiomaOrigem || pkg.idioma,
  });
  const columnWidth = (CONTENT_WIDTH - 8) / 2;
  const marks = new Set(pkg.marcacoesTexto || []);
  const paragraphOf = passageParagraphs(pkg.texto, passages);

  passages.forEach((passage, index) => {
    const original = pkg.texto.slice(passage.inicio, passage.fim);
    const translation = pkg.traducaoAlinhada[index];
    const originalBlock = esc.block(original, {
      size: 10.5,
      width: columnWidth,
      lineHeight: 1.4,
    });
    const translationBlock = esc.block(translation, {
      size: 10.5,
      width: columnWidth,
      lineHeight: 1.4,
    });
    const height = Math.max(originalBlock.height, translationBlock.height) + 10;
    esc.ensureSpace(height + 2);
    esc.markItem(paragraphOf[index]);

    if (marks.has(index)) {
      esc.doc.setFillColor(...COLOR.reviewBackground);
      esc.doc.roundedRect(MARGIN, esc.y - 1, CONTENT_WIDTH, height + 1, 2, 2, 'F');
      esc
        .block(label('Revisar', pkg).toLocaleUpperCase(pkg.idiomaInterface || 'pt-BR'), {
          size: 7.5,
          bold: true,
          color: COLOR.revisar,
        })
        .draw(MARGIN + 3, esc.y);
    }

    esc.fonte({ size: 8, bold: true, color: COLOR.soft });
    esc
      .block(label('Original', pkg), { size: 8, bold: true, color: COLOR.soft })
      .draw(MARGIN + 3, esc.y + 3);
    esc
      .block(label('Tradução', pkg), { size: 8, bold: true, color: COLOR.soft })
      .draw(MARGIN + columnWidth + 8, esc.y + 3);
    originalBlock.draw(MARGIN + 3, esc.y + 7);
    translationBlock.draw(MARGIN + columnWidth + 8, esc.y + 7);
    esc.y += height + 2;
  });
}

/**
 * Tradução no fim do arquivo, numa página própria, para revisar
 * rápido. Listas usam a mesma numeração do original; textos, os mesmos parágrafos.
 */
function drawTranslation(esc, pkg) {
  esc.newPage();
  esc.markSection('traducao');
  const targetCode = pkg.idiomaDestino || 'pt-BR';
  const targetLanguage = label(LANGUAGES[targetCode]?.nome || targetCode, pkg);
  const title = esc.block(`${label('Tradução', pkg)} (${targetLanguage})`, {
    size: 16,
    bold: true,
    color: COLOR.primary,
  });
  title.draw(MARGIN, esc.y);
  esc.y += title.height + 2;
  const description =
    pkg.tipo === TYPES.TEXT
      ? label('Os parágrafos e títulos estão na mesma ordem do texto original.', pkg)
      : label('Os números seguem a mesma ordem da lista original.', pkg);
  const descriptionBlock = esc.block(description, {
    size: 9.5,
    color: COLOR.soft,
  });
  descriptionBlock.draw(MARGIN, esc.y);
  esc.y += descriptionBlock.height + 2;
  esc.doc.setDrawColor(...COLOR.linha);
  esc.doc.line(MARGIN, esc.y, MARGIN + CONTENT_WIDTH, esc.y);
  esc.y += 6;
  if (pkg.tipo === TYPES.WORDS) drawWords(esc, pkg.traducao, {}, pkg);
  else if (pkg.tipo === TYPES.SENTENCES) drawSentences(esc, pkg.traducao, {}, pkg);
  else drawText(esc, pkg.traducao, { idioma: pkg.idiomaDestino, pacote: pkg });
}

function drawReviewCaption(esc, pkg) {
  const text = `${label('Revisar', pkg).toLocaleUpperCase(pkg.idiomaInterface || 'pt-BR')}: ${label('itens destacados precisam de atenção na próxima revisão.', pkg)}`;
  const block = esc.block(text, {
    size: 8.5,
    bold: true,
    color: COLOR.revisar,
    width: CONTENT_WIDTH - 8,
  });
  const height = Math.max(8, block.height + 4);
  esc.ensureSpace(height);
  esc.doc.setFillColor(...COLOR.reviewBackground);
  esc.doc.roundedRect(MARGIN, esc.y, CONTENT_WIDTH, height, 2, 2, 'F');
  block.draw(MARGIN + 4, esc.y + 2);
  esc.y += height + 3;
}

function drawFavorites(esc, pkg) {
  const favorites = pkg.itens.flatMap((item, index) => (pkg.favoritos?.[index] ? [item] : []));
  if (!favorites.length) return;

  esc.newPage();
  esc.markSection('favoritos');
  const title = esc.block(label('Minhas palavras importantes', pkg), {
    size: 16,
    bold: true,
    color: COLOR.primary,
  });
  title.draw(MARGIN, esc.y);
  esc.y += title.height + 4;
  favorites.forEach((item, index) => {
    const block = esc.block(item, { size: 11.5, bold: true, width: CONTENT_WIDTH - 12 });
    esc.ensureSpace(block.height + 5);
    esc.doc.setFillColor(...COLOR.primaryLight);
    esc.doc.roundedRect(MARGIN, esc.y - 1, CONTENT_WIDTH, block.height + 4, 2, 2, 'F');
    esc.fonte({ size: 9, bold: true, color: COLOR.primary });
    esc.doc.text(`${index + 1}.`, MARGIN + 4, esc.y, { baseline: 'top' });
    block.draw(MARGIN + 12, esc.y);
    esc.y += block.height + 5;
  });
}

/** Atribuição da fonte (exigida, por exemplo, pela licença CC BY-SA da Wikipédia). */
function drawSource(esc, source, pkg) {
  const parts = [`${label('Fonte', pkg)}: ${source.nome || ''}`.trim()];
  if (source.titulo) parts.push(`"${source.titulo}"`);
  if (source.licenca) parts.push(`${label('Licença', pkg)} ${source.licenca}`);
  const block = esc.block(`${parts.join(' — ')}${source.url ? `\n${source.url}` : ''}`, {
    size: 8.5,
    color: COLOR.soft,
    lineHeight: 1.35,
  });
  esc.y += 3;
  esc.ensureSpace(block.height);
  block.draw(MARGIN, esc.y);
  if (source.url) {
    esc.doc.link(MARGIN, esc.y, CONTENT_WIDTH, block.height, { url: source.url });
  }
  esc.y += block.height;
}

function drawReviewTip(esc, pkg) {
  const { doc } = esc;
  const tip = reopenTip(pkg, 'PDF');
  const title = esc.block(label(tip.titulo, pkg), {
    size: 9.5,
    bold: true,
    color: COLOR.primary,
    width: CONTENT_WIDTH - 10,
  });
  const instruction = esc.block(label(tip.texto, pkg), {
    size: 9,
    color: COLOR.texto,
    width: CONTENT_WIDTH - 10,
  });
  const height = Math.max(16, title.height + instruction.height + 7);
  esc.y += 4;
  esc.ensureSpace(height);
  doc.setFillColor(...COLOR.primaryLight);
  doc.roundedRect(MARGIN, esc.y, CONTENT_WIDTH, height, 2.5, 2.5, 'F');
  title.draw(MARGIN + 5, esc.y + 2.5);
  instruction.draw(MARGIN + 5, esc.y + title.height + 3.5);
  esc.y += height;
}

function drawStudyChecklist(esc, pkg) {
  const { doc } = esc;
  const items = [
    'Estudei',
    'Compreendi sem consultar',
    'Lembrei sem consultar',
    'Preciso revisar novamente',
  ];
  const title = label('Checklist da revisão — marque durante o estudo', pkg);
  const note = label('As marcações manuais não atualizam os metadados do arquivo.', pkg);
  const height = 25;
  const columnWidth = CONTENT_WIDTH / 2;
  esc.ensureSpace(height);
  doc.setFillColor(...COLOR.background);
  doc.roundedRect(MARGIN, esc.y, CONTENT_WIDTH, height, 2.5, 2.5, 'F');
  esc
    .block(title, { size: 9, bold: true, color: COLOR.primary, width: CONTENT_WIDTH - 8 })
    .draw(MARGIN + 4, esc.y + 2);
  items.forEach((item, index) => {
    const column = index % 2;
    const line = Math.floor(index / 2);
    const x = MARGIN + 4 + column * columnWidth;
    const y = esc.y + 8 + line * 5;
    doc.setDrawColor(...COLOR.soft);
    doc.rect(x, y, 3, 3);
    esc.block(label(item, pkg), { size: 8.5, width: columnWidth - 12 }).draw(x + 5, y - 0.2);
  });
  esc
    .block(note, { size: 7.5, color: COLOR.soft, width: CONTENT_WIDTH - 8 })
    .draw(MARGIN + 4, esc.y + 20);
  esc.y += height + 3;
}

export function drawFooters(esc, today, pkg) {
  const { doc } = esc;
  const total = doc.getNumberOfPages();
  for (let page = 1; page <= total; page++) {
    doc.setPage(page);
    const y = A4.height - MARGIN + 4;
    doc.setDrawColor(...COLOR.linha);
    doc.line(MARGIN, y - 4, A4.width - MARGIN, y - 4);
    esc
      .block(`${APP.nome} · ${pdfDate(today, pkg)}`, {
        size: 8,
        color: COLOR.soft,
        width: 100,
      })
      .draw(MARGIN, y);
    esc
      .block(label(`Página ${page} de ${total}`, pkg), {
        size: 8,
        color: COLOR.soft,
        width: 50,
      })
      .draw(A4.width - MARGIN - 50, y);
  }
}

/**
 * Desenha o conteúdo de um pacote (legenda de revisão, itens ou texto, favoritos e fonte),
 * sem cabeçalho, checklist nem tradução. Reaproveitado pelo PDF do Caderno.
 */
export function drawMaterial(esc, pkg) {
  const metadata = {
    contextos: pkg.contextos || [],
    significados: pkg.significados || [],
    notas: pkg.notas || [],
    progresso: pkg.progresso || [],
    // Só no Caderno (P5f): o aviso de cada item repetido, montado em `buildNotebookContent`.
    repetidos: pkg.repetidos || [],
  };
  const hasReview =
    metadata.progresso.some((item) => item?.nivel === 'fraca') ||
    (pkg.marcacoesTexto?.length || 0) > 0;
  if (hasReview) drawReviewCaption(esc, pkg);
  if (pkg.tipo === TYPES.WORDS) drawWords(esc, pkg.itens, metadata, pkg);
  else if (pkg.tipo === TYPES.SENTENCES) drawSentences(esc, pkg.itens, metadata, pkg);
  else if (pkg.traducaoAlinhada?.length) drawAlignedText(esc, pkg);
  else {
    drawText(esc, pkg.texto, {
      idioma: pkg.idiomaOrigem || pkg.idioma,
      marcacoesTexto: pkg.marcacoesTexto || [],
      pacote: pkg,
    });
  }
  if (pkg.tipo !== TYPES.TEXT && pkg.incluirFavoritos) drawFavorites(esc, pkg);
  if (pkg.fonte) drawSource(esc, pkg.fonte, pkg);
}

/** Desenha a tradução, quando o pacote tem uma. */
export function drawTranslationIfAny(esc, pkg) {
  if (pkg.traducao?.length) drawTranslation(esc, pkg);
}

/**
 * Gera o documento PDF de um pacote.
 * @param {object} pkg pacote validado (ver format.js)
 * @param {object} [options]
 * @param {Function} [options.jsPDF] construtor do jsPDF (injetável para testes)
 * @param {Function|null} [options.rasterizar] renderizador de texto em imagem
 * @param {Date} [options.hoje]
 */
export function generatePdfDocument(
  pkg,
  { jsPDF, rasterize = createRasterizer(), hoje: today = new Date() } = {}
) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
  const esc = new Writer(doc, rasterize);

  drawHeader(esc, pkg, today);
  drawContentFields(esc, pkg);
  drawMaterial(esc, pkg);
  // O checklist é do estudo: o conteúdo avulso (Diário, Receita…) não entra em revisão.
  if (!pkg.tipoConteudo) drawStudyChecklist(esc, pkg);
  drawReviewTip(esc, pkg);
  drawTranslationIfAny(esc, pkg);
  drawFooters(esc, today, pkg);

  doc.setProperties({
    title: toLatin1(pkg.titulo),
    subject: `${APP.nome} - ${headerTypeName(pkg)}`,
    author: APP.nome,
    creator: `${APP.nome} ${APP.versao}`,
    keywords: encodePackage(pkg),
  });
  return doc;
}

/**
 * Gera e baixa o PDF. Retorna o nome do arquivo.
 * @param {object} pkg
 * @param {object} [options]
 * @param {string} [options.nomeArquivo] nome a usar (ex.: o mesmo do MP3 no kit de estudo)
 */
export async function exportPdf(pkg, { fileName } = {}) {
  const jsPDF = await getJsPdf();
  const today = new Date();
  const doc = generatePdfDocument(pkg, { jsPDF, hoje: today });
  const name = fileName || pdfFileName(pkg, today);
  doc.save(name);
  return name;
}
