/**
 * Revisão de uma lição do Caderno nas telas Estudo e Texto (Prompt 22): a faixa
 * "Revisando a Lição N do Caderno", a pergunta de "Concluir revisão" e a confirmação ao sair
 * no meio. O registro vai para o Caderno aberto no card "Cadernos abertos"
 * (`recordOpenLessonReview`), e a pessoa volta para a tela Revisar.
 *
 * As regras ficam em `js/study/lesson-review.js` e `js/study/lesson-review-flow.js`.
 */

import { html } from '../core/dom.js';
import { ROUTES, navigate } from '../core/nav.js';
import { suggestResult } from '../study/lesson-review.js';
import { LESSON_REVIEW_TEXTS, bannerText } from '../study/lesson-review-flow.js';
import { recordOpenLessonReview } from './openNotebooks.js';
import { forgetOrigin } from './backLink.js';
import { choose, confirmDialog } from './dialog.js';
import { toast } from './toast.js';

const t = LESSON_REVIEW_TEXTS;

/** Respostas da pergunta de "Concluir revisão". */
export const REVIEW_ANSWERS = Object.freeze({
  REMEMBERED: 'lembrei',
  NEEDS_REVIEW: 'rever',
  CONTINUE: 'continuar',
});

/**
 * Faixa do topo da tela durante a revisão: a lição, o Caderno e o botão "Concluir revisão".
 * @param {{number: number, notebookTitle: string}} review
 */
export function lessonReviewBannerHtml(review) {
  return html`<div
    class="card card--info lesson-review-banner"
    data-lesson-review
    role="region"
    aria-labelledby="lessonReviewTitle"
  >
    <p class="lesson-review-banner__text" id="lessonReviewTitle">
      <span>${bannerText(review.number)}</span>
      <strong data-i18n-ignore>${review.notebookTitle}</strong>
    </p>
    <button type="button" class="btn btn--success" data-finish-review>${t.concluir}</button>
  </div>`;
}

/** Texto da sugestão do app (Decisão 23), ou o convite a marcar os itens. */
function suggestionHtml(suggestion) {
  if (!suggestion) return html`<p data-review-suggestion>${t.semSugestao}</p>`;
  const answer = suggestion.remembered ? t.lembrei : t.precisoRever;
  return html`<p data-review-suggestion>
    <span>${t.sugestao}</span>: <strong>${answer}</strong>
    <span data-i18n-ignore>(${Math.round(suggestion.ratio * 100)}%)</span>
  </p>`;
}

/**
 * Pergunta "Como foi a revisão deste conteúdo?", com a sugestão de `suggestResult` destacada
 * (o botão principal) e "Continuar estudando" para voltar.
 * @param {object} contentBefore conteúdo da lição antes do estudo
 * @param {object} contentAfter conteúdo depois do estudo
 * @returns {Promise<boolean|null>} "Lembrei" (true), "Preciso rever" (false) ou null
 */
export async function askReviewResult(contentBefore, contentAfter) {
  const suggestion = suggestResult(contentBefore, contentAfter);
  const style = (remembered) => (suggestion?.remembered === remembered ? 'primary' : 'secondary');
  const choice = await choose({
    titulo: t.pergunta,
    details: suggestionHtml(suggestion),
    buttons: [
      { value: REVIEW_ANSWERS.CONTINUE, label: t.continuar, style: 'ghost' },
      { value: REVIEW_ANSWERS.NEEDS_REVIEW, label: t.precisoRever, style: style(false) },
      { value: REVIEW_ANSWERS.REMEMBERED, label: t.lembrei, style: style(true) },
    ],
  });
  if (choice === REVIEW_ANSWERS.REMEMBERED) return true;
  if (choice === REVIEW_ANSWERS.NEEDS_REVIEW) return false;
  return null;
}

/**
 * "Concluir revisão": pergunta o resultado e, com a resposta, registra a revisão no Caderno
 * aberto e volta para a tela Revisar ou, se a revisão começou na fila do dia, para ela.
 * @param {object} review `lessonReview` dos parâmetros da tela
 * @param {object} content conteúdo da lição depois do estudo
 * @param {{hoje?: Date}} [options]
 * @returns {Promise<boolean>} se a revisão foi registrada
 */
export async function finishLessonReview(review, content, { hoje: today } = {}) {
  const remembered = await askReviewResult(review.content, content);
  if (remembered === null) return false;
  try {
    recordOpenLessonReview(review.notebookId, review.lessonId, {
      remembered,
      content,
      ...(today ? { hoje: today } : {}),
    });
  } catch (error) {
    console.error(error);
    // O aviso é traduzido na tela, como os outros erros do Caderno.
    toast.erro(error.message);
    return false;
  }
  // Com a revisão concluída, a volta não é ao botão que a abriu: cada tela mostra o registro.
  forgetOrigin();
  if (review.returnTo) {
    navigate(review.returnTo, { concluded: review.lessonTitle });
    return true;
  }
  toast.sucesso(t.registrada);
  navigate(ROUTES.REVISAR);
  return true;
}

/** Confirmação ao sair no meio da revisão: nada é registrado nessa lição. */
export function confirmLeaveReview() {
  return confirmDialog({
    titulo: t.sairTitulo,
    message: t.sairMensagem,
    confirmDialog: t.sair,
    cancel: t.ficar,
    perigo: true,
  });
}
