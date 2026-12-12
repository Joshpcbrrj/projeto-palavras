/**
 * Card "Cadernos abertos" da tela Revisar: os Cadernos de Estudos abertos (JSON, PDF ou
 * EPUB), com o painel de estudo, o calendário, a lista de lições ("Editar"), os avisos, os
 * Cadernos leves e quebrados aguardando o JSON, "Refazer o JSON a partir das lições" e o
 * painel de download.
 *
 * Os Cadernos abertos continuam disponíveis ao voltar para a tela durante a visita e nunca
 * são salvos no navegador. A lógica fica em `study/open-notebooks.js` (funções puras).
 */

import { BASE_LANGUAGES, DEFAULT_UI_LANGUAGE, TYPES } from '../config.js';
import { html, render } from '../core/dom.js';
import { ROUTES, navigate } from '../core/nav.js';
import { formatLongDate } from '../core/utils.js';
import { reviewStatus } from '../pdf/format.js';
import { NOTEBOOK_FILES, notebookEntry } from '../pdf/importer.js';
import {
  NOTEBOOK_FORMATS,
  SAVE_OPTIONS,
  zipMissingNotice,
  downloadNotebookZip,
} from '../services/notebook-files.js';
import { RECOVERY_TEXTS, formatText, rebuildNotebookJson } from '../services/notebook-recovery.js';
import { translate } from '../services/i18n.js';
import { settings } from '../services/settings.js';
import { MIXED_MARK, TYPE_LABEL } from '../study/notebook-types.js';
import { NOTEBOOK_MESSAGES, pendingBrokenCopyNotice } from '../study/notebook.js';
import {
  NOTEBOOK_FILE_TEXTS,
  REVIEW_MODE_LABEL,
  buildCalendar,
  reviewModeText,
} from '../study/notebook-content.js';
import { reviewSummary } from '../study/notebook-study.js';
import { downloadBaseName, openedFileName } from '../study/notebook-name.js';
import { lessonReviewSummary } from '../study/lesson-review.js';
import {
  LESSON_REVIEW_TEXTS,
  applyOpenReview,
  lessonQueue,
  lessonStudyParams,
} from '../study/lesson-review-flow.js';
import { isKeepsake } from '../study/review-mode.js';
import {
  compareVersions,
  emptyOpenNotebooksState,
  appendOpenLesson,
  applyOpenNotebookEdit,
  undoOpenMixed,
  applyOpenEdit,
  markDownloaded,
  rebuiltJsonName,
  registerCreatedNotebook,
  registerOpenNotebook,
  showsEditedBadge,
  openNotebookSummary,
  downloadVersion,
} from '../study/open-notebooks.js';
import { CREATE_NOTEBOOK_TEXTS, goToLesson, lessonListHtml } from './notebookActions.js';
import { downloadFromPanel, notebookDownloadHtml } from './notebookDownload.js';
import { EDIT_LESSON_TEXTS, openEditLesson } from './notebookEdit.js';
import { notesButtonHtml, openNotesPanel } from './notebookNotes.js';
import { editNotebookLabel, EDIT_NOTEBOOK_TEXTS, openEditNotebook } from './editNotebook.js';
import { WRITTEN_LESSON_TEXTS, openNewLesson } from './writtenLesson.js';
import { applyOpenNotes } from '../study/notebook-notes.js';
import { reviewBadge } from './components.js';
import { confirmDialog } from './dialog.js';
import { toast } from './toast.js';

/** Selo do Caderno com a cópia do JSON quebrada, aguardando o JSON (Prompt 11). */
export const BROKEN_COPY_BADGE = 'Cópia do JSON quebrada';
const FULL_OPENED_NOTICE = 'Você abriu um Caderno completo.';

// Cadernos com os dados (`cadernos`) e Cadernos leves ou quebrados aguardando o JSON (`leves`).
let state = emptyOpenNotebooksState();
// Primeiro download de cada Caderno nesta visita: o momento (todos os arquivos baixados
// depois usam o mesmo nome-base) e o Caderno dessa versão (`downloadVersion`).
let downloadMoments = new Map();

/** Idioma da interface para os textos montados aqui (o calendário já sai traduzido). */
const currentLanguage = () => settings.get('idiomaInterface') || DEFAULT_UI_LANGUAGE;

