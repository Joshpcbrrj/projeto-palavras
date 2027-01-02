/**
 * Desenho dos "Cadernos abertos" da tela Revisar (Prompt 6, parte 1): um cartão por Caderno, com
 * estudar em destaque, os conteúdos, editar, os avisos e baixar, e os Cadernos sem os dados
 * aguardando o JSON. Recebe a lista de Cadernos por parâmetro; o estado da visita fica em
 * `openNotebooks.js`.
 */

import { BASE_LANGUAGES, DEFAULT_UI_LANGUAGE } from '../../config.js';
import { html, render } from '../../core/dom.js';
import { formatLongDate } from '../../core/utils.js';
import { reviewStatus } from '../../contracts/package.js';
import { NOTEBOOK_FILES } from '../../files/importer.js';
import { RECOVERY_TEXTS } from '../../services/notebook-recovery.js';
import { translate } from '../../services/i18n.js';
import { settings } from '../../services/settings.js';
import { MIXED_MARK, TYPE_LABEL } from '../../study/notebook-types.js';
import { NOTEBOOK_MESSAGES, pendingBrokenCopyNotice } from '../../study/notebook.js';
import { NOTEBOOK_FILE_TEXTS } from '../../study/notebook-content.js';
import { lessonReviewSummary } from '../../study/lesson-review.js';
import { CALENDAR_TEXTS } from '../../study/review-calendar-texts.js';
import { dueNotebook } from '../../study/review-calendar.js';
import { isKeepsake } from '../../study/review-mode.js';
import { LESSON_REVIEW_TEXTS, lessonQueue } from '../../study/lesson-review-flow.js';
import {
  comparableFiles,
  compareVersions,
  showsEditedBadge,
  openNotebookSaveStatus,
  openNotebookSummary,
} from '../../study/open-notebooks.js';
import { CONFLICT_TEXTS, compareVersionButtonsHtml, conflictPanelHtml } from './conflict.js';
import { CREATE_NOTEBOOK_TEXTS, lessonListHtml } from '../notebookActions.js';
import { notebookDownloadHtml } from '../notebookDownload.js';
import { EDIT_LESSON_TEXTS } from '../notebookEdit.js';
import { notesButtonHtml } from '../notebookNotes.js';
import { editNotebookLabel, EDIT_NOTEBOOK_TEXTS } from '../editNotebook.js';
import { receivedTypesHtml } from '../receivedTypes.js';
import { WRITTEN_LESSON_TEXTS } from '../writtenLesson.js';
import { reviewBadge } from '../components.js';
import { notebookCalendarHtml } from '../notebookCalendar.js';

/** Lembrete fixo (P10): o .shn é o arquivo principal do Caderno. */
export const NOTEBOOK_REMINDER =
  'Lembrete: o .shn é o arquivo principal do Caderno, e o site não guarda nada. O PDF e o EPUB são para ler e estudar.';

/** Selo do Caderno com a cópia do JSON quebrada, aguardando o JSON (Prompt 11). */
export const BROKEN_COPY_BADGE = 'Cópia do JSON quebrada';
export const FULL_OPENED_NOTICE = 'Você abriu um Caderno completo.';

/**
 * Selo "Editado": com a edição ainda não baixada, o aviso; depois do JSON (ou na edição antiga,
 * que tem o próprio download), só "Editado nesta visita", sem contradizer o download (D3 da
 * Estabilização 11).
 */
export const editedBadgeHtml = (pending) =>
  pending
    ? html`<span class="badge badge--notice" data-edited-badge>${EDIT_LESSON_TEXTS.seloEditado}</span>`
    : html`<span class="badge badge--neutral" data-edited-badge
        >${EDIT_LESSON_TEXTS.seloEditadoVisita}</span
      >`;

/** Idioma da interface para os textos montados aqui (o calendário já sai traduzido). */
export const currentLanguage = () => settings.get('idiomaInterface') || DEFAULT_UI_LANGUAGE;

