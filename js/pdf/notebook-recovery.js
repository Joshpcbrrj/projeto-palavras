/**
 * Refazer o JSON a partir do PDF do Caderno (Prompt 11, P10b, Decisão 11).
 *
 * Lê o texto das páginas com o pdf.js, com a posição e o tamanho de cada trecho, e usa o
 * desenho conhecido do gerador (`js/pdf/notebook.js` e `js/pdf/exporter.js`) e os rótulos de
 * cada idioma da interface para reconhecer a capa, o painel, o calendário e cada lição.
 *
 * Limites (Decisão 11): só se recupera o que foi escrito como texto. O que o gerador desenhou
 * como imagem (texto fora do Latin-1) se perde. Com a interface em japonês, chinês ou russo,
 * os rótulos saem como imagem e a recuperação pelo PDF não é oferecida. Com a interface em
 * alfabeto latino, as lições de material em japonês, coreano, chinês ou russo perdem o
 * conteúdo. PDF sem texto (escaneado ou só imagem) é recusado. Sem OCR.
 *
 * As posições são calibradas pela etiqueta "LIÇÃO N · MODO" (tamanho 9, na margem de 18 mm),
 * então um PDF passado por "imprimir como PDF", com outra escala ou margem, continua legível.
 */

import { APP, UI_LANGUAGES, TYPES } from '../config.js';
import { isoDate, parseDate, addDays } from '../core/utils.js';
import { STUDY_MARK } from '../study/notebook-content.js';
import { readVisibleIdentification } from '../study/notebook-copy.js';
import {
  RecoveryError,
  UI_LANGUAGES_WITHOUT_PDF_RECOVERY,
  LOSSES,
  detectUiLanguage,
  baseLanguageByName,
  languageByName,
  parseLocalDate,
  readItemDetails,
  readHiddenNotes,
  readContentTitle,
  readContentType,
  readLessonTag,
  readLessonExtra,
  applyLessonExtra,
  readNotebookType,
  readNoteMeta,
  readNoteTag,
  readOutOfStudy,
  readReviewMode,
  readSource,
  buildRecoveredNotebook,
  normalize,
  recoveryLabels,
  labeledValue,
  splitNoteLink,
} from '../study/notebook-recovery.js';
import { CONTENT_WIDTH, TYPE_LINE_SIZE } from './exporter.js';
import { getPdfJs } from './libs.js';
import { NOTE_LIST, NOTE_MARKS, NOTE_SIZES } from './notes.js';

