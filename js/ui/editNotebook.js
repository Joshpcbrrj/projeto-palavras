/**
 * Diálogo "Editar Caderno" (etapa E12, Decisão 73), aberto pelo card "Cadernos abertos" da tela
 * Revisar e pelo Gerenciar Caderno, no lugar do "Renomear" da E10: título, criador
 * e tipo do Caderno. Trocar para um tipo que não aceita lições do Caderno é aceito, e as lições
 * ficam (com a marca " · Misto"); o diálogo avisa quantas. Com o tipo anterior do "Tornar
 * Misto" (só na visita), o botão "Desfazer" volta a ele. "Conteúdos do Caderno", à parte (Prompt 6,
 * Decisão 124c), leva ao "Editar um conteúdo" e ao Gerenciar, depois de salvar o que mudou.
 *
 * Só desenha e liga (Decisão 68d): quem abre diz o que fazer (`save`, `undo`), com as funções
 * de `js/study/notebook-type-change.js`, e o erro do validador aparece no próprio diálogo. O
 * foco volta para quem abriu.
 */

import { DEFAULT_UI_LANGUAGE, NOTEBOOK_TYPE_CATALOG } from '../config.js';
import { html } from '../core/dom.js';
import { translate } from '../services/i18n.js';
import { settings } from '../services/settings.js';
import { MAX_TITLE } from '../study/notebook-manage.js';
import { notebookErrorMessage } from '../study/notebook-material.js';
import { RENAME_TEXTS } from '../study/notebook-name.js';
import { notebookType, notebookTypeName, refusedLessons } from '../study/notebook-types.js';
import { NOTEBOOK_CHOICE_TEXTS } from '../study/home-actions.js';
import { CREATE_NOTEBOOK_TEXTS } from './notebookActions.js';
import { LESSON_DETAILS_TEXTS } from './lessonDetailsForm.js';
import { openDialog } from './dialog.js';
import { toast } from './toast.js';

/** Textos fixos (traduzidos pelo catálogo, nos 8 idiomas). */
export const EDIT_NOTEBOOK_TEXTS = Object.freeze({
  botao: '✏️ Editar Caderno',
  rotulo: 'Editar Caderno · {titulo}',
  titulo: 'Editar Caderno',
  foraDaRegra:
    'Conteúdos que este tipo não aceita: {n}. Eles continuam no Caderno, com a marca "Misto".',
  desfazer: 'Desfazer: voltar a {tipo}',
  desfazerAjuda:
    'O Caderno volta ao tipo anterior e deixa de aceitar conteúdos novos de outros tipos. Os conteúdos que já existem continuam.',
  ajuda: 'Editar o Caderno não conta como dia de estudo.',
  salvar: 'Salvar',
  feito: 'Caderno editado.',
  editarConteudo: '✏️ Editar um conteúdo',
  dados: 'Dados do Caderno',
  conteudos: 'Conteúdos do Caderno',
  conteudosAjuda: 'O que você mudou acima é salvo antes de sair daqui.',
  desfeito: 'O Caderno voltou ao tipo anterior.',
});

const uiLanguage = () => settings.get('idiomaInterface') || DEFAULT_UI_LANGUAGE;

/** Rótulo do botão "Editar Caderno" (o mesmo no card e no Gerenciar). */
export const editNotebookLabel = (notebook) =>
  EDIT_NOTEBOOK_TEXTS.rotulo.replace('{titulo}', () => notebook.titulo);

/**
 * Abre o diálogo com o título, o criador e o tipo atuais.
 * @param {object} notebook o Caderno atual
 * @param {object} options
 * @param {(info: {titulo: string, criador: string, tipo: string}) => void} options.save aplica
 *   e lança o erro do validador (`NotebookError`) para o diálogo mostrar
 * @param {string} [options.undoType] o tipo anterior do "Tornar Misto" (mostra "Desfazer")
 * @param {() => void} [options.undo] volta ao tipo anterior
 * @param {() => void} [options.manage] leva a edição validada ao Gerenciar na visita
 * @param {string} [options.manageHref] o Gerenciar do formato do Caderno (E13 2/2): mostra o
 *   link "Gerenciar páginas e conteúdos", que fecha o diálogo e leva até ele. Sem ele (aberto pelo
 *   próprio Gerenciar), nada.
 * @param {boolean} [options.lessons] mostra "Editar um conteúdo" (Prompt 3, Decisão 83): salva o
 *   que mudou e fecha com `'lesson'`, para quem abriu escolher o conteúdo e editá-lo
 * @returns {Promise<'saved'|'undone'|'lesson'|null>}
 */