/** Formato do arquivo do Caderno pelo nome (para oferecer o leve no mesmo formato). */
const fileFormat = (name) => (/\.epub$/i.test(name) ? NOTEBOOK_FORMATS.EPUB : NOTEBOOK_FORMATS.PDF);

/** Há um Caderno em uso na tela (JSON ou arquivo do Caderno aberto). */
export const hasNotebookInUse = () => state.notebooks.length > 0 || state.lightOnes.length > 0;

/** Há um Caderno revisado no app e ainda não baixado (Prompt 22). */
export const hasPendingReviewDownload = () => state.notebooks.some((c) => c.pendingDownload);

/** Opções da lista de lições de um Caderno aberto: "Editar" e "Revisar" em cada lição. */
const listOptions = (index) => ({ editar: { caderno: index }, revisar: { caderno: index } });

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
 */
export function startLessonReview(index, lessonId) {
  const { tipo: type, params } = lessonStudyParams(state.notebooks[index].caderno, lessonId);
  navigate(STUDY_ROUTES[type], params);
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
  const updated = applyOpenReview(state.notebooks[index], lessonId, review);
  state = {
    ...state,
    notebooks: state.notebooks.map((c, i) => (i === index ? updated : c)),
  };
  return updated;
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
  if (openedBroken) toast.aviso(NOTEBOOK_MESSAGES.brokenCopy);
  if (state.lightOnes.some((l) => l.arquivo === NOTEBOOK_FILES.LIGHT)) {
    toast.aviso(NOTEBOOK_MESSAGES.dependsOnJson);
  }
  if (openedFull) toast.aviso(`${FULL_OPENED_NOTICE} ${NOTEBOOK_FILE_TEXTS.separados}`);
}

/**
 * Calendário de estudo de um Caderno aberto (P9c), calculado com a data de hoje: as
 * mesmas semanas do PDF e do EPUB, com o rótulo completo de cada dia para leitores de
 * tela. Os textos já saem no idioma da interface (`data-i18n-ignore`) e o bloco é
 * redesenhado quando o idioma muda.
 */
export function notebookCalendarHtml(
  notebook,
  { hoje: today = new Date(), idioma: language = currentLanguage() } = {}
) {
  const calendar = buildCalendar(notebook, { hoje: today, idiomaInterface: language });
  // Só aparece fora do Caderno de recordação, que sempre tem uma lição na revisão.
  const { nextReview } = reviewSummary(notebook, { hoje: today });
  const classes = (day) =>
    [
      'study-calendar__day',
      day.estudou && 'study-calendar__day--studied',
      day.hoje && 'study-calendar__day--today',
      day.futuro && 'study-calendar__day--future',
    ]
      .filter(Boolean)
      .join(' ');
  return html`<p class="study-calendar__title">${calendar.titulo}</p>
    <p class="study-calendar__note">${calendar.period}</p>
    <table class="study-calendar__grid">
      <thead>
        <tr>
          <td class="study-calendar__month"></td>
          ${calendar.cabecalho.map((name) => html`<th scope="col">${name}</th>`)}
        </tr>
      </thead>
      <tbody>
        ${calendar.weeks.map(
          (week) =>
            html`<tr>
              <td class="study-calendar__month">${week.month}</td>
              ${week.dias.map(
                (day) =>
                  html`<td class="${classes(day)}" aria-current="${day.hoje ? 'date' : 'false'}">
                    <span aria-hidden="true">${day.number}</span
                    >${
                      day.mark
                        ? html`<span class="study-calendar__mark" aria-hidden="true"
                          >${day.mark}</span
                        >`
                        : ''
                    }<span class="sr-only">${day.label}</span>
                  </td>`
              )}
            </tr>`
        )}
      </tbody>
    </table>
    <p class="study-calendar__note">${calendar.caption}</p>
    ${
      isKeepsake(notebook)
        ? ''
        : html`<p class="study-calendar__note">
            <strong>${translate('Próxima revisão', language)}:</strong>
            ${formatLongDate(nextReview, language)}
          </p>`
    }
    <p class="study-calendar__note" data-review-mode>
      <strong>${translate(REVIEW_MODE_LABEL, language)}:</strong>
      ${reviewModeText(notebook, language)}
    </p>`;
}

/**
 * Redesenha só os calendários e as listas de lições, que já trazem os textos no idioma da
 * interface (datas e rótulos formatados ao desenhar). Os blocos são redesenhados junto com
 * o card, então cada índice tem o seu Caderno.
 */
