/**
 * Gerenciar Caderno (Prompts 25 e 26, fase P8, Decisões 8, 21, 23 e 53), numa tela só para todos os
 * formatos (Prompt 6, Decisão 124b): editar o Caderno como um todo, vendo as páginas do PDF ou os
 * capítulos do EPUB dele.
 *
 * A pessoa envia o `.shn`, o JSON, o PDF ou o EPUB, com as regras dos Prompts 10 e 11 (o Caderno
 * leve pede o JSON; a cópia quebrada pede o JSON ou o refaz). Nada aparece antes da validação, e
 * um arquivo recusado não muda a tela.
 *
 * A prévia mostra o arquivo gerado pelo app a partir do Caderno atual, nunca o arquivo enviado,
 * então as páginas (no PDF) e as seções (no EPUB) sempre batem com o mapa de páginas
 * (`notebookPageMap`). Depois de uma alteração, ela é gerada de novo quando a pessoa pede
 * ("Atualizar prévia") ou depois de uma pausa.
 *
 * As operações são as do Prompt 24 (`notebook-manage.js`), e a sessão (alterações,
 * "Desfazer" e o que já foi baixado) fica em `manage-session.js`. O download usa as partes do
 * painel do Prompt 21, com a versão nova calculada a partir do arquivo enviado a cada download.
 *
 * "Ver como" troca a vista (`this.view`, de `manage/pdf-view.js` ou `manage/epub-view.js`) sem
 * mexer na sessão. Começa no formato do arquivo enviado ou, no `.shn` e no JSON, na do endereço
 * (`#/gerenciar-pdf` e `#/gerenciar-epub`). Cada vista tem:
 * - `T`: os textos; `pageChangeKey`: a descrição de "apagar página" (`CHANGE_TEXTS`);
 * - `viewerHtml()`, `mount()`, `destroy()`: o visualizador;
 * - `buildPreview(notebook, isCurrent)`: gera a prévia e devolve `{pages, ...}` (`pages` é o mapa
 *   de páginas, com `id` e `paginas` em cada lição); `showPreview(place)`: mostra a prévia nova;
 * - `located()`: a página ou seção mostrada (`{id, numero, pagina, itens}`) ou null;
 * - `navHtml()`, `emptyPanelHtml()`, `describeLocation()`, `viewerActions()`,
 *   `onViewerChange(field)` e `gotoLesson(id)`: a navegação no visualizador.
 *
 * As outras partes ficam em `js/screens/manage/` (Prompt 2, Decisão 68), com a tela como primeiro
 * parâmetro: `upload.js` (o envio), `workspace.js` (o Caderno, os conteúdos e os dados),
 * `preview.js` (a prévia e o painel da página) e `actions.js` (as operações e o download). Os
 * métodos de mesmo nome aqui só repassam a chamada. Os textos ficam em `texts.js` (reexportados
 * aqui).
 */

import { notebookForDownload } from '../services/notebook-files.js';
import { downloadFromPanel } from '../ui/notebookDownload.js';
import { readEpubFile } from '../epub/importer.js';
import { readFile } from '../pdf/importer.js';
import { DEFAULT_UI_LANGUAGE } from '../config.js';
import { $, html, render } from '../core/dom.js';
import { ROUTES } from '../core/nav.js';
import { LESSON_REVIEW_TEXTS } from '../study/lesson-review-flow.js';
import { ITEM_LEVELS } from '../study/notebook-manage.js';
import { emptyOpenNotebooksState } from '../study/open-notebooks.js';
import { currentNotebook, hasPendingChanges } from '../study/manage-session.js';
import { acceptFor } from '../study/notebook-file-types.js';
import { backLinkHtml } from '../ui/backLink.js';
import { confirmDialog } from '../ui/dialog.js';
import { EpubView } from './manage/epub-view.js';
import { PdfView } from './manage/pdf-view.js';
import { AUTO_PREVIEW_LIMIT, MANAGE_VIEWS, PREVIEW_DELAY } from './manage/texts.js';
import {
  uploadHtml,
  renderUpload,
  bind,
  open,
  settle,
  rebuild,
  startSession,
} from './manage/upload.js';
import {
  renderWorkspace,
  refresh,
  infoHtml,
  dataHtml,
  lessonsHtml,
  changesHtml,
  pendingHtml,
} from './manage/workspace.js';
import {
  schedulePreview,
  updatePreview,
  renderLocation,
  pagePanelHtml,
  setView,
} from './manage/preview.js';
import {
  apply,
  lessonNumber,
  onClick,
  onChange,
  move,
  removeLesson,
  removePage,
  selectAll,
  setLevel,
  changeDate,
  changeStudy,
  changeMode,
  editNotebook,
  undo,
  download,
} from './manage/actions.js';

