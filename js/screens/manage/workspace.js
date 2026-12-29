/**
 * Área de trabalho do Gerenciar Caderno: o visualizador (montado pela tela do formato), as
 * informações e o modo de revisão, a lista de lições e a lista de alterações.
 */

import { REVIEW_INTERVAL_DAYS, REVIEW_MODES } from '../../config.js';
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
import { exportSummaryHtml, notebookDownloadHtml } from '../../ui/notebookDownload.js';
import { EDIT_NOTEBOOK_TEXTS, editNotebookLabel } from '../../ui/editNotebook.js';
import { fill, uiLanguage } from './texts.js';

export function renderWorkspace(screen) {
  const T = screen.T;
  const origin = screen.session.origin;
  screen.destroyViewer();
  render(
    $('#manageWorkspace', screen.root),
    html`<div class="card" id="manageInfo"></div>
      <div class="manage">
        <div class="card manage__viewer" aria-labelledby="manageViewerTitle">
          <div class="section__header">
            <h3 class="section__title" id="manageViewerTitle">${T.visualizador}</h3>
            <button type="button" class="btn btn--secondary btn--small" data-action="preview">
              ${T.atualizar}
            </button>
          </div>
          <p class="field__help" id="managePreviewStatus" aria-live="polite"></p>
          <div class="manage__nav" id="manageNav"></div>
          ${screen.viewerHtml()}
          <div id="managePagePanel"></div>
        </div>
        <div class="manage__side">
          <div class="card">
            <h3 class="section__title">${T.licoes}</h3>
            <div id="manageLessons"></div>
          </div>
          <div class="card" id="manageChanges"></div>
          <div class="card" id="manageDownload">
            ${notebookDownloadHtml('gerenciar', screen.notebook, {
              avisoCopiaQuebrada: pendingBrokenCopyNotice(origin),
              openEntry: true,
            })}
          </div>
        </div>
      </div>`
  );
  screen.mountViewer();
  screen.refresh();
}

/**
 * Redesenha as partes que dependem do Caderno atual (o visualizador fica). O foco volta para
 * o mesmo controle (o da mesma lição); se ele sumiu ou ficou desativado (a lição subiu até
 * o topo, foi apagada), vai para outro controle da lição ou para o "Desfazer".
 */
export function refresh(screen) {
  const focus = focusTarget(document.activeElement, screen.root);
  render($('#manageInfo', screen.root), screen.infoHtml());
  render($('#manageLessons', screen.root), screen.lessonsHtml());
  render($('#manageChanges', screen.root), screen.changesHtml());
  render($('[data-export-summary-table]', screen.root), exportSummaryHtml(screen.notebook));
  screen.renderLocation();
  if (!focus) return;
  const usable = (element) => element && !element.disabled;
  const lesson = focus.lesson && screen.root.querySelector(`[data-lesson="${focus.lesson}"]`);
  const target = [
    screen.root.querySelector(focus.selector),
    lesson?.querySelector('button:not([disabled])'),
    screen.root.querySelector('[data-action="undo"]'),
  ].find(usable);
  target?.focus();
}

export function infoHtml(screen) {
  const T = screen.T;
  const notebook = screen.notebook;
  const mode = reviewMode(notebook);
  const { min, max } = REVIEW_INTERVAL_DAYS;
  const option = (value, label) =>
    html`<option value="${value}" ${mode.modo === value ? html`selected` : ''}>${label}</option>`;
  return html`<p class="field__help" data-manage-notebook>
      ${screen.shared ? html`<span>${T.jaAberto}</span> · ` : ''}<strong data-i18n-ignore>${notebook.titulo}</strong> ·
      <span>${CREATE_NOTEBOOK_TEXTS.licoes}</span>: ${notebook.sessoes.length} ·
      <span>${CREATE_NOTEBOOK_TEXTS.versao}</span>: ${screen.session.origin.versaoConteudo}
      <button
        type="button"
        class="btn btn--ghost btn--small"
        data-action="edit-notebook"
        aria-label="${editNotebookLabel(notebook)}"
      >
        ${EDIT_NOTEBOOK_TEXTS.botao}
      </button>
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
    }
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
    </div>`;
}

export function lessonsHtml(screen) {
  const T = screen.T;
  const lessons = notebookLessons(screen.notebook, uiLanguage());
  const last = lessons.length - 1;
  return html`<ol class="manage-lessons">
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
            ${T.verNoPdf}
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

export function changesHtml(screen) {
  const T = screen.T;
  const { changes } = screen.session;
  const pending = hasPendingChanges(screen.session);
  return html`<h3 class="section__title">${fill(T.alteracoes, { n: changes.length })}</h3>
    ${
      changes.length
        ? html`<ol class="manage-changes" data-changes>
            ${changes.map((change) => html`<li>${change}</li>`)}
          </ol>`
        : html`<p class="field__help">${T.nenhuma}</p>`
    }
    ${
      // A linha de estado (Estabilização 11): só a pendência. O arquivo gerado aparece no
      // painel de download, sem afirmar que o aparelho gravou.
      changes.length || pending
        ? html`<div data-pending="${pending ? 'sim' : 'nao'}">
            ${pending ? saveStatusHtml(saveStatus(SAVE_STATES.PENDING, { context: SAVE_CONTEXTS.NOTEBOOK })) : ''}
          </div>`
        : ''
    }
    <div class="actions">
      <button
        type="button"
        class="btn btn--secondary btn--small"
        data-action="undo"
        ${canUndoChange(screen.session) ? '' : html`disabled`}
      >
        ${T.desfazer}
      </button>
    </div>`;
}
