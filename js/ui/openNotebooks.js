/**
 * Card "Cadernos abertos" da tela Revisar: os Cadernos de Estudos abertos (JSON, PDF ou
 * EPUB), com o painel de estudo, o calendário, a lista de lições ("Editar"), os avisos, os
 * Cadernos leves e quebrados aguardando o JSON, "Refazer o Caderno a partir dos conteúdos" e o
 * painel de download.
 *
 * Os Cadernos abertos continuam disponíveis ao voltar para a tela durante a visita e nunca
 * são salvos no navegador. A lógica fica em `study/open-notebooks.js` (funções puras).
 *
 * Este módulo guarda o estado da visita e a API usada pelas telas. As partes ficam em
 * `js/ui/openNotebooks/` (Prompt 2, Decisão 68): `card.js` desenha o card com a lista de
 * Cadernos recebida por parâmetro, e `actions.js` faz as ações que mudam os Cadernos, com o
 * objeto `visit` (ler e trocar o estado) como primeiro parâmetro.
 */

import { TYPES } from '../config.js';
import { ROUTES } from '../core/nav.js';
import { NOTEBOOK_FILES } from '../files/importer.js';
import { NOTEBOOK_MESSAGES } from '../study/notebook.js';
import { NOTEBOOK_FILE_TEXTS } from '../study/notebook-content.js';
import { applyOpenReview, lessonQueue, lessonStudyParams } from '../study/lesson-review-flow.js';
import {
  applyItemMark,
  applyOpenEdit,
  emptyOpenNotebooksState,
  registerCreatedNotebook,
  registerOpenNotebook,
  registerRebuiltNotebook,
} from '../study/open-notebooks.js';
import { dueNotebook } from '../study/review-calendar.js';
import { NOTEBOOK_ACTIONS } from '../study/home-actions.js';
import { addContentToOpen } from '../study/content-editor.js';
import { NOTEBOOKS_ORIGIN, buttonWith, openFrom } from './backLink.js';
import { goToLesson } from './notebookActions.js';
import { toast } from './toast.js';
import { FULL_OPENED_NOTICE, cardHtml, updateCardLanguage } from './openNotebooks/card.js';
import { CONFLICT_TEXTS, compareOpenCopies, keepOpenCopy } from './openNotebooks/conflict.js';
import {
  downloadFromCard,
  downloadSeparately,
  editOpenLesson,
  editOpenNotebook,
  newOpenLesson,
  openNotes,
  rebuildJson,
  showOpenVersion,
} from './openNotebooks/actions.js';

export { BROKEN_COPY_BADGE } from './openNotebooks/card.js';

// Cadernos com os dados (`cadernos`) e Cadernos leves ou quebrados aguardando o JSON (`leves`).
let state = emptyOpenNotebooksState();
// Primeiro download de cada Caderno nesta visita: o momento (todos os arquivos baixados
// depois usam o mesmo nome-base) e o Caderno dessa versão (`downloadVersion`).
let downloadMoments = new Map();

/** O estado da visita para as ações (`openNotebooks/actions.js`): ler e trocar. */
const visit = {
  get state() {
    return state;
  },
  set state(value) {
    state = value;
  },
  get moments() {
    return downloadMoments;
  },
  set moments(value) {
    downloadMoments = value;
  },
};

/** Há um Caderno em uso na tela (JSON ou arquivo do Caderno aberto). */
export const hasNotebookInUse = () => state.notebooks.length > 0 || state.lightOnes.length > 0;

/** Os Cadernos abertos com os dados, na ordem do card (a escolha da tela inicial, E13 2/2). */
export const openNotebookEntries = () => state.notebooks;

/** Os Cadernos leves ou quebrados, à espera do JSON (o aviso do calendário, Prompt 4). */
export const openLightNotebooks = () => state.lightOnes;

/** Há um Caderno revisado no app e ainda não baixado (Prompt 22). */
export const hasPendingReviewDownload = () => state.notebooks.some((c) => c.pendingDownload);

// Os Cadernos pertencem à visita, inclusive depois de sair de Revisar.
window.addEventListener('beforeunload', (event) => {
  if (!hasPendingReviewDownload()) return;
  event.preventDefault();
  event.returnValue = '';
});

