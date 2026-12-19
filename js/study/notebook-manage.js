/**
 * Operações do Gerenciar Caderno (Prompt 24, fase P8a, Decisões 8, 9, 21, 23, 44 e 53):
 * funções puras, sem tela. As telas ficam nos Prompts 25 (PDF) e 26 (EPUB).
 *
 * Todas recebem um Caderno e devolvem um Caderno novo, validado, sem modificar o original.
 * Nenhuma mexe em `versaoConteudo`, `dataAtualizacao` nem `diasEstudo`: operações do Gerenciar
 * não contam como dia de estudo (Decisão 9), e a versão nova sai uma vez só, ao baixar, com
 * `newNotebookVersion` (`lesson-review.js`), para várias alterações e o "Desfazer" não
 * fazerem a versão pular números (Decisão 21). Não trocam o idioma do Caderno nem a variante
 * das lições (Decisão 22) e mantêm os campos opcionais (cópia quebrada, recuperação, modo de
 * revisão e "Estudar este conteúdo").
 *
 * O status, a situação das revisões, o sumário e as palavras repetidas são calculados na hora
 * a partir do Caderno (`notebook-study.js`, `notebook-repeated.js`), então já saem certos
 * depois de cada operação: apagar a lição de origem faz o link passar para a próxima mais
 * antiga.
 *
 * Itens: em Palavras e Frases, os itens da lista; em Texto, os parágrafos (linhas com
 * conteúdo, `textParagraphs`). O "Desfazer" guarda a sequência de Cadernos em memória.
 */

import { REVIEW_INTERVAL_DAYS, REVIEW_MODES, TYPES } from '../config.js';
import { parseDate } from '../core/utils.js';
import { createPackage, reviewStatus } from '../contracts/package.js';
import { splitForReading, textParagraphs } from '../text/extract.js';
import { NotebookError, validateNotebook } from './notebook.js';
import {
  itemLists,
  itemRecords,
  moveRecord,
  validIndices,
  withoutIndices,
} from './notebook-items.js';

/** Limite do título do Caderno, o mesmo do "Criar Caderno". */
export const MAX_TITLE = 200;
/** Passos guardados para o "Desfazer". */
export const MAX_HISTORY = 50;

export const MANAGE_MESSAGES = Object.freeze({
  semLicao: 'Este conteúdo não está no Caderno.',
  ultimaLicao:
    'O Caderno precisa ter pelo menos um conteúdo. Este é o último e não pode ser apagado.',
  item: 'Este item não está no conteúdo.',
  licaoVazia: 'O conteúdo precisa de pelo menos um item.',
  posicao: 'Esta posição não existe no Caderno.',
  ordemTexto: 'A ordem dos parágrafos de um texto não muda.',
  titulo: 'O Caderno precisa de um título.',
  tituloLongo: 'O título do Caderno pode ter até 200 caracteres.',
  data: 'Data inválida. Use o formato AAAA-MM-DD.',
  nivel: 'Escolha "Entendi" ou "Revisar".',
  nivelTexto:
    '"Entendi" e "Revisar" por item valem para Palavras e Frases. No texto, marque os trechos.',
  soTexto: 'Marcar trechos vale só para conteúdos de Texto.',
  trecho: 'Este trecho não está no texto do conteúdo.',
  modoRevisao: 'Escolha a escada, um intervalo fixo de 1 a 360 dias ou nenhuma revisão.',
  estudar: 'Informe se o conteúdo entra no estudo (sim ou não).',
  pagina: 'Esta página não está no mapa do conteúdo.',
  paginaSemItens: 'Esta página não tem itens do conteúdo para apagar.',
});

/** Aviso de `setReviewDate` quando a data já passou (a operação é aceita). */
export const PAST_DATE_NOTICE = 'A data já passou: o conteúdo fica com a revisão atrasada.';

/** Níveis por item (Decisão 23): "Entendi" é `forte`; "Revisar" é `fraca`. */
export const ITEM_LEVELS = Object.freeze({ UNDERSTOOD: 'forte', REVIEW: 'fraca' });

const fail = (key) => {
  throw new NotebookError(MANAGE_MESSAGES[key], key);
};

/** Posição de uma lição no Caderno validado, ou o erro `semLicao`. */
function lessonPosition(notebook, lessonId) {
  const position = notebook.sessoes.findIndex((lesson) => lesson.id === lessonId);
  if (position < 0) fail('semLicao');
  return position;
}

/**
 * Aplica `change` a uma lição e devolve o Caderno novo, validado. `change` recebe a lição
 * (do Caderno validado) e devolve a lição alterada.
 */
