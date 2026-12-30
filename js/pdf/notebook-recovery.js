/**
 * Refazer o Caderno a partir do PDF do Caderno (Prompt 11, P10b, Decisão 11).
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

import { UI_LANGUAGES, TYPES } from '../config.js';
import { isoDate, parseDate, addDays } from '../core/utils.js';
import { STUDY_MARK } from '../study/notebook-content.js';
import { readVisibleIdentification } from '../study/notebook-copy.js';
import {
  RecoveryError,
  UI_LANGUAGES_WITHOUT_PDF_RECOVERY,
  LOSSES,
  detectUiLanguage,
  recoveredLesson,
  recoveryDraft,
  readCoverField,
  languageByName,
  parseLocalDate,
  readItemDetails,
  readContentTitle,
  readContentType,
  readLessonTag,
  readLessonExtra,
  applyLessonExtra,
  readNoteMeta,
  readNoteTag,
  readOutOfStudy,
  readSource,
  buildRecoveredNotebook,
  normalize,
  recoveryLabels,
  labeledValue,
  splitNoteLink,
} from '../study/notebook-recovery.js';
import { MM_PER_PT, MARGIN, CONTENT_WIDTH, TYPE_LINE_SIZE } from './layout.js';
import { jpegStreams, readPdfCover } from './cover-recovery.js';
import { getPdfJs } from './libs.js';
import { NOTE_LIST, NOTE_MARKS, NOTE_SIZES } from './notes.js';
import {
  SIZE,
  near,
  column,
  pdfItems,
  pageLines,
  calibrate,
  normalizePage,
  tagShapedLine,
  withoutFooter,
} from './recovery-pages.js';

/** Tamanho (pt) do título na capa padrão; abaixo da imagem de capa, ele tem 24. */
const DEFAULT_COVER_TITLE = 26;

/** Seções que o gerador põe antes da primeira lição, nesta ordem. */
const FRONT_SECTIONS = ['capa', 'painel', 'calendario', 'sumario'];

/**
 * Etiqueta da lição que começa na página: a primeira linha, de 9 pt, com o título logo abaixo
 * (`tagShapedLine`). O texto da pessoa no topo de uma página de continuação não abre lição.
 */
