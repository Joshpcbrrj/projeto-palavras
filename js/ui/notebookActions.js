/**
 * Criar e converter um Caderno (fases P5a, P5b, P5g e P7): os botões do fim do estudo, o diálogo e a
 * versão nova para download. O "Adicionar ao caderno" e as ligações dos botões ficam em
 * `addToNotebook.js`, que usa os Cadernos abertos.
 *
 * A lógica fica em `js/study/notebook-material.js` (criar, converter, incrementar e idioma); o
 * download usa o painel do Prompt 10 (`notebookDownload.js`), com a versão montada por `notebookForDownload`.
 *
 * As partes ficam em `js/ui/notebookActions/` (Prompt 2, Decisão 68): `common.js` (textos e
 * auxiliares), `upload.js` (o Caderno enviado e o "Refazer"), `lessonList.js` (a lista
 * das lições) e `newVersion.js` (a versão nova para download). Este arquivo reexporta o que as
 * telas usam.
 */

import { baseLanguage } from '../config.js';
import { html } from '../core/dom.js';
import { convertToNotebook, createNotebookFromMaterial } from '../study/notebook-material.js';
import {
  bindNotebookOptions,
  lessonDetailsEditor,
  materialLessonType,
  notebookOptionsSummary,
  notebookTypeFieldHtml,
  notebookTypeNoticesHtml,
  readNotebookOptions,
  reviewModeFieldsHtml,
} from './lessonDetailsForm.js';
import { bindMoreOptions, moreOptionsHtml } from './moreOptions.js';
import { openDialog } from './dialog.js';
import { NO_CHANGE, askTurnMixed } from './restrictedType.js';
import { needsMixed } from '../study/notebook-type-change.js';
import { toast } from './toast.js';
import {
  CREATE_NOTEBOOK_TEXTS,
  baseName,
  chosenVariant,
  showNotebookError,
  variantSelectHtml,
} from './notebookActions/common.js';
import { showNewVersion } from './notebookActions/newVersion.js';

export {
  CREATE_NOTEBOOK_TEXTS,
  showNotebookError,
  variantSelectHtml,
} from './notebookActions/common.js';
export { rebuildUploadedJson, uploadStateHtml } from './notebookActions/upload.js';
export { goToLesson, lessonListHtml } from './notebookActions/lessonList.js';
export { showNewVersion } from './notebookActions/newVersion.js';

/** Botões do Caderno no fim do estudo, com o que vai para ele (`help`). */
export function notebookButtonsHtml(help) {
  const t = CREATE_NOTEBOOK_TEXTS;
  return html`<div class="actions">
      <button type="button" class="btn btn--primary" id="btnCreateNotebook">${t.create}</button>
      <button type="button" class="btn btn--secondary" id="btnAppendNotebook">
        ${t.append}
      </button>
    </div>
    <p class="field__help">${help}</p>`;
}

/**
 * Diálogo "Criar Caderno" (P5a) ou "Converter em Caderno" (P5b), na ordem do "Criar Caderno" da tela
 * inicial: o título, o tipo e o idioma do Caderno; a variante e o tipo do conteúdo; e "Mais opções".
 * O idioma-base do Caderno vem da variante e não muda depois.
 * @param {object} material campos de `createPackage` (o material atual ou o arquivo aberto)
 * @param {object} [options]
 * @param {boolean} [options.converter]
 * @param {() => Date} [options.hoje]
 * @param {(notebook: object, info: {hoje: Date, previousType?: string}) => void} [options.onCreated] o que
 *   fazer com o Caderno criado (padrão: mostrar a versão para baixar); `previousType`, o tipo escolhido
 *   antes do "Tornar Misto"
 * @returns {Promise<object|null>} o Caderno criado, ou null se cancelado
 */
export function openCreateNotebook(
  material,
  {
    converter: convert = false,
    hoje: today = () => new Date(),
    onCreated = (notebook, { hoje }) => showNewVersion(notebook, { hoje }),
  } = {}
) {
  const t = CREATE_NOTEBOOK_TEXTS;
  let created = null;
  const { closed } = openDialog({
    wide: true,
    titulo: convert ? t.convertTitle : t.createTitle,
    body: html`<label class="field">
        <span class="field__label">${t.notebookTitle}</span>
        <input class="input" id="notebookTitle" maxlength="200" value="${material.titulo || ''}" />
      </label>
      <div class="dialog__pair">
        ${notebookTypeFieldHtml()}
        <div class="field">
          <p class="field__label">${t.idiomaCaderno}</p>
          <p class="dialog__value"><span data-notebook-language>${baseName(baseLanguage(material.idioma))}</span></p>
          <span class="field__help">${t.fixedLanguage}</span>
        </div>
      </div>
      ${notebookTypeNoticesHtml()}
      <section class="dialog__section">
        <h3 class="dialog__heading">${t.primeiroConteudo}</h3>
        <div data-lesson-type-host></div>
        ${variantSelectHtml(material)}
      </section>
      ${moreOptionsHtml(
        html`<label class="field">
            <span class="field__label">${t.criador}</span>
            <input class="input" id="notebookCreator" maxlength="200" />
          </label>
          <div class="dialog__pair">${reviewModeFieldsHtml()}</div>
          <div data-lesson-details-host></div>`
      )}
      <p class="notebook-notice" data-notebook-status data-i18n-ignore role="alert"></p>
      <div class="dialog__actions">
        <button type="button" class="btn btn--ghost" data-close>${t.cancel}</button>
        <button type="button" class="btn btn--primary" data-create-notebook>
          ${t.confirmCreate}
        </button>
      </div>`,
    bind(dialog, close) {
      // Tipo, campos e etiquetas da primeira lição (E03 2/2), pelo tipo escolhido do Caderno.
      const details = lessonDetailsEditor(dialog.querySelector('[data-lesson-details-host]'), {
        mode: material.tipo,
        tipo: materialLessonType(material),
        plain: true,
        typeHost: dialog.querySelector('[data-lesson-type-host]'),
      });
      bindNotebookOptions(dialog, (type) => details.setNotebookType(type));
      const more = bindMoreOptions(dialog, () => [
        ...notebookOptionsSummary(dialog),
        ...details.summary(),
      ]);
      dialog.querySelector('[data-create-notebook]').addEventListener('click', async () => {
        let lesson;
        let chosen;
        try {
          lesson = details.read();
          chosen = readNotebookOptions(dialog);
        } catch (error) {
          showNotebookError(dialog, error);
          more.reveal(error);
          return;
        }
        // Tipo de lição que o tipo escolhido não aceita: o aviso e "Tornar Misto" (E12).
        const answer = needsMixed({ tipo: chosen.tipo }, lesson.tipo)
          ? await askTurnMixed(chosen.tipo, lesson.tipo)
          : NO_CHANGE;
        if (!answer) return;
        const moment = today();
        try {
          const options = {
            titulo: dialog.querySelector('#notebookTitle').value,
            criador: dialog.querySelector('#notebookCreator').value,
            variante: chosenVariant(dialog, material),
            hoje: moment,
            ...chosen,
            ...(answer.turnMixed ? { tipo: 'misto' } : {}),
            licao: lesson,
          };
          created = convert
            ? convertToNotebook(material, options)
            : createNotebookFromMaterial(material, options);
        } catch (error) {
          showNotebookError(dialog, error);
          more.reveal(error);
          return;
        }
        close();
        toast.sucesso(t.created);
        onCreated(created, {
          hoje: moment,
          ...(answer.turnMixed ? { previousType: chosen.tipo } : {}),
        });
      });
    },
  });
  return closed.then(() => created);
}
