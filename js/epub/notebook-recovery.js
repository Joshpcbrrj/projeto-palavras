/**
 * Refazer o JSON a partir do EPUB do Caderno (Prompt 11, P10b).
 *
 * Lê o XHTML dos capítulos na ordem de leitura e reconhece cada parte pelo texto que o
 * gerador escreve (os rótulos de cada idioma da interface) e pela estrutura dos elementos:
 * títulos, parágrafos, listas e tabelas. Não depende das classes CSS, porque o Calibre as
 * renomeia ao converter o EPUB. O EPUB guarda todo o texto em XHTML, então recupera em
 * todos os idiomas, inclusive a imagem de capa e o idioma de cada lição.
 *
 * A montagem do Caderno e a lista do que se perdeu ficam em `js/study/notebook-recovery.js`.
 */

import { LANGUAGES } from '../config.js';
import { addDays, isoDate, parseDate } from '../core/utils.js';
import { STUDY_MARK } from '../study/notebook-content.js';
import { MAX_COVER_SIZE } from '../study/notebook.js';
import { readVisibleIdentification } from '../study/notebook-copy.js';
import {
  RecoveryError,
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
import { resolvePath } from './importer.js';

const IGNORED = new Set(['head', 'script', 'style', 'template', 'svg', 'math', 'rt', 'rp']);
const TITLES = new Set(['h1', 'h2', 'h3', 'h4', 'h5', 'h6']);
const MIMES = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp' };

// Só recebe elementos, que sempre têm `localName` (minúsculo no XHTML; no HTML, também).
const nameOf = (node) => node.localName.toLowerCase();
const textOf = (node) => normalize(node.textContent);

function parseXml(content, type) {
  const doc = new DOMParser().parseFromString(content, type);
  return doc.getElementsByTagName('parsererror').length ? null : doc;
}

/** Linhas de um parágrafo, separadas pelos `<br>`. */
function paragraphLines(p) {
  const lines = [''];
  for (const child of p.childNodes) {
    if (child.nodeType === 1 && nameOf(child) === 'br') lines.push('');
    else lines[lines.length - 1] += child.textContent;
  }
  return lines.map(normalize).filter(Boolean);
}

/** Etiqueta no início do parágrafo (`<span>REVISAR</span>trecho`): o texto do span, ou null. */
function initialTag(p) {
  const first = [...p.childNodes].find((n) => n.nodeType === 1 || normalize(n.nodeValue));
  return first?.nodeType === 1 && nameOf(first) === 'span' ? textOf(first) : null;
}

/**
 * Achata o corpo de um capítulo numa lista de blocos, na ordem do documento: títulos,
 * parágrafos (com as linhas e a etiqueta inicial), listas (cada item com os seus
 * parágrafos), tabelas, imagens e textos soltos dentro de divisões (etiquetas).
 */
function bodyBlocks(body, path, lang) {
  const blocks = [];
  const visit = (node) => {
    for (const child of node.childNodes) {
      if (child.nodeType === 3) {
        const text = normalize(child.nodeValue);
        if (text) blocks.push({ tipo: 'etiqueta', texto: text });
        continue;
      }
      if (child.nodeType !== 1) continue;
      const name = nameOf(child);
      if (IGNORED.has(name)) continue;
      if (TITLES.has(name)) blocks.push({ tipo: 'titulo', texto: textOf(child) });
      else if (name === 'p') {
        const tag = initialTag(child);
        const text = textOf(child);
        blocks.push({
          tipo: 'p',
          texto: text,
          lines: paragraphLines(child),
          etiqueta: tag,
          withoutTag: tag ? normalize(text.slice(tag.length)) : text,
          lang: child.getAttribute('lang') || child.getAttribute('xml:lang') || null,
        });
      } else if (name === 'ol' || name === 'ul') {
        const items = [...child.children]
          .filter((li) => nameOf(li) === 'li')
          .map((li) => {
            const ps = [...li.children].filter((c) => nameOf(c) === 'p');
            return ps.length ? ps.map(textOf) : [textOf(li)];
          });
        blocks.push({ tipo: name === 'ol' ? 'lista' : 'ul', itens: items });
      } else if (name === 'table') {
        const lines = [...child.getElementsByTagName('tr')].map((tr) =>
          [...tr.children].filter((c) => ['td', 'th'].includes(nameOf(c))).map(textOf)
        );
        blocks.push({ tipo: 'tabela', lines });
      } else if (name === 'img') {
        blocks.push({
          tipo: 'img',
          path: resolvePath(path, child.getAttribute('src') || ''),
        });
      } else if (['span', 'strong', 'b', 'em', 'i', 'a'].includes(name)) {
        const text = textOf(child);
        if (text) blocks.push({ tipo: 'etiqueta', texto: text });
      } else {
        visit(child);
      }
    }
  };
  visit(body);
  return blocks.map((block) => ({ ...block, langDoc: lang }));
}

/** Capítulos do EPUB na ordem de leitura, cada um com os seus blocos. */
function epubChapters(files) {
  const text = (path) => (files[path] ? new TextDecoder().decode(files[path]) : '');
  const container = parseXml(text('META-INF/container.xml'), 'application/xml');
  const opfPath = container?.getElementsByTagName('rootfile')[0]?.getAttribute('full-path');
  const opf = opfPath && parseXml(text(opfPath), 'application/xml');
  if (!opf) throw new RecoveryError('naoReconhecido');
  const manifest = new Map(
    [...opf.getElementsByTagName('item')].map((item) => [item.getAttribute('id'), item])
  );
  return [...opf.getElementsByTagName('itemref')]
    .map((ref) => manifest.get(ref.getAttribute('idref')))
    .filter(Boolean)
    .map((item) => resolvePath(opfPath, item.getAttribute('href')))
    .flatMap((path) => {
      const content = text(path);
      const doc = parseXml(content, 'application/xhtml+xml') || parseXml(content, 'text/html');
      const body = doc?.getElementsByTagName('body')[0];
      if (!body) return [];
      const root = doc.documentElement;
      const lang = root.getAttribute('xml:lang') || root.getAttribute('lang') || null;
      return [{ path, body, blocks: bodyBlocks(body, path, lang) }];
    });
}

/** Imagem de capa como data URL, se for PNG, JPEG ou WebP de até 2 MB. */
function fileCover(files, path) {
  const bytes = files[path];
  const mime = MIMES[path.split('.').pop().toLowerCase()];
  if (!bytes || !mime) return null;
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  const dataUrl = `data:${mime};base64,${btoa(binary)}`;
  return dataUrl.length <= MAX_COVER_SIZE ? dataUrl : null;
}

/** Lição a partir dos blocos entre a etiqueta "LIÇÃO N · MODO" e a próxima. */
function readLesson(tag, blocks, r) {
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
  };
  let section = 'cabecalho';
  let currentPair = null;
  let reviewPending = false;
  let readingExtras = false;
  for (const block of blocks) {
    if (block.tipo === 'titulo') {
      if (section === 'cabecalho' && !lesson.titulo) {
        // Etiqueta nova (Decisão 81c): o título vem como "Título: …".
        lesson.titulo = lesson.novo ? readContentTitle(block.texto, r) : block.texto;
        lesson.idiomaOrigem = LANGUAGES[block.langDoc] ? block.langDoc : null;
        continue;
      }
      const text = normalize(block.texto);
      if (text === r.favoritos) {
        section = 'favoritos';
        continue;
      }
      const translation = text.match(
        new RegExp(`^${r.traducao.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\((.+)\\)$`, 'u')
      );
      if (translation) {
        section = 'traducao';
        lesson.traducao = { idioma: languageByName(translation[1], r) };
        continue;
      }
      // Título de seção dentro de um texto.
      if (section === 'traducao') (lesson.traducao.blocks ||= []).push({ texto: text });
      else lesson.blocks.push({ texto: text });
      continue;
    }
    if (block.tipo === 'tabela' && section === 'cabecalho') {
      const [labels = [], values = []] = block.lines;
      labels.forEach((label, i) => {
        const name = normalize(label).toUpperCase();
        const value = values[i] || '';
        if (name === r.campos.criadoEm.toUpperCase())
          lesson.dataCriacao = parseLocalDate(value, r.idioma);
        else if (name === r.campos.revisarEm.toUpperCase())
          lesson.dataRevisao = parseLocalDate(value, r.idioma);
        else if (name === r.campos.etapa.toUpperCase()) lesson.etapa = value;
      });
      section = 'conteudo';
      continue;
    }
    if (block.tipo === 'lista') {
      if (section === 'favoritos') lesson.favoritos = block.itens.map((lines) => lines.join(' '));
      else if (section === 'traducao') lesson.traducao.itens = block.itens.map((lines) => lines[0]);
      else if (lesson.itens === null) {
        lesson.itens = block.itens.map(([text, ...details]) => ({
          texto: text === '—' ? '' : text,
          ...readItemDetails(details, r),
        }));
      }
      continue;
    }
    if (block.tipo === 'etiqueta') {
      if (normalize(block.texto).toUpperCase() === r.revisar) reviewPending = true;
      continue;
    }
    if (block.tipo !== 'p') continue;
    const text = normalize(block.texto);
    // Etiqueta nova: a linha "Tipo: …", logo depois do título, dá o tipo e o modo do corpo.
    const type = lesson.novo && section === 'cabecalho' ? readContentType(text, r) : null;
    if (type) {
      Object.assign(lesson, type);
      continue;
    }
    // Variante da lição, logo depois da faixa do cabeçalho (Decisão 22). O texto visível vale
    // mais que o xml:lang, que outros programas podem trocar.
    const visibleLanguage = section === 'conteudo' ? labeledValue(text, r.campos.idioma) : null;
    if (visibleLanguage !== null && !lesson.readVisibleLanguage) {
      lesson.readVisibleLanguage = true;
      lesson.idiomaOrigem = languageByName(visibleLanguage, r) || lesson.idiomaOrigem;
      readingExtras = true;
      continue;
    }
    // Campos do tipo da lição e etiquetas (E03), logo depois da linha do idioma.
    const extra = readingExtras ? readLessonExtra(text, lesson.tipo, r) : null;
    if (extra) {
      applyLessonExtra(lesson, extra);
      continue;
    }
    readingExtras = false;
    if (!text || text === r.caption || r.translationDescriptions.includes(text)) continue;
    const source = readSource(block.lines, r);
    if (source) {
      lesson.fonte = source;
      continue;
    }
    if (lesson.modo !== 'texto') continue;
    // Texto lado a lado: "Original", o trecho, "Tradução", a tradução.
    if (text === r.original) {
      currentPair = { original: '', traducao: '', revisar: reviewPending, etapa: 'original' };
      reviewPending = false;
      continue;
    }
    if (currentPair && text === r.traducao) {
      currentPair.etapa = 'traducao';
      continue;
    }
    if (currentPair) {
      currentPair[currentPair.etapa] = text;
      if (currentPair.etapa === 'original' && block.lang && LANGUAGES[block.lang]) {
        lesson.idiomaOrigem = block.lang;
      }
      if (currentPair.etapa === 'traducao') {
        if (block.lang && LANGUAGES[block.lang]) lesson.traducao = { idioma: block.lang };
        lesson.aligned.push(currentPair);
        currentPair = null;
      }
      continue;
    }
    const review = block.etiqueta && normalize(block.etiqueta).toUpperCase() === r.revisar;
    const content = review ? block.withoutTag : text;
    if (section === 'traducao') (lesson.traducao.blocks ||= []).push({ texto: content });
    else lesson.blocks.push({ texto: content, revisar: Boolean(review) });
  }
  if (lesson.modo !== 'texto' && !lesson.itens?.some((item) => item.texto)) lesson.lost = 'naoLida';
  if (lesson.modo === 'texto' && !lesson.blocks.length && !lesson.aligned.length)
    lesson.lost = 'naoLida';
  return lesson;
}