export function updateNotebooksLanguage(root) {
  for (const block of root.querySelectorAll('[data-notebook-calendar]')) {
    const { caderno: notebook } = state.notebooks[Number(block.dataset.notebookCalendar)];
    render(block, notebookCalendarHtml(notebook));
  }
  for (const block of root.querySelectorAll('[data-notebook-list]')) {
    const index = Number(block.dataset.notebookList);
    const { caderno: notebook } = state.notebooks[index];
    render(block, lessonListHtml(notebook, undefined, listOptions(index)));
  }
}

/**
 * Avisos de um Caderno aberto (P10): o Caderno completo repete o aviso de baixar separados
 * e oferece o JSON e o Caderno leve; arquivos do mesmo id com versões diferentes dizem
 * qual é o mais recente.
 */
function notebookNoticesHtml(openEntry, index) {
  const versions = compareVersions(openEntry);
  const full = openEntry.arquivo === NOTEBOOK_FILES.FULL;
  return html`${
    pendingBrokenCopyNotice(openEntry.caderno)
      ? html`<p class="notebook-notice" data-broken-copy-notice role="note">
          ⚠️ ${NOTEBOOK_MESSAGES.avisoCopiaQuebrada}
        </p>`
      : ''
  }${
    versions
      ? html`<p class="notebook-notice" data-versions-notice>
          ${`Há arquivos deste Caderno com versões diferentes. O mais recente é "${versions.mostRecent.fileName}", versão ${versions.mostRecent.versaoConteudo}.`}
          ${
            versions.withoutData
              ? html`<br />${`O JSON da versão ${versions.mostRecent.versaoConteudo} não está aberto: abra-o para revisar a versão mais recente.`}`
              : ''
          }
        </p>`
      : ''
  }${
    full
      ? html`<div class="notebook-notice" data-separate-offer>
          <p>${FULL_OPENED_NOTICE} ${NOTEBOOK_FILE_TEXTS.separados}</p>
          <div class="actions">
            <button
              type="button"
              class="btn btn--secondary btn--small"
              data-download-separate="${index}"
            >
              📦 Baixar agora o JSON e o Caderno leve (ZIP)
            </button>
          </div>
        </div>`
      : ''
  }`;
}

/**
 * Revisão das lições (Prompt 22): o resumo das lições revisadas nesta visita
 * (`lessonReviewSummary`) e o botão da fila de atrasadas e de hoje, que passa a oferecer a
 * próxima lição depois de uma revisão. No Caderno de recordação, nada.
 */
function reviewActionsHtml(openEntry, index, today) {
  const t = LESSON_REVIEW_TEXTS;
  const { caderno: notebook } = openEntry;
  const queue = lessonQueue(notebook, { hoje: today });
  const summary = openEntry.reviewed
    ? lessonReviewSummary(openEntry.reviewedBefore, notebook, openEntry.reviewed, { hoje: today })
    : null;
  const language = currentLanguage();
  const days = (label, n) => (n === 1 ? `${label}: 1 dia` : `${label}: ${n} dias`);
  const next = queue[0];
  return html`${
    summary
      ? html`<div class="notebook-review-summary" data-review-summary role="status">
          <p class="section__title">${t.resumo}</p>
          <p class="material__meta">
            <span>${t.revisadas}: ${summary.lessons.length}</span> ·
            <span>${t.lembrei}: ${summary.remembered}</span> ·
            <span>${t.precisoRever}: ${summary.needsReview}</span> ·
            <span>${t.pendentes}: ${summary.pending}</span>
          </p>
          <ul class="notebook-review-summary__list" data-i18n-ignore>
            ${summary.lessons.map(
              (lesson) => html`<li>
                <strong>${translate(`Lição ${notebook.sessoes.findIndex((s) => s.id === lesson.id) + 1}`, language)}</strong>
                · ${lesson.titulo} ·
                ${translate(lesson.remembered ? t.lembrei : t.precisoRever, language)} ·
                ${translate('Revisar em', language)}: ${formatLongDate(lesson.dataRevisao, language)}
              </li>`
            )}
          </ul>
          <p class="material__meta">
            <span>${days('Sequência atual', summary.streak)}</span> ·
            <span>${days('Recorde', summary.longest)}</span>
          </p>
          <p class="material__meta">
            <strong>${CREATE_NOTEBOOK_TEXTS.status}</strong>: <span>${summary.status}</span>
          </p>
        </div>`
      : ''
  }${
    next
      ? html`<div class="actions" data-review-queue-actions>
          ${
            summary
              ? html`<button
                  type="button"
                  class="btn btn--primary btn--small"
                  data-review-lesson="${next.id}"
                  data-notebook="${index}"
                  data-review-next
                >
                  <span>${t.proximaLicao}</span> · <span>Lição ${next.number}</span>
                </button>`
              : html`<button
                  type="button"
                  class="btn btn--primary btn--small"
                  data-review-queue="${index}"
                >
                  ${t.fila} (${queue.length})
                </button>`
          }
        </div>`
      : ''
  }`;
}