/** Rota da tela de estudo de cada modo de lição. */
const STUDY_ROUTES = {
  [TYPES.WORDS]: ROUTES.WORDS,
  [TYPES.SENTENCES]: ROUTES.SENTENCES,
  [TYPES.TEXT]: ROUTES.TEXT,
};

/**
 * Abre uma lição do Caderno aberto na tela de estudo do modo dela, para revisar (Prompt 22).
 * @param {number} index Caderno na lista
 * @param {string} lessonId
 * @param {{from: string, focus: string, returnTo?: string}} options a origem, para o link de volta
 *   (`openFrom`), e a rota da volta ao concluir (`lessonStudyParams`)
 */
export function startLessonReview(index, lessonId, { from, focus, returnTo }) {
  const { caderno: notebook } = state.notebooks[index];
  const { tipo: type, params } = lessonStudyParams(notebook, lessonId, { returnTo });
  openFrom(STUDY_ROUTES[type], { from, focus, params });
}

/**
 * "Revisar" do calendário (Prompt 4) e da fila do dia (4b): abre a revisão pelos ids, conferindo o estado de agora. O
 * Caderno pode ter sido fechado, ou o conteúdo, apagado, tirado da revisão ou já revisado.
 * @param {string} notebookId
 * @param {string} lessonId
 * @param {{from: string, focus: string, returnTo?: string}} options a tela que abriu a revisão; a fila do
 *   dia também pede a volta para ela ao concluir
 * @returns {boolean} a revisão abriu
 */
export function startOpenReview(notebookId, lessonId, options) {
  const index = state.notebooks.findIndex((c) => c.id === notebookId && !c.conflict);
  if (index < 0) return false;
  const today = new Date();
  const notebook = dueNotebook(state.notebooks[index], { hoje: today });
  const due = lessonQueue(notebook, { hoje: today }).some((lesson) => lesson.id === lessonId);
  if (due) startLessonReview(index, lessonId, options);
  return due;
}

/**
 * Registra a revisão de uma lição no Caderno aberto (Prompt 22): o Caderno da lista passa a
 * ser a versão revisada, em memória. O arquivo enviado não muda.
 * @param {string} notebookId
 * @param {string} lessonId
 * @param {{remembered: boolean, content: object, hoje?: Date}} review
 * @throws {Error} Caderno fechado nesta visita, ou os erros de `recordLessonReview`
 */
export function recordOpenLessonReview(notebookId, lessonId, review) {
  const index = state.notebooks.findIndex((c) => c.id === notebookId);
  if (index < 0) throw new Error('O Caderno desta revisão não está mais aberto.');
  if (state.notebooks[index].conflict) throw new Error(CONFLICT_TEXTS.bloqueado);
  const updated = applyOpenReview(state.notebooks[index], lessonId, review);
  state = {
    ...state,
    notebooks: state.notebooks.map((c, i) => (i === index ? updated : c)),
  };
  return updated;
}

/**
 * Grava a marca de um item da sessão de erros no Caderno aberto (Prompt 4b, `applyItemMark`).
 * @param {object} item de `errorSession`
 * @param {boolean} understood "Entendi" (true) ou "Revisar" (false)
 * @returns {boolean} o item ainda estava num Caderno aberto
 */
export function markOpenItem(item, understood) {
  const entry = state.notebooks.find((c) => c.id === item.notebookId);
  const updated = entry && applyItemMark(entry, item, understood);
  if (!updated) return false;
  state = { ...state, notebooks: state.notebooks.map((c) => (c === entry ? updated : c)) };
  return true;
}

/** Fecha todos os Cadernos abertos e esquece as versões de download da visita. */
export function clearNotebooks() {
  state = emptyOpenNotebooksState();
  downloadMoments = new Map();
}

/**
 * Registra um arquivo do Caderno lido pelo importador. Sem os dados, o arquivo fica guardado
 * nesta visita para refazer o JSON a partir das lições, se a pessoa pedir (Prompt 11).
 * @param {object} material entrada do importador (`formato` do Caderno)
 * @param {File} file arquivo escolhido
 */
export function registerNotebookFile(material, file) {
  state = registerOpenNotebook(
    state,
    material.caderno ? material : { ...material, originalFile: file }
  );
}

