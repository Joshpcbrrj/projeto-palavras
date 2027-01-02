/**
 * "Guardar no Caderno" no fim do estudo (Prompt 6, Decisão 124e): os botões "Criar Caderno" e
 * "Adicionar ao caderno" e o diálogo que acrescenta o material a um Caderno aberto.
 *
 * O Caderno fica em "Cadernos abertos" nos dois casos, com a versão nova no próximo download, e
 * "Caderno pronto para baixar" aparece em seguida. Nada é guardado no navegador. O "Adicionar ao
 * caderno" do editor, com a posição do conteúdo, fica em `js/screens/content/add.js`.
 */

import { html, render } from '../core/dom.js';
import { translate } from '../services/i18n.js';
import { UPLOAD_STATES, readNotebookFiles, uploadState } from '../services/uploaded-notebook.js';
import { NOTEBOOK_ACCEPT } from '../study/notebook-file-types.js';
import { compareVersions } from '../study/open-notebooks.js';
import { needsMixed } from '../study/notebook-type-change.js';
import { notebookType } from '../study/notebook-types.js';
import { openDialog } from './dialog.js';
import { lessonDetailsEditor, materialLessonType } from './lessonDetailsForm.js';
import {
  CREATE_NOTEBOOK_TEXTS,
  openCreateNotebook,
  rebuildUploadedJson,
  showNotebookError,
  uploadStateHtml,
  variantSelectHtml,
} from './notebookActions.js';
import { chosenVariant, currentLanguage } from './notebookActions/common.js';
import {
  addContentToNotebook,
  openCreatedNotebook,
  openLightNotebooks,
  openNotebookEntries,
  openRebuiltNotebook,
  registerNotebookFile,
  showOpenNotebookVersion,
} from './openNotebooks.js';
import { versionsNoticeHtml } from './openNotebooks/card.js';
import { NO_CHANGE, askTurnMixed } from './restrictedType.js';
import { toast } from './toast.js';

/** Textos da lista (os mesmos do "Adicionar ao caderno" do editor). */
const CHOICE_TEXTS = Object.freeze({
  abertos: 'Cadernos abertos',
  nenhum: 'Nenhum Caderno aberto.',
  abrirOutro: 'Abrir outro caderno…',
  antiga:
    'O conteúdo vai entrar na versão mais antiga, que está aberta. Para usar a mais recente, escolha antes em "Cadernos abertos", na tela Revisar.',
});

/**
 * Liga os botões do Caderno de uma tela.
 * @param {HTMLElement} root
 * @param {() => object|null} getMaterial campos de `createPackage` do material atual (ou
 *   null, se não houver material para usar)
 * @param {{onKept?: (material: object) => void}} [options] `onKept`, quando o material já está num
 *   Caderno aberto, que avisa por conta própria até o download
 */
export function bindNotebookButtons(root, getMaterial, { onKept } = {}) {
  root.querySelector('#btnCreateNotebook')?.addEventListener('click', () => {
    const material = getMaterial();
    if (!material) return;
    openCreateNotebook(material, {
      onCreated(notebook, { hoje, previousType }) {
        openCreatedNotebook(notebook, { previousType });
        onKept?.(material);
        showOpenNotebookVersion(notebook.id, { hoje });
      },
    });
  });
  root.querySelector('#btnAppendNotebook')?.addEventListener('click', () => {
    const material = getMaterial();
    if (material) openAppendLesson(material, { onKept: () => onKept?.(material) });
  });
}

/** A situação de um Caderno da visita, pelo `id`: pronto, à espera do JSON ou com duas cópias. */
const openState = (id) =>
  uploadState({
    notebooks: openNotebookEntries().filter((entry) => entry.id === id),
    lightOnes: openLightNotebooks().filter((entry) => entry.id === id),
  });

/** Os Cadernos da visita, um por `id`: sem os dados, aparece o nome do arquivo, como no card. */
function notebookChoices() {
  const light = new Map(openLightNotebooks().map(({ id, fileName }) => [id, fileName]));
  return [
    ...openNotebookEntries().map(({ id, caderno }) => ({ id, titulo: caderno.titulo })),
    ...[...light].map(([id, titulo]) => ({ id, titulo })),
  ];
}

/** O aviso de que o Caderno aberto é mais antigo que outro arquivo dele, também aberto na visita. */
function olderVersionHtml(openEntry) {
  const newest = openEntry && compareVersions(openEntry)?.mostRecent.versaoConteudo;
  if (!newest || newest <= openEntry.caderno.versaoConteudo) return '';
  return html`<div data-older-version>
    ${versionsNoticeHtml(openEntry)}
    <p class="notebook-notice" role="note">${CHOICE_TEXTS.antiga}</p>
  </div>`;
}

/** A lista dos Cadernos abertos. */
function choicesHtml(chosen) {
  const choices = notebookChoices();
  return html`<fieldset class="content-add__choices">
    <legend class="field__label">${CHOICE_TEXTS.abertos}</legend>
    ${
      choices.length
        ? choices.map(
            ({ id, titulo }) => html`<label class="content-add__choice">
              <input
                type="radio"
                name="targetNotebook"
                value="${id}"
                ${id === chosen ? html`checked` : ''}
              />
              <span data-i18n-ignore>${titulo}</span>
            </label>`
          )
        : html`<p class="text-soft text-small">${CHOICE_TEXTS.nenhum}</p>`
    }
  </fieldset>`;
}

