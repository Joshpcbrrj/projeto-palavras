/**
 * Criar, converter e incrementar um Caderno (fases P5a, P5b, P5c, P5g e P7): os botões da
 * área de exportação, os diálogos de cada ação e a versão nova para download.
 *
 * A lógica fica em `js/study/notebook-material.js` (criar, converter, incrementar e idioma) e
 * em `js/services/uploaded-notebook.js` (ler o Caderno enviado); o download usa o painel do
 * Prompt 10 (`notebookDownload.js`), com a versão montada por `notebookForDownload`.
 */

import { LANGUAGES, BASE_LANGUAGES, DEFAULT_UI_LANGUAGE, baseLanguage } from '../config.js';
import { html, render } from '../core/dom.js';
import { formatShortDate } from '../core/utils.js';
import { notebookForDownload } from '../services/notebook-files.js';
import {
  UPLOAD_STATES,
  UPLOAD_MESSAGES,
  readUploadedNotebook,
  uploadState,
} from '../services/uploaded-notebook.js';
import { RECOVERY_TEXTS, formatText, rebuildNotebookJson } from '../services/notebook-recovery.js';
import { translate } from '../services/i18n.js';
import { settings } from '../services/settings.js';
import { notebookEntry } from '../pdf/importer.js';
import { NotebookError, NOTEBOOK_MESSAGES, pendingBrokenCopyNotice } from '../study/notebook.js';
import {
  convertToNotebook,
  createNotebookFromMaterial,
  appendLessonFromMaterial,
  notebookLessons,
  notebookErrorMessage,
  newVersionState,
  lessonVariant,
  selectableVariants,
} from '../study/notebook-material.js';
import { emptyOpenNotebooksState, registerOpenNotebook } from '../study/open-notebooks.js';
import { repeatedNotice, repeatedWords } from '../study/notebook-repeated.js';
import { OUT_OF_STUDY_MARK } from '../study/notebook-content.js';
import { inReview } from '../study/review-mode.js';
import { downloadBaseName, openedFileName } from '../study/notebook-name.js';
import { TAGS_LABEL, lessonTypeName, notebookType } from '../study/notebook-types.js';
import { downloadFromPanel, notebookDownloadHtml } from './notebookDownload.js';
import {
  bindNotebookOptions,
  lessonDetailsEditor,
  notebookOptionsHtml,
  readNotebookOptions,
} from './lessonDetailsForm.js';
import { openDialog, confirmDialog } from './dialog.js';
import { NO_CHANGE, askTurnMixed } from './restrictedType.js';
import { needsMixed, turnMixed } from '../study/notebook-type-change.js';
import { toast } from './toast.js';

/** Textos fixos das ações do Caderno (traduzidos pelo catálogo, nos 8 idiomas). */
export const CREATE_NOTEBOOK_TEXTS = Object.freeze({
  group: 'Caderno de Estudos',
  create: '📓 Criar Caderno',
  append: '➕ Incrementar ao Caderno',
  converter: '📓 Converter em Caderno',
  areaHelp:
    'O Caderno junta lições de um mesmo idioma, com revisão espaçada. Ele usa o material atual, com o progresso.',
  createTitle: 'Criar Caderno',
  convertTitle: 'Converter em Caderno',
  appendTitle: 'Incrementar ao Caderno',
  notebookTitle: 'Título do Caderno',
  criador: 'Criado por (opcional)',
  idiomaCaderno: 'Idioma do Caderno',
  fixedLanguage: 'O idioma do Caderno não muda depois.',
  variante: 'Variante desta lição',
  variantHelp: 'Vem do material. A sua escolha vale mais que a detecção automática.',
  confirmCreate: 'Criar Caderno',
  confirmAppend: 'Acrescentar lição',
  cancel: 'Cancelar',
  fechar: 'Fechar',
  upload: 'Arquivo do Caderno (JSON, PDF ou EPUB)',
  uploadHelp: 'O arquivo enviado não é alterado: o app gera uma versão nova para baixar.',
  escolherJson: 'Escolher o JSON deste Caderno',
  lendo: 'Lendo o Caderno…',
  withoutFile: 'Envie o JSON, o PDF ou o EPUB do Caderno.',
  fullWithoutJson:
    'Você enviou um Caderno completo sem o JSON. Use "Salvar meu Caderno" para guardar o JSON separado.',
  pronto: 'Caderno pronto para baixar',
  created: 'Caderno criado.',
  lessonAdded: 'Lição adicionada ao Caderno.',
  licoes: 'Lições',
  versao: 'Versão do conteúdo',
  idioma: 'Idioma',
  status: 'Status do caderno',
});