export function openEditNotebook(notebook, { save, undoType, undo, manageHref, manage, lessons }) {
  const t = EDIT_NOTEBOOK_TEXTS;
  const current = notebookType(notebook);
  let outcome = null;
  const { closed } = openDialog({
    wide: true,
    titulo: t.titulo,
    body: html`<h3 class="dialog__heading">${t.dados}</h3>
      <label class="field">
        <span class="field__label">${RENAME_TEXTS.campo}</span>
        <input
          class="input"
          id="notebookEditTitle"
          maxlength="${MAX_TITLE}"
          value="${notebook.titulo}"
          aria-describedby="notebookEditTitleHelp"
          data-i18n-ignore
        />
        <span class="field__help" id="notebookEditTitleHelp">${RENAME_TEXTS.ajuda}</span>
      </label>
      <div class="dialog__pair">
      <label class="field">
        <span class="field__label">${LESSON_DETAILS_TEXTS.tipoCaderno}</span>
        <select class="input" id="notebookEditType" aria-describedby="notebookEditTypeNotice">
          ${Object.keys(NOTEBOOK_TYPE_CATALOG).map(
            (type) =>
              html`<option value="${type}" ${type === current ? html`selected` : ''}>
                ${NOTEBOOK_TYPE_CATALOG[type].nome}
              </option>`
          )}
        </select>
      </label>
      <label class="field">
        <span class="field__label">${CREATE_NOTEBOOK_TEXTS.criador}</span>
        <input
          class="input"
          id="notebookEditCreator"
          maxlength="${MAX_TITLE}"
          value="${notebook.criador ?? ''}"
          data-i18n-ignore
        />
      </label>
      </div>
      <p
        class="notebook-notice"
        id="notebookEditTypeNotice"
        data-type-notice
        data-i18n-ignore
        role="status"
        hidden
      ></p>
      ${
        undoType
          ? html`<div class="actions" data-undo-area>
              <button type="button" class="btn btn--secondary btn--small" data-undo-mixed>
                <span data-i18n-ignore
                  >${translate(t.desfazer, uiLanguage()).replace('{tipo}', () =>
                    notebookTypeName(undoType, uiLanguage())
                  )}</span
                >
              </button>
              <p class="field__help">${t.desfazerAjuda}</p>
            </div>`
          : ''
      }
      <p class="field__help">${t.ajuda}</p>
      ${
        lessons || manageHref
          ? html`<section class="dialog__section" data-notebook-contents>
              <h3 class="dialog__heading">
                <span>${t.conteudos}</span> (${notebook.sessoes.length})
              </h3>
              <p class="field__help" id="notebookEditContentHelp">${t.conteudosAjuda}</p>
              <div class="actions">
                ${
                  lessons
                    ? html`<button
                        type="button"
                        class="btn btn--secondary"
                        data-edit-content
                        aria-describedby="notebookEditContentHelp"
                      >
                        ${t.editarConteudo}
                      </button>`
                    : ''
                }
                ${
                  manageHref
                    ? html`<a
                        class="btn btn--secondary"
                        href="${manageHref}"
                        data-manage-notebook
                        aria-describedby="notebookEditContentHelp"
                        ><span aria-hidden="true">🗂️</span>
                        <span>${NOTEBOOK_CHOICE_TEXTS.gerenciar}</span></a
                      >`
                    : ''
                }
              </div>
            </section>`
          : ''
      }
      <p class="notebook-notice" data-edit-notebook-status data-i18n-ignore role="alert"></p>
      <div class="dialog__actions">
        <button type="button" class="btn btn--ghost" data-close>
          ${CREATE_NOTEBOOK_TEXTS.cancel}
        </button>
        <button type="button" class="btn btn--primary" data-edit-notebook-save>${t.salvar}</button>
      </div>`,
    bind(dialog, close) {
      const title = dialog.querySelector('#notebookEditTitle');
      const creator = dialog.querySelector('#notebookEditCreator');
      const type = dialog.querySelector('#notebookEditType');
      const notice = dialog.querySelector('[data-type-notice]');
      const syncNotice = () => {
        const total = refusedLessons(notebook, type.value).length;
        notice.hidden = total === 0;
        notice.textContent = total
          ? translate(t.foraDaRegra, uiLanguage()).replace('{n}', String(total))
          : '';
      };
      type.addEventListener('change', syncNotice);
      syncNotice();
      /** Salva e fecha; `next`: 'manage' leva ao Gerenciar, 'lesson' ao "Editar um conteúdo". */
      const confirm = (next = null) => {
        try {
          save({ titulo: title.value, criador: creator.value, tipo: type.value });
        } catch (error) {
          dialog.querySelector('[data-edit-notebook-status]').textContent = notebookErrorMessage(
            error,
            uiLanguage()
          );
          title.setAttribute('aria-invalid', 'true');
          title.focus();
          return;
        }
        if (next === 'manage') {
          close();
          manage();
          return;
        }
        outcome = next === 'lesson' ? 'lesson' : 'saved';
        if (next === 'lesson') {
          close();
          return;
        }
        close();
        toast.sucesso(t.feito);
      };
      dialog.querySelector('[data-edit-notebook-save]').addEventListener('click', () => confirm());
      dialog
        .querySelector('[data-edit-content]')
        ?.addEventListener('click', () => confirm('lesson'));
      dialog.querySelector('[data-manage-notebook]')?.addEventListener('click', (event) => {
        if (!manage) {
          close();
          return;
        }
        event.preventDefault();
        confirm('manage');
      });
      title.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        confirm();
      });
      dialog.querySelector('[data-undo-mixed]')?.addEventListener('click', () => {
        undo();
        outcome = 'undone';
        close();
        toast.sucesso(t.desfeito);
      });
    },
  });
  return closed.then(() => outcome);
}