/**
 * Diálogo "Adicionar ao caderno" do fim do estudo (P5c): a pessoa escolhe um Caderno aberto ou abre
 * outro ali mesmo (`.shn`, JSON, PDF ou EPUB), escolhe a variante e os dados do conteúdo, e o
 * material atual entra no fim. Cada arquivo é validado antes de abrir e nunca é alterado.
 * @param {object} material campos de `createPackage`
 * @param {object} [options]
 * @param {() => Date} [options.hoje]
 * @param {object} [options.readers] `readPdf` e `readEpub`, injetáveis para testes
 * @param {() => void} [options.onKept] quando o material entrou no Caderno
 * @returns {Promise<object|null>} o Caderno com o conteúdo novo, ou null se cancelado
 */
export function openAppendLesson(
  material,
  { hoje: today = () => new Date(), readers = {}, onKept } = {}
) {
  const t = CREATE_NOTEBOOK_TEXTS;
  const isReady = (id) => openState(id).state === UPLOAD_STATES.READY;
  const initial = notebookChoices();
  let chosen = (initial.find(({ id }) => isReady(id)) ?? initial[0])?.id;
  let errors = [];
  let result = null;
  const { closed } = openDialog({
    wide: true,
    titulo: t.appendTitle,
    focus: 'input[name="targetNotebook"]:checked, [data-open-notebook]',
    body: html`<div data-notebook-choices>${choicesHtml(chosen)}</div>
      <div class="field">
        <p>
          <button type="button" class="btn btn--secondary btn--small" data-open-notebook>
            ${CHOICE_TEXTS.abrirOutro}
          </button>
          <input
            type="file"
            class="sr-only"
            id="uploadedNotebook"
            accept="${NOTEBOOK_ACCEPT}"
            multiple
            tabindex="-1"
            aria-hidden="true"
          />
        </p>
        <span class="field__help">${t.uploadHelp}</span>
      </div>
      <div data-upload-state aria-live="polite"></div>
      ${variantSelectHtml(material)}
      <div data-lesson-details-host></div>
      <p class="notebook-notice" data-notebook-status data-i18n-ignore role="alert"></p>
      <div class="dialog__actions">
        <button type="button" class="btn btn--ghost" data-close>${t.cancel}</button>
        <button type="button" class="btn btn--primary" data-append-lesson disabled>
          ${t.confirmAppend}
        </button>
      </div>`,
    bind(dialog, close) {
      const choices = dialog.querySelector('[data-notebook-choices]');
      const input = dialog.querySelector('#uploadedNotebook');
      const area = dialog.querySelector('[data-upload-state]');
      const button = dialog.querySelector('[data-append-lesson]');
      const host = dialog.querySelector('[data-lesson-details-host]');
      // Tipo, campos e etiquetas da lição nova (E03 2/2): dependem do tipo do Caderno escolhido.
      let details = null;
      let detailsFor = null;
      const update = () => {
        const upload = openState(chosen);
        render(
          area,
          html`${uploadStateHtml(upload, errors)} ${olderVersionHtml(upload.openEntry)}`
        );
        dialog.querySelector('[data-notebook-status]').textContent = '';
        const notebook = upload.state === UPLOAD_STATES.READY ? upload.openEntry.caderno : null;
        button.disabled = !notebook;
        if (notebook === detailsFor) return;
        detailsFor = notebook;
        render(host, '');
        details = notebook
          ? lessonDetailsEditor(host, {
              notebookType: notebookType(notebook),
              mode: material.tipo,
              tipo: materialLessonType(material),
              notebook,
            })
          : null;
      };
      const redraw = () => {
        render(choices, choicesHtml(chosen));
        update();
      };
      update();

      choices.addEventListener('change', (e) => {
        chosen = e.target.value;
        errors = [];
        update();
      });
      dialog.querySelector('[data-open-notebook]').addEventListener('click', () => input.click());
      input.addEventListener('change', async () => {
        const files = Array.from(input.files || []);
        input.value = '';
        if (!files.length) return;
        area.textContent = translate(t.lendo, currentLanguage());
        button.disabled = true;
        const read = await readNotebookFiles(files, readers);
        if (!dialog.isConnected) return;
        errors = read.errors;
        for (const { material: opened, file } of read.inputs) {
          registerNotebookFile(opened, file);
          chosen = opened.id;
        }
        redraw();
      });

      area.addEventListener('click', async (e) => {
        if (e.target.closest('[data-choose-json]')) {
          input.click();
          return;
        }
        const rebuild = e.target.closest('[data-rebuild-json]');
        if (!rebuild) return;
        const { leve: light } = openState(chosen);
        const rebuilt = await rebuildUploadedJson(light, today(), rebuild);
        if (!rebuilt) return;
        openRebuiltNotebook(rebuilt.caderno, light.fileName);
        chosen = rebuilt.id;
        errors = [];
        redraw();
        // O botão saiu com o aviso: o foco segue para os dados do conteúdo, que acabaram de abrir.
        host.querySelector('[data-lesson-type-select]')?.focus();
      });

      button.addEventListener('click', async () => {
        const upload = openState(chosen);
        if (upload.state !== UPLOAD_STATES.READY) return;
        const { id, caderno: notebook } = upload.openEntry;
        const moment = today();
        try {
          const licao = details.read();
          // Tipo de lição que o Caderno não aceita: o aviso e "Tornar Misto" (E12).
          const answer = needsMixed(notebook, licao.tipo)
            ? await askTurnMixed(notebookType(notebook), licao.tipo)
            : NO_CHANGE;
          if (!answer) return;
          result = addContentToNotebook(
            openNotebookEntries().findIndex((entry) => entry.id === id),
            { material, variante: chosenVariant(dialog, material), licao },
            { turnMixed: answer.turnMixed, hoje: moment }
          ).caderno;
        } catch (error) {
          showNotebookError(dialog, error);
          return;
        }
        close();
        toast.sucesso(t.lessonAdded);
        onKept?.();
        showOpenNotebookVersion(id, { hoje: moment });
      });
    },
  });
  return closed.then(() => result);
}