const currentLanguage = () => settings.get('idiomaInterface') || DEFAULT_UI_LANGUAGE;
const baseName = (base) => BASE_LANGUAGES[base]?.nome || base;

/** Botões do Caderno na área de exportação, junto das opções PDF e EPUB. */
export function notebookButtonsHtml() {
  const t = CREATE_NOTEBOOK_TEXTS;
  return html`<div class="actions actions--export" role="group" aria-label="${t.group}">
      <button type="button" class="btn btn--secondary" id="btnCreateNotebook">${t.create}</button>
      <button type="button" class="btn btn--secondary" id="btnAppendNotebook">
        ${t.append}
      </button>
    </div>
    <p class="field__help">${t.areaHelp}</p>`;
}

/**
 * Liga os botões do Caderno de uma tela.
 * @param {HTMLElement} root
 * @param {() => object|null} getMaterial campos de `createPackage` do material atual (ou
 *   null, se não houver material para usar)
 */
export function bindNotebookButtons(root, getMaterial) {
  root.querySelector('#btnCreateNotebook')?.addEventListener('click', () => {
    const material = getMaterial();
    if (material) openCreateNotebook(material);
  });
  root.querySelector('#btnAppendNotebook')?.addEventListener('click', () => {
    const material = getMaterial();
    if (material) openAppendLesson(material);
  });
}

/** Seletor da variante da lição, só nos idiomas com mais de uma variante. */
export function variantSelectHtml(material) {
  const options = selectableVariants(material.idioma);
  if (!options.length) return '';
  const t = CREATE_NOTEBOOK_TEXTS;
  return html`<label class="field">
    <span class="field__label">${t.variante}</span>
    <select class="input" id="notebookVariant">
      ${options.map(
        (code) =>
          html`<option value="${code}" ${code === material.idioma ? html`selected` : ''}>
            ${LANGUAGES[code].nome}
          </option>`
      )}
    </select>
    <span class="field__help">${t.variantHelp}</span>
  </label>`;
}

/** Variante escolhida no diálogo (ou a do material, sem seletor). */
const chosenVariant = (dialog, material) =>
  lessonVariant(material, dialog.querySelector('#notebookVariant')?.value);

/** Mostra um erro do Caderno no diálogo e num aviso, já no idioma da interface. */
export function showNotebookError(dialog, error) {
  // Recusas previstas (outro idioma, material que não converte) não são falhas do app.
  if (!(error instanceof NotebookError)) console.error(error);
  const message = notebookErrorMessage(error, currentLanguage());
  dialog.querySelector('[data-notebook-status]').textContent = message;
  toast.erro(message);
}

/**
 * Diálogo "Criar Caderno" (P5a) ou "Converter em Caderno" (P5b): título, criador e a
 * variante da lição. O idioma-base do Caderno vem da variante e não muda depois.
 * @param {object} material campos de `createPackage` (o material atual ou o arquivo aberto)
 * @param {{converter?: boolean, hoje?: () => Date}} [options]
 * @returns {Promise<object|null>} o Caderno criado, ou null se cancelado
 */
export function openCreateNotebook(
  material,
  { converter: convert = false, hoje: today = () => new Date() } = {}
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
      <label class="field">
        <span class="field__label">${t.criador}</span>
        <input class="input" id="notebookCreator" maxlength="200" />
      </label>
      <p class="field__help">
        <strong>${t.idiomaCaderno}</strong>:
        <span data-notebook-language>${baseName(baseLanguage(material.idioma))}</span>.
        <span>${t.fixedLanguage}</span>
      </p>
      ${variantSelectHtml(material)} ${notebookOptionsHtml()}
      <div data-lesson-details-host></div>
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
      });
      bindNotebookOptions(dialog, (type) => details.setNotebookType(type));
      dialog.querySelector('[data-create-notebook]').addEventListener('click', async () => {
        let lesson;
        let chosen;
        try {
          lesson = details.read();
          chosen = readNotebookOptions(dialog);
        } catch (error) {
          showNotebookError(dialog, error);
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
          return;
        }
        close();
        toast.sucesso(t.created);
        showNewVersion(created, { hoje: moment });
      });
    },
  });
  return closed.then(() => created);
}