/** Opções da lista de lições de um Caderno aberto: "Editar" e "Revisar" em cada lição. */
const listOptions = (index) => ({ editar: { caderno: index }, revisar: { caderno: index } });

/**
 * Redesenha só os calendários e as listas de lições, que já trazem os textos no idioma da
 * interface (datas e rótulos formatados ao desenhar). Os blocos são redesenhados junto com
 * o card, então cada índice tem o seu Caderno.
 * @param {HTMLElement} root
 * @param {object[]} notebooks os Cadernos abertos com os dados
 */
export function updateCardLanguage(root, notebooks) {
  for (const block of root.querySelectorAll('[data-notebook-calendar]')) {
    const notebook = dueNotebook(notebooks[Number(block.dataset.notebookCalendar)], {
      hoje: new Date(),
    });
    render(block, notebookCalendarHtml(notebook));
  }
  for (const block of root.querySelectorAll('[data-notebook-list]')) {
    const index = Number(block.dataset.notebookList);
    const notebook = dueNotebook(notebooks[index], { hoje: new Date() });
    render(block, lessonListHtml(notebook, undefined, listOptions(index)));
  }
}

/** Aviso de arquivos do mesmo Caderno com versões diferentes (`compareVersions`): qual é o mais recente. */
export function versionsNoticeHtml(openEntry) {
  const { mostRecent, withoutData } = compareVersions(openEntry);
  return html`<p class="notebook-notice" data-versions-notice>
    ${`Há arquivos deste Caderno com versões diferentes. O mais recente é "${mostRecent.fileName}", versão ${mostRecent.versaoConteudo}.`}
    ${
      withoutData
        ? html`<br />${`O Caderno da versão ${mostRecent.versaoConteudo} não está aberto: abra o .shn ou o JSON dela para revisar a versão mais recente.`}`
        : ''
    }
  </p>`;
}

/**
 * Avisos de um Caderno aberto (P10): o Caderno completo repete o aviso de baixar separados
 * e oferece o JSON e o Caderno leve; arquivos do mesmo id com versões diferentes dizem
 * qual é o mais recente.
 */
function notebookNoticesHtml(openEntry, index) {
  const full = openEntry.arquivo === NOTEBOOK_FILES.FULL;
  return html`${
    pendingBrokenCopyNotice(openEntry.caderno)
      ? html`<p class="notebook-notice" data-broken-copy-notice role="note">
          ⚠️ ${NOTEBOOK_MESSAGES.avisoCopiaQuebrada}
        </p>`
      : ''
  }${
    compareVersions(openEntry)
      ? html`${versionsNoticeHtml(openEntry)} ${compareVersionButtonsHtml(comparableFiles(openEntry), index)}`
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
              📦 Baixar agora o .shn e o Caderno leve (ZIP)
            </button>
          </div>
        </div>`
      : ''
  }`;
}

/**
 * Revisão das lições (Prompt 22): o resumo das lições revisadas nesta visita
 * (`lessonReviewSummary`), a situação de hoje (`todayHtml`), o botão da fila de atrasadas e de
 * hoje, que passa a oferecer a próxima lição depois de uma revisão, e o calendário de revisões.
 * No Caderno de recordação, só a situação.
 */
function reviewActionsHtml(openEntry, index, today, todayHtml) {
  const t = LESSON_REVIEW_TEXTS;
  const notebook = dueNotebook(openEntry, { hoje: today });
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
                <strong>${translate(`Conteúdo ${notebook.sessoes.findIndex((s) => s.id === lesson.id) + 1}`, language)}</strong>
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
  }${todayHtml}${
    !isKeepsake(notebook)
      ? html`<div class="actions" data-review-queue-actions>
          ${
            !next
              ? ''
              : summary
                ? html`<button
                  type="button"
                  class="btn btn--primary"
                  data-review-lesson="${next.id}"
                  data-notebook="${index}"
                  data-review-next
                >
                  <span>${t.proximaLicao}</span> · <span>Conteúdo ${next.number}</span>
                </button>`
                : html`<button
                  type="button"
                  class="btn btn--primary"
                  data-review-queue="${index}"
                >
                  ${t.fila} (${queue.length})
                </button>`
          }
          <button type="button" class="btn btn--secondary" data-notebook-calendar-open="${index}">
            📅 ${CALENDAR_TEXTS.title}
          </button>
        </div>`
      : ''
  }`;
}

