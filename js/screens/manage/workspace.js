/**
 * Área de trabalho do Gerenciar Caderno, na ordem da tela (Prompt 6, Decisão 124b): o Caderno com
 * "Salvar meu Caderno", "Desfazer" e a lista de alterações; os conteúdos e os dados do Caderno; e
 * a prévia, com "Ver como".
 */

import { BASE_LANGUAGES, REVIEW_INTERVAL_DAYS, REVIEW_MODES } from '../../config.js';
import { $, html, render } from '../../core/dom.js';
import { NOTEBOOK_MESSAGES, pendingBrokenCopyNotice } from '../../study/notebook.js';
import { OUT_OF_STUDY_MARK, REVIEW_MODE_TEXTS } from '../../study/notebook-content.js';
import { notebookLessons } from '../../study/notebook-material.js';
import { reviewMode } from '../../study/review-mode.js';
import { canUndoChange, hasPendingChanges } from '../../study/manage-session.js';
import { SAVE_CONTEXTS, SAVE_STATES, saveStatus } from '../../study/save-status.js';
import { focusTarget } from '../../ui/manageFocus.js';
import { saveStatusHtml } from '../../ui/saveStatus.js';
import { CREATE_NOTEBOOK_TEXTS } from '../../ui/notebookActions.js';
import {
  exportSummaryHtml,
  mainDownloadButtonHtml,
  otherDownloadsHtml,
} from '../../ui/notebookDownload.js';
import { EDIT_NOTEBOOK_TEXTS, editNotebookLabel } from '../../ui/editNotebook.js';
import { MANAGE_VIEWS, fill, uiLanguage } from './texts.js';

export function renderWorkspace(screen) {
  const T = screen.T;
  render(
    $('#manageWorkspace', screen.root),
    html`<div class="card" data-manage-top>
        <div id="manageInfo"></div>
        <section class="notebook-group notebook-group--study">
          <div id="managePending"></div>
          <p class="material__meta">${T.arquivoNaoMuda}</p>
          <div data-notebook-download="gerenciar">
          <div class="actions">
            ${mainDownloadButtonHtml()}
            <span id="manageUndo"></span>
          </div>
          <div data-download-status>${saveStatusHtml()}</div>
          <details class="notebook-lessons__panel" id="manageChanges">
            <summary id="manageChangesTitle"></summary>
            <div id="manageChangesList"></div>
          </details>
          <details class="notebook-lessons__panel" id="manageDownload">
            <summary>${T.outrosFormatos}</summary>
            ${otherDownloadsHtml('gerenciar', screen.notebook)}
          </details>
          </div>
        </section>
      </div>
      <div class="manage">
        <div class="manage__side">
          <div class="card" id="manageLessons"></div>
          <div class="card" id="manageData"></div>
        </div>
        <div class="card manage__viewer">
          <div class="section__header">
            <h2 class="section__title" id="manageViewerTitle">${T.previa}</h2>
            <button type="button" class="btn btn--secondary btn--small" data-action="preview">
              ${T.atualizar}
            </button>
          </div>
          <fieldset class="manage__views">
            <legend class="field__label">${T.verComo}</legend>
            ${Object.values(MANAGE_VIEWS).map(
              (format) =>
                html`<label class="manage__view">
                  <input
                    type="radio"
                    name="manageView"
                    value="${format}"
                    ${screen.format === format ? html`checked` : ''}
                  />
                  <span data-i18n-ignore>${format.toUpperCase()}</span>
                </label>`
            )}
          </fieldset>
          <p class="field__help" id="managePreviewStatus" aria-live="polite"></p>
          <div class="manage__nav" id="manageNav"></div>
          <div id="manageViewer">${screen.view.viewerHtml()}</div>
          <div id="managePagePanel" tabindex="-1"></div>
        </div>
      </div>`
  );
  screen.view.mount();
  screen.refresh();
}