// --- Notas (E02) -----------------------------------------------------------------------

const BOLD = new Set(['strong', 'b']);
const ITALIC = new Set(['em', 'i']);

/**
 * Linhas de um elemento (separadas pelos `<br>`) com os trechos de Markdown: o negrito e o
 * itálico pelos elementos, e o link interno pelo rótulo "(Lição N · título)" no fim do texto
 * dele. Sem o rótulo, o link fica como texto.
 */
function inlineLines(element, r) {
  const lines = [[]];
  const visit = (node, style) => {
    for (const child of node.childNodes) {
      if (child.nodeType === 3) {
        lines.at(-1).push({ texto: child.nodeValue.replace(/\s+/g, ' '), ...style });
        continue;
      }
      if (child.nodeType !== 1) continue;
      const name = nameOf(child);
      if (IGNORED.has(name)) continue;
      if (name === 'br') {
        lines.push([]);
        continue;
      }
      const link = name === 'a' ? splitNoteLink(child.textContent, r) : null;
      if (link) {
        lines.at(-1).push({ texto: link.texto, ...style, link: link.link });
        continue;
      }
      visit(child, {
        ...style,
        ...(BOLD.has(name) ? { negrito: true } : {}),
        ...(ITALIC.has(name) ? { italico: true } : {}),
      });
    }
  };
  visit(element, {});
  return lines.map((spans) => {
    // Junta os trechos vizinhos com a mesma ênfase e apara as pontas da linha.
    const merged = [];
    for (const span of spans) {
      const last = merged.at(-1);
      if (
        last &&
        !last.link &&
        !span.link &&
        last.negrito === span.negrito &&
        last.italico === span.italico
      ) {
        last.texto += span.texto;
      } else merged.push({ ...span });
    }
    if (merged.length) {
      merged[0].texto = merged[0].texto.trimStart();
      merged.at(-1).texto = merged.at(-1).texto.trimEnd();
    }
    return merged.filter((span) => span.texto);
  });
}