function updateLesson(notebook, lessonId, change) {
  const current = validateNotebook(notebook);
  const position = lessonPosition(current, lessonId);
  const lessons = current.sessoes.map((lesson, i) => (i === position ? change(lesson) : lesson));
  return validateNotebook({ ...current, sessoes: lessons });
}

/** Lição com o conteúdo refeito a partir dos campos alterados (pelo validador do pacote). */
const withContent = (lesson, changes) => ({
  ...lesson,
  conteudo: createPackage({ ...structuredClone(lesson.conteudo), ...changes, revisao: null }),
});

/** A lista recebida é uma lista não vazia de índices válidos. */
const requireIndices = (records, indices) => {
  if (!Array.isArray(indices) || !indices.length || !validIndices(records, indices)) fail('item');
};

/**
 * Apaga uma lição. O Caderno precisa manter ao menos uma: a última é recusada.
 * @throws {NotebookError}
 */
export function removeLesson(notebook, lessonId) {
  const current = validateNotebook(notebook);
  const position = lessonPosition(current, lessonId);
  if (current.sessoes.length === 1) fail('ultimaLicao');
  return validateNotebook({
    ...current,
    sessoes: current.sessoes.filter((_, i) => i !== position),
  });
}

/** Posição de cada linha do texto (início no texto). */
function lineStarts(text) {
  const starts = [];
  let start = 0;
  for (const line of text.split('\n')) {
    starts.push(start);
    start += line.length + 1;
  }
  return starts;
}

/**
 * Texto sem os parágrafos informados. Cada parágrafo apagado leva junto a linha em branco que
 * o separava do seguinte (ou do anterior, no fim do texto), para não acumular linhas vazias.
 * @returns {{texto: string, linhas: number[]}} o texto novo e, para cada linha dele, o índice
 *   da linha no texto original
 */
function withoutParagraphs(text, indices) {
  const paragraphs = textParagraphs(text);
  const lines = text.split('\n');
  const drop = new Set(indices.map((index) => paragraphs[index].linha));
  const blank = (line) => line >= 0 && line < lines.length && !lines[line].trim();
  for (const line of [...drop].sort((a, b) => a - b)) {
    if (blank(line + 1) && !drop.has(line + 1)) drop.add(line + 1);
    else if (blank(line - 1) && !drop.has(line - 1)) drop.add(line - 1);
  }
  const kept = lines.flatMap((line, index) => (drop.has(index) ? [] : [{ line, index }]));
  return { texto: kept.map((k) => k.line).join('\n'), linhas: kept.map((k) => k.index) };
}

/** Chave de um trecho: a linha original, a posição dentro dela e o texto. */
function passageKeys(text, language, originalLine) {
  const starts = lineStarts(text);
  return splitForReading(text, { idioma: language }).map((passage) => {
    // Os trechos nunca atravessam uma linha: a linha é a última que começa antes do trecho.
    const line = starts.filter((start) => start <= passage.inicio).length - 1;
    return `${originalLine(line)}|${passage.inicio - starts[line]}|${passage.texto}`;
  });
}

/**
 * Apaga parágrafos de uma lição de Texto. As marcações "Revisar" e a tradução alinhada dos
 * trechos que ficam continuam apontando para o mesmo texto; as do parágrafo apagado saem
 * junto. A tradução corrida (`traducao`) perde os mesmos parágrafos quando tem o mesmo número
 * de parágrafos do texto; se não tiver, fica como está.
 */
function removeParagraphs(lesson, indices) {
  const content = lesson.conteudo;
  const paragraphs = textParagraphs(content.texto);
  requireIndices(paragraphs, indices);
  if (new Set(indices).size >= paragraphs.length) fail('licaoVazia');

  const { texto: text, linhas: lines } = withoutParagraphs(content.texto, indices);
  const language = content.idioma;
  const before = passageKeys(content.texto, language, (line) => line);
  const after = passageKeys(text, language, (line) => lines[line]);
  // Os trechos dependem só da própria linha (o segmentador sempre quebra no `\n`), e as
  // linhas que ficam não mudam: cada trecho novo tem o seu par no texto antigo.
  const position = new Map(before.map((key, index) => [key, index]));
  const origin = after.map((key) => position.get(key));

  const marks = new Set(content.marcacoesTexto ?? []);
  const aligned = content.traducaoAlinhada;

  const translation =
    typeof content.traducao === 'string' &&
    textParagraphs(content.traducao).length === paragraphs.length
      ? withoutParagraphs(content.traducao, indices).texto
      : content.traducao;
  return withContent(lesson, {
    texto: text,
    traducao: translation,
    marcacoesTexto: origin.flatMap((old, index) => (marks.has(old) ? [index] : [])),
    traducaoAlinhada: aligned ? origin.map((old) => aligned[old]) : undefined,
  });
}