/**
 * Avisos depois de abrir os arquivos escolhidos: a cópia quebrada (mesmo que o JSON tenha
 * vindo junto), o Caderno leve sem o JSON e o Caderno completo (baixar separados).
 */
export function notifyOpenNotebooks({ openedFull, openedBroken }) {
  if (state.notebooks.some((c) => c.conflict)) toast.aviso(CONFLICT_TEXTS.aviso);
  if (openedBroken) toast.aviso(NOTEBOOK_MESSAGES.brokenCopy);
  if (state.lightOnes.some((l) => l.arquivo === NOTEBOOK_FILES.LIGHT)) {
    toast.aviso(NOTEBOOK_MESSAGES.dependsOnJson);
  }
  if (openedFull) toast.aviso(`${FULL_OPENED_NOTICE} ${NOTEBOOK_FILE_TEXTS.separados}`);
}

/**
 * Redesenha só os calendários e as listas de lições, que já trazem os textos no idioma da
 * interface (datas e rótulos formatados ao desenhar).
 */
export function updateNotebooksLanguage(root) {
  updateCardLanguage(root, state.notebooks);
}

/**
 * Card "Cadernos abertos": informações, revisões de hoje, sequência e calendário de estudo
 * ao vivo, calculados com a data de hoje. Sem Caderno aberto, não aparece.
 */
export function notebooksCardHtml() {
  return cardHtml(state);
}

/**
 * Faz uma ação do card num Caderno aberto ("Editar Caderno" ou "Editar conteúdo"), chamada pela
 * tela inicial e pela tela Revisar depois de abrir o arquivo vindo dela (E13 2/2).
 * @param {string} action `NOTEBOOK_ACTIONS`
 * @param {number} index o Caderno no card
 * @param {{lessonId?: string, onChange?: () => void}} [options] a lição do "Editar conteúdo" e o
 *   redesenho da tela depois da mudança
 * @returns {Promise<boolean>} o Caderno mudou
 */
export function runNotebookAction(action, index, { lessonId, onChange = () => {} } = {}) {
  if (state.notebooks[index].conflict) {
    toast.aviso(CONFLICT_TEXTS.bloqueado);
    return Promise.resolve(false);
  }
  if (action === NOTEBOOK_ACTIONS.EDIT) return editOpenNotebook(visit, index, onChange);
  return editOpenLesson(visit, index, lessonId, onChange);
}

/**
 * "Adicionar ao caderno" do editor geral (Prompt 3) e do fim do estudo (Prompt 6): o conteúdo entra no Caderno aberto, na
 * posição escolhida, com a versão nova no próximo download (`addContentToOpen`).
 * @param {number} index o Caderno no card
 * @param {object} lesson a lição do editor (`contentLessonInput`, com o idioma) ou, no fim do estudo,
 *   `{ material, variante, licao }`
 * @param {{turnMixed?: boolean, posicao?: string}} [options]
 * @throws {import('../study/notebook.js').NotebookError} tipo recusado, limite, idioma
 */
export function addContentToNotebook(index, lesson, options = {}) {
  if (state.notebooks[index].conflict) throw new Error(CONFLICT_TEXTS.bloqueado);
  const updated = addContentToOpen(state.notebooks[index], lesson, options);
  state = { ...state, notebooks: state.notebooks.map((c, i) => (i === index ? updated : c)) };
  return updated;
}

/**
 * A edição feita no editor geral (Prompt 3, parte 1c): o Caderno da lista passa a ser a versão
 * editada, como no "Editar conteúdo" (`applyOpenEdit`). O arquivo enviado não muda. O painel de
 * download já volta aberto e a saída da tela pergunta antes, até baixar a versão nova (D1).
 * @param {string} notebookId
 * @param {object} notebook o Caderno editado (`saveContentEdit`)
 * @returns {boolean} o Caderno ainda estava aberto
 */
export function saveOpenContentEdit(notebookId, notebook) {
  const entry = state.notebooks.find((c) => c.id === notebookId);
  if (!entry || entry.conflict) return false;
  state = {
    ...state,
    notebooks: state.notebooks.map((c) =>
      c === entry ? { ...applyOpenEdit(c, notebook), pendingDownload: true } : c
    ),
  };
  return true;
}

