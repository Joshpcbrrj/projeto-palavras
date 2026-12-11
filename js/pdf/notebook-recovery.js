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
  readLessonTag,
  readOutOfStudy,
  readReviewMode,
  readSource,
  buildRecoveredNotebook,
  normalize,
  recoveryLabels,
  labeledValue,
} from '../study/notebook-recovery.js';
import { getPdfJs } from './libs.js';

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
    const { items } = await page.getTextContent();
    pages.push({
      number,
      width: x1 - x0,
      height: y1 - y0,
      itens: items
        .filter((item) => typeof item.str === 'string' && item.str.trim())
        .map((item) => ({
          str: item.str,
          x: item.transform[4] - x0,
          y: y1 - item.transform[5],
          size: Math.hypot(item.transform[2], item.transform[3]) || item.height,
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
  const items = page.itens.map((item) => ({
    ...item,
    x: mm(item.x - offset),
    y: mm(item.y),
    size: item.size / scale,
  }));
  return {
    number: page.number,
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
    imagemCapa: null,
    licoes: [],
    losses: [{ texto: LOSSES.pdfCover }, { texto: LOSSES.pdfSignals }],
  };

  let current = null;
  let section = 'capa';
  const toc = [];
  const close = () => {
    if (current) extracted.licoes.push(readLesson(current.etiqueta, current.lines, r));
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
    if (first === r.painel) section = 'painel';
    else if (first.toUpperCase() === r.calendario.toUpperCase()) section = 'calendario';
    else if (first === r.sumario) section = 'sumario';
    if (section === 'licao' && current) {
      current.lines.push(...lines);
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
        }
      }
    }
  }
  close();
  extracted.outOfStudy = readOutOfStudy(toc, r);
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