/**
 * Apaga itens de uma lição: palavras, frases ou parágrafos (Texto). É a base do "apagar
 * página". A lição precisa manter ao menos um item.
 * @param {object} notebook
 * @param {string} lessonId
 * @param {number[]} indices índices dos itens (ou dos parágrafos, no Texto)
 * @throws {NotebookError}
 */
export function removeItems(notebook, lessonId, indices) {
  return updateLesson(notebook, lessonId, (lesson) => {
    if (lesson.modo === TYPES.TEXT) return removeParagraphs(lesson, indices);
    const records = itemRecords(lesson.conteudo);
    requireIndices(records, indices);
    const stay = withoutIndices(records, indices);
    if (!stay.length) fail('licaoVazia');
    return withContent(lesson, itemLists(stay));
  });
}

/** A posição é um índice válido de uma lista com `length` elementos. */
const requirePosition = (position, length, key = 'posicao') => {
  if (!Number.isInteger(position) || position < 0 || position >= length) fail(key);
};

/**
 * Leva uma lição para outra posição (a partir de 0) na ordem do Caderno.
 * @throws {NotebookError}
 */
export function moveLesson(notebook, lessonId, newPosition) {
  const current = validateNotebook(notebook);
  const position = lessonPosition(current, lessonId);
  requirePosition(newPosition, current.sessoes.length);
  return validateNotebook({
    ...current,
    sessoes: moveRecord(current.sessoes, position, newPosition),
  });
}

/**
 * Leva um item de Palavras ou Frases de `from` para `to`, com todos os campos dele. Em Texto,
 * a ordem dos parágrafos não muda.
 * @throws {NotebookError}
 */
export function moveItem(notebook, lessonId, from, to) {
  return updateLesson(notebook, lessonId, (lesson) => {
    if (lesson.modo === TYPES.TEXT) fail('ordemTexto');
    const records = itemRecords(lesson.conteudo);
    requirePosition(from, records.length, 'item');
    requirePosition(to, records.length);
    return withContent(lesson, itemLists(moveRecord(records, from, to)));
  });
}

/**
 * Troca o título do Caderno (Decisão 44). Título vazio ou com mais de 200 caracteres é
 * recusado. O nome-base dos arquivos baixados (`notebookBaseName`) acompanha o título.
 * @throws {NotebookError}
 */
export function renameNotebook(notebook, title) {
  const current = validateNotebook(notebook);
  const clean = typeof title === 'string' ? title.trim() : '';
  if (!clean) fail('titulo');
  if (clean.length > MAX_TITLE) fail('tituloLongo');
  return validateNotebook({ ...current, titulo: clean });
}

/**
 * Muda a data de revisão de uma lição (`AAAA-MM-DD`, data válida). A etapa não muda. Data no
 * passado é aceita: a tela mostra o aviso de `reviewDateNotice`.
 * @throws {NotebookError}
 */
export function setReviewDate(notebook, lessonId, date) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !parseDate(date)) {
    fail('data');
  }
  return updateLesson(notebook, lessonId, (lesson) => ({ ...lesson, dataRevisao: date }));
}

/**
 * Aviso da data escolhida em `setReviewDate`: com a data no passado, a lição fica atrasada.
 * @returns {string|null} o aviso (em português, traduzido pela tela) ou null
 */
export function reviewDateNotice(date, { hoje: today = new Date() } = {}) {
  return reviewStatus({ revisarEm: date }, today).state === 'atrasada' ? PAST_DATE_NOTICE : null;
}

/**
 * Marca itens de Palavras ou Frases como "Entendi" (`forte`) ou "Revisar" (`fraca`), um ou
 * vários de uma vez (Decisão 23). As datas do progresso de cada item ficam como estavam.
 * Texto não tem nível por item: os trechos são marcados com `setTextMarks`.
 * @throws {NotebookError}
 */
export function setItemLevel(notebook, lessonId, indices, level) {
  if (!Object.values(ITEM_LEVELS).includes(level)) fail('nivel');
  return updateLesson(notebook, lessonId, (lesson) => {
    if (lesson.modo === TYPES.TEXT) fail('nivelTexto');
    const records = itemRecords(lesson.conteudo);
    requireIndices(records, indices);
    const chosen = new Set(indices);
    const progress = records.map(({ progresso: entry }, index) =>
      chosen.has(index)
        ? { revisadoEm: entry?.revisadoEm ?? '', revisarEm: entry?.revisarEm ?? '', nivel: level }
        : entry
    );
    return withContent(lesson, { progresso: progress });
  });
}