/**
 * Caderno com duas cópias diferentes da mesma versão (Estabilização 09): o título, os arquivos
 * e o painel do conflito, sem as outras ações até a escolha.
 */
function conflictNotebookHtml(openEntry, index) {
  return html`<li class="card material--notebook" data-conflict-notebook="${index}">
    <h2 class="material__title">${openEntry.caderno.titulo}</h2>
    <p class="material__meta">
      <span>Versão ${openEntry.conflict.a.versaoConteudo}</span> ·
      <span>${BASE_LANGUAGES[openEntry.caderno.idioma].nome}</span>
    </p>
    ${conflictPanelHtml(openEntry, index)}
  </li>`;
}

/** Um Caderno aberto com os dados: informações, painel de estudo, lições, avisos e download. */
function notebookHtml(openEntry, index, today) {
  if (openEntry.conflict) return conflictNotebookHtml(openEntry, index);
  const { fileName } = openEntry;
  const notebook = dueNotebook(openEntry, { hoje: today });
  const summary = openNotebookSummary(notebook, { hoje: today });
  const days = (label, n) => (n === 1 ? `${label}: 1 dia` : `${label}: ${n} dias`);
  const situation = html`${
    summary.todayReviews
      ? html`<p class="material__reviews"><strong>${summary.todayReviews}</strong></p>`
      : ''
  }
    <p class="material__meta">${summary.status}</p>`;
  return html`<li class="card material--notebook">
      <h2 class="material__title">${notebook.titulo}</h2>
      <p class="material__meta">
        <span>${summary.licoes === 1 ? '1 conteúdo' : `${summary.licoes} conteúdos`}</span> ·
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
        ${showsEditedBadge(openEntry) ? editedBadgeHtml(Boolean(openEntry.pendingDownload)) : ''}
        ${
          openEntry.reviewed && openEntry.pendingDownload
            ? html`<span class="badge badge--notice" data-reviewed-badge
                >${LESSON_REVIEW_TEXTS.selo}</span
              >`
            : ''
        }
        ${
          openEntry.combined && openEntry.pendingDownload
            ? html`<span class="badge badge--notice" data-combined-badge>${CONFLICT_TEXTS.selo}</span>`
            : ''
        }
      </p>
      ${receivedTypesHtml(notebook, { counts: true })}
      <section class="notebook-group ${isKeepsake(notebook) ? '' : 'notebook-group--study'}" data-notebook-panel>
        ${reviewActionsHtml(openEntry, index, today, situation)}
        <details class="notebook-lessons__panel" data-study-calendar>
          <summary>
            <span>Calendário de estudo</span> ·
            <span>${days('Sequência atual', summary.streak)}</span> ·
            <span>${days('Recorde', summary.longest)}</span>
          </summary>
          <div class="study-calendar" data-notebook-calendar="${index}" data-i18n-ignore>
            ${notebookCalendarHtml(notebook, { hoje: today })}
          </div>
        </details>
      </section>
      <section class="notebook-group">
        <details class="notebook-lessons__panel" data-notebook-lessons ${openEntry.edited || openEntry.reviewed || openEntry.lessonAdded ? html`open` : ''}>
          <summary>${CREATE_NOTEBOOK_TEXTS.licoes} (${summary.licoes})</summary>
          <div data-notebook-list="${index}">
            ${lessonListHtml(notebook, undefined, listOptions(index))}
          </div>
        </details>
      </section>
      <section class="notebook-group" aria-labelledby="notebookEdit${index}">
        <h3 class="notebook-group__label" id="notebookEdit${index}">Editar</h3>
        <div class="actions" data-notebook-edit>
          <button
            type="button"
            class="btn btn--secondary btn--small"
            data-new-lesson="${index}"
            aria-label="${WRITTEN_LESSON_TEXTS.novaLicaoRotulo.replace('{titulo}', () => notebook.titulo)}"
          >
            ${WRITTEN_LESSON_TEXTS.novaLicao}
          </button>
          <button
            type="button"
            class="btn btn--secondary btn--small"
            data-edit-notebook="${index}"
            aria-label="${editNotebookLabel(notebook)}"
          >
            ${EDIT_NOTEBOOK_TEXTS.botao}
          </button>
          ${notesButtonHtml(notebook, index)}
        </div>
      </section>
      ${notebookNoticesHtml(openEntry, index)}
      <section class="notebook-group" aria-labelledby="notebookSave${index}">
        <h3 class="notebook-group__label" id="notebookSave${index}">Baixar</h3>
        ${
          openEntry.created
            ? html`<p class="notebook-notice" data-created-notice role="note">
                ${WRITTEN_LESSON_TEXTS.guardar}
              </p>`
            : ''
        }
        ${
          openEntry.rebuilt
            ? html`<p class="notebook-notice" data-rebuilt-notice role="note">
                ${RECOVERY_TEXTS.soNaVisita}
              </p>`
            : ''
        }
        ${notebookDownloadHtml(index, notebook, {
          avisoCopiaQuebrada: pendingBrokenCopyNotice(notebook),
          openEntry: Boolean(openEntry.pendingDownload),
          status: openNotebookSaveStatus(openEntry),
        })}
      </section>
  </li>`;
}