/**
 * Redesenha as partes que dependem do Caderno atual (o visualizador fica). O foco volta para
 * o mesmo controle (o da mesma lição); se ele sumiu ou ficou desativado (a lição subiu até
 * o topo, foi apagada), vai para outro controle da lição, para o painel da prévia (nas ações dela) ou para o "Desfazer".
 */
export function refresh(screen) {
  const focus = focusTarget(document.activeElement, screen.root);
  render($('#manageInfo', screen.root), screen.infoHtml());
  render($('#manageLessons', screen.root), screen.lessonsHtml());
  render($('#manageData', screen.root), screen.dataHtml());
  render($('#managePending', screen.root), screen.pendingHtml());
  render($('#manageUndo', screen.root), undoHtml(screen));
  $('#manageChangesTitle', screen.root).textContent = fill(screen.T.alteracoes, {
    n: screen.session.changes.length,
  });
  render($('#manageChangesList', screen.root), screen.changesHtml());
  render($('[data-export-summary-table]', screen.root), exportSummaryHtml(screen.notebook));
  screen.renderLocation();
  if (!focus) return;
  const usable = (element) => element && !element.disabled;
  const lesson = focus.lesson && screen.root.querySelector(`[data-lesson="${focus.lesson}"]`);
  const target = [
    screen.root.querySelector(focus.selector),
    lesson?.querySelector('button:not([disabled])'),
    screen.root.querySelector(focus.fallback),
  ].find(usable);
  target?.focus();
}

/** O nome do Caderno, os dados do arquivo aberto e os avisos dele. */
export function infoHtml(screen) {
  const notebook = screen.notebook;
  const count = notebook.sessoes.length;
  return html`<h2 class="material__title" id="manageTitle" tabindex="-1" data-i18n-ignore>
      ${notebook.titulo}
    </h2>
    <p class="material__meta" data-manage-notebook>
      <span>${count === 1 ? '1 conteúdo' : `${count} conteúdos`}</span> ·
      <span>Versão ${screen.session.origin.versaoConteudo}</span> ·
      <span>${BASE_LANGUAGES[notebook.idioma].nome}</span>${
        screen.fileName ? html` · <span data-i18n-ignore>${screen.fileName}</span>` : ''
      }
    </p>
    ${
      screen.fullWithoutJson
        ? html`<p class="notebook-notice" data-full-notice role="note">
            ${CREATE_NOTEBOOK_TEXTS.fullWithoutJson}
          </p>`
        : ''
    }
    ${
      pendingBrokenCopyNotice(screen.session.origin)
        ? html`<p class="notebook-notice" role="note">
            ⚠️ ${NOTEBOOK_MESSAGES.avisoCopiaQuebrada}
          </p>`
        : ''
    }`;
}

/** "Dados do Caderno": o modo de revisão e o "Editar Caderno". */
export function dataHtml(screen) {
  const T = screen.T;
  const notebook = screen.notebook;
  const mode = reviewMode(notebook);
  const { min, max } = REVIEW_INTERVAL_DAYS;
  const option = (value, label) =>
    html`<option value="${value}" ${mode.modo === value ? html`selected` : ''}>${label}</option>`;
  return html`<h2 class="section__title">${T.dados}</h2>
    <div class="manage__mode">
      <label class="field">
        <span class="field__label">${T.modoRevisao}</span>
        <select class="input" id="manageReviewMode">
          ${option(REVIEW_MODES.LADDER, REVIEW_MODE_TEXTS[REVIEW_MODES.LADDER])}
          ${option(REVIEW_MODES.INTERVAL, T.intervalo)}
          ${option(REVIEW_MODES.NONE, REVIEW_MODE_TEXTS[REVIEW_MODES.NONE])}
        </select>
      </label>
      <label class="field" ${mode.modo === REVIEW_MODES.INTERVAL ? '' : html`hidden`}>
        <span class="field__label">${T.dias}</span>
        <input
          class="input"
          type="number"
          id="manageReviewDays"
          min="${min}"
          max="${max}"
          value="${mode.dias ?? 7}"
        />
      </label>
    </div>
    <div class="actions">
      <button
        type="button"
        class="btn btn--secondary btn--small"
        data-action="edit-notebook"
        aria-label="${editNotebookLabel(notebook)}"
      >
        ${EDIT_NOTEBOOK_TEXTS.botao}
      </button>
    </div>`;
}