/**
 * Texto da situação do envio de um Caderno: no diálogo de incrementar e no Gerenciar
 * Caderno (Prompt 25), que troca o texto de "nenhum arquivo enviado" (`withoutFile`).
 */
export function uploadStateHtml(upload, errors, { withoutFile } = {}) {
  const t = CREATE_NOTEBOOK_TEXTS;
  const errorList = errors.length
    ? html`<ul class="notebook-notice" role="alert">
        ${errors.map((error) => html`<li>${error}</li>`)}
      </ul>`
    : '';
  if (upload.state === UPLOAD_STATES.READY) {
    const { caderno: notebook } = upload.openEntry;
    return html`${errorList}
      <p class="field__help" data-uploaded-notebook>
        <strong data-i18n-ignore>${notebook.titulo}</strong> ·
        <span>${t.licoes}</span>: ${notebook.sessoes.length} · <span>${t.versao}</span>:
        ${notebook.versaoConteudo} · <span>${t.idioma}</span>:
        <span>${baseName(notebook.idioma)}</span>
      </p>
      ${
        pendingBrokenCopyNotice(notebook)
          ? html`<p class="notebook-notice" role="note">⚠️ ${NOTEBOOK_MESSAGES.avisoCopiaQuebrada}</p>`
          : ''
      }
      ${upload.completo ? html`<p class="notebook-notice" data-full-notice role="note">${t.fullWithoutJson}</p>` : ''}`;
  }
  if (upload.state === UPLOAD_STATES.WAITING) {
    return html`${errorList}
      <p class="notebook-notice" data-waiting-json role="note">
        ${upload.quebrado ? NOTEBOOK_MESSAGES.brokenCopy : NOTEBOOK_MESSAGES.dependsOnJson}
      </p>
      <div class="actions">
        <button type="button" class="btn btn--secondary btn--small" data-choose-json>
          ${t.escolherJson}
        </button>
        <button type="button" class="btn btn--secondary btn--small" data-rebuild-json>
          ${RECOVERY_TEXTS.button}
        </button>
      </div>`;
  }
  if (upload.state === UPLOAD_STATES.MANY) {
    return html`${errorList}
      <p class="notebook-notice" role="alert">${UPLOAD_MESSAGES.varios}</p>`;
  }
  return html`${errorList}
    <p class="field__help">${withoutFile || t.withoutFile}</p>`;
}

/**
 * Refaz o JSON a partir das lições do Caderno leve ou quebrado enviado (Prompt 11), com a
 * confirmação que mostra o resumo e as perdas, como a tela Revisar.
 * @param {object} light o Caderno enviado sem a cópia do JSON
 * @param {Date} today a data da janela, a mesma das outras operações dela
 * @returns {Promise<object|null>} a entrada do Caderno refeito, ou null
 */