/**
 * Botão "Refazer o Caderno a partir dos conteúdos" (Prompt 11): no Caderno quebrado e no leve
 * sozinho, quando a pessoa não tem o JSON.
 */
function recoverButtonHtml(index) {
  return html`<div class="actions">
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
    class="card material--notebook"
    ${broken ? html`data-broken-notebook` : html`data-light-notebook`}
  >
    <h2 class="material__title" data-i18n-ignore>${fileName}</h2>
      <p class="material__meta">
        <span>Versão ${identification.versaoConteudo}</span> ·
        <span data-i18n-ignore>${identification.id}</span>
      </p>
      <p class="material__badges">
        <span class="badge badge--notice">${broken ? BROKEN_COPY_BADGE : 'Aguardando o Caderno'}</span>
      </p>
      <p class="material__reviews">
        <strong
          >${broken ? NOTEBOOK_MESSAGES.brokenCopy : NOTEBOOK_MESSAGES.dependsOnJson}</strong
        >
      </p>
      ${recoverButtonHtml(index)}
  </li>`;
}

/**
 * Os "Cadernos abertos", no topo da tela: o título com a quantidade, o lembrete e um cartão por
 * Caderno, calculados com a data de hoje. Sem Caderno aberto, não aparece.
 * @param {{notebooks: object[], lightOnes: object[]}} state os Cadernos abertos da visita
 */
export function cardHtml({ notebooks, lightOnes }) {
  const total = notebooks.length + lightOnes.length;
  if (!total) return '';
  const today = new Date();
  return html`
    <section
      class="review__parts"
      id="openNotebooksCard"
      tabindex="-1"
      aria-labelledby="openNotebooksTitle"
    >
      <div class="review__header">
        <h1 class="review__title" id="openNotebooksTitle">Cadernos abertos (${total})</h1>
        <button type="button" class="btn btn--ghost btn--small" id="btnClearNotebooks">
          ✕ Limpar cadernos
        </button>
      </div>
      <p class="notebook-reminder" role="note">📓 ${NOTEBOOK_REMINDER}</p>
      <ul class="materials">
        ${notebooks.map((openEntry, index) => notebookHtml(openEntry, index, today))}
        ${lightOnes.map((light, index) => notebookWithoutDataHtml(light, index))}
      </ul>
    </section>
  `;
}
