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
 *
 * As partes comuns ficam em `js/screens/manage/` (Prompt 2, Decisão 68), com a tela como
 * primeiro parâmetro: `upload.js` (o envio), `workspace.js` (informações, lições e
 * alterações), `preview.js` (a prévia e o painel da página) e `actions.js` (as operações e o
 * download). Os métodos de mesmo nome aqui só repassam a chamada, e as chamadas entre os
 * módulos passam pela tela, então as subclasses continuam substituindo `renderLocation` e
 * `pagePanelHtml`. Os textos ficam em `texts.js` (reexportados aqui).
 */

import { notebookForDownload } from '../services/notebook-files.js';
import { downloadFromPanel } from '../ui/notebookDownload.js';
import { readEpubFile } from '../epub/importer.js';
import { readFile } from '../pdf/importer.js';
import { html, render } from '../core/dom.js';
import { LESSON_REVIEW_TEXTS } from '../study/lesson-review-flow.js';
import { ITEM_LEVELS } from '../study/notebook-manage.js';
import { emptyOpenNotebooksState } from '../study/open-notebooks.js';
import { currentNotebook, hasPendingChanges } from '../study/manage-session.js';
import { screenHeader } from '../ui/components.js';
import { confirmDialog } from '../ui/dialog.js';
import { AUTO_PREVIEW_LIMIT, PREVIEW_DELAY } from './manage/texts.js';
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
  lessonsHtml,
  changesHtml,
} from './manage/workspace.js';
import { schedulePreview, updatePreview, renderLocation, pagePanelHtml } from './manage/preview.js';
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

export {
  AUTO_PREVIEW_LIMIT,
  MANAGE_TEXTS,
  PREVIEW_DELAY,
  fill,
  uiLanguage,
} from './manage/texts.js';

export class ManageNotebookScreen {
  /**
   * @param {object} [params] Caderno da visita e retorno do download
   * @param {object} [deps] dependências injetáveis para testes
   */
  constructor(params = {}, deps = {}) {
    this.selection = params;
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
    this.previewTurn = 0;
    this.previewTimer = null;
    this.selected = new Set();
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
    if (this.selection.entry) {
      this.startSession(this.selection.entry, this.selection.fullWithoutJson);
      this.renderUpload();
    }
  }

  unmount() {
    this.visit = null;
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

  settle(state, errors) {
    return settle(this, state, errors);
  }

  rebuild(button) {
    return rebuild(this, button);
  }

  startSession(openEntry, fullWithoutJson) {
    return startSession(this, openEntry, fullWithoutJson);
  }

  // --- Área de trabalho --------------------------------------------------------------------

  get notebook() {
    return currentNotebook(this.session);
  }

  renderWorkspace() {
    return renderWorkspace(this);
  }

  refresh() {
    return refresh(this);
  }

  infoHtml() {
    return infoHtml(this);
  }

  lessonsHtml() {
    return lessonsHtml(this);
  }

  changesHtml() {
    return changesHtml(this);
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