/** Item de lista de uma nota: o checkbox no início (`<span>[x]</span>`) e o texto. */
function noteListItem(li, r) {
  const tag = initialTag(li);
  const marked = tag === '[x]' ? true : tag === '[ ]' ? false : null;
  const spans = inlineLines(li, r).flatMap((line, i) => (i ? [{ texto: ' ' }, ...line] : line));
  if (marked !== null && spans[0]) {
    spans[0] = { ...spans[0], texto: spans[0].texto.slice(tag.length).trimStart() };
  }
  return { marcado: marked, trechos: spans.filter((span) => span.texto) };
}

/**
 * Notas do capítulo "Notas", pela estrutura: a etiqueta "NOTA N" abre uma nota; depois vêm o
 * título, a linha das datas e o corpo (títulos h3 a h5, parágrafos e listas).
 */
function readNotesChapter(body, r) {
  const notes = [];
  let note = null;
  let stage = null;
  const visit = (node) => {
    for (const element of node.children) {
      const name = nameOf(element);
      if (IGNORED.has(name)) continue;
      const number = name === 'p' ? readNoteTag(textOf(element), r) : null;
      if (number !== null) {
        note = { number, titulo: '', ...readNoteMeta('', r), blocos: [] };
        notes.push(note);
        stage = 'titulo';
        continue;
      }
      if (!TITLES.has(name) && !['p', 'ul', 'ol'].includes(name)) {
        visit(element);
        continue;
      }
      if (!note) continue;
      if (stage === 'titulo' && TITLES.has(name)) {
        note.titulo = textOf(element);
        stage = 'datas';
        continue;
      }
      if (stage === 'datas' && name === 'p') {
        Object.assign(note, readNoteMeta(textOf(element), r));
        stage = 'corpo';
        continue;
      }
      stage = 'corpo';
      if (TITLES.has(name)) {
        const level = Math.min(3, Math.max(1, Number(name[1]) - 2));
        note.blocos.push({ tipo: 'titulo', nivel: level, trechos: inlineLines(element, r).flat() });
      } else if (name === 'p') {
        note.blocos.push({ tipo: 'paragrafo', linhas: inlineLines(element, r) });
      } else {
        const ordered = name === 'ol';
        note.blocos.push({
          tipo: 'lista',
          ordenada: ordered,
          ...(ordered ? { inicio: Number(element.getAttribute('start')) || 1 } : {}),
          itens: [...element.children]
            .filter((li) => nameOf(li) === 'li')
            .map((li) => noteListItem(li, r)),
        });
      }
    }
  };
  visit(body);
  return notes;
}

