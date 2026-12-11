/**
 * Gerenciar Caderno (PDF) (Prompt 25, fases P8b e P8d, Decisões 8, 21, 23 e 53): editar o
 * Caderno como um todo, vendo as páginas do PDF dele.
 *
 * A pessoa envia o PDF ou o JSON do Caderno, com as regras dos Prompts 10 e 11 (o Caderno
 * leve pede o JSON; a cópia quebrada pede o JSON ou o refaz). Nada aparece antes da
 * validação, e um arquivo recusado não muda a tela.
 *
 * O visualizador desenha o PDF gerado pelo app a partir do Caderno atual, nunca o arquivo
 * enviado (decisão de segurança do Prompt 25, em `js/ui/pdfViewer.js`), então as páginas
 * sempre batem com o mapa (`notebookPageMap`). Depois de uma alteração, a prévia é gerada de
 * novo quando a pessoa pede ("Atualizar prévia") ou depois de uma pausa.
 *
 * As operações são as do Prompt 24 (`notebook-manage.js`), e a sessão (alterações,
 * "Desfazer" e o que já foi baixado) fica em `manage-session.js`. O download usa o painel do
 * Prompt 21, com a versão nova calculada a partir do arquivo enviado a cada download.
 */

import { DEFAULT_UI_LANGUAGE, REVIEW_INTERVAL_DAYS, REVIEW_MODES, TYPES } from '../config.js';
import { $, html, render } from '../core/dom.js';
import { isEpubFile, readEpubFile } from '../epub/importer.js';
import { readFile } from '../pdf/importer.js';
import { generateNotebookPdf } from '../pdf/notebook.js';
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
  lessonStartPage,
  locatePage,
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
import { createPdfViewer } from '../ui/pdfViewer.js';
import { toast } from '../ui/toast.js';

/** Pausa nas alterações antes de gerar a prévia sozinha (ms). */
export const PREVIEW_DELAY = 1500;
/**
 * Acima deste tempo de geração (segundos), a prévia só sai sob demanda: o jsPDF ocupa a página
 * enquanto gera, e num Caderno grande, no celular, isso levaria dezenas de segundos a cada
 * pausa nas alterações (medição do Prompt 25).
 */
export const AUTO_PREVIEW_LIMIT = 3;

