/**
 * Revisão de arquivos: abre PDFs (novos e antigos), TXT e JSON e, numa área própria,
 * arquivos EPUB; detecta o tipo de cada um e permite retomar o estudo, ouvir o texto
 * ou combinar listas.
 *
 * A classe é o ponto de entrada do roteador e desenha a moldura; as partes ficam em
 * `js/screens/review/` (Prompt 2, Decisão 68), com a tela como primeiro parâmetro:
 * `materials.js` (a lista), `files.js` (as áreas de arquivos e a leitura) e `actions.js` (os
 * botões da lista). Os arquivos abertos ficam em `state.js`, com uma função para cada
 * alteração, e os textos, em `texts.js` (reexportados aqui).
 */

import { $, html, render } from '../core/dom.js';
import { REVIEW_AREAS, routeQuery } from '../core/nav.js';
import {
  updateNotebooksLanguage,
  clearNotebooks,
  hasPendingReviewDownload,
  openNotebookEntries,
} from '../ui/openNotebooks.js';
import { acceptFor } from '../study/notebook-file-types.js';
import { LESSON_REVIEW_TEXTS } from '../study/lesson-review-flow.js';
import { screenHeader } from '../ui/components.js';
import { confirmDialog } from '../ui/dialog.js';
import { CHOICE_DEPS, runAfterOpen } from '../ui/homeActions.js';
import { clearMaterials } from './review/state.js';
import { OPEN_NOTEBOOK_EPUB, OPEN_NOTEBOOK_PDF } from './review/texts.js';
import {
  reminderHtml,
  materialsHtml,
  materialListHtml,
  todayQueueHtml,
  materialHtml,
  updateList,
} from './review/materials.js';
import { bind, bindArea, open } from './review/files.js';
import {
  bindMaterials,
  navigateStudy,
  exportTsv,
  studyCombined,
  exportCombined,
} from './review/actions.js';

export {
  NOTEBOOK_REMINDER,
  VERSION_3_FILES_NOTICE,
  OPEN_NOTEBOOK_PDF,
  OPEN_NOTEBOOK_EPUB,
} from './review/texts.js';

export class ReviewScreen {
  /**
   * @param {{groups?: {format: 'PDF'|'EPUB', files: File[]}[]}} [params] arquivos escolhidos na
   *   tela inicial (E13): "Abrir Caderno" e "Abrir arquivo" abrem cada grupo no leitor do
   *   formato, como as áreas desta tela, e depois levam à área do endereço. Com `then` (E13
   *   2/2: "Editar Caderno" sem Caderno aberto), a ação
   *   acontece no Caderno aberto agora. Com `licao` (a volta do editor geral depois de "Salvar
   *   no Caderno", parte 1c do Prompt 3), a lista do Caderno abre com o foco no conteúdo.
   *   Com `ownFile`, o visualizador reconheceu um arquivo do app: se for um Caderno, o foco vai
   *   para os Cadernos abertos.
   */
  constructor({ groups, then, licao, ownFile } = {}) {
    this.groups = groups;
    this.ownFile = ownFile;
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
    if (!this.groups) {
      this.showArea(area);
      if (this.lesson) this.focusLesson(this.lesson);
      return;
    }
    this.opening = (async () => {
      for (const { files, format } of this.groups) await this.open(files, format);
      const opened = this.ownFile && this.openedIds.length > 0;
      this.showArea(opened ? REVIEW_AREAS.NOTEBOOKS : area);
      if (this.then) {
        await runAfterOpen(this.then, this.openedIds, CHOICE_DEPS, () => this.updateList());
      }
    })();
  }

  /**
   * Leva à área pedida pela entrada do menu (Prompt 25): a área de arquivos PDF ou EPUB ou o
   * card "Cadernos abertos". Sem Caderno aberto, "Revisar Caderno" leva à área de arquivos
   * do formato, com o pedido para abrir o Caderno.
   */
  showArea(area) {
    const r = this.root;
    const epub = area === REVIEW_AREAS.EPUB || area === REVIEW_AREAS.NOTEBOOKS_EPUB;
    const notebooks = [
      REVIEW_AREAS.NOTEBOOKS,
      REVIEW_AREAS.NOTEBOOKS_PDF,
      REVIEW_AREAS.NOTEBOOKS_EPUB,
    ].includes(area);
    if (!epub && !notebooks && area !== REVIEW_AREAS.PDF) return;
    let target = notebooks ? $('#openNotebooksCard', r) : null;
    if (!target) {
      target = $(epub ? '#epubArea' : '#fileArea', r);
      if (notebooks)
        $('#filesStatus', r).textContent = epub ? OPEN_NOTEBOOK_EPUB : OPEN_NOTEBOOK_PDF;
    }
    target.focus();
    target.scrollIntoView?.({ block: 'center' });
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
          <div id="reminderNotebook">${this.reminderHtml()}</div>
          <div class="card">
            ${screenHeader({
              icon: '📂',
              titulo: 'Abrir arquivo para estudar ou revisar',
              subtitle:
                'Abra PDFs do app ou outros PDFs com texto selecionável, arquivos TXT/MD ou backups JSON. PDFs digitalizados sem texto selecionável não são suportados.',
            })}
            <label class="file-area" id="fileArea" tabindex="0">
              <input
                type="file"
                id="filesInput"
                accept="${acceptFor('pdf', 'shn', 'json')},.txt,.md,.srt,.vtt,text/plain,text/vtt"
                multiple
                hidden
              />
              <span class="file-area__icon" aria-hidden="true">📥</span>
              <span class="file-area__title"
                >Arraste os arquivos aqui ou clique para escolher</span
              >
              <span class="file-area__help"
                >PDF, TXT, MD, .shn ou JSON · vários arquivos de uma vez</span
              >
            </label>
            <label class="file-area" id="epubArea" tabindex="0">
              <input
                type="file"
                id="epubInput"
                accept=".epub,application/epub+zip"
                multiple
                hidden
              />
              <span class="file-area__icon" aria-hidden="true">📚</span>
              <span class="file-area__title"
                >Arraste arquivos EPUB aqui ou clique para escolher</span
              >
              <span class="file-area__help"
                >EPUB do app ou de outras fontes · vários arquivos de uma vez</span
              >
            </label>
            <p class="field__help" id="filesStatus" aria-live="polite"></p>
          </div>
          <div id="materialsArea">${this.materialsHtml()}</div>
        </section>
      `
    );
    this.bind();
  }

  reminderHtml() {
    return reminderHtml(this);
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

  bindArea(area, input, format) {
    return bindArea(this, area, input, format);
  }

  bindMaterials() {
    return bindMaterials(this);
  }

  navigateStudy(material, items) {
    return navigateStudy(this, material, items);
  }

  exportTsv(material) {
    return exportTsv(this, material);
  }

  updateList() {
    return updateList(this);
  }

  open(selected, format = 'PDF') {
    return open(this, selected, format);
  }

  studyCombined(type, language) {
    return studyCombined(this, type, language);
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
