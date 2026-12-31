/**
 * Ida e volta do visualizador de arquivos (Prompt 5): quem o abriu, o que a pessoa já tinha
 * escrito lá (o rascunho) e onde o foco volta. Fica só na memória da visita, e vale também para o
 * botão "voltar" do navegador. Ir a qualquer outra tela descarta tudo.
 */

import { ROUTES, navigate } from '../core/nav.js';

let origin = null;

/**
 * Abre um arquivo no visualizador.
 * @param {object} options
 * @param {File} options.file
 * @param {string} options.route tela de origem
 * @param {string} [options.focus] seletor de quem recebe o foco na volta
 * @param {object} [options.draft] o que a tela de origem precisa para voltar como estava; com
 *   `pending`, há texto não salvo, e sair do visualizador para outra tela pede confirmação
 */
export function openInViewer({ file, route, focus, draft }) {
  origin = { route, focus, draft };
  navigate(ROUTES.FILE, { file, from: route });
}

/** O rascunho da tela de origem, se houver. */
export const viewerDraft = () => origin?.draft;

/** Há texto não salvo na tela de origem? */
export const pendingDraft = () => Boolean(origin?.draft?.pending);

/** Parâmetros de uma tela, com o rascunho guardado se ela abriu o visualizador. */
export const withDraft = (route, params) =>
  origin?.route === route && origin.draft ? { draft: origin.draft, ...params } : params;

/** Depois de abrir uma tela: devolve o foco a quem abriu o visualizador e esquece a origem. */
export function finishReturn(route, root) {
  if (route === ROUTES.FILE) return;
  if (origin?.route === route && origin.focus) root.querySelector(origin.focus)?.focus();
  origin = null;
}
