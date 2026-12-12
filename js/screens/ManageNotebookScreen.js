/**
 * Base do Gerenciar Caderno (Prompts 25 e 26, fase P8, Decisões 8, 21, 23 e 53): o que as telas
 * do PDF (`ManagePdfScreen.js`) e do EPUB (`ManageEpubScreen.js`) têm em comum. Cada tela
 * estende esta classe com o visualizador do seu formato.
 *
 * A pessoa envia o arquivo do Caderno no formato da tela ou o JSON, com as regras dos Prompts
 * 10 e 11 (o Caderno leve pede o JSON; a cópia quebrada pede o JSON ou o refaz). Nada aparece
 * antes da validação, e um arquivo recusado não muda a tela.
 *
 * O visualizador mostra o arquivo gerado pelo app a partir do Caderno atual, nunca o arquivo
 * enviado, então as páginas (no PDF) e as seções (no EPUB) sempre batem com o mapa de páginas
 * (`notebookPageMap`). Depois de uma alteração, a prévia é gerada de novo quando a pessoa pede
 * ("Atualizar prévia") ou depois de uma pausa.
 *
 * As operações são as do Prompt 24 (`notebook-manage.js`), e a sessão (alterações,
 * "Desfazer" e o que já foi baixado) fica em `manage-session.js`. O download usa o painel do
 * Prompt 21, com a versão nova calculada a partir do arquivo enviado a cada download.
 *
 * O que muda de uma tela para a outra (as subclasses implementam):
 * - `T`: os textos da tela; `accept`: os tipos do campo de arquivo; `isWrongFormat(file)` e
 *   o texto `outroFormato`: o arquivo do outro formato, recusado com o aviso;
 * - `viewerHtml()`, `mountViewer()`, `destroyViewer()`: o visualizador;
 * - `buildPreview(notebook)`: gera a prévia e devolve `{pages, ...}` (`pages` é o mapa de
 *   páginas, com `id` e `paginas` em cada lição); `showPreview()`: mostra a prévia nova;
 * - `located()`: a página ou seção mostrada (`{id, numero, pagina, itens}`) ou null;
 * - `navHtml()`, `renderLocation()`, `viewerActions()`, `onViewerChange(field)` e
 *   `gotoLesson(id)`: a navegação no visualizador;
 * - `pageChangeKey`: a descrição de "apagar página" (`CHANGE_TEXTS`).
 */

import {
  DEFAULT_UI_LANGUAGE,
  NOTEBOOK_TYPE_CATALOG,
  REVIEW_INTERVAL_DAYS,
  REVIEW_MODES,
  TYPES,
} from '../config.js';
import { $, html, render } from '../core/dom.js';
import { readEpubFile } from '../epub/importer.js';
import { readFile } from '../pdf/importer.js';
import { notebookForDownload } from '../services/notebook-files.js';
import { settings } from '../services/settings.js';
import { UPLOAD_STATES, readUploadedNotebook, uploadState } from '../services/uploaded-notebook.js';
import { LESSON_REVIEW_TEXTS } from '../study/lesson-review-flow.js';
import { NOTEBOOK_MESSAGES, pendingBrokenCopyNotice } from '../study/notebook.js';
import { OUT_OF_STUDY_MARK, REVIEW_MODE_TEXTS, reviewModeText } from '../study/notebook-content.js';
import {
  ITEM_LEVELS,
  MANAGE_MESSAGES,
  moveLesson,
  removeLesson,
  removePage,
  reviewDateNotice,
  setItemLevel,
  setLessonStudy,
  setReviewDate,
  setReviewMode,
} from '../study/notebook-manage.js';
import { notebookErrorMessage, notebookLessons } from '../study/notebook-material.js';
import { downloadBaseName, isRenamed, openedFileName } from '../study/notebook-name.js';
import {
  changeNotebookType,
  editNotebookInfo,
  mixedUndoType,
} from '../study/notebook-type-change.js';
import { notebookType } from '../study/notebook-types.js';
import { emptyOpenNotebooksState, registerOpenNotebook } from '../study/open-notebooks.js';
import { reviewMode } from '../study/review-mode.js';
import {
  applyChange,
  canUndoChange,
  chosenReviewMode,
  currentNotebook,
  describeChange,
  hasPendingChanges,
  lessonItems,
  markSaved,
  startManage,
  undoChange,
  versionForDownload,
} from '../study/manage-session.js';
import { screenHeader } from '../ui/components.js';
import { confirmDialog } from '../ui/dialog.js';
import {
  CREATE_NOTEBOOK_TEXTS,
  rebuildUploadedJson,
  uploadStateHtml,
} from '../ui/notebookActions.js';
import { downloadFromPanel, notebookDownloadHtml } from '../ui/notebookDownload.js';
import { EDIT_NOTEBOOK_TEXTS, editNotebookLabel, openEditNotebook } from '../ui/editNotebook.js';
import { toast } from '../ui/toast.js';

