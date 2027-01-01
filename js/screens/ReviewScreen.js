/**
 * Cadernos abertos e arquivos avulsos (Prompt 6, parte 1, Decisão 124a). Com um Caderno aberto, a
 * tela é "Cadernos abertos", com eles no topo e "Abrir outro arquivo" no fim. Sem Caderno, é
 * "Abrir arquivo", com a área no topo e a lista dos arquivos avulsos logo depois.
 *
 * A classe é o ponto de entrada do roteador e desenha a moldura; as partes ficam em
 * `js/screens/review/` (Prompt 2, Decisão 68), com a tela como primeiro parâmetro:
 * `materials.js` (as listas), `files.js` (a área de arquivos e a leitura) e `actions.js` (os
 * botões da lista). Os arquivos abertos ficam em `state.js`, com uma função para cada
 * alteração, e os textos, em `texts.js` (reexportados aqui).
 */

import { $, html, render } from '../core/dom.js';
import { REVIEW_AREAS, SCREEN_TITLE_EVENT, routeQuery } from '../core/nav.js';
import {
  updateNotebooksLanguage,
  clearNotebooks,
  hasNotebookInUse,
  hasPendingReviewDownload,
  openNotebookEntries,
} from '../ui/openNotebooks.js';
import { acceptFor } from '../study/notebook-file-types.js';
import { LESSON_REVIEW_TEXTS } from '../study/lesson-review-flow.js';
import { confirmDialog } from '../ui/dialog.js';
import { CHOICE_DEPS, runAfterOpen } from '../ui/homeActions.js';
import { clearMaterials } from './review/state.js';
import { OPEN_NOTEBOOK } from './review/texts.js';
import {
  materialsHtml,
  materialListHtml,
  todayQueueHtml,
  materialHtml,
  updateList,
} from './review/materials.js';
import { bind, open } from './review/files.js';
import {
  bindMaterials,
  navigateStudy,
  exportTsv,
  studyCombined,
  exportCombined,
} from './review/actions.js';

export { NOTEBOOK_REMINDER, VERSION_3_FILES_NOTICE, OPEN_NOTEBOOK } from './review/texts.js';

export class ReviewScreen {
  /**
   * @param {{files?: File[]}} [params] arquivos escolhidos na
   *   tela inicial (E13): "Abrir Caderno" e "Abrir arquivo" abrem aqui, como na área desta
   *   tela, e depois levam à parte pedida no endereço. Com `then` (E13
   *   2/2: "Editar Caderno" sem Caderno aberto), a ação
   *   acontece no Caderno aberto agora. Com `licao` (a volta do editor geral depois de "Salvar
   *   no Caderno", parte 1c do Prompt 3), a lista do Caderno abre com o foco no conteúdo.
   *   Se algum arquivo for um Caderno, o foco vai para os Cadernos abertos, seja qual for a parte
   *   do endereço.
   */
  constructor({ files, then, licao } = {}) {
    this.files = files;
    this.then = then;
    this.lesson = licao;
    // Cadernos abertos pelos arquivos escolhidos (pelo `id`), para a ação do `then`.
    this.openedIds = [];
  }

  build(root) {
    this.root = root;
    this.onLanguageChange = () => updateNotebooksLanguage(this.root);
    document.addEventListener('idioma-interface-alterado', this.onLanguageChange);
    this.draw();
    const area = routeQuery().get('area');
    if (!this.files) {
      this.showArea(area);
      if (this.lesson) this.focusLesson(this.lesson);
      return;
    }
    this.opening = (async () => {
      const openedNotebook = await this.open(this.files);
      this.showArea(openedNotebook ? REVIEW_AREAS.NOTEBOOKS : area);
      if (this.then) {
        await runAfterOpen(this.then, this.openedIds, CHOICE_DEPS, () => this.updateList());
      }
    })();
  }

  /**
   * Leva à parte pedida no endereço: a área de arquivos ou os Cadernos abertos. Sem Caderno
   * aberto, os endereços dos Cadernos levam à área, com o pedido para abrir um.
   */
  showArea(area) {
    if (area === REVIEW_AREAS.PDF || area === REVIEW_AREAS.EPUB) {
      this.showFileArea();
    } else if (Object.values(REVIEW_AREAS).includes(area) && !this.showNotebooks()) {
      this.showFileArea();
      $('#filesStatus', this.root).textContent = OPEN_NOTEBOOK;
    }
  }

  showFileArea() {
    const area = $('#fileArea', this.root);
    area.focus();
    area.scrollIntoView?.({ block: 'center' });
  }

  /** @returns {boolean} há um Caderno aberto para mostrar */
  showNotebooks() {
    const notebooks = $('#openNotebooksCard', this.root);
    if (!notebooks) return false;
    notebooks.focus({ preventScroll: true });
    this.root.scrollIntoView?.({ block: 'start' });
    return true;
  }