export { AUTO_PREVIEW_LIMIT, MANAGE_TEXTS, MANAGE_VIEWS, PREVIEW_DELAY } from './manage/texts.js';

const VIEWS = Object.freeze({ [MANAGE_VIEWS.PDF]: PdfView, [MANAGE_VIEWS.EPUB]: EpubView });

export class ManageNotebookScreen {
  /**
   * @param {object} [params] `view`, a vista do endereço (`MANAGE_VIEWS`), e, vindo de "Editar
   *   Caderno", o Caderno da visita e o retorno do download
   * @param {object} [deps] dependências injetáveis para testes
   */
  constructor(params = {}, deps = {}) {
    this.selection = params;
    this.initialView = params.view ?? MANAGE_VIEWS.PDF;
    this.deps = {
      readPdf: readFile,
      readEpub: readEpubFile,
      previewDelay: PREVIEW_DELAY,
      autoPreviewLimit: AUTO_PREVIEW_LIMIT,
      hoje: () => new Date(),
      prepareDownload: notebookForDownload,
      downloadFromPanel,
      downloadOptions: {},
      ...deps,
    };
    this.upload = { state: emptyOpenNotebooksState(), errors: [] };
    this.session = null;
    this.preview = null;
    // O lugar a mostrar na próxima prévia, na troca do "Ver como" (`{id, pagina}`).
    this.place = null;
    this.previewTurn = 0;
    this.previewTimer = null;
    this.selected = new Set();
    this.useView(this.initialView);
  }

  /** Os textos da vista escolhida, com os comuns. */
  get T() {
    return this.view.T;
  }

  useView(format) {
    this.format = format;
    this.view = new VIEWS[format](this);
  }

  /** Encerra o visualizador e descarta a prévia, inclusive a que estiver em andamento. */
  closeView() {
    clearTimeout(this.previewTimer);
    this.previewTurn++;
    this.view.destroy();
    this.preview = null;
    this.place = null;
  }

  /** Níveis com o texto do botão. */
  get levelTexts() {
    return { [ITEM_LEVELS.UNDERSTOOD]: this.T.entendi, [ITEM_LEVELS.REVIEW]: this.T.revisar };
  }

