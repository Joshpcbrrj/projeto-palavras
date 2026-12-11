/**
 * Criar, converter e incrementar um Caderno (fases P5a, P5b, P5c, P5g e P7): os botões da
 * área de exportação, os diálogos de cada ação e a versão nova para download.
 *
 * A lógica fica em `js/study/notebook-material.js` (criar, converter, incrementar e idioma) e
 * em `js/services/uploaded-notebook.js` (ler o Caderno enviado); o download usa o painel do
 * Prompt 10 (`notebookDownload.js`), com a versão montada por `notebookForDownload`.
 */

import {
  LANGUAGES,
  BASE_LANGUAGES,
  DEFAULT_UI_LANGUAGE,
  baseLanguage,
  typeName,
} from '../config.js';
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
import {
  updateDownloadPanel,
  downloadFromPanel,
  notebookDownloadHtml,
} from './notebookDownload.js';
import { openDialog, confirmDialog } from './dialog.js';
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
    'Você enviou um Caderno completo sem o JSON. Para mais segurança e arquivos menores, baixe o Caderno e o JSON separados: essa é a opção marcada no download.',
  pronto: 'Caderno pronto para baixar',
  created: 'Caderno criado.',
  lessonAdded: 'Lição adicionada ao Caderno.',
  licoes: 'Lições',
  versao: 'Versão do conteúdo',
  idioma: 'Idioma',
  status: 'Status do caderno',
  downloadHelp:
    'O JSON é o arquivo principal e é sempre oferecido. Escolha também o PDF, o EPUB ou os dois.',
});

const currentLanguage = () => settings.get('idiomaInterface') || DEFAULT_UI_LANGUAGE;
const baseName = (base) => BASE_LANGUAGES[base]?.nome || base;

/** Botões do Caderno na área de exportação, junto das opções PDF e EPUB. */
export function notebookButtonsHtml() {
  const t = CREATE_NOTEBOOK_TEXTS;
  return html`<div class="acoes acoes--exportacao" role="group" aria-label="${t.group}">
      <button type="button" class="btn btn--secundario" id="btnCriarCaderno">${t.create}</button>
      <button type="button" class="btn btn--secundario" id="btnIncrementarCaderno">
        ${t.append}
      </button>
    </div>
    <p class="campo__ajuda">${t.areaHelp}</p>`;
}

/**
 * Liga os botões do Caderno de uma tela.
 * @param {HTMLElement} raiz
 * @param {() => object|null} getMaterial campos de `createPackage` do material atual (ou
 *   null, se não houver material para usar)
 */
export function bindNotebookButtons(root, getMaterial) {
  root.querySelector('#btnCriarCaderno')?.addEventListener('click', () => {
    const material = getMaterial();
    if (material) openCreateNotebook(material);
  });
  root.querySelector('#btnIncrementarCaderno')?.addEventListener('click', () => {
    const material = getMaterial();
    if (material) openAppendLesson(material);
  });
}

/** Seletor da variante da lição, só nos idiomas com mais de uma variante. */
export function variantSelectHtml(material) {
  const options = selectableVariants(material.idioma);
  if (!options.length) return '';
  const t = CREATE_NOTEBOOK_TEXTS;
  return html`<label class="campo">
    <span class="campo__rotulo">${t.variante}</span>
    <select class="input" id="cadernoVariante">
      ${options.map(
        (code) =>
          html`<option value="${code}" ${code === material.idioma ? html`selected` : ''}>
            ${LANGUAGES[code].nome}
          </option>`
      )}
    </select>
    <span class="campo__ajuda">${t.variantHelp}</span>
  </label>`;
}

/** Variante escolhida no diálogo (ou a do material, sem seletor). */
const chosenVariant = (dialog, material) =>
  lessonVariant(material, dialog.querySelector('#cadernoVariante')?.value);

/** Mostra um erro do Caderno no diálogo e num aviso, já no idioma da interface. */
export function showNotebookError(dialog, error) {
  // Recusas previstas (outro idioma, material que não converte) não são falhas do app.
  if (!(error instanceof NotebookError)) console.error(error);
  const message = notebookErrorMessage(error, currentLanguage());
  dialog.querySelector('[data-status-caderno]').textContent = message;
  toast.erro(message);
}