function lessonTagOf(lines, r) {
  const line = tagShapedLine(lines);
  return line && near(line.size, SIZE.etiqueta, 0.6) ? readLessonTag(line.texto, r) : null;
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

/**
 * Separa as linhas da lição em seções: conteúdo, favoritos, tradução, fonte e a Nota do conteúdo
 * (Prompt 3, parte 2b). O título "Nota" tem o tamanho dos títulos de seção, que nenhum texto da
 * pessoa usa (o maior título de uma nota tem 15 pt); a Nota é a última parte, então tudo o que
 * vem depois dele é dela.
 */
function lessonSections(lines, r) {
  const sections = {
    conteudo: [],
    favoritos: null,
    traducao: null,
    translationLanguage: null,
    fonte: [],
    nota: null,
  };
  let target = sections.conteudo;
  const translationRegex = new RegExp(
    `^${r.traducao.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\((.+)\\)$`,
    'u'
  );
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (near(line.size, SIZE.pageTitle, 0.8)) {
      if (line.texto === r.campos.nota) {
        sections.nota = lines.slice(i + 1);
        break;
      }
      if (line.texto === r.favoritos) {
        target = sections.favoritos = [];
        continue;
      }
      const translation = line.texto.match(translationRegex);
      if (translation) {
        target = sections.traducao = [];
        sections.translationLanguage = languageByName(translation[1], r);
        // A descrição logo abaixo do título, no tamanho dela: o parágrafo igual escrito pela
        // pessoa na tradução continua sendo tradução.
        const described = lines[i + 1] && near(lines[i + 1].size, SIZE.description, 0.3);
        for (const description of described ? r.translationDescriptions : []) {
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
    // A legenda "REVISAR: itens destacados…" tem o tamanho dela: o mesmo texto escrito pela
    // pessoa no conteúdo continua sendo conteúdo.
    if (near(line.size, SIZE.caption, 0.3) && line.texto.startsWith(`${r.revisar}:`)) {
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
function readLesson(tag, lines, figures, r) {
  const lesson = recoveredLesson(tag);
  lesson.lostItems = 0;
  const start = readHeader(lines, r, lesson);
  const sections = lessonSections(lines.slice(start), r);
  if (sections.nota) lesson.nota = { blocos: readNoteBody(sections.nota, r), imagens: figures };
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
 * @param {{OPS?: object, jpegs?: object[], encode?: Function}} [cover] ver `readPdfCover`
 * @returns {Promise<object>} estrutura extraída
 * @throws {RecoveryError}
 */
export async function extractNotebookFromPdf(pdf, cover = {}) {
  const raw = await pdfItems(pdf);
  if (!raw.some((p) => p.itens.length)) throw new RecoveryError('semTexto');
  const rawLines = raw.map((p) => pageLines(p.itens, 2));
  const allLines = rawLines.flat().map((l) => l.texto);
  const visible = readVisibleIdentification(allLines.join('\n'));
  const latin = Object.keys(UI_LANGUAGES).filter(
    (i) => !UI_LANGUAGES_WITHOUT_PDF_RECOVERY.includes(i)
  );
  // O idioma sai só das linhas que o gerador escreve com os rótulos: a etiqueta no lugar dela
  // em cada página e a primeira linha da capa ("CADERNO DE ESTUDOS"). O texto das lições e
  // das notas não conta, por mais rótulos de outra interface que tenha.
  const labelLines = [
    rawLines[0][0]?.texto,
    ...rawLines.map((lines) => tagShapedLine(lines)?.texto),
  ].filter(Boolean);
  const uiLanguage = detectUiLanguage(labelLines, latin);
  if (!uiLanguage) {
    // Com a identificação, mas sem nenhum rótulo latino: a interface era japonês, chinês ou
    // russo, e os rótulos saíram como imagem.
    throw new RecoveryError(visible ? 'interfaceSemTexto' : 'naoReconhecido');
  }
  if (!visible) throw new RecoveryError('naoReconhecido');
  const r = recoveryLabels(uiLanguage);
  const calibration = calibrate(raw, r);
  const pages = raw.map((p) => normalizePage(p, calibration));

  const extracted = recoveryDraft('pdf', uiLanguage, visible.identificacao);
  const { image, standard } = await readPdfCover(pdf, { ...cover, calibration });
  const defaultCover = pages[0].lines.some((l) => near(l.size, DEFAULT_COVER_TITLE, 0.8));
  if (image) {
    extracted.imagemCapa = image;
    extracted.losses.push({ texto: LOSSES.pdfCoverChanged });
  } else if (!standard && !defaultCover) extracted.losses.push({ texto: LOSSES.pdfCover });
  extracted.losses.push({ texto: LOSSES.pdfSignals });

  let current = null;
  let section = 'capa';
  const toc = [];
  const notes = [];
  const close = () => {
    if (current?.nota) {
      notes.push({ ...readNote(current.nota, current.lines, r), imagens: current.figures });
    } else if (current) {
      extracted.licoes.push(readLesson(current.etiqueta, current.lines, current.figures, r));
    }
    current = null;
  };
  for (const page of pages) {
    const lines = withoutFooter(page).map((l) => ({ ...l, page: page.number }));
    const first = lines[0]?.texto || '';
    const tag = lessonTagOf(lines, r);
    if (tag) {
      close();
      section = 'licao';
      current = { etiqueta: tag, lines: [...lines], figures: page.figures };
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
    // Painel, calendário e sumário só vêm antes da primeira lição: depois dela, o mesmo texto
    // no topo de uma página é da pessoa e continua a lição ou a nota.
    if (FRONT_SECTIONS.includes(section)) {
      if (first === r.painel) section = 'painel';
      else if (first.toUpperCase() === r.calendario.toUpperCase()) section = 'calendario';
      else if (first === r.sumario) section = 'sumario';
    }
    if ((section === 'licao' || section === 'nota') && current) {
      current.lines.push(...lines);
      current.figures += page.figures;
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
        readCoverField(extracted, line.texto, r);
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
 * Refaz o Caderno a partir do PDF do Caderno.
 * @param {Uint8Array} bytes
 * @param {{pdfjsLib?: object, hoje?: Date, brokenCopy?: boolean, idioma?: string,
 *   encode?: Function}} [options] ver `buildRecoveredNotebook`; `encode`: ver `readPdfCover`
 * @returns {Promise<{caderno: object, perdas: string[], resumo: object}>}
 * @throws {RecoveryError}
 */
export async function recoverNotebookFromPdf(
  bytes,
  { pdfjsLib, hoje: today = new Date(), brokenCopy = false, idioma: language, encode } = {}
) {
  const lib = pdfjsLib || (await getPdfJs());
  // Antes de abrir: o pdf.js leva os bytes para o worker.
  const jpegs = jpegStreams(bytes);
  let pdf;
  try {
    pdf = await lib.getDocument({
      data: bytes,
      verbosity: 0,
      isEvalSupported: false,
      // A capa vem como pixels, e não como um bitmap do worker.
      isOffscreenCanvasSupported: false,
    }).promise;
  } catch {
    throw new RecoveryError('naoReconhecido');
  }
  try {
    const visible = await extractNotebookFromPdf(pdf, { OPS: lib.OPS, jpegs, encode });
    return buildRecoveredNotebook(visible, {
      hoje: today,
      brokenCopy,
      idioma: language,
    });
  } finally {
    pdf.destroy?.();
  }
}
