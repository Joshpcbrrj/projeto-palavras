/**
 * Sessão do Gerenciar Caderno (Prompt 25, fase P8b): o Caderno enviado, o histórico do
 * "Desfazer" (Prompt 24), a lista de alterações pendentes e o que já foi baixado. Funções
 * puras, sem tela e sem DOM; as telas ficam em `js/screens/ManagePdfScreen.js` e
 * `js/screens/ManageEpubScreen.js` (Prompt 26), com a base comum em `ManageNotebookScreen.js`.
 *
 * Cada alteração guarda a descrição em português, com os valores já colocados ("Lição 2
 * apagada"): a tela a traduz pelos modelos do catálogo, como os outros textos com números.
 * As alterações ficam em memória, nada é salvo no site.
 */

import { NOTEBOOK_TYPE_CATALOG, REVIEW_MODES, TYPES } from '../config.js';
import { textParagraphs } from '../text/extract.js';
import {
  ITEM_LEVELS,
  MAX_HISTORY,
  canUndo,
  pushHistory,
  startHistory,
  undoHistory,
} from './notebook-manage.js';
import { notebookType } from './notebook-types.js';
import { newNotebookVersion } from './lesson-review.js';

/** Descrições das alterações (os marcadores recebem os valores). */
export const CHANGE_TEXTS = Object.freeze({
  apagarLicao: 'Conteúdo {n} apagado',
  moverLicao: 'Conteúdo {n} movido para a posição {total}',
  dataRevisao: 'Conteúdo {n}: revisão em {data}',
  estudar: 'Conteúdo {n} de volta ao estudo',
  naoEstudar: 'Conteúdo {n} fora do estudo',
  apagarPagina: 'Conteúdo {n}: página {total} apagada',
  apagarSecao: 'Conteúdo {n}: seção {total} apagada',
  entendiUm: 'Conteúdo {n}: 1 item marcado como "Entendi"',
  entendiVarios: 'Conteúdo {n}: {total} itens marcados como "Entendi"',
  revisarUm: 'Conteúdo {n}: 1 item marcado como "Revisar"',
  revisarVarios: 'Conteúdo {n}: {total} itens marcados como "Revisar"',
  modoRevisao: 'Modo de revisão: {t}',
  renomear: 'Caderno renomeado: {titulo}',
  editarCaderno: 'Caderno editado: {titulo} · tipo {tipo}',
});

/** Descrição de uma alteração, com os valores no lugar dos marcadores. */
export function describeChange(key, values = {}) {
  return CHANGE_TEXTS[key].replace(/\{(\w+)\}/g, (marker, name) =>
    name in values ? String(values[name]) : marker
  );
}

/**
 * Chave da descrição de um nível marcado em itens da página ("Entendi" ou "Revisar", um item ou
 * vários).
 * @param {string} level `ITEM_LEVELS`
 * @param {number} count quantos itens
 */
export function levelChangeKey(level, count) {
  const understood = level === ITEM_LEVELS.UNDERSTOOD;
  return `${understood ? 'entendi' : 'revisar'}${count === 1 ? 'Um' : 'Varios'}`;
}

/**
 * Descrição do "Editar Caderno" (E12): "renomeado" quando só o título mudou, senão "editado",
 * com o título e o tipo. Sem mudança (ou sem edição), null.
 * @param {object} current o Caderno antes do diálogo
 * @param {object|null} edited o Caderno salvo no diálogo
 * @returns {string|null}
 */
export function notebookEditChange(current, edited) {
  if (!edited || JSON.stringify(edited) === JSON.stringify(current)) return null;
  const onlyTitle =
    JSON.stringify({ ...edited, titulo: current.titulo }) === JSON.stringify(current);
  return onlyTitle
    ? describeChange('renomear', { titulo: edited.titulo })
    : describeChange('editarCaderno', {
        titulo: edited.titulo,
        tipo: NOTEBOOK_TYPE_CATALOG[notebookType(edited)].nome,
      });
}

/**
 * Começa a sessão com o Caderno enviado (já validado pelo importador).
 * @returns {{origin: object, history: {past: object[], current: object}, changes: string[],
 *   saved: object|null, created: boolean}}
 */
export const startManage = (notebook, entry) =>
  Object.freeze({
    origin: notebook,
    history: startHistory(notebook),
    changes: Object.freeze([]),
    saved: entry?.pendingDownload ? null : notebook,
    created: Boolean(entry?.created),
  });

/** O Caderno atual da sessão. */
export const currentNotebook = (session) => session.history.current;

/** Sessão com o Caderno novo de uma operação e a descrição da alteração. */
export const applyChange = (session, notebook, description) =>
  Object.freeze({
    ...session,
    history: pushHistory(session.history, notebook),
    changes: Object.freeze([...session.changes, description].slice(-MAX_HISTORY)),
  });

/** Há alteração para desfazer. */
export const canUndoChange = (session) => canUndo(session.history);

/** Sessão sem a última alteração (sem nada a desfazer, a mesma sessão). */
export function undoChange(session) {
  if (!canUndoChange(session)) return session;
  return Object.freeze({
    ...session,
    history: undoHistory(session.history),
    changes: Object.freeze(session.changes.slice(0, -1)),
  });
}