/** Pausa nas alterações antes de gerar a prévia sozinha (ms). */
export const PREVIEW_DELAY = 1500;
/**
 * Acima deste tempo de geração (segundos), a prévia só sai sob demanda: o jsPDF ocupa a página
 * enquanto gera (o EPUB também precisa do mapa de páginas, calculado com o jsPDF), e num
 * Caderno grande, no celular, isso levaria dezenas de segundos a cada pausa nas alterações
 * (medição do Prompt 25).
 */
export const AUTO_PREVIEW_LIMIT = 3;

/** Textos comuns às duas telas (traduzidos pelo catálogo, nos 8 idiomas). */
export const MANAGE_TEXTS = Object.freeze({
  trocarTitulo: 'Abrir outro Caderno?',
  trocarMensagem: 'As alterações deste Caderno ainda não foram baixadas e serão perdidas.',
  trocar: 'Abrir outro Caderno',
  licoes: 'Lições',
  anterior: '← Anterior',
  proxima: 'Próxima →',
  deTotal: 'de {total}',
  atualizar: '🔄 Atualizar prévia',
  gerando: 'Gerando a prévia…',
  atualizada: 'Prévia atualizada em {v} s.',
  soSobDemanda: 'Caderno grande: a prévia é gerada só quando você pedir, em "Atualizar prévia".',
  falhou: 'Não foi possível gerar a prévia. As alterações e o download continuam disponíveis.',
  selecionarTodos: 'Selecionar todos',
  entendi: 'Entendi',
  revisar: 'Revisar',
  escolhaItem: 'Escolha pelo menos um item.',
  apagarPaginaMensagem: 'Estes itens saem da lição:',
  apagar: 'Apagar',
  subir: 'Mover a Lição {n} para cima',
  descer: 'Mover a Lição {n} para baixo',
  apagarLicao: 'Apagar lição',
  apagarLicaoRotulo: 'Apagar lição · Lição {n}',
  apagarLicaoTitulo: 'Apagar a Lição {n}?',
  apagarLicaoMensagem: 'A lição sai do Caderno com todos os itens dela.',
  revisarEm: 'Revisar em',
  estudar: 'Estudar esta lição',
  modoRevisao: 'Modo de revisão',
  intervalo: 'Intervalo fixo',
  dias: 'Dias entre as revisões',
  alteracoes: 'Alterações ({n})',
  nenhuma: 'Nenhuma alteração ainda.',
  pendentes: 'Ainda não baixadas: use "Salvar meu Caderno" para guardar a versão nova.',
  baixadas: 'As alterações estão no último Caderno baixado.',
  desfazer: '↶ Desfazer a última alteração',
  desfeita: 'Alteração desfeita.',
  sairTitulo: 'Sair sem baixar o Caderno alterado?',
  sairMensagem:
    'As alterações existem só nesta página. Use "Salvar meu Caderno" para baixar a versão nova, ou elas serão perdidas.',
});

export const uiLanguage = () => settings.get('idiomaInterface') || DEFAULT_UI_LANGUAGE;
export const fill = (text, values) =>
  Object.entries(values).reduce(
    (result, [name, value]) => result.replace(`{${name}}`, value),
    text
  );

/** Atributos que identificam um controle da área de trabalho depois do redesenho. */
const FOCUS_ATTRIBUTES = [
  'data-action',
  'data-lesson-id',
  'data-level',
  'data-study',
  'data-review-date',
  'data-section',
];

/**
 * O controle com o foco, para devolver o foco depois do redesenho: o seletor dele e a lição
 * a que pertence. Fora da área de trabalho, nada.
 * @returns {{selector: string, lesson: string|null}|null}
 */
