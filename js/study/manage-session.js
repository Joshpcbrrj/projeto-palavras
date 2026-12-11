/**
 * Sessão do Gerenciar Caderno (Prompt 25, fase P8b): o Caderno enviado, o histórico do
 * "Desfazer" (Prompt 24), a lista de alterações pendentes e o que já foi baixado. Funções
 * puras, sem tela e sem DOM; a tela fica em `js/screens/ManagePdfScreen.js`.
 *
 * Cada alteração guarda a descrição em português, com os valores já colocados ("Lição 2
 * apagada"): a tela a traduz pelos modelos do catálogo, como os outros textos com números.
 * As alterações ficam em memória, nada é salvo no site.
 */

import { REVIEW_MODES, TYPES } from '../config.js';
import { textParagraphs } from '../text/extract.js';
import { MAX_HISTORY, canUndo, pushHistory, startHistory, undoHistory } from './notebook-manage.js';
import { newNotebookVersion } from './lesson-review.js';

/** Descrições das alterações (os marcadores recebem os valores). */
export const CHANGE_TEXTS = Object.freeze({
  apagarLicao: 'Lição {n} apagada',
  moverLicao: 'Lição {n} movida para a posição {total}',
  dataRevisao: 'Lição {n}: revisão em {data}',
  estudar: 'Lição {n} de volta ao estudo',
  naoEstudar: 'Lição {n} fora do estudo',
  apagarPagina: 'Lição {n}: página {total} apagada',
  entendiUm: 'Lição {n}: 1 item marcado como "Entendi"',
  entendiVarios: 'Lição {n}: {total} itens marcados como "Entendi"',
  revisarUm: 'Lição {n}: 1 item marcado como "Revisar"',
  revisarVarios: 'Lição {n}: {total} itens marcados como "Revisar"',
  modoRevisao: 'Modo de revisão: {t}',
});

/** Descrição de uma alteração, com os valores no lugar dos marcadores. */
export function describeChange(key, values = {}) {
  return CHANGE_TEXTS[key].replace(/\{(\w+)\}/g, (marker, name) =>
    name in values ? String(values[name]) : marker
  );
}

/**
 * Começa a sessão com o Caderno enviado (já validado pelo importador).
 * @returns {{origin: object, history: {past: object[], current: object}, changes: string[],
 *   saved: object}}
 */
export const startManage = (notebook) =>
  Object.freeze({
    origin: notebook,
    history: startHistory(notebook),
    changes: Object.freeze([]),
    saved: notebook,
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
  Object.freeze({ ...session, saved: currentNotebook(session) });

/**
 * Versão do Caderno atual para download: a do arquivo enviado + 1 (`newNotebookVersion`),
 * calculada sempre a partir do enviado, então baixar de novo não faz a versão pular.
 */
export const versionForDownload = (session, { hoje: today = new Date() } = {}) =>
  newNotebookVersion(currentNotebook(session), session.origin, { hoje: today });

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
