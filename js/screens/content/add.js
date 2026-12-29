/**
 * "Adicionar ao caderno" do editor geral (Prompt 3, 1/2; demo aprovada): escolher um Caderno
 * aberto, abrir outro arquivo de Caderno ali mesmo ou criar um Caderno novo com este conteúdo;
 * "Onde entra"; o aviso de tipo restrito com "Tornar Misto" (E12). Só monta e liga: as regras
 * ficam em `js/study/content-editor.js` e em `js/study/written-lesson.js`. Nada é guardado no
 * navegador: o Caderno só fica guardado quando a pessoa salva o `.shn` ou o JSON.
 */

import { DEFAULT_UI_LANGUAGE, NOTEBOOK_TYPES } from '../../config.js';
import { html, render } from '../../core/dom.js';
import { isEpubFile, readEpubFile } from '../../epub/importer.js';
import { NOTEBOOK_FILES } from '../../files/importer.js';
import { readFile } from '../../pdf/importer.js';
import { translate } from '../../services/i18n.js';
import { settings } from '../../services/settings.js';
import {
  END_POSITION,
  POSITION_TEXTS,
  contentLessonInput,
  notebookTypeFor,
  positionOptions,
} from '../../study/content-editor.js';
import { NOTEBOOK_ACCEPT } from '../../study/notebook-file-types.js';
import { MAX_TITLE } from '../../study/notebook-manage.js';
import { notebookErrorMessage } from '../../study/notebook-material.js';
import { NOTEBOOK_FORMAT, NotebookError } from '../../study/notebook.js';
import { notebookType } from '../../study/notebook-types.js';
import { needsMixed } from '../../study/notebook-type-change.js';
import { createWrittenNotebook } from '../../study/written-lesson.js';
import { openDialog } from '../../ui/dialog.js';
import {
  bindNotebookOptions,
  notebookOptionsHtml,
  readNotebookOptions,
} from '../../ui/lessonDetailsForm.js';
import { CREATE_NOTEBOOK_TEXTS } from '../../ui/notebookActions.js';
import {
  addContentToNotebook,
  notifyOpenNotebooks,
  openCreatedNotebook,
  openNotebookEntries,
  registerNotebookFile,
} from '../../ui/openNotebooks.js';
import { NO_CHANGE, askTurnMixed } from '../../ui/restrictedType.js';
import { toast } from '../../ui/toast.js';
import { WRITTEN_LESSON_TEXTS } from '../../ui/writtenLesson.js';

/** Textos do diálogo (traduzidos pelo catálogo, nos 8 idiomas). */
export const ADD_CONTENT_TEXTS = Object.freeze({
  titulo: 'Adicionar ao caderno',
  abertos: 'Cadernos abertos',
  nenhum: 'Nenhum Caderno aberto.',
  abrirOutro: 'Abrir outro caderno…',
  criarNovo: 'Criar caderno novo com este conteúdo',
  naoCaderno: 'Este arquivo não é um Caderno.',
  adicionar: 'Adicionar',
  cancelar: 'Cancelar',
});

/** Valor da escolha "Criar caderno novo". */
const NEW_NOTEBOOK = Symbol('novo');

const uiLanguage = () => settings.get('idiomaInterface') || DEFAULT_UI_LANGUAGE;

/** Lista dos Cadernos abertos (com os dados) e a escolha "Criar caderno novo". */
function choicesHtml(entries, chosen) {
  const t = ADD_CONTENT_TEXTS;
  return html`<fieldset class="content-add__choices">
    <legend class="field__label">${t.abertos}</legend>
    ${
      entries.length
        ? entries.map(
            (entry, i) => html`<label class="content-add__choice">
              <input
                type="radio"
                name="contentNotebook"
                value="${i}"
                ${entry.id === chosen ? html`checked` : ''}
              />
              <span data-i18n-ignore>${entry.caderno.titulo}</span>
            </label>`
          )
        : html`<p class="text-soft text-small">${t.nenhum}</p>`
    }
    <label class="content-add__choice">
      <input
        type="radio"
        name="contentNotebook"
        value="novo"
        ${chosen === NEW_NOTEBOOK ? html`checked` : ''}
      />
      <span>${t.criarNovo}</span>
    </label>
  </fieldset>`;
}

/** "Onde entra": no fim, no início e depois de cada lição do Caderno escolhido. */
function positionHtml(notebook) {
  const language = uiLanguage();
  return html`<label class="field">
    <span class="field__label">${POSITION_TEXTS.rotulo}</span>
    <select class="input" data-content-position>
      ${positionOptions(notebook).map(
        (option) =>
          html`<option value="${option.value}" ${option.value === END_POSITION ? html`selected` : ''}>
            ${translate(option.texto, language).replace('{n}', option.n)}
          </option>`
      )}
    </select>
  </label>`;
}