/**
 * Diálogo "Criar Caderno" (P5a) ou "Converter em Caderno" (P5b): título, criador e a
 * variante da lição. O idioma-base do Caderno vem da variante e não muda depois.
 * @param {object} material campos de `createPackage` (o material atual ou o arquivo aberto)
 * @param {{converter?: boolean, hoje?: () => Date}} [opcoes]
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
    body: html`<label class="campo">
        <span class="campo__rotulo">${t.notebookTitle}</span>
        <input class="input" id="cadernoTitulo" maxlength="200" value="${material.titulo || ''}" />
      </label>
      <label class="campo">
        <span class="campo__rotulo">${t.criador}</span>
        <input class="input" id="cadernoCriador" maxlength="200" />
      </label>
      <p class="campo__ajuda">
        <strong>${t.idiomaCaderno}</strong>:
        <span data-idioma-caderno>${baseName(baseLanguage(material.idioma))}</span>.
        <span>${t.fixedLanguage}</span>
      </p>
      ${variantSelectHtml(material)}
      <p class="caderno-aviso" data-status-caderno data-i18n-ignore role="alert"></p>
      <div class="dialogo__acoes">
        <button type="button" class="btn btn--fantasma" data-fechar>${t.cancel}</button>
        <button type="button" class="btn btn--primario" data-criar-caderno>
          ${t.confirmCreate}
        </button>
      </div>`,
    bind(dialog, close) {
      dialog.querySelector('[data-criar-caderno]').addEventListener('click', () => {
        const moment = today();
        try {
          const options = {
            titulo: dialog.querySelector('#cadernoTitulo').value,
            criador: dialog.querySelector('#cadernoCriador').value,
            variante: chosenVariant(dialog, material),
            hoje: moment,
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

/** Texto da situação do envio no diálogo de incrementar. */
function uploadStateHtml(upload, errors) {
  const t = CREATE_NOTEBOOK_TEXTS;
  const errorList = errors.length
    ? html`<ul class="caderno-aviso" role="alert">
        ${errors.map((error) => html`<li>${error}</li>`)}
      </ul>`
    : '';
  if (upload.state === UPLOAD_STATES.READY) {
    const { caderno: notebook } = upload.openEntry;
    return html`${errorList}
      <p class="campo__ajuda" data-caderno-enviado>
        <strong data-i18n-ignore>${notebook.titulo}</strong> ·
        <span>${t.licoes}</span>: ${notebook.sessoes.length} · <span>${t.versao}</span>:
        ${notebook.versaoConteudo} · <span>${t.idioma}</span>:
        <span>${baseName(notebook.idioma)}</span>
      </p>
      ${
        pendingBrokenCopyNotice(notebook)
          ? html`<p class="caderno-aviso" role="note">⚠️ ${NOTEBOOK_MESSAGES.avisoCopiaQuebrada}</p>`
          : ''
      }
      ${upload.completo ? html`<p class="caderno-aviso" data-aviso-completo role="note">${t.fullWithoutJson}</p>` : ''}`;
  }
  if (upload.state === UPLOAD_STATES.WAITING) {
    return html`${errorList}
      <p class="caderno-aviso" data-aguardando-json role="note">
        ${upload.quebrado ? NOTEBOOK_MESSAGES.brokenCopy : NOTEBOOK_MESSAGES.dependsOnJson}
      </p>
      <div class="acoes">
        <button type="button" class="btn btn--secundario btn--pequeno" data-escolher-json>
          ${t.escolherJson}
        </button>
        <button type="button" class="btn btn--secundario btn--pequeno" data-refazer-json>
          ${RECOVERY_TEXTS.button}
        </button>
      </div>`;
  }
  if (upload.state === UPLOAD_STATES.MANY) {
    return html`${errorList}
      <p class="caderno-aviso" role="alert">${UPLOAD_MESSAGES.varios}</p>`;
  }
  return html`${errorList}
    <p class="campo__ajuda">${t.withoutFile}</p>`;
}

/**
 * Refaz o JSON a partir das lições do Caderno leve ou quebrado enviado (Prompt 11), com a
 * confirmação que mostra o resumo e as perdas, como a tela Revisar.
 * @param {object} leve o Caderno enviado sem a cópia do JSON
 * @param {Date} hoje a data da janela, a mesma das outras operações dela
 * @returns {Promise<object|null>} a entrada do Caderno refeito, ou null
 */