  /** Abre a lista de lições do Caderno e põe o foco no conteúdo editado (D1 da parte 1c). */
  focusLesson({ caderno: notebookId, licao: lessonId }) {
    const index = openNotebookEntries().findIndex((entry) => entry.id === notebookId);
    const list = $(`[data-notebook-list="${index}"]`, this.root);
    if (!list) return;
    list.closest('details').open = true;
    const item = [...list.querySelectorAll('[data-lesson]')].find(
      (lesson) => lesson.dataset.lesson === lessonId
    );
    // O foco leva o navegador até o conteúdo.
    item.focus();
  }

  unmount() {
    document.removeEventListener('idioma-interface-alterado', this.onLanguageChange);
  }

  /**
   * Chamada pelo roteador antes de sair por um link ou pelo botão "voltar": um Caderno
   * revisado e ainda não baixado pede confirmação (Prompt 22). Abrir uma lição para revisar
   * é navegação do próprio app e não pergunta.
   */
  canLeave() {
    if (!hasPendingReviewDownload()) return true;
    const t = LESSON_REVIEW_TEXTS;
    return confirmDialog({
      titulo: t.sairTelaTitulo,
      message: t.sairTelaMensagem,
      confirmDialog: t.sairTela,
      cancel: t.ficarTela,
      perigo: true,
    });
  }

  draw() {
    render(
      this.root,
      html`
        <section class="screen">
          <p class="back-link">
            <a href="#/"><span aria-hidden="true">←</span> Voltar ao início</a>
          </p>
          <div id="reviewIntro">
            <h1 class="review__title">Abrir arquivo</h1>
            <p class="text-soft">
              Abra um Caderno, um arquivo do app ou um texto seu. O app reconhece o formato e mostra
              o que dá para fazer com ele.
            </p>
          </div>
          <div class="review__parts" id="materialsArea">${this.materialsHtml()}</div>
          <div class="card" id="openFileCard">
            <h2 class="section__title" id="openAnotherTitle">Abrir outro arquivo</h2>
            <label class="file-area" id="fileArea" tabindex="0">
              <input
                type="file"
                id="filesInput"
                accept="${acceptFor('pdf', 'shn', 'json', 'epub')},.txt,.md,.srt,.vtt,text/plain,text/vtt"
                multiple
                hidden
              />
              <span class="file-area__title"
                ><span class="file-area__icon" aria-hidden="true">📂</span>
                <span>Arraste os arquivos aqui ou clique para escolher</span></span
              >
              <span class="file-area__help"
                >.shn, JSON, PDF, EPUB, TXT, MD, SRT ou VTT · vários arquivos de uma vez</span
              >
            </label>
            <p class="field__help" id="scannedHelp">
              PDFs digitalizados sem texto selecionável não são suportados.
            </p>
            <p class="field__help" id="filesStatus" aria-live="polite"></p>
          </div>
        </section>
      `
    );
    this.arrange();
    this.bind();
  }

  /**
   * Ordem das partes: com um Caderno, as listas antes da área; sem Caderno, a área antes. Quem se
   * move são as listas, para o foco continuar na área.
   */
  arrange() {
    const withNotebook = hasNotebookInUse();
    const [lists, card] = [$('#materialsArea', this.root), $('#openFileCard', this.root)];
    if (withNotebook) card.before(lists);
    else card.after(lists);
    $('#reviewIntro', this.root).hidden = withNotebook;
    $('#openAnotherTitle', this.root).hidden = !withNotebook;
    $('#scannedHelp', this.root).hidden = withNotebook;
    $('#fileArea', this.root).classList.toggle('file-area--compact', withNotebook);
  }

  materialsHtml() {
    return materialsHtml(this);
  }

  materialListHtml() {
    return materialListHtml(this);
  }

  todayQueueHtml() {
    return todayQueueHtml(this);
  }

  materialHtml(m, i) {
    return materialHtml(this, m, i);
  }

  bind() {
    return bind(this);
  }

  bindMaterials() {
    return bindMaterials(this);
  }

  navigateStudy(material, items, focus) {
    return navigateStudy(this, material, items, focus);
  }

  exportTsv(material) {
    return exportTsv(this, material);
  }

  updateList() {
    updateList(this);
    this.arrange();
    document.dispatchEvent(new CustomEvent(SCREEN_TITLE_EVENT));
  }

  open(selected) {
    return open(this, selected);
  }

  studyCombined(type, language, focus) {
    return studyCombined(this, type, language, focus);
  }

  exportCombined(button, type, language, format = 'PDF') {
    return exportCombined(this, button, type, language, format);
  }
}

/** Somente para testes. */
export function _clearOpenMaterials() {
  clearMaterials();
  clearNotebooks();
}