/** Um Caderno aberto com os dados: informações, painel de estudo, lições, avisos e download. */
function notebookHtml(openEntry, index, today) {
  const { caderno: notebook, fileName } = openEntry;
  const summary = openNotebookSummary(notebook, { hoje: today });
  const days = (label, n) => (n === 1 ? `${label}: 1 dia` : `${label}: ${n} dias`);
  return html`<li class="material material--notebook">
    <div class="material__icon" aria-hidden="true">📓</div>
    <div class="material__info">
      <p class="material__title">${notebook.titulo}</p>
      <p class="material__meta">
        <span>${summary.licoes === 1 ? '1 lição' : `${summary.licoes} lições`}</span> ·
        <span>Versão ${notebook.versaoConteudo}</span> ·
        <span>${BASE_LANGUAGES[notebook.idioma].nome}</span> ·
        <span data-i18n-ignore>${fileName}</span>
      </p>
      <p class="material__badges">
        <span class="badge badge--neutral">Caderno de Estudos</span>
        <span class="badge badge--neutral" data-notebook-type
          ><span>${TYPE_LABEL}</span>: <span>${summary.typeName}</span></span
        >
        ${
          summary.mixed
            ? html`<span class="badge badge--notice" data-mixed-badge>${MIXED_MARK}</span>`
            : ''
        }
        ${summary.nextReview ? reviewBadge(reviewStatus({ revisarEm: summary.nextReview })) : ''}
        ${
          notebook.recuperadoEm
            ? html`<span class="badge badge--notice" data-recovered-badge
                >${RECOVERY_TEXTS.badge}</span
              >`
            : ''
        }
        ${
          showsEditedBadge(openEntry)
            ? html`<span class="badge badge--notice" data-edited-badge
                >${EDIT_LESSON_TEXTS.seloEditado}</span
              >`
            : ''
        }
        ${
          openEntry.reviewed && openEntry.pendingDownload
            ? html`<span class="badge badge--notice" data-reviewed-badge
                >${LESSON_REVIEW_TEXTS.selo}</span
              >`
            : ''
        }
      </p>
      <div class="material__panel" data-notebook-panel>
        ${
          summary.todayReviews
            ? html`<p class="material__reviews">
                <strong>${summary.todayReviews}</strong>
              </p>`
            : ''
        }
        <p class="material__meta">
          <span class="material__item">${days('Sequência atual', summary.streak)}</span>
          ·
          <span class="material__item">${days('Recorde', summary.longest)}</span>
        </p>
        <p class="material__meta">${summary.status}</p>
        <div class="study-calendar" data-notebook-calendar="${index}" data-i18n-ignore>
          ${notebookCalendarHtml(notebook, { hoje: today })}
        </div>
      </div>
      <div class="actions" data-notebook-edit>
        <button
          type="button"
          class="btn btn--ghost btn--small"
          data-edit-notebook="${index}"
          aria-label="${editNotebookLabel(notebook)}"
        >
          ${EDIT_NOTEBOOK_TEXTS.botao}
        </button>
        <button
          type="button"
          class="btn btn--secondary btn--small"
          data-new-lesson="${index}"
          aria-label="${WRITTEN_LESSON_TEXTS.novaLicaoRotulo.replace('{titulo}', () => notebook.titulo)}"
        >
          ${WRITTEN_LESSON_TEXTS.novaLicao}
        </button>
      </div>
      ${
        openEntry.created
          ? html`<p class="notebook-notice" data-created-notice role="note">
              ${WRITTEN_LESSON_TEXTS.guardar}
            </p>`
          : ''
      }
      ${reviewActionsHtml(openEntry, index, today)}
      <details class="notebook-lessons__panel" data-notebook-lessons ${openEntry.edited || openEntry.reviewed || openEntry.lessonAdded ? html`open` : ''}>
        <summary>${CREATE_NOTEBOOK_TEXTS.licoes} (${summary.licoes})</summary>
        <div data-notebook-list="${index}">
          ${lessonListHtml(notebook, undefined, listOptions(index))}
        </div>
      </details>
      ${notesButtonHtml(notebook, index)}
      ${notebookNoticesHtml(openEntry, index)}
      ${notebookDownloadHtml(index, {
        avisoCopiaQuebrada: pendingBrokenCopyNotice(notebook),
        openEntry: Boolean(openEntry.pendingDownload),
      })}
    </div>
  </li>`;
}