const MM_PER_PT = 25.4 / 72;
const MARGIN = 18;
/** Tamanhos (pt) e posições (mm) do gerador, usados para reconhecer cada papel do texto. */
const SIZE = {
  etiqueta: 9,
  palavra: 11.5,
  detail: 9,
  number: 9,
  frase: 12,
  sentenceNumber: 8.5,
  texto: 11.5,
  textTitle: 13,
  revisar: 8,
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
const near = (a, b, tolerance = 0.45) => Math.abs(a - b) <= tolerance;
/** Limite das colunas da grade de palavras sem detalhes (três colunas de 58 mm). */
const column = (x) => (x < MARGIN + 56 ? 0 : x < MARGIN + 114 ? 1 : 2);

/** Itens de texto de todas as páginas, com posição em unidades do PDF. */
async function pdfItems(pdf) {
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
function pageLines(items, tolerance) {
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

/**
 * Calibração: a etiqueta da primeira lição tem tamanho 9 e começa na margem de 18 mm. Daí
 * saem a escala (unidades do PDF por pt) e o deslocamento horizontal. Sem etiqueta, vale a
 * página A4 sem deslocamento.
 */
function calibrate(pages, labels) {
  for (const page of pages) {
    for (const line of pageLines(page.itens, 2)) {
      if (readLessonTag(line.texto, labels)) {
        const scale = line.size / SIZE.etiqueta;
        return { scale, offset: line.x - (MARGIN / MM_PER_PT) * scale };
      }
    }
  }
  return { scale: pages[0].width / 595.28, offset: 0 };
}

/** Converte as linhas para mm e pt do gerador. */
function normalizePage(page, { scale, offset }) {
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
function withoutFooter(page) {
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

/** Junta linhas quebradas pelo PDF num só texto. */
const join = (lines) => normalize(lines.map((l) => l.texto).join(' '));

/** Consome as linhas de um texto conhecido que o PDF quebrou (legenda, descrição). */
function consumeText(lines, index, target) {
  let accumulated = '';
  let i = index;
  while (i < lines.length) {
    const next = normalize(`${accumulated} ${lines[i].texto}`);
    if (!target.startsWith(next)) break;
    accumulated = next;
    i++;
    if (accumulated === target) return i;
  }
  return index;
}

/** Itens de uma lista com âncora (número) e linhas de texto e de detalhe abaixo dela. */
function anchoredItems(lines, { isAnchor, isText, isDetail }) {
  const items = [];
  for (const line of lines) {
    const anchor = line.itens.find(isAnchor);
    if (anchor) {
      const rest = line.itens.filter((i) => i !== anchor);
      items.push({ anchor: anchor.str.trim(), texto: [], details: [] });
      if (rest.length) {
        const part = {
          ...line,
          itens: rest,
          x: rest[0].x,
          size: Math.max(...rest.map((i) => i.size)),
          texto: normalize(rest.map((i) => i.str).join(' ')),
        };
        if (isText(part)) items.at(-1).texto.push(part);
        else if (isDetail(part)) items.at(-1).details.push(part);
      }
      continue;
    }
    const current = items.at(-1);
    if (!current) continue;
    if (isText(line)) current.texto.push(line);
    else if (isDetail(line)) current.details.push(line);
  }
  return items;
}

/** Grade de palavras sem detalhes: três colunas, cada célula com o número e a palavra. */
function gridItems(lines) {
  const cells = [];
  const openColumns = [null, null, null];
  for (const line of lines) {
    for (const item of line.itens) {
      const col = column(item.x);
      if (/^\d+\.$/.test(item.str.trim()) && near(item.size, SIZE.number)) {
        const cell = { number: Number(item.str.trim().slice(0, -1)), parts: [] };
        cells.push(cell);
        openColumns[col] = cell;
      } else if (openColumns[col] && near(item.size, SIZE.palavra)) {
        openColumns[col].parts.push(item.str);
      }
    }
  }
  return cells.sort((a, b) => a.number - b.number).map((cell) => normalize(cell.parts.join(' ')));
}

/** Há células da grade nas colunas 2 e 3 (palavras sem detalhes). */
const isGrid = (lines) =>
  lines.some((line) =>
    line.itens.some(
      (item) =>
        column(item.x) > 0 && /^\d+\.$/.test(item.str.trim()) && near(item.size, SIZE.number)
    )
  );

/** Lista de palavras: grade ou itens com detalhes. */
function readWords(lines, r) {
  if (isGrid(lines)) return gridItems(lines).map((text) => ({ texto: text, details: [] }));
  return anchoredItems(lines, {
    isAnchor: (i) => /^\d+\.$/.test(i.str.trim()) && near(i.size, SIZE.number) && i.x < MARGIN + 10,
    isText: (l) => near(l.size, SIZE.palavra) && l.x > MARGIN + 9,
    isDetail: (l) => near(l.size, SIZE.detail) && l.x > MARGIN + 9,
  }).map((item) => ({
    texto: join(item.texto),
    details: item.details.map((l) => l.texto),
    readDetails: () =>
      readItemDetails(
        item.details.map((l) => l.texto),
        r
      ),
  }));
}

/** Lista de frases: o número no círculo ("!" quando marcada "Revisar"), a frase e os detalhes. */
function readSentences(lines) {
  return anchoredItems(lines, {
    isAnchor: (i) =>
      /^(\d+|!)$/.test(i.str.trim()) && near(i.size, SIZE.sentenceNumber) && i.x < MARGIN + 7,
    isText: (l) => near(l.size, SIZE.frase) && l.x > MARGIN + 8,
    isDetail: (l) => near(l.size, SIZE.detail) && l.x > MARGIN + 8,
  }).map((item) => ({ texto: join(item.texto), details: item.details.map((l) => l.texto) }));
}

/**
 * Blocos de um texto: parágrafos (separados por um espaço vertical maior que o de uma
 * linha), títulos de seção e trechos marcados "Revisar" (recuados, com a etiqueta acima).
 */
function readTextBlocks(lines, r) {
  const stepValue = SIZE.texto * MM_PER_PT * 1.55;
  const blocks = [];
  let previous = null;
  let review = false;
  for (const line of lines) {
    if (line.texto.toUpperCase() === r.revisar && near(line.size, SIZE.revisar, 0.6)) {
      review = true;
      previous = null;
      continue;
    }
    const title = near(line.size, SIZE.textTitle);
    const body = near(line.size, SIZE.texto);
    if (!title && !body) continue;
    const indented = line.x > MARGIN + 2.5;
    const continues =
      previous &&
      !title &&
      !previous.titulo &&
      previous.page === line.page &&
      previous.indented === indented &&
      line.y - previous.y <= stepValue * 1.2;
    if (continues) {
      blocks.at(-1).texto = `${blocks.at(-1).texto} ${line.texto}`;
    } else {
      blocks.push({ texto: line.texto, revisar: review && indented && !title });
      if (!indented) review = false;
    }
    previous = { y: line.y, page: line.page, indented, titulo: title };
  }
  return blocks;
}

/** Texto lado a lado: pares "Original" e "Tradução", com o destaque "Revisar". */
function readAligned(lines, r) {
  const middle = MARGIN + 88;
  const pairs = [];
  let current = null;
  let review = false;
  for (const line of lines) {
    const labels = line.itens.map((i) => normalize(i.str));
    if (labels.includes(r.original) && near(line.size, SIZE.pairLabel, 0.6)) {
      current = { original: [], traducao: [], revisar: review };
      pairs.push(current);
      review = false;
      continue;
    }
    if (line.texto.toUpperCase() === r.revisar) {
      review = true;
      continue;
    }
    if (!current || !near(line.size, SIZE.aligned)) continue;
    for (const item of line.itens)
      (item.x < middle ? current.original : current.traducao).push(item.str);
  }
  return pairs.map((pair) => ({
    original: normalize(pair.original.join(' ')),
    traducao: normalize(pair.traducao.join(' ')),
    revisar: pair.revisar,
  }));
}

/** Há pares "Original" e "Tradução" (texto lado a lado). */
const isAligned = (lines, r) =>
  lines.some(
    (l) => near(l.size, SIZE.pairLabel, 0.6) && l.itens.some((i) => normalize(i.str) === r.original)
  );

/** Cabeçalho da lição: título e a faixa "Criado em · Revisar em · Etapa · Intervalo". */
function readHeader(lines, r, lesson) {
  let i = 1;
  const title = [];
  while (i < lines.length && near(lines[i].size, 18, 0.8)) title.push(lines[i++]);
  lesson.titulo = join(title);
  // Etiqueta nova (Decisão 81c): "Título: …" e, logo abaixo, "Tipo: …", que dá o modo do corpo.
  if (lesson.novo) {
    lesson.titulo = readContentTitle(lesson.titulo, r);
    const type =
      lines[i] && near(lines[i].size, TYPE_LINE_SIZE, 0.6)
        ? readContentType(lines[i].texto, r)
        : null;
    if (type) {
      Object.assign(lesson, type);
      i++;
    }
  }
  const labels = lines[i] && near(lines[i].size, SIZE.infoLabel, 0.6) ? lines[i++] : null;
  const values = lines[i] && near(lines[i].size, SIZE.infoValue, 0.6) ? lines[i++] : null;
  if (labels && values) {
    const byColumn = (line) => {
      const columns = ['', '', '', ''];
      for (const item of line.itens) {
        const col = Math.min(3, Math.max(0, Math.floor((item.x - MARGIN) / 43.5)));
        columns[col] = normalize(`${columns[col]} ${item.str}`);
      }
      return columns;
    };
    const names = byColumn(labels).map((n) => n.toUpperCase());
    const content = byColumn(values);
    names.forEach((name, col) => {
      if (name === r.campos.criadoEm.toUpperCase())
        lesson.dataCriacao = parseLocalDate(content[col], r.idioma);
      else if (name === r.campos.revisarEm.toUpperCase())
        lesson.dataRevisao = parseLocalDate(content[col], r.idioma);
      else if (name === r.campos.etapa.toUpperCase()) lesson.etapa = content[col];
    });
  }
  // Variante da lição, logo abaixo da faixa: "Idioma: Inglês (Reino Unido)" (Decisão 22).
  // Os PDFs da versão 3.22 não têm essa linha: a variante vem da detecção do texto.
  const language = labeledValue(lines[i]?.texto, r.campos.idioma);
  if (language !== null) {
    lesson.idiomaOrigem = languageByName(language, r);
    i++;
  }
  return readExtras(lines, i, r, lesson);
}

/**
 * Campos do tipo da lição e etiquetas (E03), nas linhas do tamanho da linha do idioma logo
 * depois dela. Uma linha longa que o PDF quebrou continua na seguinte, sem rótulo.
 */
function readExtras(lines, start, r, lesson) {
  const raws = [];
  let i = start;
  // A legenda "Revisar" (8,5 pt) e os itens ficam fora pelo tamanho; uma linha de 9 pt sem
  // rótulo só entra como continuação de um campo ou das etiquetas.
  const isExtra = (text) => readLessonExtra(text, lesson.tipo, r) !== null;
  while (
    lines[i] &&
    near(lines[i].size, SIZE.detail, 0.3) &&
    (raws.length || isExtra(lines[i].texto))
  ) {
    const text = lines[i].texto;
    if (isExtra(text)) raws.push(text);
    else raws[raws.length - 1] += ` ${text}`;
    i++;
  }
  for (const raw of raws) applyLessonExtra(lesson, readLessonExtra(raw, lesson.tipo, r));
  return i;
}

/** Separa as linhas da lição em seções: conteúdo, favoritos, tradução e fonte. */
function lessonSections(lines, r) {
  const sections = {
    conteudo: [],
    favoritos: null,
    traducao: null,
    translationLanguage: null,
    fonte: [],
  };
  let target = sections.conteudo;
  const translationRegex = new RegExp(
    `^${r.traducao.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\((.+)\\)$`,
    'u'
  );
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (near(line.size, SIZE.pageTitle, 0.8)) {
      if (line.texto === r.favoritos) {
        target = sections.favoritos = [];
        continue;
      }
      const translation = line.texto.match(translationRegex);
      if (translation) {
        target = sections.traducao = [];
        sections.translationLanguage = languageByName(translation[1], r);
        for (const description of r.translationDescriptions) {
          const end = consumeText(lines, i + 1, description);
          if (end > i + 1) {
            i = end - 1;
            break;
          }
        }
        continue;
      }
    }
    if (near(line.size, SIZE.fonte, 0.3) && labeledValue(line.texto, r.campos.fonte) !== null) {
      sections.fonte.push(line);
      while (lines[i + 1] && near(lines[i + 1].size, SIZE.fonte, 0.3))
        sections.fonte.push(lines[++i]);
      continue;
    }
    if (line.texto.startsWith(`${r.revisar}:`)) {
      const end = consumeText(lines, i, r.caption);
      if (end > i) {
        i = end - 1;
        continue;
      }
    }
    target.push(line);
  }
  return sections;
}

/** Lê uma lição a partir das suas linhas (de uma ou mais páginas). */
function readLesson(tag, lines, r) {
  const lesson = {
    number: tag.number,
    modo: tag.modo,
    tipo: tag.tipo,
    novo: Boolean(tag.novo),
    titulo: '',
    dataCriacao: null,
    dataRevisao: null,
    etapa: '',
    idiomaOrigem: null,
    itens: null,
    blocks: [],
    aligned: [],
    favoritos: null,
    fonte: null,
    traducao: null,
    lostItems: 0,
  };
  const start = readHeader(lines, r, lesson);
  const sections = lessonSections(lines.slice(start), r);
  // Sem nenhum texto no conteúdo, ele foi desenhado como imagem; com texto que não se
  // reconhece, o arquivo foi convertido ou alterado.
  // (Os números da lista continuam como texto: só contam as linhas do tamanho do conteúdo.)
  const contentSizes = [SIZE.palavra, SIZE.frase, SIZE.textTitle, SIZE.aligned];
  const loss = sections.conteudo.some((l) => contentSizes.some((t) => near(l.size, t)))
    ? 'naoLida'
    : 'imagem';
  if (sections.fonte.length)
    lesson.fonte = readSource(
      sections.fonte.map((l) => l.texto),
      r
    );

  if (lesson.modo === TYPES.TEXT) {
    if (isAligned(sections.conteudo, r)) lesson.aligned = readAligned(sections.conteudo, r);
    else lesson.blocks = readTextBlocks(sections.conteudo, r);
    if (sections.traducao) {
      lesson.traducao = {
        idioma: sections.translationLanguage,
        blocks: readTextBlocks(sections.traducao, r),
      };
      if (!lesson.traducao.blocks.length) lesson.lostTranslation = true;
    }
    if (!lesson.blocks.length && !lesson.aligned.some((p) => p.original)) lesson.lost = loss;
    return lesson;
  }

  const read =
    lesson.modo === TYPES.WORDS
      ? readWords(sections.conteudo, r)
      : readSentences(sections.conteudo);
  lesson.itens = read
    .filter((item) => item.texto)
    .map((item) => ({ texto: item.texto, ...readItemDetails(item.details, r) }));
  lesson.lostItems = read.length - lesson.itens.length;
  if (!lesson.itens.length) lesson.lost = loss;
  if (sections.favoritos) {
    lesson.favoritos = anchoredItems(sections.favoritos, {
      isAnchor: (i) => /^\d+\.$/.test(i.str.trim()) && near(i.size, SIZE.number),
      isText: (l) => near(l.size, SIZE.palavra),
      isDetail: () => false,
    }).map((item) => join(item.texto));
  }
  if (sections.traducao) {
    const translated =
      lesson.modo === TYPES.WORDS
        ? readWords(sections.traducao, r).map((i) => i.texto)
        : readSentences(sections.traducao).map((i) => i.texto);
    // A tradução só vale item a item: com itens perdidos, não dá para alinhar.
    if (translated.length === read.length && !lesson.lostItems && translated.every(Boolean)) {
      lesson.traducao = { idioma: sections.translationLanguage, itens: translated };
    } else {
      lesson.lostTranslation = true;
    }
  }
  return lesson;
}

// --- Notas (E02) -----------------------------------------------------------------------

/** Altura de uma linha das notas, como em `js/pdf/notes.js`. */
const noteStep = (size) => size * MM_PER_PT * 1.45;
/** Largura do espaço da Helvetica (0,278 em). */
const spaceWidth = (size) => size * MM_PER_PT * 0.278;
const LIST_MARKER = /^(·|\d+\.|\[ \]|\[x\])$/;

/**
 * A linha seguinte é a continuação da anterior quebrada pelo PDF: a primeira palavra dela não
 * cabia no fim da anterior. Senão, foi uma quebra de linha da própria nota. O leitor junta
 * palavras vizinhas num trecho só, então a largura da primeira palavra é proporcional.
 */
function wraps(previous, words, right) {
  const last = previous.at(-1);
  const first = words[0];
  const text = first.str.trim();
  const word = text.split(/\s/)[0];
  const width = first.width * (word.length / text.length);
  return last.x + last.width + spaceWidth(first.size) + width > right - 0.3;
}

/**
 * Palavras de uma linha da nota → trechos de Markdown. As palavras dentro do retângulo de um
 * link interno formam o link, até o rótulo "(Lição N · título)" fechar.
 */
function noteSpans(words, r) {
  // Pedaços: cada palavra comum, ou as palavras de um link juntas; com o espaço antes e a
  // ênfase lida na marca da palavra.
  const pieces = [];
  let open = null;
  let previous = null;
  for (const word of words) {
    const space = Boolean(previous && (word.wrap || word.x - (previous.x + previous.width) >= 0.4));
    previous = word;
    const text = word.str.trim();
    const style = {
      negrito: word.marca === NOTE_MARKS.bold || word.marca === NOTE_MARKS.bolditalic,
      italico: word.marca === NOTE_MARKS.italic || word.marca === NOTE_MARKS.bolditalic,
    };
    if (word.link && open) {
      // Dentro do link, as palavras sempre vêm separadas por espaço.
      open.texto += ` ${text}`;
    } else if (word.link) {
      open = { link: true, texto: text, space, ...style };
      pieces.push(open);
    } else {
      pieces.push({ texto: text, space, ...style });
    }
    if (open && open.texto.endsWith(')') && splitNoteLink(open.texto, r)) open = null;
    if (!word.link) open = null;
  }
  const spans = [];
  const sameStyle = (a, b) => a.negrito === b.negrito && a.italico === b.italico;
  let pendingSpace = '';
  for (const piece of pieces) {
    const link = piece.link ? splitNoteLink(piece.texto, r) : null;
    let last = spans.at(-1);
    if (piece.space && last) {
      // O espaço fica no trecho comum: o texto do link não ganha espaço.
      if (!last.link) last.texto += ' ';
      else if (link) spans.push((last = { texto: ' ' }));
      else pendingSpace = ' ';
    }
    const span = {
      texto: `${pendingSpace}${link ? link.texto : piece.texto}`,
      ...(piece.negrito ? { negrito: true } : {}),
      ...(piece.italico ? { italico: true } : {}),
    };
    pendingSpace = '';
    if (link) spans.push({ ...span, link: link.link });
    else if (last && !last.link && sameStyle(last, span)) last.texto += span.texto;
    else spans.push(span);
  }
  return spans;
}

/**
 * Corpo de uma nota a partir das linhas do PDF: títulos pelo tamanho, listas pelo marcador na
 * margem, parágrafos pelo espaço entre as linhas e as quebras de linha pela largura (ver
 * `wraps`). As linhas de 9 pt são os rótulos dos links de um bloco desenhado como imagem.
 */
function readNoteBody(lines, r) {
  const blocks = [];
  // Linhas lógicas (as palavras de cada uma), viram trechos no fim.
  let previous = null;
  const textStep = noteStep(NOTE_SIZES.texto);
  const contentRight = MARGIN + CONTENT_WIDTH;
  for (const line of lines) {
    const words = line.itens.map((item) => ({ ...item, page: line.page }));
    const level = [1, 2, 3].find((n) => near(line.size, NOTE_SIZES.titulos[n], 0.3));
    const gap = previous && previous.page === line.page ? line.y - previous.y : null;
    if (level) {
      const block = blocks.at(-1);
      if (
        previous?.tipo === 'titulo' &&
        block.nivel === level &&
        gap !== null &&
        gap <= noteStep(line.size) + 0.5 &&
        wraps(block.words.at(-1), words, contentRight)
      ) {
        words[0].wrap = true;
        block.words.push(words);
      } else blocks.push({ tipo: 'titulo', nivel: level, words: [words] });
      previous = { tipo: 'titulo', page: line.page, y: line.y };
      continue;
    }
    if (!near(line.size, NOTE_SIZES.texto, 0.4)) {
      previous = null;
      continue;
    }
    const marker =
      near(words[0].x, MARGIN + NOTE_LIST.marcador, 1) && LIST_MARKER.test(words[0].str.trim())
        ? words.shift().str.trim()
        : null;
    if (marker) {
      const ordered = /^\d/.test(marker);
      const block = blocks.at(-1);
      const sameList =
        previous?.tipo === 'item' &&
        block.ordenada === ordered &&
        (gap === null || gap <= textStep + 1.4);
      const list = sameList
        ? block
        : {
            tipo: 'lista',
            ordenada: ordered,
            ...(ordered ? { inicio: Number(marker.slice(0, -1)) } : {}),
            itens: [],
          };
      if (!sameList) blocks.push(list);
      const checked = marker === '[x]' ? true : marker === '[ ]' ? false : null;
      list.itens.push({ marcado: checked, words: [words] });
      previous = { tipo: 'item', page: line.page, y: line.y };
      continue;
    }
    const block = blocks.at(-1);
    if (previous?.tipo === 'item' && words[0].x > MARGIN + NOTE_LIST.recuo - 2) {
      // Continuação de um item de lista quebrado pelo PDF.
      words[0].wrap = true;
      block.itens.at(-1).words.push(words);
      previous = { ...previous, page: line.page, y: line.y };
      continue;
    }
    const continues =
      previous?.tipo === 'paragrafo' &&
      (gap === null ? wraps(block.linhas.at(-1).at(-1), words, contentRight) : gap <= textStep + 1);
    if (!continues) blocks.push({ tipo: 'paragrafo', linhas: [[words]] });
    else if (wraps(block.linhas.at(-1).at(-1), words, contentRight)) {
      words[0].wrap = true;
      block.linhas.at(-1).push(words);
    } else block.linhas.push([words]);
    previous = { tipo: 'paragrafo', page: line.page, y: line.y };
  }
  const spans = (groups) => noteSpans(groups.flat(), r);
  return blocks.map((block) => {
    if (block.tipo === 'titulo') {
      return { tipo: 'titulo', nivel: block.nivel, trechos: spans(block.words) };
    }
    if (block.tipo === 'paragrafo') {
      return { tipo: 'paragrafo', linhas: block.linhas.map(spans) };
    }
    const { itens, ...list } = block;
    return {
      ...list,
      itens: itens.map((item) => ({ marcado: item.marcado, trechos: spans(item.words) })),
    };
  });
}

/** Etiqueta "NOTA N" (9 pt) de uma linha, ou null. */
const noteTagOf = (line, r) =>
  line && near(line.size, NOTE_SIZES.etiqueta, 0.6) ? readNoteTag(line.texto, r) : null;

/**
 * Número da nota que começa na página: a etiqueta na primeira linha ou, na primeira nota,
 * logo depois do título da seção "Notas".
 */
function noteStart(lines, r) {
  const [first, second] = lines;
  const tag = noteTagOf(first, r);
  if (tag !== null) return tag;
  return first && near(first.size, NOTE_SIZES.secao, 0.8) && first.texto === r.notas.secao
    ? noteTagOf(second, r)
    : null;
}

/** Nota a partir das suas linhas: etiqueta, título (18 pt), datas e corpo. */
function readNote(number, lines, r) {
  let i = lines.findIndex((line) => noteTagOf(line, r) === number) + 1;
  const title = [];
  while (i < lines.length && near(lines[i].size, NOTE_SIZES.titulo, 0.8)) title.push(lines[i++]);
  const meta =
    lines[i] && near(lines[i].size, NOTE_SIZES.meta, 0.4)
      ? readNoteMeta(lines[i++].texto, r)
      : readNoteMeta('', r);
  return { number, titulo: join(title), ...meta, blocos: readNoteBody(lines.slice(i), r) };
}

/** Dias de estudo marcados com "x" no calendário, pela posição de cada número na grade. */
function readCalendar(lines, r) {
  let start = null;
  for (const line of lines) {
    const period = line.texto.match(r.period);
    if (period) start = parseLocalDate(period[1], r.idioma);
  }
  if (!start) return [];
  const items = lines.flatMap((l) => l.itens);
  const numbers = items.filter(
    (i) => /^\d{1,2}$/.test(i.str.trim()) && near(i.size, SIZE.calendarDay, 0.6)
  );
  const marks = items.filter(
    (i) => i.str.trim() === STUDY_MARK && near(i.size, SIZE.calendarMark, 0.8)
  );
  const base = parseDate(start);
  // Cada "x" fica no canto inferior direito do quadrado do dia: o número mais próximo acima
  // e à esquerda é o do mesmo dia.
  return marks.flatMap((mark) => {
    const candidates = numbers.filter(
      (n) => n.x < mark.x && mark.x - n.x < 14 && n.y <= mark.y + 0.5 && mark.y - n.y < 8
    );
    const number = candidates.sort(
      (a, b) => mark.x - a.x + (mark.y - a.y) - (mark.x - b.x + (mark.y - b.y))
    )[0];
    if (!number) return [];
    const index = numbers.indexOf(number);
    const date = addDays(base, index);
    return Number(number.str) === date.getDate() ? [isoDate(date)] : [];
  });
}

/**
 * Lê o PDF do Caderno e devolve o que é visível, para `buildRecoveredNotebook`.
 * @param {object} pdf documento aberto pelo pdf.js
 * @returns {Promise<object>} estrutura extraída
 * @throws {RecoveryError}
 */
export async function extractNotebookFromPdf(pdf) {
  const raw = await pdfItems(pdf);
  if (!raw.some((p) => p.itens.length)) throw new RecoveryError('semTexto');
  const allLines = raw.flatMap((p) => pageLines(p.itens, 2).map((l) => l.texto));
  const visible = readVisibleIdentification(allLines.join('\n'));
  const latin = Object.keys(UI_LANGUAGES).filter(
    (i) => !UI_LANGUAGES_WITHOUT_PDF_RECOVERY.includes(i)
  );
  const uiLanguage = detectUiLanguage(allLines, latin);
  if (!uiLanguage) {
    // Com a identificação, mas sem nenhum rótulo latino: a interface era japonês, chinês ou
    // russo, e os rótulos saíram como imagem.
    throw new RecoveryError(visible ? 'interfaceSemTexto' : 'naoReconhecido');
  }
  if (!visible) throw new RecoveryError('naoReconhecido');
  const r = recoveryLabels(uiLanguage);
  const calibration = calibrate(raw, r);
  const pages = raw.map((p) => normalizePage(p, calibration));

  const extracted = {
    formato: 'pdf',
    idiomaInterface: uiLanguage,
    identificacao: visible.identificacao,
    titulo: '',
    idioma: null,
    criador: null,
    dataCriacao: null,
    ultimaRevisao: null,
    totalDias: 0,
    calendarDays: [],
    reviewMode: null,
    outOfStudy: null,
    tipoCaderno: null,
    imagemCapa: null,
    licoes: [],
    losses: [{ texto: LOSSES.pdfCover }, { texto: LOSSES.pdfSignals }],
  };

  let current = null;
  let section = 'capa';
  const toc = [];
  const notes = [];
  const close = () => {
    if (current?.nota) {
      notes.push({ ...readNote(current.nota, current.lines, r), imagens: current.figures });
    } else if (current) extracted.licoes.push(readLesson(current.etiqueta, current.lines, r));
    current = null;
  };
  for (const page of pages) {
    const lines = withoutFooter(page).map((l) => ({ ...l, page: page.number }));
    const first = lines[0]?.texto || '';
    const tag = readLessonTag(first, r);
    if (tag) {
      close();
      section = 'licao';
      current = { etiqueta: tag, lines: [...lines] };
      continue;
    }
    // Notas (E02): cada uma começa numa página, depois de todas as lições.
    const note = noteStart(lines, r);
    if (note !== null) {
      close();
      section = 'nota';
      current = { nota: note, lines: [...lines], figures: page.figures };
      continue;
    }
    if (first === r.painel) section = 'painel';
    else if (first.toUpperCase() === r.calendario.toUpperCase()) section = 'calendario';
    else if (first === r.sumario) section = 'sumario';
    if ((section === 'licao' || section === 'nota') && current) {
      current.lines.push(...lines);
      if (current.nota) current.figures += page.figures;
      continue;
    }
    if (section === 'calendario') extracted.calendarDays.push(...readCalendar(lines, r));
    if (section === 'sumario') toc.push(...lines.map((l) => l.texto));
    if (section === 'capa') {
      const largest = lines.filter((l) => l.size > 20);
      extracted.titulo ||= join(largest);
    }
    if (section === 'capa' || section === 'painel') {
      for (const line of lines) {
        const field = (name) => labeledValue(line.texto, r.campos[name]);
        if (field('criadoPor') !== null) extracted.criador = field('criadoPor');
        else if (field('idioma') !== null)
          extracted.idioma ||= baseLanguageByName(field('idioma'), r);
        else if (field('criadoEm') !== null) {
          extracted.dataCriacao ||=
            parseLocalDate(field('criadoEm'), uiLanguage) ||
            parseLocalDate(field('criadoEm'), uiLanguage, 'extenso');
        } else if (field('ultimaRevisaoApp') !== null) {
          extracted.ultimaRevisao = parseLocalDate(
            field('ultimaRevisaoApp'),
            uiLanguage,
            'extenso'
          );
        } else if (field('totalDias') !== null) {
          extracted.totalDias = Number(field('totalDias')) || 0;
        } else if (field('modoRevisao') !== null) {
          extracted.reviewMode ||= readReviewMode(field('modoRevisao'), r);
        } else if (field('tipo') !== null) {
          extracted.tipoCaderno ||= readNotebookType(field('tipo'), r);
        } else if (field('notas') !== null) {
          extracted.notasDesligadas = readHiddenNotes(field('notas'), r);
        }
      }
    }
  }
  close();
  extracted.outOfStudy = readOutOfStudy(toc, r);
  if (notes.length) extracted.notas = notes;
  if (!extracted.licoes.length) throw new RecoveryError('semLicoes');
  return extracted;
}

/**
 * Refaz o JSON a partir do PDF do Caderno.
 * @param {Uint8Array} bytes
 * @param {{pdfjsLib?: object, hoje?: Date, brokenCopy?: boolean, idioma?: string}} [options]
 *   ver `buildRecoveredNotebook`
 * @returns {Promise<{caderno: object, perdas: string[], resumo: object}>}
 * @throws {RecoveryError}
 */
export async function recoverNotebookFromPdf(
  bytes,
  { pdfjsLib, hoje: today = new Date(), brokenCopy = false, idioma: language } = {}
) {
  const lib = pdfjsLib || (await getPdfJs());
  let pdf;
  try {
    pdf = await lib.getDocument({ data: bytes, verbosity: 0, isEvalSupported: false }).promise;
  } catch {
    throw new RecoveryError('naoReconhecido');
  }
  try {
    return buildRecoveredNotebook(await extractNotebookFromPdf(pdf), {
      hoje: today,
      brokenCopy,
      idioma: language,
    });
  } finally {
    pdf.destroy?.();
  }
}