async function rebuildUploadedJson(light, today) {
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
    details: html`<div data-i18n-ignore data-perdas-recuperacao>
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
 * @param {object} [opcoes]
 * @param {() => Date} [opcoes.hoje]
 * @param {object} [opcoes.leitores] `readPdf` e `readEpub`, injetáveis para testes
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
    body: html`<label class="campo">
        <span class="campo__rotulo">${t.upload}</span>
        <input
          class="input"
          type="file"
          id="cadernoEnviado"
          accept=".json,.pdf,.epub,application/json,application/pdf,application/epub+zip"
          multiple
        />
        <span class="campo__ajuda">${t.uploadHelp}</span>
      </label>
      <div data-situacao-envio aria-live="polite">
        ${uploadStateHtml(uploadState(state), errors)}
      </div>
      ${variantSelectHtml(material)}
      <p class="caderno-aviso" data-status-caderno data-i18n-ignore role="alert"></p>
      <div class="dialogo__acoes">
        <button type="button" class="btn btn--fantasma" data-fechar>${t.cancel}</button>
        <button type="button" class="btn btn--primario" data-incrementar-caderno disabled>
          ${t.confirmAppend}
        </button>
      </div>`,
    bind(dialog, close) {
      const input = dialog.querySelector('#cadernoEnviado');
      const area = dialog.querySelector('[data-situacao-envio]');
      const button = dialog.querySelector('[data-incrementar-caderno]');
      const update = () => {
        const upload = uploadState(state);
        render(area, uploadStateHtml(upload, errors));
        button.disabled = upload.state !== UPLOAD_STATES.READY;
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
        if (e.target.closest('[data-escolher-json]')) {
          input.click();
          return;
        }
        const rebuild = e.target.closest('[data-refazer-json]');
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

      button.addEventListener('click', () => {
        const upload = uploadState(state);
        if (upload.state !== UPLOAD_STATES.READY) return;
        const moment = today();
        try {
          result = appendLessonFromMaterial(upload.openEntry.caderno, material, {
            variante: chosenVariant(dialog, material),
            hoje: moment,
          });
        } catch (error) {
          showNotebookError(dialog, error);
          return;
        }
        close();
        toast.sucesso(t.lessonAdded);
        showNewVersion(result, { hoje: moment });
      });
    },
  });
  return closed.then(() => result);
}

/**
 * Lista das lições do Caderno, com a variante (Decisão 22) e as datas de cada uma. Com
 * `editar`, cada lição ganha o seu botão "Editar" (Prompt 13), que leva o `id` da lição e o
 * índice do Caderno na lista da tela Revisar.
 * @param {object} caderno
 * @param {string} [idioma] idioma da interface
 * @param {{editar?: {caderno: number}}} [opcoes]
 */
export function lessonListHtml(notebook, language = currentLanguage(), { editar: edit } = {}) {
  const date = (label, value) =>
    `${translate(label, language)}: ${formatShortDate(value, language)}`;
  return html`<ol class="caderno-licoes" data-lista-licoes data-i18n-ignore>
    ${notebookLessons(notebook, language).map((lesson) => {
      const label = translate(`Lição ${lesson.number}`, language);
      return html`<li>
        <strong>${label}</strong> ·
        ${translate(typeName(lesson.modo, { plural: lesson.modo !== 'texto', uppercase: true }), language)}
        · ${lesson.titulo}
        <span class="texto-suave texto-pequeno"
          >${translate('Idioma', language)}: ${lesson.languageName}</span
        >
        <span class="texto-suave texto-pequeno" data-datas-licao
          >${date('Criado em', lesson.dataCriacao)} · ${date('Revisar em', lesson.dataRevisao)}</span
        >
        ${
          edit
            ? html`<button
                type="button"
                class="btn btn--secundario btn--pequeno"
                data-editar-licao="${lesson.id}"
                data-caderno="${edit.caderno}"
                aria-label="${translate('✏️ Editar', language).replace(/^\S+\s+/, '')} · ${label}"
              >
                ${translate('✏️ Editar', language)}
              </button>`
            : ''
        }
      </li>`;
    })}
  </ol>`;
}

/**
 * Versão nova do Caderno para download (P5g): status do caderno, o aviso de revisões
 * pendentes (quando há lições atrasadas ou para hoje), as lições e o painel de download do
 * Prompt 10, aberto, com o JSON sempre oferecido. Todos os arquivos usam o mesmo momento
 * (nome-base) e a mesma versão (`notebookForDownload`, que consome o aviso da cópia
 * quebrada uma vez). O PDF e o EPUB levam o `evento`: a lição nova (padrão) ou a lição
 * editada (Prompt 13).
 * @param {object} caderno Caderno novo (criado, com a lição nova ou com a lição editada)
 * @param {{hoje?: Date, evento?: string, downloadOptions?: object}} [opcoes]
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
    body: html`<div data-nova-versao>
        <p class="campo__ajuda">
          <strong data-i18n-ignore>${notebook.titulo}</strong> · <span>${t.versao}</span>:
          ${notebook.versaoConteudo} · <span>${t.idioma}</span>:
          <span>${baseName(notebook.idioma)}</span>
        </p>
        <p class="campo__ajuda" data-status-novo>
          <strong>${t.status}</strong>: <span>${state.status}</span>
        </p>
        ${
          state.aviso
            ? html`<p class="caderno-aviso" data-aviso-pendentes role="note">⚠️ ${state.aviso}</p>`
            : ''
        }
        <p class="campo__rotulo">${t.licoes}</p>
        ${lessonListHtml(notebook)}
        <p class="campo__ajuda">${t.downloadHelp}</p>
        ${notebookDownloadHtml('novo', undefined, {
          avisoCopiaQuebrada: pendingBrokenCopyNotice(notebook),
          openEntry: true,
        })}
      </div>
      <div class="dialogo__acoes">
        <button type="button" class="btn btn--secundario" data-fechar>${t.fechar}</button>
      </div>`,
    bind(dialog) {
      const dashboard = dialog.querySelector('[data-download-caderno]');
      dashboard.addEventListener('change', () => updateDownloadPanel(dashboard));
      dashboard.addEventListener('click', (e) => {
        const button = e.target.closest('[data-baixar]');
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