/**
 * Botão "Refazer o JSON a partir das lições" (Prompt 11): no Caderno quebrado e no leve
 * sozinho, quando a pessoa não tem o JSON.
 */
function recoverButtonHtml(index) {
  return html`<div class="material__actions">
    <button type="button" class="btn btn--secondary btn--small" data-recover-notebook="${index}">
      ${RECOVERY_TEXTS.button}
    </button>
  </div>`;
}

/**
 * Caderno sem os dados, aguardando o JSON: o leve depende do JSON; o de cópia quebrada pede
 * o JSON separado ou outro Caderno íntegro do mesmo id (Prompt 11).
 */
function notebookWithoutDataHtml(
  { fileName, identificacao: identification, arquivo: file },
  index
) {
  const broken = file === NOTEBOOK_FILES.BROKEN;
  return html`<li
    class="material material--notebook"
    ${broken ? html`data-broken-notebook` : html`data-light-notebook`}
  >
    <div class="material__icon" aria-hidden="true">📓</div>
    <div class="material__info">
      <p class="material__title" data-i18n-ignore>${fileName}</p>
      <p class="material__meta">
        <span>Versão ${identification.versaoConteudo}</span> ·
        <span data-i18n-ignore>${identification.id}</span>
      </p>
      <p class="material__badges">
        <span class="badge badge--notice">${broken ? BROKEN_COPY_BADGE : 'Aguardando o JSON'}</span>
      </p>
      <p class="material__reviews">
        <strong
          >${broken ? NOTEBOOK_MESSAGES.brokenCopy : NOTEBOOK_MESSAGES.dependsOnJson}</strong
        >
      </p>
      ${recoverButtonHtml(index)}
    </div>
  </li>`;
}

/**
 * Card "Cadernos abertos": informações, revisões de hoje, sequência e calendário de estudo
 * ao vivo, calculados com a data de hoje. Sem Caderno aberto, não aparece.
 */
export function notebooksCardHtml() {
  const total = state.notebooks.length + state.lightOnes.length;
  if (!total) return '';
  const today = new Date();
  return html`
    <div class="card" id="openNotebooksCard" tabindex="-1" aria-labelledby="openNotebooksTitle">
      <div class="section__header">
        <h3 class="section__title" id="openNotebooksTitle">📓 Cadernos abertos (${total})</h3>
        <div class="actions">
          <button type="button" class="btn btn--ghost btn--small" id="btnClearNotebooks">
            ✕ Limpar cadernos
          </button>
        </div>
      </div>
      <ul class="materials">
        ${state.notebooks.map((openEntry, index) => notebookHtml(openEntry, index, today))}
        ${state.lightOnes.map((light, index) => notebookWithoutDataHtml(light, index))}
      </ul>
    </div>
  `;
}

/**
 * Versão para download de um Caderno aberto, com as opções dos arquivos gerados. O Caderno
 * revisado ganha a versão nova antes de qualquer arquivo, e o app avisa que o JSON foi
 * atualizado: o PDF e o EPUB saem desse mesmo JSON (Prompt 22). Os arquivos saem com o nome do
 * arquivo aberto, ou como `caderno_<título>` depois de renomear (E10).
 */
function versionToDownload(openEntry) {
  let version;
  let fresh;
  ({
    moments: downloadMoments,
    versao: version,
    fresh,
  } = downloadVersion(downloadMoments, openEntry, { idioma: currentLanguage() }));
  if (fresh && openEntry.reviewed) toast.info(LESSON_REVIEW_TEXTS.jsonAtualizado);
  return {
    caderno: version.caderno,
    options: {
      hoje: version.hoje,
      idiomaInterface: settings.get('idiomaInterface'),
      nomeBase: downloadBaseName(version.caderno, {
        openedName: openedFileName(openEntry),
        renamed: openEntry.renamed,
      }),
    },
  };
}