export async function rebuildUploadedJson(light, today) {
  const language = currentLanguage();
  let result;
  try {
    result = await rebuildNotebookJson(light.originalFile, {
      brokenCopy: light.arquivo === 'quebrado',
      idioma: language,
      hoje: today,
    });
  } catch (error) {
    console.error(error);
    toast.erro(error.message);
    return null;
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
  if (!ok) return null;
  toast.sucesso(RECOVERY_TEXTS.sucesso);
  return notebookEntry(notebook, `${light.fileName.replace(/\.[^.]+$/, '')}.json`);
}

/**
 * Diálogo "Incrementar ao Caderno" (P5c): a pessoa envia o JSON, o PDF ou o EPUB do
 * Caderno, escolhe a variante da lição e acrescenta o material atual como lição nova. O
 * arquivo é validado antes de qualquer alteração e nunca é alterado.
 * @param {object} material campos de `createPackage`
 * @param {object} [options]
 * @param {() => Date} [options.hoje]
 * @param {object} [options.leitores] `readPdf` e `readEpub`, injetáveis para testes
 * @returns {Promise<object|null>} o Caderno com a lição nova, ou null se cancelado
 */
export function openAppendLesson(material, { hoje: today = () => new Date(), readers = {} } = {}) {
  const t = CREATE_NOTEBOOK_TEXTS;
  let state = emptyOpenNotebooksState();
  let errors = [];
  let result = null;
  const { closed } = openDialog({
    wide: true,
    titulo: t.appendTitle,
    body: html`<label class="field">
        <span class="field__label">${t.upload}</span>
        <input
          class="input"
          type="file"
          id="uploadedNotebook"
          accept=".json,.pdf,.epub,application/json,application/pdf,application/epub+zip"
          multiple
        />
        <span class="field__help">${t.uploadHelp}</span>
      </label>
      <div data-upload-state aria-live="polite">
        ${uploadStateHtml(uploadState(state), errors)}
      </div>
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
      const input = dialog.querySelector('#uploadedNotebook');
      const area = dialog.querySelector('[data-upload-state]');
      const button = dialog.querySelector('[data-append-lesson]');
      const host = dialog.querySelector('[data-lesson-details-host]');
      // Tipo, campos e etiquetas da lição nova (E03 2/2): dependem do tipo do Caderno enviado.
      let details = null;
      let detailsFor = null;
      const update = () => {
        const upload = uploadState(state);
        render(area, uploadStateHtml(upload, errors));
        const ready = upload.state === UPLOAD_STATES.READY;
        button.disabled = !ready;
        const notebook = ready ? upload.openEntry.caderno : null;
        if (notebook !== detailsFor) {
          detailsFor = notebook;
          render(host, '');
          details = notebook
            ? lessonDetailsEditor(host, {
                notebookType: notebookType(notebook),
                mode: material.tipo,
                notebook,
              })
            : null;
        }
        return upload;
      };

      input.addEventListener('change', async () => {
        const files = Array.from(input.files || []);
        input.value = '';
        if (!files.length) return;
        area.textContent = translate(t.lendo, currentLanguage());
        button.disabled = true;
        ({ state, errors } = await readUploadedNotebook(files, { state, ...readers }));
        update();
      });

      area.addEventListener('click', async (e) => {
        if (e.target.closest('[data-choose-json]')) {
          input.click();
          return;
        }
        const rebuild = e.target.closest('[data-rebuild-json]');
        if (!rebuild) return;
        const upload = uploadState(state);
        rebuild.disabled = true;
        const rebuilt = await rebuildUploadedJson(upload.leve, today());
        rebuild.disabled = false;
        if (!rebuilt) return;
        state = registerOpenNotebook(state, rebuilt);
        errors = [];
        update();
      });

      button.addEventListener('click', async () => {
        const upload = uploadState(state);
        if (upload.state !== UPLOAD_STATES.READY) return;
        const notebook = upload.openEntry.caderno;
        let lesson;
        try {
          lesson = details.read();
        } catch (error) {
          showNotebookError(dialog, error);
          return;
        }
        // Tipo de lição que o Caderno não aceita: o aviso e "Tornar Misto" (E12).
        const answer = needsMixed(notebook, lesson.tipo)
          ? await askTurnMixed(notebookType(notebook), lesson.tipo)
          : NO_CHANGE;
        if (!answer) return;
        const moment = today();
        try {
          result = appendLessonFromMaterial(
            answer.turnMixed ? turnMixed(notebook) : notebook,
            material,
            {
              variante: chosenVariant(dialog, material),
              hoje: moment,
              licao: lesson,
            }
          );
        } catch (error) {
          showNotebookError(dialog, error);
          return;
        }
        close();
        toast.sucesso(t.lessonAdded);
        // A versão nova sai com o nome do arquivo enviado (E10).
        const openedName = openedFileName(upload.openEntry);
        showNewVersion(result, {
          hoje: moment,
          downloadOptions: { nomeBase: downloadBaseName(result, { openedName }) },
        });
      });
    },
  });
  return closed.then(() => result);
}

/**
 * Itens repetidos de uma lição (P5f): o item com outra cor e o aviso "Palavra já estudada na
 * Lição X", que é um botão para a lição de origem na mesma lista (`goToLesson`). A marca
 * não depende só da cor: o aviso está sempre escrito.
 */
function repeatedListHtml(lesson, repeated, language) {
  if (!repeated.length) return '';
  return html`<ul class="notebook-repeated" data-repeated-items>
    ${repeated.map(
      ({ item, origem }) => html`<li>
        <span class="notebook-repeated__item">${item}</span>
        <button
          type="button"
          class="notebook-repeated__link"
          data-goto-lesson="${origem.id}"
        >
          <span aria-hidden="true">↺</span> ${repeatedNotice(lesson.modo, origem.numero, language)}
        </button>
      </li>`
    )}
  </ul>`;
}

/**
 * Leva à lição de origem de um item repetido, na mesma lista de lições (P5f): o foco vai
 * para a lição, e o navegador a mostra na tela.
 * @param {HTMLElement} link botão com `data-goto-lesson`
 */
export function goToLesson(link) {
  const target = [...link.closest('[data-lesson-list]').querySelectorAll('[data-lesson]')].find(
    (lesson) => lesson.dataset.lesson === link.dataset.gotoLesson
  );
  target.focus();
}

/**
 * Lista das lições do Caderno, com a variante (Decisão 22) e as datas de cada uma, e os
 * itens já estudados numa lição anterior (P5f), com o link para ela. Com `editar`, cada
 * lição ganha o seu botão "Editar" (Prompt 13), que leva o `id` da lição e o índice do
 * Caderno na lista da tela Revisar. Com `revisar`, cada lição que está na revisão (E01)
 * ganha o botão "Revisar" (Prompt 22), as futuras incluídas.
 * @param {object} notebook
 * @param {string} [language] idioma da interface
 * @param {{editar?: {caderno: number}, revisar?: {caderno: number}}} [options]
 */
export function lessonListHtml(
  notebook,
  language = currentLanguage(),
  { editar: edit, revisar: review } = {}
) {
  const date = (label, value) =>
    `${translate(label, language)}: ${formatShortDate(value, language)}`;
  const repeated = repeatedWords(notebook);
  return html`<ol class="notebook-lessons" data-lesson-list data-i18n-ignore>
    ${notebookLessons(notebook, language).map((lesson) => {
      const label = translate(`Lição ${lesson.number}`, language);
      return html`<li data-lesson="${lesson.id}" tabindex="-1">
        <strong>${label}</strong> ·
        <span class="notebook-lessons__type" data-lesson-type>${lessonTypeName(lesson.tipo, language)}</span>
        · ${lesson.titulo}
        ${
          lesson.foraDoEstudo
            ? html`<span class="badge badge--neutral" data-out-of-study
                >${translate(OUT_OF_STUDY_MARK, language)}</span
              >`
            : ''
        }
        <span class="text-soft text-small"
          >${translate('Idioma', language)}: ${lesson.languageName}</span
        >
        ${
          lesson.etiquetas.length
            ? html`<span
                class="notebook-lessons__tags"
                data-lesson-tags
                role="group"
                aria-label="${translate(TAGS_LABEL, language)}"
                >${lesson.etiquetas.map(
                  (tag) => html`<span class="badge badge--neutral" data-lesson-tag>#${tag}</span>`
                )}</span
              >`
            : ''
        }
        <span class="text-soft text-small" data-lesson-dates
          >${date('Criado em', lesson.dataCriacao)} · ${date('Revisar em', lesson.dataRevisao)}</span
        >
        ${repeatedListHtml(lesson, repeated.get(lesson.id), language)}
        ${
          edit
            ? html`<button
                type="button"
                class="btn btn--secondary btn--small"
                data-edit-lesson="${lesson.id}"
                data-notebook="${edit.caderno}"
                aria-label="${translate('✏️ Editar', language).replace(/^\S+\s+/, '')} · ${label}"
              >
                ${translate('✏️ Editar', language)}
              </button>`
            : ''
        }
        ${
          review && inReview(notebook, notebook.sessoes[lesson.number - 1])
            ? html`<button
                type="button"
                class="btn btn--primary btn--small"
                data-review-lesson="${lesson.id}"
                data-notebook="${review.caderno}"
                aria-label="${translate('Revisar', language)} · ${label}"
              >
                ${translate('Revisar', language)}
              </button>`
            : ''
        }
      </li>`;
    })}
  </ol>`;
}

/**
 * Aviso da lição nova ao incrementar (P5f): "N palavras desta lição já foram estudadas em
 * outras lições", com cada item e a lição dele. A lição entra inteira.
 */
function repeatedSummaryHtml(summary) {
  if (!summary) return '';
  const language = currentLanguage();
  return html`<div class="notebook-notice notebook-repeated-summary" data-repeated-notice role="note">
    <p><span aria-hidden="true">↺</span> ${summary.aviso}</p>
    <ul data-i18n-ignore>
      ${summary.itens.map(
        ({ item, origem }) => html`<li>
          <span class="notebook-repeated__item">${item}</span> ·
          ${translate(`Lição ${origem.numero}`, language)}
        </li>`
      )}
    </ul>
  </div>`;
}

/**
 * Versão nova do Caderno para download (P5g): status do caderno, o aviso de revisões
 * pendentes (quando há lições atrasadas ou para hoje), as lições e o painel de download
 * (Prompts 10 e 21), aberto, com "Salvar meu Caderno" (o JSON) como ação principal. Todos os arquivos usam o mesmo momento
 * (nome-base) e a mesma versão (`notebookForDownload`, que consome o aviso da cópia
 * quebrada uma vez). O PDF e o EPUB levam o `evento`: a lição nova (padrão) ou a lição
 * editada (Prompt 13).
 * @param {object} notebook Caderno novo (criado, com a lição nova ou com a lição editada)
 * @param {{hoje?: Date, evento?: string, downloadOptions?: object}} [options]
 *   `downloadOptions` vai para `downloadFromPanel` (carregadores e `baixar`, injetáveis para
 *   testes)
 */
export function showNewVersion(
  notebook,
  { hoje: today = new Date(), evento: event, downloadOptions = {} } = {}
) {
  const t = CREATE_NOTEBOOK_TEXTS;
  const state = newVersionState(notebook, { hoje: today, ...(event ? { evento: event } : {}) });
  const version = notebookForDownload(notebook);
  return openDialog({
    wide: true,
    titulo: t.pronto,
    body: html`<div data-new-version>
        <p class="field__help">
          <strong data-i18n-ignore>${notebook.titulo}</strong> · <span>${t.versao}</span>:
          ${notebook.versaoConteudo} · <span>${t.idioma}</span>:
          <span>${baseName(notebook.idioma)}</span>
        </p>
        <p class="field__help" data-new-status>
          <strong>${t.status}</strong>: <span>${state.status}</span>
        </p>
        ${
          state.aviso
            ? html`<p class="notebook-notice" data-pending-notice role="note">⚠️ ${state.aviso}</p>`
            : ''
        }
        ${repeatedSummaryHtml(state.repetidas)}
        <p class="field__label">${t.licoes}</p>
        ${lessonListHtml(notebook)}
        ${notebookDownloadHtml('novo', {
          avisoCopiaQuebrada: pendingBrokenCopyNotice(notebook),
          openEntry: true,
        })}
      </div>
      <div class="dialog__actions">
        <button type="button" class="btn btn--secondary" data-close>${t.fechar}</button>
      </div>`,
    bind(dialog) {
      dialog.querySelector('[data-lesson-list]').addEventListener('click', (e) => {
        const link = e.target.closest('[data-goto-lesson]');
        if (link) goToLesson(link);
      });
      const dashboard = dialog.querySelector('[data-notebook-download]');
      dashboard.addEventListener('click', (e) => {
        const button = e.target.closest('[data-download]');
        if (!button) return;
        downloadFromPanel(dashboard, button, version, {
          hoje: today,
          idiomaInterface: currentLanguage(),
          evento: state.evento,
          ...downloadOptions,
        });
      });
    },
  });
}