/**
 * Abre o Caderno criado na tela inicial no card (E11, Decisão 71d): o JSON ainda não baixado,
 * com o aviso de que ele só fica guardado no download. Nada é guardado no navegador.
 */
export function openCreatedNotebook(notebook, { previousType } = {}) {
  state = registerCreatedNotebook(state, notebook, { previousType });
}

/** "Caderno pronto para baixar" de um Caderno aberto, pelo `id` (`showOpenVersion`). */
export const showOpenNotebookVersion = (id, options) => showOpenVersion(visit, id, options);

/** Abre no card o Caderno refeito pelo "Verificar arquivo" ou no fim do estudo (`registerRebuiltNotebook`). */
export function openRebuiltNotebook(notebook, sourceName) {
  state = registerRebuiltNotebook(state, notebook, sourceName);
}

/**
 * Trata um clique do card. Devolve `true` quando o botão é do card.
 * @param {HTMLButtonElement} button
 * @param {() => void} onChange redesenha a tela depois de mudar os Cadernos abertos
 */
export function notebookClick(button, onChange) {
  if (button.id === 'btnClearNotebooks') {
    clearNotebooks();
    onChange();
    return true;
  }
  const downloadPanel = button.closest('[data-notebook-download]');
  if (downloadPanel && button.dataset.download) {
    downloadFromCard(visit, downloadPanel, button);
    return true;
  }
  if (button.dataset.reviewLesson !== undefined) {
    const { notebook: index, reviewLesson: lessonId } = button.dataset;
    startLessonReview(Number(index), lessonId, {
      from: NOTEBOOKS_ORIGIN,
      focus: buttonWith({ reviewLesson: lessonId, notebook: index }),
    });
    return true;
  }
  if (button.dataset.reviewQueue !== undefined) {
    const index = Number(button.dataset.reviewQueue);
    const today = new Date();
    const notebook = dueNotebook(state.notebooks[index], { hoje: today });
    const [first] = lessonQueue(notebook, { hoje: today });
    startLessonReview(index, first.id, {
      from: NOTEBOOKS_ORIGIN,
      focus: `[data-review-queue="${index}"]`,
    });
    return true;
  }
  if (button.dataset.notebookCalendarOpen !== undefined) {
    const { id } = state.notebooks[Number(button.dataset.notebookCalendarOpen)];
    openFrom(ROUTES.CALENDAR, {
      from: NOTEBOOKS_ORIGIN,
      focus: `[data-notebook-calendar-open="${button.dataset.notebookCalendarOpen}"]`,
      params: { caderno: id },
    });
    return true;
  }
  if (button.dataset.editLesson !== undefined) {
    editOpenLesson(visit, Number(button.dataset.notebook), button.dataset.editLesson, onChange);
    return true;
  }
  if (button.dataset.notebookNotes !== undefined) {
    openNotes(visit, Number(button.dataset.notebookNotes), onChange);
    return true;
  }
  if (button.dataset.newLesson !== undefined) {
    newOpenLesson(visit, Number(button.dataset.newLesson), onChange);
    return true;
  }
  if (button.dataset.editNotebook !== undefined) {
    editOpenNotebook(visit, Number(button.dataset.editNotebook), onChange);
    return true;
  }
  if (button.dataset.gotoLesson !== undefined) {
    goToLesson(button);
    return true;
  }
  if (button.dataset.recoverNotebook !== undefined) {
    rebuildJson(visit, button, state.lightOnes[Number(button.dataset.recoverNotebook)], onChange);
    return true;
  }
  if (button.dataset.conflictCompare !== undefined) {
    compareOpenCopies(visit, Number(button.dataset.conflictCompare), undefined, onChange);
    return true;
  }
  if (button.dataset.compareVersion !== undefined) {
    const index = Number(button.dataset.notebook);
    compareOpenCopies(visit, index, button.dataset.compareVersion, onChange);
    return true;
  }
  if (button.dataset.conflictKeep !== undefined) {
    keepOpenCopy(visit, Number(button.dataset.notebook), button.dataset.conflictKeep, onChange);
    return true;
  }
  if (button.dataset.downloadSeparate !== undefined) {
    downloadSeparately(visit, button, state.notebooks[Number(button.dataset.downloadSeparate)]);
    return true;
  }
  return false;
}