/**
 * Marca (`marked = true`) ou desmarca trechos "Revisar" de uma lição de Texto, pelo índice do
 * trecho de leitura (`splitForReading`), um ou vários de uma vez.
 * @throws {NotebookError}
 */
export function setTextMarks(notebook, lessonId, passages, marked) {
  return updateLesson(notebook, lessonId, (lesson) => {
    if (lesson.modo !== TYPES.TEXT) fail('soTexto');
    const content = lesson.conteudo;
    const all = splitForReading(content.texto, { idioma: content.idioma });
    if (!Array.isArray(passages) || !passages.length || !validIndices(all, passages)) {
      fail('trecho');
    }
    const marks = new Set(content.marcacoesTexto ?? []);
    for (const passage of passages) {
      if (marked) marks.add(passage);
      else marks.delete(passage);
    }
    return withContent(lesson, { marcacoesTexto: [...marks].sort((a, b) => a - b) });
  });
}

/**
 * Troca o modo de revisão do Caderno (E01, Decisão 53): `{modo: 'escada'}`,
 * `{modo: 'intervalo', dias}` (1 a 360) ou `{modo: 'nenhum'}`. A escada é o padrão, então o
 * campo sai do Caderno. Nenhuma data é apagada (Decisão 53d).
 * @throws {NotebookError}
 */
export function setReviewMode(notebook, mode) {
  const current = validateNotebook(notebook);
  const { revisao: _previous, ...rest } = current;
  const { min, max } = REVIEW_INTERVAL_DAYS;
  if (mode?.modo === REVIEW_MODES.LADDER) return validateNotebook(rest);
  if (mode?.modo === REVIEW_MODES.NONE) {
    return validateNotebook({ ...rest, revisao: { modo: REVIEW_MODES.NONE } });
  }
  if (
    mode?.modo !== REVIEW_MODES.INTERVAL ||
    !Number.isInteger(mode.dias) ||
    mode.dias < min ||
    mode.dias > max
  ) {
    fail('modoRevisao');
  }
  return validateNotebook({ ...rest, revisao: { modo: REVIEW_MODES.INTERVAL, dias: mode.dias } });
}

/**
 * Marca ou desmarca "Estudar este conteúdo" (E01, Decisão 53). Marcada é o padrão, então o campo
 * sai da lição. As datas e a etapa ficam como estavam: marcada de novo, a lição volta de onde
 * parou.
 * @throws {NotebookError}
 */
export function setLessonStudy(notebook, lessonId, study) {
  if (typeof study !== 'boolean') fail('estudar');
  return updateLesson(notebook, lessonId, ({ estudar: _previous, ...lesson }) =>
    study ? lesson : { ...lesson, estudar: false }
  );
}

/**
 * Apaga os itens de uma página do PDF do Caderno, pelo mapa de páginas (`notebookPageMap`,
 * em `js/pdf/notebook.js`). As páginas da tradução e dos favoritos não têm itens próprios.
 * @param {object} notebook
 * @param {{id: string, paginas: {pagina: number, itens: number[]}[]}[]} pageMap
 * @param {string} lessonId
 * @param {number} page página contada a partir do início da lição (1 é a primeira)
 * @throws {NotebookError}
 */
export function removePage(notebook, pageMap, lessonId, page) {
  const entry = pageMap.find((lesson) => lesson.id === lessonId);
  if (!entry) fail('semLicao');
  const found = entry.paginas.find((p) => p.pagina === page);
  if (!found) fail('pagina');
  if (!found.itens.length) fail('paginaSemItens');
  return removeItems(notebook, lessonId, found.itens);
}

/**
 * Histórico do "Desfazer" (só em memória, nada é salvo no site): a sequência de Cadernos
 * imutáveis, com o atual em `current` e os anteriores em `past` (até `MAX_HISTORY`).
 * @returns {{past: object[], current: object}}
 */
export const startHistory = (notebook) =>
  Object.freeze({ past: Object.freeze([]), current: notebook });

/** Histórico com um Caderno novo depois de uma operação. */
export const pushHistory = (history, notebook) =>
  Object.freeze({
    past: Object.freeze([...history.past, history.current].slice(-MAX_HISTORY)),
    current: notebook,
  });

/** Há o que desfazer. */
export const canUndo = (history) => history.past.length > 0;

/** Histórico com a última operação desfeita (sem nada a desfazer, o mesmo histórico). */
export function undoHistory(history) {
  if (!canUndo(history)) return history;
  return Object.freeze({
    past: Object.freeze(history.past.slice(0, -1)),
    current: history.past.at(-1),
  });
}