/** Textos da tela (traduzidos pelo catálogo, nos 8 idiomas). */
export const MANAGE_PDF_TEXTS = Object.freeze({
  titulo: 'Gerenciar Caderno (PDF)',
  subtitulo:
    'Veja as páginas do Caderno, apague páginas e lições, mude a ordem e as datas de revisão e marque os itens. O arquivo enviado não muda: o app gera uma versão nova para baixar.',
  enviar: 'Arraste o PDF ou o JSON do Caderno aqui ou clique para escolher',
  enviarHelp: 'PDF ou JSON do Caderno',
  semArquivo: 'Envie o PDF ou o JSON do Caderno.',
  epub: '"{arquivo}" é um EPUB. Aqui, envie o PDF ou o JSON do Caderno.',
  trocarTitulo: 'Abrir outro Caderno?',
  trocarMensagem: 'As alterações deste Caderno ainda não foram baixadas e serão perdidas.',
  trocar: 'Abrir outro Caderno',
  licoes: 'Lições',
  visualizador: 'Páginas do Caderno',
  anterior: '← Anterior',
  proxima: 'Próxima →',
  pagina: 'Página',
  deTotal: 'de {total}',
  atualizar: '🔄 Atualizar prévia',
  gerando: 'Gerando a prévia…',
  atualizada: 'Prévia atualizada em {v} s.',
  soSobDemanda: 'Caderno grande: a prévia é gerada só quando você pedir, em "Atualizar prévia".',
  falhou: 'Não foi possível gerar a prévia. As alterações e o download continuam disponíveis.',
  desatualizada:
    'A prévia mostra o Caderno antes das últimas alterações. Atualize a prévia para apagar páginas ou marcar itens.',
  semLicao: 'Esta página é da capa, do painel ou do sumário: não tem itens de lição.',
  semItens: 'Esta página não tem itens da lição (tradução ou favoritos).',
  paginaDaLicao: 'Lição {n} · página {total}',
  itensDaPagina: 'Itens desta página',
  selecionarTodos: 'Selecionar todos',
  entendi: 'Entendi',
  revisar: 'Revisar',
  escolhaItem: 'Escolha pelo menos um item.',
  apagarPagina: '🗑 Apagar página',
  apagarPaginaTitulo: 'Apagar esta página?',
  apagarPaginaMensagem: 'Estes itens saem da lição:',
  apagar: 'Apagar',
  verNoPdf: 'Ver no PDF',
  verLicao: 'Ver no PDF · Lição {n}',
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

const T = MANAGE_PDF_TEXTS;
const uiLanguage = () => settings.get('idiomaInterface') || DEFAULT_UI_LANGUAGE;
const fill = (text, values) =>
  Object.entries(values).reduce(
    (result, [name, value]) => result.replace(`{${name}}`, value),
    text
  );
const LEVEL_TEXTS = { [ITEM_LEVELS.UNDERSTOOD]: T.entendi, [ITEM_LEVELS.REVIEW]: T.revisar };

/** Atributos que identificam um controle da área de trabalho depois do redesenho. */
const FOCUS_ATTRIBUTES = [
  'data-action',
  'data-lesson-id',
  'data-level',
  'data-study',
  'data-review-date',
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

export class ManagePdfScreen {
  /**
   * @param {object} [_params] parâmetros da rota (não usados)
   * @param {object} [deps] dependências injetáveis para testes
   */
  constructor(_params = {}, deps = {}) {
    this.deps = {
      readPdf: readFile,
      readEpub: readEpubFile,
      generatePdf: generateNotebookPdf,
      loadPdfJs: undefined,
      previewDelay: PREVIEW_DELAY,
      autoPreviewLimit: AUTO_PREVIEW_LIMIT,
      hoje: () => new Date(),
      downloadOptions: {},
      ...deps,
    };
    this.upload = { state: emptyOpenNotebooksState(), errors: [] };
    this.session = null;
    this.preview = null;
    this.page = 1;
    this.previewTurn = 0;
    this.previewTimer = null;
    this.selected = new Set();
  }

  build(root) {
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
            <input
              type="file"
              id="manageFiles"
              accept=".pdf,.json,application/pdf,application/json"
              multiple
              hidden
            />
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
    this.viewer?.destroy().catch(() => {});
  }

  /**
   * Chamada pelo roteador antes de sair por um link ou pelo "voltar": alterações ainda não
   * baixadas pedem confirmação.
   */
  canLeave() {
    if (!this.session || !hasPendingChanges(this.session)) return true;
    return confirmDialog({
      titulo: T.sairTitulo,
      message: T.sairMensagem,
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
    return uploadStateHtml(upload, errors, { withoutFile: T.semArquivo });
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
   * Lê os arquivos enviados. O EPUB vai para o Gerenciar Caderno (EPUB) (Prompt 26). Um
   * Caderno pronto abre a sessão; o leve ou o quebrado sozinho fica aguardando o JSON, e o
   * envio seguinte se junta a ele.
   */
  async open(files) {
    if (!files.length) return;
    const epubs = files.filter((file) => isEpubFile(file));
    const others = files.filter((file) => !isEpubFile(file));
    const waiting = uploadState(this.upload.state).state === UPLOAD_STATES.WAITING;
    let state = waiting ? this.upload.state : emptyOpenNotebooksState();
    let errors = epubs.map((file) => fill(T.epub, { arquivo: file.name }));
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
        titulo: T.trocarTitulo,
        message: T.trocarMensagem,
        confirmDialog: T.trocar,
        perigo: true,
      });
      if (!ok) return false;
    }
    this.session = startManage(openEntry.caderno);
    this.fullWithoutJson = fullWithoutJson;
    this.preview = null;
    this.previewSeconds = 0;
    this.page = 1;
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
    const origin = this.session.origin;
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
            <div class="manage__page">
              <canvas
                id="manageCanvas"
                class="manage__canvas"
                role="img"
                aria-label="${T.visualizador}"
              ></canvas>
            </div>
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
    this.viewer = createPdfViewer(
      $('#manageCanvas', this.root),
      this.deps.loadPdfJs ? { loadPdfJs: this.deps.loadPdfJs } : {}
    );
    this.refresh();
  }

  /**
   * Redesenha as partes que dependem do Caderno atual (o canvas fica). O foco volta para o
   * mesmo controle (o da mesma lição); se ele sumiu ou ficou desativado (a lição subiu até o
   * topo, foi apagada), vai para outro controle da lição ou para o "Desfazer".
   */
  refresh() {
    const focus = focusTarget(document.activeElement, this.root);
    render($('#manageInfo', this.root), this.infoHtml());
    render($('#manageLessons', this.root), this.lessonsHtml());
    render($('#manageChanges', this.root), this.changesHtml());
    this.renderPage();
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
    const notebook = this.notebook;
    const mode = reviewMode(notebook);
    const { min, max } = REVIEW_INTERVAL_DAYS;
    const option = (value, label) =>
      html`<option value="${value}" ${mode.modo === value ? html`selected` : ''}>${label}</option>`;
    return html`<p class="field__help" data-manage-notebook>
        <strong data-i18n-ignore>${notebook.titulo}</strong> ·
        <span>${CREATE_NOTEBOOK_TEXTS.licoes}</span>: ${notebook.sessoes.length} ·
        <span>${CREATE_NOTEBOOK_TEXTS.versao}</span>: ${this.session.origin.versaoConteudo}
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

  // --- Prévia e páginas --------------------------------------------------------------------

  /** A prévia mostra o Caderno atual (sem alterações depois dela). */
  get previewCurrent() {
    return Boolean(this.preview) && this.preview.notebook === this.notebook;
  }

  /**
   * Prévia depois de uma pausa nas alterações, se a última geração foi rápida; senão, só sob
   * demanda, com o aviso.
   */
  schedulePreview() {
    clearTimeout(this.previewTimer);
    if (this.previewSeconds > this.deps.autoPreviewLimit) {
      $('#managePreviewStatus', this.root).textContent = T.soSobDemanda;
      return;
    }
    this.previewTimer = setTimeout(() => this.updatePreview(), this.deps.previewDelay);
  }

  /** Gera o PDF do Caderno atual (leve) e o mostra no visualizador, medindo o tempo. */
  async updatePreview() {
    clearTimeout(this.previewTimer);
    const notebook = this.notebook;
    const turn = ++this.previewTurn;
    const status = $('#managePreviewStatus', this.root);
    const button = this.root.querySelector('[data-action="preview"]');
    status.textContent = T.gerando;
    button.disabled = true;
    const start = performance.now();
    try {
      const { bytes, pages } = await this.deps.generatePdf(notebook, {
        hoje: this.deps.hoje(),
        idiomaInterface: uiLanguage(),
      });
      if (turn !== this.previewTurn) return;
      const total = await this.viewer.load(bytes);
      if (turn !== this.previewTurn) return;
      this.preview = { notebook, pages, total };
      this.page = Math.min(this.page, total);
      this.previewSeconds = (performance.now() - start) / 1000;
      status.textContent = fill(T.atualizada, { v: this.previewSeconds.toFixed(1) });
      this.selected.clear();
      await this.showPage(this.page);
    } catch (error) {
      if (turn !== this.previewTurn) return;
      console.error(error);
      status.textContent = T.falhou;
      toast.erro(T.falhou);
    } finally {
      if (turn === this.previewTurn) button.disabled = false;
    }
  }

  /** Vai para uma página da prévia e a desenha. */
  async showPage(number) {
    if (!this.preview) return;
    const page = Math.min(Math.max(1, Math.trunc(Number(number)) || 1), this.preview.total);
    if (page !== this.page) this.selected.clear();
    this.page = page;
    this.renderPage();
    try {
      await this.viewer.show(page);
    } catch (error) {
      console.error(error);
      toast.erro(T.falhou);
    }
  }

  renderPage() {
    render($('#manageNav', this.root), this.navHtml());
    render($('#managePagePanel', this.root), this.pagePanelHtml());
    const canvas = $('#manageCanvas', this.root);
    // "Página 3 de 10", traduzido pelo modelo do catálogo.
    if (this.preview) {
      canvas.setAttribute('aria-label', `Página ${this.page} de ${this.preview.total}`);
    }
  }

  navHtml() {
    if (!this.preview) return '';
    const { total } = this.preview;
    return html`<div class="actions manage__pages">
      <button
        type="button"
        class="btn btn--ghost btn--small"
        data-action="previous"
        ${this.page <= 1 ? html`disabled` : ''}
      >
        ${T.anterior}
      </button>
      <label class="manage__page-field">
        <span>${T.pagina}</span>
        <input
          class="input"
          type="number"
          id="managePageNumber"
          min="1"
          max="${total}"
          value="${this.page}"
        />
        <span>${fill(T.deTotal, { total })}</span>
      </label>
      <button
        type="button"
        class="btn btn--ghost btn--small"
        data-action="next"
        ${this.page >= total ? html`disabled` : ''}
      >
        ${T.proxima}
      </button>
    </div>`;
  }

  pagePanelHtml() {
    if (!this.preview) return '';
    if (!this.previewCurrent) {
      return html`<p class="notebook-notice" data-stale-preview role="note">${T.desatualizada}</p>`;
    }
    const located = locatePage(this.preview.pages, this.page);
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
                            >${LEVEL_TEXTS[level]}</span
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
      previous: () => this.showPage(this.page - 1),
      next: () => this.showPage(this.page + 1),
      goto: () => this.gotoLesson(id),
      up: () => this.move(id, -1),
      down: () => this.move(id, 1),
      'remove-lesson': () => this.removeLesson(id),
      'remove-page': () => this.removePage(),
      'select-all': () => this.selectAll(),
      level: () => this.setLevel(button.dataset.level),
      undo: () => this.undo(),
    };
    actions[button.dataset.action]?.();
  }

  onChange(e) {
    const field = e.target;
    if (field.id === 'managePageNumber') {
      this.showPage(field.value);
    } else if (field.dataset.item !== undefined) {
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

  gotoLesson(lessonId) {
    const page = this.preview && lessonStartPage(this.preview.pages, lessonId);
    if (page) this.showPage(page);
    else toast.aviso(T.desatualizada);
  }

  move(lessonId, step) {
    const n = this.lessonNumber(lessonId);
    this.apply(
      (notebook) => moveLesson(notebook, lessonId, n - 1 + step),
      describeChange('moverLicao', { n, total: n + step })
    );
  }

  async removeLesson(lessonId) {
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

  /** Apaga a página mostrada, com a lista dos itens antes da confirmação. */
  async removePage() {
    if (!this.previewCurrent) return;
    const { pages } = this.preview;
    const located = locatePage(pages, this.page);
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
      describeChange('apagarPagina', { n: located.numero, total: located.pagina })
    );
  }

  selectAll() {
    const boxes = [...this.root.querySelectorAll('[data-item]')];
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
      toast.aviso(T.escolhaItem);
      return;
    }
    const located = locatePage(this.preview.pages, this.page);
    const understood = level === ITEM_LEVELS.UNDERSTOOD;
    const key = `${understood ? 'entendi' : 'revisar'}${indices.length === 1 ? 'Um' : 'Varios'}`;
    // O nível muda o desenho do item no PDF ("Revisar" ganha destaque): a prévia é gerada
    // de novo, como nas outras alterações.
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

  undo() {
    this.session = undoChange(this.session);
    this.selected.clear();
    this.refresh();
    this.schedulePreview();
    toast.info(T.desfeita);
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
      ...this.deps.downloadOptions,
    });
    if (!result || !['json', 'zip'].includes(file) || this.notebook !== notebook) return;
    this.session = markSaved(this.session);
    render($('#manageChanges', this.root), this.changesHtml());
  }
}