export function lessonsHtml(screen) {
  const T = screen.T;
  const lessons = notebookLessons(screen.notebook, uiLanguage());
  const last = lessons.length - 1;
  return html`<h2 class="section__title"><span>${T.licoes}</span> (${lessons.length})</h2>
  <ol class="manage-lessons">
    ${lessons.map((lesson, i) => {
      const n = { n: lesson.number };
      return html`<li class="manage-lesson" data-lesson="${lesson.id}">
        <p class="manage-lesson__title">
          <strong>${fill('Conteúdo {n}', n)}</strong> ·
          <span data-i18n-ignore>${lesson.titulo}</span>
          ${
            lesson.foraDoEstudo
              ? html`<span class="badge badge--neutral">${OUT_OF_STUDY_MARK}</span>`
              : ''
          }
        </p>
        <div class="manage-lesson__actions">
          <button
            type="button"
            class="btn btn--ghost btn--small"
            data-action="goto"
            data-lesson-id="${lesson.id}"
            aria-label="${fill(T.verLicao, n)}"
          >
            ${T.verNaPrevia}
          </button>
          <button
            type="button"
            class="btn btn--ghost btn--small btn--icon"
            data-action="up"
            data-lesson-id="${lesson.id}"
            aria-label="${fill(T.subir, n)}"
            ${i === 0 ? html`disabled` : ''}
          >
            ↑
          </button>
          <button
            type="button"
            class="btn btn--ghost btn--small btn--icon"
            data-action="down"
            data-lesson-id="${lesson.id}"
            aria-label="${fill(T.descer, n)}"
            ${i === last ? html`disabled` : ''}
          >
            ↓
          </button>
          <button
            type="button"
            class="btn btn--danger-soft btn--small"
            data-action="remove-lesson"
            data-lesson-id="${lesson.id}"
            aria-label="${fill(T.apagarLicaoRotulo, n)}"
          >
            ${T.apagarLicao}
          </button>
        </div>
        <div class="manage-lesson__fields">
          <label class="field manage-lesson__date">
            <span class="field__label">${T.revisarEm}</span>
            <input
              class="input"
              type="date"
              data-review-date="${lesson.id}"
              value="${lesson.dataRevisao}"
            />
          </label>
          <label class="manage-lesson__study">
            <input
              type="checkbox"
              data-study="${lesson.id}"
              ${lesson.foraDoEstudo ? '' : html`checked`}
            />
            <span>${T.estudar}</span>
          </label>
        </div>
      </li>`;
    })}
  </ol>`;
}

/** A lista das alterações desta sessão. */
export function changesHtml(screen) {
  const { changes } = screen.session;
  return changes.length
    ? html`<ol class="manage-changes" data-changes>
        ${changes.map((change) => html`<li>${change}</li>`)}
      </ol>`
    : html`<p class="field__help">${screen.T.nenhuma}</p>`;
}

/**
 * A linha de estado (Estabilização 11): só a pendência. O arquivo gerado aparece na linha do
 * download, sem afirmar que o aparelho gravou.
 */
export function pendingHtml(screen) {
  const pending = hasPendingChanges(screen.session);
  if (!pending && !screen.session.changes.length) return '';
  return html`<div data-pending="${pending ? 'sim' : 'nao'}">
    ${pending ? saveStatusHtml(saveStatus(SAVE_STATES.PENDING, { context: SAVE_CONTEXTS.NOTEBOOK })) : ''}
  </div>`;
}

function undoHtml(screen) {
  return html`<button
    type="button"
    class="btn btn--secondary"
    data-action="undo"
    ${canUndoChange(screen.session) ? '' : html`disabled`}
  >
    ${screen.T.desfazer}
  </button>`;
}
