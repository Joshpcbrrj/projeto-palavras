/**
 * "Verificar arquivo" (12.2; Prompt 4c, parte 3): o botão da tela inicial e o diálogo com o
 * resultado. Conferir não abre nada: só "Abrir Caderno" e "Refazer o Caderno" mudam a visita, e
 * fechar enquanto o arquivo é lido descarta o resultado.
 */

import { DEFAULT_UI_LANGUAGE } from '../config.js';
import { html } from '../core/dom.js';
import { REVIEW_AREAS, ROUTES, navigate } from '../core/nav.js';
import { checkFile } from '../services/file-check.js';
import { translate } from '../services/i18n.js';
import { RECOVERY_TEXTS } from '../services/notebook-recovery.js';
import { settings } from '../services/settings.js';
import { CHECK_ACTIONS, FILE_CHECK_TEXTS as T, fileReport } from '../study/file-check.js';
import { notebookFilesTarget } from '../study/home-actions.js';
import { NOTEBOOK_ACCEPT } from '../study/notebook-file-types.js';
import { openDialog } from './dialog.js';
import { openRebuiltNotebook } from './openNotebooks.js';
import { confirmRebuild } from './rebuildNotebook.js';
import { toast } from './toast.js';

const ICONS = Object.freeze({ ok: '✓', warning: '!', error: '✕', checking: '⏳' });
const ACTION_LABELS = Object.freeze({
  [CHECK_ACTIONS.OPEN]: T.abrir,
  [CHECK_ACTIONS.REBUILD]: T.refazerBotao,
  [CHECK_ACTIONS.ANOTHER]: T.outro,
});

/** O estado, com ícone e texto (a cor só reforça), e as linhas do arquivo. */
function bodyHtml(fileName, { state, title, detail, rows = [] }) {
  return html`<div class="file-check" data-i18n-ignore data-file-check="${state}">
    <p class="file-check__name">${fileName}</p>
    <div
      class="file-check__state file-check__state--${state}"
      role="status"
      tabindex="-1"
      data-file-check-state
    >
      <span class="file-check__icon" aria-hidden="true">${ICONS[state]}</span>
      <span><strong>${title}</strong><small>${detail}</small></span>
    </div>
    ${
      rows.length
        ? html`<dl class="file-check__rows">
            ${rows.map(
              ({ key, label, value }) =>
                html`<div data-check-row="${key}">
                  <dt>${label}</dt>
                  <dd>${value}</dd>
                </div>`
            )}
          </dl>`
        : ''
    }
  </div>`;
}

/**
 * Confere o arquivo e mostra o resultado.
 * @param {File} file
 * @param {object} [deps] injetáveis nos testes: `check`, `go`, `rebuilt` (abre o Caderno refeito)
 *   e `pick` (abre o seletor de novo)
 */
export async function openFileCheck(
  file,
  { check = checkFile, go = navigate, rebuilt = openRebuiltNotebook, pick = () => {} } = {}
) {
  const language = settings.get('idiomaInterface') || DEFAULT_UI_LANGUAGE;
  const t = (text) => translate(text, language);
  const dialog = openDialog({
    titulo: T.titulo,
    body: bodyHtml(file.name, {
      state: 'checking',
      title: t(T.conferindo),
      detail: t(T.conferindoAjuda),
    }),
    buttons: [{ value: 'close', label: T.cancelar, style: 'ghost' }],
  });
  // O diálogo é desenhado antes da leitura, que pode ocupar a página num arquivo grande.
  await new Promise((resolve) => setTimeout(resolve));

  let outcome = null;
  let report;
  try {
    outcome = await check(file, { idioma: language });
    report = fileReport(outcome, language);
  } catch (error) {
    console.error(error);
    report = {
      state: 'error',
      title: t(T.falha),
      detail: t(error.message),
      action: CHECK_ACTIONS.ANOTHER,
    };
  }
  if (!dialog.dialogo.isConnected) return;
  dialog.update({
    body: bodyHtml(file.name, report),
    buttons: [
      { value: 'close', label: T.fechar, style: 'ghost' },
      { value: report.action, label: ACTION_LABELS[report.action], style: 'primary' },
    ],
  });
  // O botão que tinha o foco saiu: ele vai para o resultado, que o leitor de tela lê.
  dialog.dialogo.querySelector('[data-file-check-state]').focus();

  const action = await dialog.closed;
  if (action === CHECK_ACTIONS.ANOTHER) pick();
  else if (action === CHECK_ACTIONS.OPEN) {
    const { route, groups } = notebookFilesTarget([file]);
    go(route, { groups });
  } else if (action === CHECK_ACTIONS.REBUILD) {
    if (!(await confirmRebuild(outcome.recovery, language))) return;
    rebuilt(outcome.recovery.caderno, file.name);
    go(`${ROUTES.REVISAR}?area=${REVIEW_AREAS.NOTEBOOKS}`);
    toast.sucesso(RECOVERY_TEXTS.sucesso);
  }
}

/** Botão "Verificar arquivo", a ajuda e o seletor escondido (em "Continuar"). */
export function fileCheckButtonHtml() {
  return html`<button
      type="button"
      class="menu__review menu__saved"
      id="btnCheckFile"
      aria-describedby="checkFileHelp"
    >
      🔎 ${T.titulo} <span aria-hidden="true">→</span>
    </button>
    <p class="field__help menu__progress-help" id="checkFileHelp">${T.ajuda}</p>
    <input
      type="file"
      id="checkFile"
      accept="${NOTEBOOK_ACCEPT}"
      hidden
      aria-label="${T.seletor}"
    />`;
}

/**
 * Liga o botão. `openCheck` é injetável nos testes.
 * @param {HTMLElement} root
 */
export function bindFileCheckButton(root, { openCheck = openFileCheck } = {}) {
  const input = root.querySelector('#checkFile');
  const button = root.querySelector('#btnCheckFile');
  const pick = () => input.click();
  button.addEventListener('click', pick);
  input.addEventListener('change', () => {
    const [file] = input.files;
    input.value = '';
    if (!file) return;
    // O foco volta para o botão quando o diálogo fecha (no WebKit, clicar não dá foco).
    button.focus();
    openCheck(file, { pick });
  });
}