/** Título, criador e opções do Caderno novo, com o tipo sugerido para o conteúdo. */
function newNotebookHtml(type) {
  const t = CREATE_NOTEBOOK_TEXTS;
  return html`${notebookOptionsHtml({ tipo: notebookTypeFor(type) })}
    <label class="field">
      <span class="field__label">${t.notebookTitle}</span>
      <input class="input" id="notebookTitle" maxlength="${MAX_TITLE}" data-i18n-ignore />
    </label>
    <label class="field">
      <span class="field__label">${t.criador}</span>
      <input class="input" id="notebookCreator" maxlength="${MAX_TITLE}" data-i18n-ignore />
    </label>
    <p class="field__help">${WRITTEN_LESSON_TEXTS.guardar}</p>`;
}

/** Corpo do diálogo. */
function bodyHtml() {
  const t = ADD_CONTENT_TEXTS;
  return html`<div data-content-choices></div>
    <p>
      <button type="button" class="btn btn--secondary btn--small" data-open-notebook>
        ${t.abrirOutro}
      </button>
      <input
        type="file"
        class="sr-only"
        accept="${NOTEBOOK_ACCEPT}"
        data-notebook-file
        tabindex="-1"
        aria-hidden="true"
      />
    </p>
    <div data-content-target></div>
    <p class="notebook-notice" data-add-status data-i18n-ignore role="alert"></p>
    <div class="dialog__actions">
      <button type="button" class="btn btn--ghost" data-close>${t.cancelar}</button>
      <button type="button" class="btn btn--primary" data-confirm-add>${t.adicionar}</button>
    </div>`;
}

/** Lê os arquivos de Caderno escolhidos e os abre na visita (como na tela Revisar). */
async function openNotebookFiles(files, dialog) {
  let openedFull = false;
  let openedBroken = false;
  for (const file of files) {
    const materials = await (isEpubFile(file) ? readEpubFile(file) : readFile(file));
    if (!dialog.isConnected) return;
    for (const material of materials) {
      if (material.formato !== NOTEBOOK_FORMAT) throw new Error(ADD_CONTENT_TEXTS.naoCaderno);
      openedFull ||= material.arquivo === NOTEBOOK_FILES.FULL;
      openedBroken ||= material.arquivo === NOTEBOOK_FILES.BROKEN;
      registerNotebookFile(material, file);
    }
  }
  notifyOpenNotebooks({ openedFull, openedBroken });
}

/** Mostra a recusa no diálogo e num aviso, no idioma da interface. */
function showError(dialog, error) {
  if (!(error instanceof NotebookError)) console.error(error);
  const message = notebookErrorMessage(error, uiLanguage());
  dialog.querySelector('[data-add-status]').textContent = message;
  toast.erro(message);
}

/**
 * Cria o Caderno novo com o conteúdo, com "Tornar Misto" quando o tipo escolhido não aceita o
 * tipo do conteúdo (o Conteúdo livre só entra no Misto, D4).
 * @returns {Promise<boolean>} criado
 */
async function createNotebook(dialog, content, today) {
  const options = readNotebookOptions(dialog);
  const answer = needsMixed({ tipo: options.tipo }, content.tipo)
    ? await askTurnMixed(options.tipo, content.tipo)
    : NO_CHANGE;
  if (!answer) return false;
  const notebook = createWrittenNotebook(
    {
      titulo: dialog.querySelector('#notebookTitle').value,
      criador: dialog.querySelector('#notebookCreator').value,
      idioma: content.idioma,
      ...options,
      ...(answer.turnMixed ? { tipo: NOTEBOOK_TYPES.MIXED } : {}),
      licao: contentLessonInput(content),
    },
    { hoje: today }
  );
  openCreatedNotebook(notebook, answer.turnMixed ? { previousType: options.tipo } : {});
  toast.sucesso(CREATE_NOTEBOOK_TEXTS.created);
  return true;
}

/**
 * Cadernos abertos que podem receber o conteúdo: os que não estão com duas cópias diferentes
 * esperando a escolha da pessoa (Estabilização 09).
 */
const availableNotebooks = () => openNotebookEntries().filter((item) => !item.conflict);

/**
 * Acrescenta o conteúdo ao Caderno aberto escolhido, na posição escolhida.
 * @returns {Promise<boolean>} acrescentado
 */