/** Passa para o jeito separado: o JSON e o Caderno leve no formato do arquivo aberto. */
async function downloadSeparately(button, openEntry) {
  button.disabled = true;
  try {
    const choice = {
      option: SAVE_OPTIONS.SEPARATE,
      formats: [fileFormat(openEntry.fileName)],
    };
    const { caderno: notebook, options } = versionToDownload(openEntry);
    const result = await downloadNotebookZip(notebook, choice, options);
    result.notices.forEach((notice) => toast.aviso(notice));
    toast.sucesso(`Arquivo baixado: ${result.nome}`);
    result.missing.forEach(({ arquivo: file }) => toast.erro(zipMissingNotice(file)));
  } catch (error) {
    console.error(error);
    toast.erro(error.message || 'Não foi possível baixar os arquivos do Caderno.');
  } finally {
    button.disabled = false;
  }
}

/**
 * Refaz o JSON a partir das lições do Caderno leve ou quebrado (Prompt 11): mostra o que
 * foi recuperado e a lista exata das perdas e, com a confirmação, abre o Caderno refeito.
 * Só o arquivo com a cópia quebrada ganha o registro da quebra (`copiaQuebradaEm`).
 */
async function rebuildJson(button, light, onChange) {
  const language = currentLanguage();
  button.disabled = true;
  let result;
  try {
    result = await rebuildNotebookJson(light.originalFile, {
      brokenCopy: light.arquivo === NOTEBOOK_FILES.BROKEN,
      idioma: language,
    });
  } catch (error) {
    console.error(error);
    toast.erro(error.message);
    return;
  } finally {
    button.disabled = false;
  }
  const { caderno: notebook, losses, summary } = result;
  const ok = await confirmDialog({
    titulo: RECOVERY_TEXTS.titulo,
    message: formatText(RECOVERY_TEXTS.summary, summary, language),
    details: html`<div data-i18n-ignore data-recovery-losses>
      <p>${translate(RECOVERY_TEXTS.losses, language)}</p>
      <ul>
        ${losses.map((loss) => html`<li>${loss}</li>`)}
      </ul>
    </div>`,
    confirmDialog: RECOVERY_TEXTS.confirmDialog,
  });
  if (!ok) return;
  state = registerOpenNotebook(state, notebookEntry(notebook, rebuiltJsonName(light.fileName)));
  onChange();
  toast.sucesso(RECOVERY_TEXTS.sucesso);
}

/**
 * Painel de notas de um Caderno aberto (E02): cada operação passa a ser o Caderno da lista,
 * com a versão nova no próximo download. O link de uma nota para uma lição leva a ela na
 * lista de lições do Caderno.
 */
function openNotes(index, onChange) {
  const { id } = state.notebooks[index];
  openNotesPanel(state.notebooks[index].caderno, {
    onChange: (notebook) => {
      state = {
        ...state,
        notebooks: state.notebooks.map((c) =>
          c.id === id ? { ...applyOpenNotes(c, notebook), notesChanged: true } : c
        ),
      };
      onChange();
    },
    onLesson: (lessonId) => {
      const position = state.notebooks.findIndex((c) => c.id === id);
      const list = document.querySelector(`[data-notebook-list="${position}"]`);
      list.closest('details').open = true;
      [...list.querySelectorAll('[data-lesson]')]
        .find((lesson) => lesson.dataset.lesson === lessonId)
        ?.focus();
    },
  });
}

/**
 * "Editar Caderno" (E12, no lugar do "Renomear" da E10): título, criador e tipo, com a versão
 * nova no próximo download (que sai como `caderno_<título>` depois de trocar o título) e, depois
 * do "Tornar Misto", o "Desfazer". O foco volta para o botão redesenhado.
 */
async function editOpenNotebook(index, onChange) {
  const entry = state.notebooks[index];
  const { id } = entry;
  const update = (change) => {
    state = {
      ...state,
      notebooks: state.notebooks.map((c) => (c.id === id ? change(c) : c)),
    };
  };
  const outcome = await openEditNotebook(entry.caderno, {
    save: (info) => update((c) => applyOpenNotebookEdit(c, info)),
    undoType: entry.previousType,
    undo: () => update(undoOpenMixed),
  });
  if (outcome) onChange();
  const position = state.notebooks.findIndex((c) => c.id === id);
  document.querySelector(`[data-edit-notebook="${position}"]`)?.focus();
}