/** Calendário do painel: o período e as células da grade, na ordem. */
function readCalendar(blocks, r) {
  let start = null;
  for (const block of blocks) {
    if (block.tipo !== 'p') continue;
    const period = normalize(block.texto).match(r.period);
    if (period) start = parseLocalDate(period[1], r.idioma);
  }
  const table = blocks.find(
    (b) =>
      b.tipo === 'tabela' &&
      b.lines.slice(1).some((line) => line.slice(1).every((c) => /^\d{1,2}( x)?$/.test(c)))
  );
  if (!start || !table) return [];
  const cells = table.lines.slice(1).flatMap((line) => line.slice(1));
  const base = parseDate(start);
  return cells.flatMap((cell, i) => {
    const date = addDays(base, i);
    const [number, mark] = cell.split(' ');
    // O número do dia confere a posição da célula na grade.
    if (Number(number) !== date.getDate()) return [];
    return mark === STUDY_MARK ? [isoDate(date)] : [];
  });
}

/**
 * Lê o EPUB do Caderno e devolve o que é visível, para `buildRecoveredNotebook`.
 * @param {Record<string, Uint8Array>} files o EPUB descompactado (todos os arquivos)
 * @returns {object} estrutura extraída
 * @throws {RecoveryError}
 */
export function extractNotebookFromEpub(files) {
  const chapters = epubChapters(files);
  const all = chapters.flatMap((c) => c.blocks);
  const texts = all.flatMap((b) =>
    b.tipo === 'lista' || b.tipo === 'ul' ? b.itens.flat() : b.texto ? [b.texto] : []
  );
  const visible = readVisibleIdentification(texts.join('\n'));
  const uiLanguage = detectUiLanguage(texts);
  if (!visible || !uiLanguage) throw new RecoveryError('naoReconhecido');
  const r = recoveryLabels(uiLanguage);

  const extracted = {
    formato: 'epub',
    idiomaInterface: uiLanguage,
    identificacao: visible.identificacao,
    titulo: '',
    idioma: null,
    criador: null,
    dataCriacao: null,
    ultimaRevisao: null,
    totalDias: 0,
    calendarDays: readCalendar(all, r),
    reviewMode: null,
    outOfStudy: null,
    tipoCaderno: null,
    imagemCapa: null,
    licoes: [],
    losses: [],
  };

  // Capa: o capítulo com a etiqueta "CADERNO DE ESTUDOS", com a imagem e o título.
  const cover = chapters.find((c) =>
    c.blocks.some((b) => b.texto && normalize(b.texto).toUpperCase() === r.caderno)
  );
  if (cover) {
    const title = cover.blocks.find((b) => b.tipo === 'titulo');
    extracted.titulo = title?.texto || '';
    const image = cover.blocks.find((b) => b.tipo === 'img');
    if (image) extracted.imagemCapa = fileCover(files, image.path);
  }

  // Campos "Rótulo: valor" da capa e do painel (datas curtas na capa, por extenso no painel).
  for (const line of all.filter((b) => b.tipo === 'ul').flatMap((b) => b.itens.flat())) {
    const field = (name) => labeledValue(line, r.campos[name]);
    if (field('criadoPor') !== null) extracted.criador = field('criadoPor');
    else if (field('idioma') !== null) extracted.idioma ||= baseLanguageByName(field('idioma'), r);
    else if (field('criadoEm') !== null) {
      extracted.dataCriacao ||=
        parseLocalDate(field('criadoEm'), uiLanguage) ||
        parseLocalDate(field('criadoEm'), uiLanguage, 'extenso');
    } else if (field('ultimaRevisaoApp') !== null) {
      extracted.ultimaRevisao = parseLocalDate(field('ultimaRevisaoApp'), uiLanguage, 'extenso');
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

  // Notas (E02): o capítulo com as etiquetas "NOTA N" fica fora das lições.
  const isNotes = (chapter) =>
    chapter.blocks.some((b) => b.tipo === 'p' && readNoteTag(b.texto, r) !== null);
  const notes = chapters.filter(isNotes).flatMap((chapter) => readNotesChapter(chapter.body, r));
  if (notes.length) extracted.notas = notes;
  const lessonBlocks = chapters.filter((chapter) => !isNotes(chapter)).flatMap((c) => c.blocks);

  // Lições: cada etiqueta "LIÇÃO N · MODO" abre uma, até a próxima. As listas antes da
  // primeira lição são o sumário (o `nav`), com as marcas "Fora do estudo" (E01).
  let current = null;
  const toc = [];
  const close = () => {
    if (current) extracted.licoes.push(readLesson(current.etiqueta, current.blocks, r));
  };
  for (const block of lessonBlocks) {
    const tag =
      block.tipo === 'p' || block.tipo === 'etiqueta' ? readLessonTag(block.texto, r) : null;
    if (tag) {
      close();
      current = { etiqueta: tag, blocks: [] };
    } else if (current) current.blocks.push(block);
    else if (block.tipo === 'lista') toc.push(...block.itens.map((lines) => lines.join(' ')));
  }
  close();
  extracted.outOfStudy = readOutOfStudy(toc, r);
  if (!extracted.licoes.length) throw new RecoveryError('naoReconhecido');
  return extracted;
}

/**
 * Refaz o JSON a partir do EPUB do Caderno.
 * @param {Uint8Array} bytes
 * @param {{unzipSync: Function, hoje?: Date, brokenCopy?: boolean, idioma?: string}} options
 *   ver `buildRecoveredNotebook`
 * @returns {{caderno: object, perdas: string[], resumo: object}}
 * @throws {RecoveryError}
 */
export function recoverNotebookFromEpub(
  bytes,
  { unzipSync, hoje: today = new Date(), brokenCopy = false, idioma: language }
) {
  let files;
  try {
    files = unzipSync(bytes);
  } catch {
    throw new RecoveryError('naoReconhecido');
  }
  return buildRecoveredNotebook(extractNotebookFromEpub(files), {
    hoje: today,
    brokenCopy,
    idioma: language,
  });
}