async function addToOpen(dialog, content, id, today, refresh) {
  const entry = availableNotebooks().find((item) => item.id === id);
  if (!entry) {
    refresh();
    return false;
  }
  const type = notebookType(entry.caderno);
  const answer = needsMixed(entry.caderno, content.tipo)
    ? await askTurnMixed(type, content.tipo)
    : NO_CHANGE;
  if (!answer) return false;
  const index = openNotebookEntries().findIndex((item) => item.id === id);
  const current = openNotebookEntries()[index];
  const position = dialog.querySelector('[data-content-position]').value;
  if (
    current !== entry ||
    !positionOptions(current.caderno).some((option) => option.value === position)
  ) {
    refresh();
    return false;
  }
  addContentToNotebook(
    index,
    { ...contentLessonInput(content), idioma: content.idioma },
    {
      turnMixed: answer.turnMixed,
      posicao: position,
      hoje: today,
    }
  );
  toast.sucesso(WRITTEN_LESSON_TEXTS.licaoAcrescentada);
  return true;
}

/**
 * Abre o diálogo "Adicionar ao caderno".
 * @param {object} content o conteúdo do editor (já validado por `contentLesson`)
 * @param {{hoje?: () => Date, destino?: string}} [options] `destino`: o `id` do Caderno aberto
 *   já escolhido (o "Novo conteúdo" do card, parte 1c)
 * @returns {Promise<boolean>} o conteúdo entrou num Caderno
 */
export function openAddContent(content, { hoje: today = () => new Date(), destino } = {}) {
  let done = false;
  const { closed } = openDialog({
    wide: true,
    titulo: ADD_CONTENT_TEXTS.titulo,
    body: bodyHtml(),
    focus: 'input[name="contentNotebook"]',
    bind(dialog, close) {
      const target = dialog.querySelector('[data-content-target]');
      const choices = dialog.querySelector('[data-content-choices]');
      const status = dialog.querySelector('[data-add-status]');
      const confirm = dialog.querySelector('[data-confirm-add]');
      let entries = availableNotebooks();
      let chosen = destino ?? entries[0]?.id ?? NEW_NOTEBOOK;
      const draft = document.createElement('div');
      const drawTarget = (position = END_POSITION) => {
        status.textContent = '';
        if (chosen === NEW_NOTEBOOK) {
          target.replaceChildren(draft);
          if (!draft.hasChildNodes()) {
            render(draft, newNotebookHtml(content.tipo));
            bindNotebookOptions(dialog, () => {});
          }
          return;
        }
        const entry = entries.find((item) => item.id === chosen);
        if (!entry) {
          chosen = null;
          target.replaceChildren();
          status.textContent = translate('Escolha o Caderno', uiLanguage());
          choices.querySelector('input').focus();
          return;
        }
        render(target, positionHtml(entry.caderno));
        const select = target.querySelector('select');
        select.value = position;
        if (!select.value) {
          status.textContent = translate('Esta posição não existe no Caderno.', uiLanguage());
          select.focus();
        }
      };
      const draw = (position) => {
        entries = availableNotebooks();
        render(choices, choicesHtml(entries, chosen));
        drawTarget(position);
      };
      const refresh = () => draw(target.querySelector('[data-content-position]')?.value);
      choices.addEventListener('change', (e) => {
        chosen = e.target.value === 'novo' ? NEW_NOTEBOOK : entries[Number(e.target.value)].id;
        drawTarget();
      });
      const openButton = dialog.querySelector('[data-open-notebook]');
      const fileInput = dialog.querySelector('[data-notebook-file]');
      openButton.addEventListener('click', () => fileInput.click());
      fileInput.addEventListener('change', async () => {
        const files = Array.from(fileInput.files);
        fileInput.value = '';
        if (!files.length) return;
        const before = new Set(entries.map((item) => item.id));
        const initialChoice = chosen;
        openButton.disabled = confirm.disabled = true;
        try {
          await openNotebookFiles(files, dialog);
          if (!dialog.isConnected) return;
        } catch (error) {
          showError(dialog, error);
          return;
        } finally {
          openButton.disabled = confirm.disabled = false;
        }
        const added = availableNotebooks().find((item) => !before.has(item.id));
        if (
          added &&
          chosen === initialChoice &&
          (chosen === NEW_NOTEBOOK || availableNotebooks().some((item) => item.id === chosen))
        ) {
          chosen = added.id;
          draw();
        } else {
          refresh();
        }
      });
      confirm.addEventListener('click', async () => {
        try {
          done =
            chosen === NEW_NOTEBOOK
              ? await createNotebook(dialog, content, today())
              : await addToOpen(dialog, content, chosen, today(), refresh);
        } catch (error) {
          showError(dialog, error);
          return;
        }
        if (done) close();
      });
      draw();
    },
  });
  return closed.then(() => done);
}