/**
 * O Caderno atual ainda não foi baixado em JSON (sozinho ou no ZIP). Desfazer até o
 * Caderno baixado deixa de ter pendência.
 */
export const hasPendingChanges = (session) => currentNotebook(session) !== session.saved;

/** Sessão com o Caderno atual baixado. */
export const markSaved = (session) =>
  Object.freeze({
    ...session,
    saved: currentNotebook(session),
    // Repetir a primeira gravação conserva a versão. Só uma edição posterior a incrementa.
    firstDownload: session.created
      ? (session.firstDownload ?? currentNotebook(session))
      : undefined,
  });

/**
 * Versão do Caderno atual para download: a do arquivo enviado + 1 (`newNotebookVersion`),
 * calculada sempre a partir do enviado. Um Caderno criado nesta visita e ainda sem
 * download conserva a versão 1 na primeira gravação.
 */
export const versionForDownload = (session, { hoje: today = new Date() } = {}) =>
  session.created && (!session.firstDownload || session.firstDownload === currentNotebook(session))
    ? currentNotebook(session)
    : newNotebookVersion(currentNotebook(session), session.origin, { hoje: today });

/**
 * Onde está uma página do PDF gerado: a lição e a página dentro dela (mapa do Prompt 24).
 * A capa, o painel e o sumário não são de nenhuma lição.
 * @param {{id: string, number: number, inicio: number, fim: number, paginas: object[]}[]} pages
 *   as páginas de `generateNotebookPdf`
 * @param {number} page página no PDF (1 é a primeira)
 * @returns {{id: string, numero: number, pagina: number, secao: string, itens: number[]}|null}
 */
export function locatePage(pages, page) {
  const lesson = pages.find((p) => page >= p.inicio && page <= p.fim);
  if (!lesson) return null;
  const entry = lesson.paginas[page - lesson.inicio];
  return { id: lesson.id, numero: lesson.number, ...entry };
}

/** Primeira página de uma lição no PDF gerado (ou null, se a lição não estiver nele). */
export const lessonStartPage = (pages, lessonId) =>
  pages.find((p) => p.id === lessonId)?.inicio ?? null;

/**
 * Itens de uma lição pelos índices: as palavras ou frases e, no Texto, os parágrafos, com o
 * nível de cada item de Palavras e Frases (`forte` é "Entendi"; `fraca`, "Revisar").
 * @returns {{indice: number, texto: string, nivel: string|null}[]}
 */
export function lessonItems(notebook, lessonId, indices) {
  const lesson = notebook.sessoes.find((l) => l.id === lessonId);
  if (!lesson) return [];
  const content = lesson.conteudo;
  if (lesson.modo === TYPES.TEXT) {
    const paragraphs = textParagraphs(content.texto);
    return indices.map((index) => ({
      indice: index,
      texto: content.texto.slice(paragraphs[index].inicio, paragraphs[index].fim).trim(),
      nivel: null,
    }));
  }
  return indices.map((index) => ({
    indice: index,
    texto: content.itens[index],
    nivel: content.progresso?.[index]?.nivel || null,
  }));
}

/** Modo de revisão escolhido na tela, como `setReviewMode` recebe. */
export function chosenReviewMode(mode, days) {
  if (mode !== REVIEW_MODES.INTERVAL) return { modo: mode };
  return { modo: mode, dias: Number(days) };
}

/**
 * Seção de um capítulo de lição no EPUB (Prompt 26): a mesma divisão de itens de uma página do
 * PDF, pelo mapa de páginas (`notebookPageMap`), então "apagar seção" apaga os mesmos itens que
 * "apagar página".
 * @param {{id: string, numero: number, paginas: object[]}[]} pageMap
 * @param {number} lessonNumber número da lição (posição no Caderno, 1 é a primeira)
 * @param {number} section seção dentro da lição (1 é a primeira)
 * @returns {{id: string, numero: number, pagina: number, secao: string, itens: number[]}|null}
 */
export function locateSection(pageMap, lessonNumber, section) {
  const lesson = pageMap.find((entry) => entry.numero === lessonNumber);
  const entry = lesson?.paginas[section - 1];
  if (!entry) return null;
  return { id: lesson.id, numero: lesson.numero, ...entry };
}

/**
 * Onde começa cada seção no capítulo: o primeiro item dela que ainda não apareceu numa seção
 * anterior (um parágrafo longo pode passar de uma página para a outra). Seções sem item novo
 * (tradução, favoritos ou o resto de um parágrafo) ficam sem marca no capítulo.
 * @param {{pagina: number, itens: number[]}[]} sections as páginas de uma lição no mapa
 * @returns {{pagina: number, item: number}[]}
 */
export function sectionStarts(sections) {
  const seen = new Set();
  const starts = [];
  for (const { pagina: page, itens: items } of sections) {
    const first = items.find((item) => !seen.has(item));
    items.forEach((item) => seen.add(item));
    if (first !== undefined) starts.push({ pagina: page, item: first });
  }
  return starts;
}