  build(root) {
    this.visit = {};
    const T = this.T;
    this.root = root;
    this.beforeLeave = (event) => {
      if (!this.session || !hasPendingChanges(this.session)) return;
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', this.beforeLeave);
    const route = this.initialView === MANAGE_VIEWS.EPUB ? ROUTES.MANAGE_EPUB : ROUTES.MANAGE_PDF;
    render(
      root,
      html`<section class="screen screen--manage">
        ${
          // Em português, para acompanhar a troca do idioma da interface com a tela aberta.
          backLinkHtml(route, DEFAULT_UI_LANGUAGE)
        }
        <h1 class="review__title">${T.titulo}</h1>
        <p class="text-soft" id="manageIntro">${T.subtitulo}</p>
        <div id="manageWorkspace"></div>
        <details class="card manage__open" id="manageOpen" open>
          <summary id="manageOpenTitle" hidden>${T.trocar}</summary>
          <label class="file-area" id="manageFileArea" tabindex="0">
            <input
              type="file"
              id="manageFiles"
              accept="${acceptFor('shn', 'json', 'pdf', 'epub')}"
              multiple
              hidden
            />
            <span class="file-area__title"
              ><span class="file-area__icon" aria-hidden="true">📂</span>
              <span>${T.enviar}</span></span
            >
            <span class="file-area__help">${T.enviarHelp}</span>
          </label>
          <div id="manageUpload" aria-live="polite">${this.uploadHtml()}</div>
        </details>
      </section>`
    );
    this.bind();
    if (this.selection.entry) {
      this.startSession(this.selection.entry, this.selection.fullWithoutJson);
      this.renderUpload();
    }
  }

  unmount() {
    this.visit = null;
    window.removeEventListener('beforeunload', this.beforeLeave);
    this.closeView();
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
    return uploadHtml(this);
  }

  renderUpload() {
    return renderUpload(this);
  }

  bind() {
    return bind(this);
  }

  open(files) {
    return open(this, files);
  }

  settle(state, errors, view) {
    return settle(this, state, errors, view);
  }

  rebuild(button) {
    return rebuild(this, button);
  }

  startSession(openEntry, fullWithoutJson, view) {
    return startSession(this, openEntry, fullWithoutJson, view);
  }

  /** Leva ao Caderno que acabou de abrir, no topo da tela. */
  showNotebook() {
    $('#manageTitle', this.root).focus({ preventScroll: true });
    this.root.scrollIntoView?.({ block: 'start' });
  }

  // --- Área de trabalho --------------------------------------------------------------------

  get notebook() {
    return currentNotebook(this.session);
  }

  renderWorkspace() {
    // Com um Caderno, a área de arquivos vira "Abrir outro Caderno", recolhida no fim.
    $('#manageIntro', this.root).hidden = true;
    $('#manageOpenTitle', this.root).hidden = false;
    $('#manageOpen', this.root).open = false;
    return renderWorkspace(this);
  }

  refresh() {
    return refresh(this);
  }

  infoHtml() {
    return infoHtml(this);
  }

  dataHtml() {
    return dataHtml(this);
  }

  lessonsHtml() {
    return lessonsHtml(this);
  }

  changesHtml() {
    return changesHtml(this);
  }

  pendingHtml() {
    return pendingHtml(this);
  }

  // --- Prévia ------------------------------------------------------------------------------

  /** A prévia mostra o Caderno atual (sem alterações depois dela). */
  get previewCurrent() {
    return Boolean(this.preview) && this.preview.notebook === this.notebook;
  }

  schedulePreview() {
    return schedulePreview(this);
  }

  updatePreview() {
    return updatePreview(this);
  }

  setView(format) {
    return setView(this, format);
  }

  renderLocation() {
    return renderLocation(this);
  }

  pagePanelHtml() {
    return pagePanelHtml(this);
  }

  // --- Ações -------------------------------------------------------------------------------

  apply(operation, description) {
    return apply(this, operation, description);
  }

  lessonNumber(lessonId) {
    return lessonNumber(this, lessonId);
  }

  onClick(e) {
    return onClick(this, e);
  }

  onChange(e) {
    return onChange(this, e);
  }

  move(lessonId, step) {
    return move(this, lessonId, step);
  }

  removeLesson(lessonId) {
    return removeLesson(this, lessonId);
  }

  removePage() {
    return removePage(this);
  }

  selectAll() {
    return selectAll(this);
  }

  setLevel(level) {
    return setLevel(this, level);
  }

  changeDate(lessonId, date) {
    return changeDate(this, lessonId, date);
  }

  changeStudy(lessonId, study) {
    return changeStudy(this, lessonId, study);
  }

  changeMode() {
    return changeMode(this);
  }

  editNotebook() {
    return editNotebook(this);
  }

  undo() {
    return undo(this);
  }

  download(panel, button) {
    return download(this, panel, button);
  }
}
