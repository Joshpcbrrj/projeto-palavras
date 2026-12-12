/**
 * Diálogo "Renomear Caderno" (E10, Decisão 70c), aberto pelo card "Cadernos abertos" da tela
 * Revisar e pelo Gerenciar Caderno (PDF e EPUB). Só desenha e liga: quem abre diz o que fazer
 * com o título (`rename`), que valida com `renameNotebook` e recusa com a mensagem do
 * validador, mostrada no próprio diálogo. O foco volta para quem abriu.
 */

import { DEFAULT_UI_LANGUAGE } from '../config.js';
import { html } from '../core/dom.js';
import { settings } from '../services/settings.js';
import { MAX_TITLE } from '../study/notebook-manage.js';
import { notebookErrorMessage } from '../study/notebook-material.js';
import { RENAME_TEXTS } from '../study/notebook-name.js';
import { CREATE_NOTEBOOK_TEXTS } from './notebookActions.js';
import { openDialog } from './dialog.js';
import { toast } from './toast.js';

/**
 * Abre o diálogo com o título atual.
 * @param {object} notebook o Caderno atual
 * @param {{rename: (title: string) => void}} options `rename` aplica o título novo e lança o
 *   erro do validador (`NotebookError`) para o diálogo mostrar
 * @returns {Promise<boolean>} o Caderno foi renomeado
 */
export function openRenameNotebook(notebook, { rename }) {
  const t = RENAME_TEXTS;
  let done = false;
  const { closed } = openDialog({
    titulo: t.titulo,
    body: html`<label class="field">
        <span class="field__label">${t.campo}</span>
        <input
          class="input"
          id="notebookRenameTitle"
          maxlength="${MAX_TITLE}"
          value="${notebook.titulo}"
          aria-describedby="notebookRenameHelp"
          data-i18n-ignore
        />
        <span class="field__help" id="notebookRenameHelp">${t.ajuda}</span>
      </label>
      <p class="notebook-notice" data-rename-status data-i18n-ignore role="alert"></p>
      <div class="dialog__actions">
        <button type="button" class="btn btn--ghost" data-close>
          ${CREATE_NOTEBOOK_TEXTS.cancel}
        </button>
        <button type="button" class="btn btn--primary" data-rename-confirm>${t.botao}</button>
      </div>`,
    bind(dialog, close) {
      const input = dialog.querySelector('#notebookRenameTitle');
      const confirm = () => {
        try {
          rename(input.value);
        } catch (error) {
          const language = settings.get('idiomaInterface') || DEFAULT_UI_LANGUAGE;
          dialog.querySelector('[data-rename-status]').textContent = notebookErrorMessage(
            error,
            language
          );
          input.setAttribute('aria-invalid', 'true');
          input.focus();
          return;
        }
        done = true;
        close();
        toast.sucesso(t.feito);
      };
      dialog.querySelector('[data-rename-confirm]').addEventListener('click', confirm);
      input.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        confirm();
      });
    },
  });
  return closed.then(() => done);
}