/**
 * "Nova lição" (E11): a lição escrita no app entra no fim do Caderno da lista, com o dia de
 * estudo e a versão nova no próximo download. A lista de lições abre, e o foco volta para o
 * botão redesenhado.
 */
async function newOpenLesson(index, onChange) {
  const { id } = state.notebooks[index];
  const added = await openNewLesson(state.notebooks[index].caderno, {
    add: (lesson, options) => {
      state = {
        ...state,
        notebooks: state.notebooks.map((c) =>
          c.id === id ? appendOpenLesson(c, lesson, options) : c
        ),
      };
    },
  });
  if (added) onChange();
  const position = state.notebooks.findIndex((c) => c.id === id);
  document.querySelector(`[data-new-lesson="${position}"]`)?.focus();
}

/**
 * Abre o Caderno criado na tela inicial no card (E11, Decisão 71d): o JSON ainda não baixado,
 * com o aviso de que ele só fica guardado no download. Nada é guardado no navegador.
 */
export function openCreatedNotebook(notebook, { previousType } = {}) {
  state = registerCreatedNotebook(state, notebook, { previousType });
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
    const index = Number(downloadPanel.dataset.notebookDownload);
    const openEntry = state.notebooks[index];
    const { caderno: notebook, options } = versionToDownload(openEntry);
    const file = button.dataset.download;
    downloadFromPanel(downloadPanel, button, notebook, options).then((result) => {
      // O JSON (sozinho ou no ZIP) guarda a revisão: sai o selo e o aviso ao sair da tela.
      if (!result || !openEntry.pendingDownload || !['json', 'zip'].includes(file)) return;
      state = {
        ...state,
        notebooks: state.notebooks.map((c) => (c.id === openEntry.id ? markDownloaded(c) : c)),
      };
      const entry = downloadPanel.closest('.material');
      entry?.querySelector('[data-reviewed-badge]')?.remove();
      // Renomeado ou com as notas mudadas (sem lição editada): o selo sai com o download.
      if (!openEntry.edited) entry?.querySelector('[data-edited-badge]')?.remove();
      entry?.querySelector('[data-created-notice]')?.remove();
    });
    return true;
  }
  if (button.dataset.reviewLesson !== undefined) {
    startLessonReview(Number(button.dataset.notebook), button.dataset.reviewLesson);
    return true;
  }
  if (button.dataset.reviewQueue !== undefined) {
    const index = Number(button.dataset.reviewQueue);
    const [first] = lessonQueue(state.notebooks[index].caderno);
    startLessonReview(index, first.id);
    return true;
  }
  if (button.dataset.editLesson !== undefined) {
    // P5d e P5e: a lição editada vira uma versão nova; o Caderno da lista passa a ser ela,
    // para as próximas edições partirem dela. O arquivo enviado não muda.
    const index = Number(button.dataset.notebook);
    const openEntry = state.notebooks[index];
    openEditLesson(openEntry.caderno, button.dataset.editLesson, {
      onSave: (notebook) => {
        state = {
          ...state,
          notebooks: state.notebooks.map((c, i) =>
            i === index ? applyOpenEdit(openEntry, notebook) : c
          ),
        };
        onChange();
      },
    });
    return true;
  }
  if (button.dataset.notebookNotes !== undefined) {
    openNotes(Number(button.dataset.notebookNotes), onChange);
    return true;
  }
  if (button.dataset.newLesson !== undefined) {
    newOpenLesson(Number(button.dataset.newLesson), onChange);
    return true;
  }
  if (button.dataset.editNotebook !== undefined) {
    editOpenNotebook(Number(button.dataset.editNotebook), onChange);
    return true;
  }
  if (button.dataset.gotoLesson !== undefined) {
    goToLesson(button);
    return true;
  }
  if (button.dataset.recoverNotebook !== undefined) {
    rebuildJson(button, state.lightOnes[Number(button.dataset.recoverNotebook)], onChange);
    return true;
  }
  if (button.dataset.downloadSeparate !== undefined) {
    downloadSeparately(button, state.notebooks[Number(button.dataset.downloadSeparate)]);
    return true;
  }
  return false;
}