function focusTarget(element, root) {
  const workspace = root.querySelector('#manageWorkspace');
  if (!element || !workspace?.contains(element) || element === workspace) return null;
  // Os valores são do próprio app (ids das lições, ações e níveis); o JSON.stringify põe as
  // aspas e escapa o que precisar, como o CSS aceita.
  const attribute = (name) => `[${name}=${JSON.stringify(element.getAttribute(name))}]`;
  const selector = element.id
    ? attribute('id')
    : FOCUS_ATTRIBUTES.filter((name) => element.hasAttribute(name))
        .map(attribute)
        .join('');
  return {
    selector: selector || '[data-action="undo"]',
    lesson: element.closest('[data-lesson]')?.dataset.lesson ?? null,
  };
}

export class ManageNotebookScreen {
  /**
   * @param {object} [_params] parâmetros da rota (não usados)
   * @param {object} [deps] dependências injetáveis para testes
   */
  constructor(_params = {}, deps = {}) {
    this.deps = {
      readPdf: readFile,
      readEpub: readEpubFile,
      previewDelay: PREVIEW_DELAY,
      autoPreviewLimit: AUTO_PREVIEW_LIMIT,
      hoje: () => new Date(),
      downloadOptions: {},
      ...deps,
    };
    this.upload = { state: emptyOpenNotebooksState(), errors: [] };
    this.session = null;
    this.preview = null;
    this.previewTurn = 0;
    this.previewTimer = null;
    this.selected = new Set();
  }

  /** Níveis com o texto do botão. */
  get levelTexts() {
    return { [ITEM_LEVELS.UNDERSTOOD]: this.T.entendi, [ITEM_LEVELS.REVIEW]: this.T.revisar };
  }

  build(root) {
    const T = this.T;
    this.root = root;
    this.beforeLeave = (event) => {
      if (!this.session || !hasPendingChanges(this.session)) return;
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', this.beforeLeave);
    render(
      root,
      html`<section class="screen screen--manage">
        <div class="card">
          ${screenHeader({ icon: '🗂️', titulo: T.titulo, subtitle: T.subtitulo })}
          <label class="file-area" id="manageFileArea" tabindex="0">
            <input type="file" id="manageFiles" accept="${this.accept}" multiple hidden />
            <span class="file-area__icon" aria-hidden="true">📥</span>
            <span class="file-area__title">${T.enviar}</span>
            <span class="file-area__help">${T.enviarHelp}</span>
          </label>
          <div id="manageUpload" aria-live="polite">${this.uploadHtml()}</div>
        </div>
        <div id="manageWorkspace"></div>
      </section>`
    );
    this.bind();
  }

  unmount() {
    window.removeEventListener('beforeunload', this.beforeLeave);
    clearTimeout(this.previewTimer);
    this.previewTurn++;
    this.destroyViewer();
  }

  /**
   * Chamada pelo roteador antes de sair por um link ou pelo "voltar": alterações ainda não
   * baixadas pedem confirmação.
   */
  canLeave() {
    if (!this.session || !hasPendingChanges(this.session)) return true;
    return confirmDialog({
      titulo: this.T.sairTitulo,
      message: this.T.sairMensagem,
      confirmDialog: LESSON_REVIEW_TEXTS.sairTela,
      cancel: LESSON_REVIEW_TEXTS.ficarTela,
      perigo: true,
    });
  }

  // --- Envio -----------------------------------------------------------------------------

  uploadHtml() {
    const { state, errors } = this.upload;
    const upload = uploadState(state);
    if (upload.state === UPLOAD_STATES.EMPTY && !errors.length && this.session) return '';
    return uploadStateHtml(upload, errors, { withoutFile: this.T.semArquivo });
  }

  renderUpload() {
    render($('#manageUpload', this.root), this.uploadHtml());
  }

  bind() {
    const r = this.root;
    const area = $('#manageFileArea', r);
    const input = $('#manageFiles', r);
    input.addEventListener('change', () => {
      const files = Array.from(input.files || []);
      input.value = '';
      this.open(files);
    });
    area.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        input.click();
      }
    });
    ['dragenter', 'dragover'].forEach((type) =>
      area.addEventListener(type, (e) => {
        e.preventDefault();
        area.classList.add('file-area--active');
      })
    );
    ['dragleave', 'drop'].forEach((type) =>
      area.addEventListener(type, () => area.classList.remove('file-area--active'))
    );
    area.addEventListener('drop', (e) => {
      e.preventDefault();
      this.open(Array.from(e.dataTransfer?.files || []));
    });
    $('#manageUpload', r).addEventListener('click', (e) => {
      if (e.target.closest('[data-choose-json]')) input.click();
      const rebuild = e.target.closest('[data-rebuild-json]');
      if (rebuild) this.rebuild(rebuild);
    });
    const workspace = $('#manageWorkspace', r);
    workspace.addEventListener('click', (e) => this.onClick(e));
    workspace.addEventListener('change', (e) => this.onChange(e));
  }

  /**
   * Lê os arquivos enviados. O arquivo do outro formato vai para a outra tela (o aviso diz
   * qual). Um Caderno pronto abre a sessão; o leve ou o quebrado sozinho fica aguardando o
   * JSON, e o envio seguinte se junta a ele.
   */
  async open(files) {
    if (!files.length) return;
    const wrong = files.filter((file) => this.isWrongFormat(file));
    const others = files.filter((file) => !this.isWrongFormat(file));
    const waiting = uploadState(this.upload.state).state === UPLOAD_STATES.WAITING;
    let state = waiting ? this.upload.state : emptyOpenNotebooksState();
    let errors = wrong.map((file) => fill(this.outroFormato, { arquivo: file.name }));
    if (others.length) {
      render(
        $('#manageUpload', this.root),
        html`<p class="field__help">${CREATE_NOTEBOOK_TEXTS.lendo}</p>`
      );
      const read = await readUploadedNotebook(others, {
        state,
        readPdf: this.deps.readPdf,
        readEpub: this.deps.readEpub,
        hoje: this.deps.hoje(),
      });
      state = read.state;
      errors = [...errors, ...read.errors];
    }
    errors.forEach((message) => toast.erro(message));
    await this.settle(state, errors);
  }

  /** Abre a sessão com o Caderno pronto ou mostra a situação do envio. */
  async settle(state, errors) {
    const upload = uploadState(state);
    if (upload.state === UPLOAD_STATES.READY) {
      const started = await this.startSession(upload.openEntry, upload.completo);
      this.upload = { state: emptyOpenNotebooksState(), errors: started ? [] : errors };
    } else {
      this.upload = { state, errors };
    }
    this.renderUpload();
  }

  /** "Refazer o JSON a partir das lições" (Prompt 11), com o Caderno leve ou quebrado. */
  async rebuild(button) {
    const { leve: light } = uploadState(this.upload.state);
    button.disabled = true;
    const entry = await rebuildUploadedJson(light, this.deps.hoje());
    button.disabled = false;
    if (!entry) return;
    await this.settle(registerOpenNotebook(this.upload.state, entry), []);
  }

  /**
   * Começa a sessão com o Caderno enviado. Com alterações não baixadas de outro Caderno,
   * pergunta antes.
   * @returns {Promise<boolean>} a sessão começou
   */
  async startSession(openEntry, fullWithoutJson) {
    if (this.session && hasPendingChanges(this.session)) {
      const ok = await confirmDialog({
        titulo: this.T.trocarTitulo,
        message: this.T.trocarMensagem,
        confirmDialog: this.T.trocar,
        perigo: true,
      });
      if (!ok) return false;
    }
    this.session = startManage(openEntry.caderno);
    // O nome do arquivo enviado fica só nesta sessão da tela (E10), nunca no JSON.
    this.openedName = openedFileName(openEntry);
    this.fullWithoutJson = fullWithoutJson;
    this.preview = null;
    this.previewSeconds = 0;
    this.resetLocation();
    this.selected.clear();
    this.renderWorkspace();
    this.updatePreview();
    return true;
  }

  // --- Área de trabalho --------------------------------------------------------------------

  get notebook() {
    return currentNotebook(this.session);
  }

  renderWorkspace() {
    const T = this.T;
    const origin = this.session.origin;
    this.destroyViewer();
    render(
      $('#manageWorkspace', this.root),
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
            ${this.viewerHtml()}
            <div id="managePagePanel"></div>
          </div>
          <div class="manage__side">
            <div class="card">
              <h3 class="section__title">${T.licoes}</h3>
              <div id="manageLessons"></div>
            </div>
            <div class="card" id="manageChanges"></div>
            <div class="card" id="manageDownload">
              ${notebookDownloadHtml('gerenciar', {
                avisoCopiaQuebrada: pendingBrokenCopyNotice(origin),
                openEntry: true,
              })}
            </div>
          </div>
        </div>`
    );
    this.mountViewer();
    this.refresh();
  }

  /**
   * Redesenha as partes que dependem do Caderno atual (o visualizador fica). O foco volta para
   * o mesmo controle (o da mesma lição); se ele sumiu ou ficou desativado (a lição subiu até
   * o topo, foi apagada), vai para outro controle da lição ou para o "Desfazer".
   */
  refresh() {
    const focus = focusTarget(document.activeElement, this.root);
    render($('#manageInfo', this.root), this.infoHtml());
    render($('#manageLessons', this.root), this.lessonsHtml());
    render($('#manageChanges', this.root), this.changesHtml());
    this.renderLocation();
    if (!focus) return;
    const usable = (element) => element && !element.disabled;
    const lesson = focus.lesson && this.root.querySelector(`[data-lesson="${focus.lesson}"]`);
    const target = [
      this.root.querySelector(focus.selector),
      lesson?.querySelector('button:not([disabled])'),
      this.root.querySelector('[data-action="undo"]'),
    ].find(usable);
    target?.focus();
  }

  infoHtml() {
    const T = this.T;
    const notebook = this.notebook;
    const mode = reviewMode(notebook);
    const { min, max } = REVIEW_INTERVAL_DAYS;
    const option = (value, label) =>
      html`<option value="${value}" ${mode.modo === value ? html`selected` : ''}>${label}</option>`;
    return html`<p class="field__help" data-manage-notebook>
        <strong data-i18n-ignore>${notebook.titulo}</strong> ·
        <span>${CREATE_NOTEBOOK_TEXTS.licoes}</span>: ${notebook.sessoes.length} ·
        <span>${CREATE_NOTEBOOK_TEXTS.versao}</span>: ${this.session.origin.versaoConteudo}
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
        this.fullWithoutJson
          ? html`<p class="notebook-notice" data-full-notice role="note">
              ${CREATE_NOTEBOOK_TEXTS.fullWithoutJson}
            </p>`
          : ''
      }
      ${
        pendingBrokenCopyNotice(this.session.origin)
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

  lessonsHtml() {
    const T = this.T;
    const lessons = notebookLessons(this.notebook, uiLanguage());
    const last = lessons.length - 1;
    return html`<ol class="manage-lessons">
      ${lessons.map((lesson, i) => {
        const n = { n: lesson.number };
        return html`<li class="manage-lesson" data-lesson="${lesson.id}">
          <p class="manage-lesson__title">
            <strong>${fill('Lição {n}', n)}</strong> ·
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

  changesHtml() {
    const T = this.T;
    const { changes } = this.session;
    const pending = hasPendingChanges(this.session);
    return html`<h3 class="section__title">${fill(T.alteracoes, { n: changes.length })}</h3>
      ${
        changes.length
          ? html`<ol class="manage-changes" data-changes>
              ${changes.map((change) => html`<li>${change}</li>`)}
            </ol>`
          : html`<p class="field__help">${T.nenhuma}</p>`
      }
      ${
        changes.length
          ? html`<p class="field__help" data-pending="${pending ? 'sim' : 'nao'}">
              ${pending ? T.pendentes : T.baixadas}
            </p>`
          : ''
      }
      <div class="actions">
        <button
          type="button"
          class="btn btn--secondary btn--small"
          data-action="undo"
          ${canUndoChange(this.session) ? '' : html`disabled`}
        >
          ${T.desfazer}
        </button>
      </div>`;
  }

  // --- Prévia ------------------------------------------------------------------------------

  /** A prévia mostra o Caderno atual (sem alterações depois dela). */
  get previewCurrent() {
    return Boolean(this.preview) && this.preview.notebook === this.notebook;
  }

  /**
   * Prévia depois de uma pausa nas alterações, se a última geração foi rápida; senão, só sob
   * demanda, com o aviso. Se a prévia já mostra o Caderno atual (o "Desfazer" voltou a ele), não
   * gera outra: a geração apagaria a seleção da pessoa, e a que estiver em andamento é descartada.
   */
  schedulePreview() {
    clearTimeout(this.previewTimer);
    if (this.previewCurrent) {
      this.previewTurn++;
      $('#managePreviewStatus', this.root).textContent = fill(this.T.atualizada, {
        v: this.previewSeconds.toFixed(1),
      });
      this.root.querySelector('[data-action="preview"]').disabled = false;
      return;
    }
    if (this.previewSeconds > this.deps.autoPreviewLimit) {
      $('#managePreviewStatus', this.root).textContent = this.T.soSobDemanda;
      return;
    }
    this.previewTimer = setTimeout(() => this.updatePreview(), this.deps.previewDelay);
  }

  /** Gera a prévia do Caderno atual e a mostra no visualizador, medindo o tempo. */
  async updatePreview() {
    clearTimeout(this.previewTimer);
    const T = this.T;
    const notebook = this.notebook;
    const turn = ++this.previewTurn;
    const status = $('#managePreviewStatus', this.root);
    const button = this.root.querySelector('[data-action="preview"]');
    status.textContent = T.gerando;
    button.disabled = true;
    const start = performance.now();
    try {
      const preview = await this.buildPreview(notebook, () => turn === this.previewTurn);
      if (turn !== this.previewTurn) return;
      this.preview = { notebook, ...preview };
      this.previewSeconds = (performance.now() - start) / 1000;
      status.textContent = fill(T.atualizada, { v: this.previewSeconds.toFixed(1) });
      this.selected.clear();
      await this.showPreview();
    } catch (error) {
      if (turn !== this.previewTurn) return;
      console.error(error);
      status.textContent = T.falhou;
      toast.erro(T.falhou);
    } finally {
      if (turn === this.previewTurn) button.disabled = false;
    }
  }

  /** Redesenha a navegação e o painel dos itens da página ou seção mostrada. */
  renderLocation() {
    render($('#manageNav', this.root), this.navHtml());
    render($('#managePagePanel', this.root), this.pagePanelHtml());
  }

  pagePanelHtml() {
    const T = this.T;
    if (!this.preview) return '';
    if (!this.previewCurrent) {
      return html`<p class="notebook-notice" data-stale-preview role="note">${T.desatualizada}</p>`;
    }
    const located = this.located();
    if (!located) return html`<p class="field__help" data-page-info>${T.semLicao}</p>`;
    const heading = html`<p class="field__label" data-page-info>
      ${fill(T.paginaDaLicao, { n: located.numero, total: located.pagina })}
    </p>`;
    if (!located.itens.length) {
      return html`${heading}
        <p class="field__help">${T.semItens}</p>`;
    }
    const items = lessonItems(this.notebook, located.id, located.itens);
    const lesson = this.notebook.sessoes.find((l) => l.id === located.id);
    const isText = lesson.modo === TYPES.TEXT;
    const levels = this.levelTexts;
    return html`${heading}
      <fieldset class="manage-items">
        <legend class="field__label">${T.itensDaPagina}</legend>
        <ul class="manage-items__list">
          ${items.map(({ indice: index, texto: text, nivel: level }) =>
            isText
              ? html`<li><span data-i18n-ignore>${text}</span></li>`
              : html`<li>
                  <label class="manage-items__item">
                    <input
                      type="checkbox"
                      data-item="${index}"
                      ${this.selected.has(index) ? html`checked` : ''}
                    />
                    <span data-i18n-ignore>${text}</span>
                    ${
                      level
                        ? html`<span
                            class="badge ${level === ITEM_LEVELS.UNDERSTOOD ? 'badge--success' : 'badge--notice'}"
                            >${levels[level]}</span
                          >`
                        : ''
                    }
                  </label>
                </li>`
          )}
        </ul>
      </fieldset>
      ${isText ? html`<p class="field__help">${MANAGE_MESSAGES.nivelTexto}</p>` : ''}
      <div class="actions">
        ${
          isText
            ? ''
            : html`<button
                  type="button"
                  class="btn btn--ghost btn--small"
                  data-action="select-all"
                >
                  ${T.selecionarTodos}
                </button>
                <button
                  type="button"
                  class="btn btn--secondary btn--small"
                  data-action="level"
                  data-level="${ITEM_LEVELS.UNDERSTOOD}"
                >
                  ${T.entendi}
                </button>
                <button
                  type="button"
                  class="btn btn--secondary btn--small"
                  data-action="level"
                  data-level="${ITEM_LEVELS.REVIEW}"
                >
                  ${T.revisar}
                </button>`
        }
        <button type="button" class="btn btn--danger-soft btn--small" data-action="remove-page">
          ${T.apagarPagina}
        </button>
      </div>`;
  }

  // --- Ações -------------------------------------------------------------------------------

  /** Aplica uma operação do Prompt 24 e guarda a alteração; um erro vira aviso. */
  apply(operation, description) {
    let notebook;
    try {
      notebook = operation(this.notebook);
    } catch (error) {
      toast.erro(notebookErrorMessage(error, uiLanguage()));
      return false;
    }
    this.session = applyChange(this.session, notebook, description);
    this.selected.clear();
    this.refresh();
    this.schedulePreview();
    return true;
  }

  lessonNumber(lessonId) {
    return this.notebook.sessoes.findIndex((l) => l.id === lessonId) + 1;
  }

  onClick(e) {
    const panel = e.target.closest('[data-notebook-download]');
    const download = e.target.closest('[data-download]');
    if (panel && download) {
      this.download(panel, download);
      return;
    }
    const button = e.target.closest('button[data-action]');
    if (!button) return;
    const id = button.dataset.lessonId;
    const actions = {
      preview: () => this.updatePreview(),
      goto: () => this.gotoLesson(id),
      up: () => this.move(id, -1),
      down: () => this.move(id, 1),
      'remove-lesson': () => this.removeLesson(id),
      'remove-page': () => this.removePage(),
      'select-all': () => this.selectAll(),
      'edit-notebook': () => this.editNotebook(),
      level: () => this.setLevel(button.dataset.level),
      undo: () => this.undo(),
      ...this.viewerActions(button),
    };
    actions[button.dataset.action]?.();
  }

  onChange(e) {
    const field = e.target;
    if (this.onViewerChange(field)) return;
    if (field.dataset.item !== undefined) {
      const index = Number(field.dataset.item);
      if (field.checked) this.selected.add(index);
      else this.selected.delete(index);
    } else if (field.dataset.reviewDate !== undefined) {
      this.changeDate(field.dataset.reviewDate, field.value);
    } else if (field.dataset.study !== undefined) {
      this.changeStudy(field.dataset.study, field.checked);
    } else if (field.id === 'manageReviewMode' || field.id === 'manageReviewDays') {
      this.changeMode();
    }
  }

  move(lessonId, step) {
    const n = this.lessonNumber(lessonId);
    this.apply(
      (notebook) => moveLesson(notebook, lessonId, n - 1 + step),
      describeChange('moverLicao', { n, total: n + step })
    );
  }

  async removeLesson(lessonId) {
    const T = this.T;
    const n = this.lessonNumber(lessonId);
    const ok = await confirmDialog({
      titulo: fill(T.apagarLicaoTitulo, { n }),
      message: T.apagarLicaoMensagem,
      confirmDialog: T.apagar,
      perigo: true,
    });
    if (!ok) return;
    this.apply(
      (notebook) => removeLesson(notebook, lessonId),
      describeChange('apagarLicao', { n })
    );
  }

  /** Apaga a página (ou seção) mostrada, com a lista dos itens antes da confirmação. */
  async removePage() {
    const T = this.T;
    if (!this.previewCurrent) return;
    const { pages } = this.preview;
    const located = this.located();
    const items = lessonItems(this.notebook, located.id, located.itens);
    const ok = await confirmDialog({
      titulo: T.apagarPaginaTitulo,
      message: T.apagarPaginaMensagem,
      details: html`<ul data-i18n-ignore data-page-items>
        ${items.map(({ texto: text }) => html`<li>${text}</li>`)}
      </ul>`,
      confirmDialog: T.apagar,
      perigo: true,
    });
    if (!ok) return;
    this.apply(
      (notebook) => removePage(notebook, pages, located.id, located.pagina),
      describeChange(this.pageChangeKey, { n: located.numero, total: located.pagina })
    );
  }

  selectAll() {
    const boxes = [...this.root.querySelectorAll('input[data-item]')];
    const all = boxes.every((box) => box.checked);
    for (const box of boxes) {
      box.checked = !all;
      if (box.checked) this.selected.add(Number(box.dataset.item));
      else this.selected.delete(Number(box.dataset.item));
    }
  }

  setLevel(level) {
    if (!this.previewCurrent) return;
    const indices = [...this.selected].sort((a, b) => a - b);
    if (!indices.length) {
      toast.aviso(this.T.escolhaItem);
      return;
    }
    const located = this.located();
    const understood = level === ITEM_LEVELS.UNDERSTOOD;
    const key = `${understood ? 'entendi' : 'revisar'}${indices.length === 1 ? 'Um' : 'Varios'}`;
    // O nível muda o desenho do item ("Revisar" ganha destaque): a prévia é gerada de novo,
    // como nas outras alterações.
    this.apply(
      (notebook) => setItemLevel(notebook, located.id, indices, level),
      describeChange(key, { n: located.numero, total: indices.length })
    );
  }

  changeDate(lessonId, date) {
    const n = this.lessonNumber(lessonId);
    const applied = this.apply(
      (notebook) => setReviewDate(notebook, lessonId, date),
      describeChange('dataRevisao', { n, data: date })
    );
    const notice = applied && reviewDateNotice(date, { hoje: this.deps.hoje() });
    if (notice) toast.aviso(notice);
  }

  changeStudy(lessonId, study) {
    const n = this.lessonNumber(lessonId);
    this.apply(
      (notebook) => setLessonStudy(notebook, lessonId, study),
      describeChange(study ? 'estudar' : 'naoEstudar', { n })
    );
  }

  changeMode() {
    const mode = chosenReviewMode(
      $('#manageReviewMode', this.root).value,
      $('#manageReviewDays', this.root).value
    );
    let notebook;
    try {
      notebook = setReviewMode(this.notebook, mode);
    } catch (error) {
      toast.erro(notebookErrorMessage(error, uiLanguage()));
      // Os campos voltam ao modo que o Caderno tem.
      render($('#manageInfo', this.root), this.infoHtml());
      return;
    }
    // A descrição usa o texto do painel, em português (traduzido pelo modelo na tela).
    this.apply(
      () => notebook,
      describeChange('modoRevisao', { t: reviewModeText(notebook, 'pt-BR') })
    );
  }

  /**
   * "Editar Caderno" (E12, no lugar do "Renomear" da E10): título, criador e tipo entram como
   * uma alteração, com o "Desfazer" da sessão. Depois do "Tornar Misto" (o Caderno enviado não
   * era Misto), o diálogo também volta ao tipo anterior. O erro do validador fica no diálogo. A
   * alteração é aplicada depois que o diálogo fecha, como no card: redesenhar com o modal aberto
   * cria o botão na parte inerte da página, e o WebKit recusa o foco nele. O foco volta para o
   * botão redesenhado.
   */
  async editNotebook() {
    const current = this.notebook;
    const undoType = mixedUndoType(current, this.session.origin);
    let edited = null;
    await openEditNotebook(current, {
      save: (info) => {
        edited = editNotebookInfo(current, info);
      },
      undoType: undoType ?? undefined,
      undo: () => {
        edited = changeNotebookType(current, undoType);
      },
    });
    if (edited && JSON.stringify(edited) !== JSON.stringify(current)) {
      const notebook = edited;
      const onlyTitle =
        JSON.stringify({ ...notebook, titulo: current.titulo }) === JSON.stringify(current);
      const description = onlyTitle
        ? describeChange('renomear', { titulo: notebook.titulo })
        : describeChange('editarCaderno', {
            titulo: notebook.titulo,
            tipo: NOTEBOOK_TYPE_CATALOG[notebookType(notebook)].nome,
          });
      this.apply(() => notebook, description);
    }
    this.root.querySelector('[data-action="edit-notebook"]')?.focus();
  }

  undo() {
    this.session = undoChange(this.session);
    this.selected.clear();
    this.refresh();
    this.schedulePreview();
    toast.info(this.T.desfeita);
  }

  /**
   * Baixa a versão nova: a do arquivo enviado + 1, com o mesmo momento para todos os
   * arquivos do mesmo Caderno. O JSON (sozinho ou no ZIP) guarda as alterações.
   */
  async download(panel, button) {
    const notebook = this.notebook;
    if (this.momentFor !== notebook) {
      this.moment = this.deps.hoje();
      this.momentFor = notebook;
    }
    let version;
    try {
      version = notebookForDownload(versionForDownload(this.session, { hoje: this.moment }));
    } catch (error) {
      toast.erro(notebookErrorMessage(error, uiLanguage()));
      return;
    }
    const file = button.dataset.download;
    const result = await downloadFromPanel(panel, button, version, {
      hoje: this.moment,
      idiomaInterface: uiLanguage(),
      // O nome do arquivo enviado; depois de renomear, `caderno_<título>` (E10).
      nomeBase: downloadBaseName(version, {
        openedName: this.openedName,
        renamed: isRenamed(version, this.session.origin),
      }),
      ...this.deps.downloadOptions,
    });
    if (!result || !['json', 'zip'].includes(file) || this.notebook !== notebook) return;
    this.session = markSaved(this.session);
    render($('#manageChanges', this.root), this.changesHtml());
  }
}
