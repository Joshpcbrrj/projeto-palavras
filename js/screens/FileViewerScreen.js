/**
 * Visualizador de arquivos (Prompt 5, Decisões 14 e 74f): abre um arquivo de fora do app, mostra
 * as partes e o texto e deixa escolher um trecho. Nesta etapa abre TXT, MD, SRT e VTT, e o estudo
 * usa o arquivo inteiro.
 *
 * O arquivo fica só na memória da tela. Cada leitura tem a sua vez (`turn`): trocar de arquivo,
 * cancelar ou sair descarta a anterior, mesmo que ela termine depois. A lógica das partes fica em
 * `study/file-parts.js`; o desenho, em `screens/file-viewer/views.js`.
 */

import { TYPES } from '../config.js';
import { html, render } from '../core/dom.js';
import { REVIEW_AREAS, ROUTES, navigate } from '../core/nav.js';
import { readExternalFile } from '../services/external-file.js';
import { currentUiLanguage } from '../services/i18n.js';
import { settings } from '../services/settings.js';
import {
  PARTS_PER_PAGE,
  PART_KINDS,
  documentText,
  excerptText,
  initialSelection,
  pageOf,
  rangeSelection,
} from '../study/file-parts.js';
import { FILE_VIEWER_TEXTS, viewerText } from '../study/file-viewer-texts.js';
import { textStudyItems } from '../study/open-materials.js';
import { countWords } from '../text/extract.js';
import { confirmLeaveUnsaved } from '../ui/dialog.js';
import { pendingDraft, viewerDraft } from '../ui/fileViewerLink.js';
import { toast } from '../ui/toast.js';
import { chooseRange } from './file-viewer/range.js';
import {
  emptyHtml,
  frameHtml,
  listHtml,
  readingHtml,
  viewHtml,
  countText,
} from './file-viewer/views.js';
import { addMaterial } from './review/state.js';

const t = FILE_VIEWER_TEXTS;
const STUDY_ROUTES = Object.freeze({
  [TYPES.TEXT]: ROUTES.TEXT,
  [TYPES.SENTENCES]: ROUTES.SENTENCES,
  [TYPES.WORDS]: ROUTES.WORDS,
});

export class FileViewerScreen {
  /**
   * @param {{file?: File, from?: string}} [params] o arquivo escolhido e a tela que o abriu. Sem
   *   arquivo (a página foi recarregada), a tela pede um.
   */
  constructor({ file, from = ROUTES.MENU } = {}) {
    this.file = file;
    this.from = from;
    this.turn = 0;
    this.reset();
  }

  /** Esquece o arquivo aberto. */
  reset() {
    this.opened = null;
    this.selected = new Set();
    this.current = 0;
    this.free = '';
  }

  build(root) {
    this.root = root;
    this.redraw = () => this.draw();
    this.beforeUnload = (event) => {
      if (pendingDraft()) event.preventDefault();
    };
    this.onSelection = () => this.readFreeSelection();
    this.onClick = (event) => this.click(event);
    this.onChange = (event) => this.change(event);
    document.addEventListener('idioma-interface-alterado', this.redraw);
    document.addEventListener('selectionchange', this.onSelection);
    window.addEventListener('beforeunload', this.beforeUnload);
    root.addEventListener('click', this.onClick);
    root.addEventListener('change', this.onChange);
    render(
      root,
      html`<section
        class="screen file-viewer"
        aria-labelledby="fileViewerTitle"
        data-viewer
        data-i18n-ignore
      ></section>`
    );
    if (this.file) this.load(this.file);
    else this.draw();
  }

  unmount() {
    this.turn++;
    this.reset();
    document.removeEventListener('idioma-interface-alterado', this.redraw);
    document.removeEventListener('selectionchange', this.onSelection);
    window.removeEventListener('beforeunload', this.beforeUnload);
    this.root.removeEventListener('click', this.onClick);
    this.root.removeEventListener('change', this.onChange);
  }

  /** Um texto não salvo na tela de origem se perde ao ir para outra; voltar para ela o traz. */
  canLeave() {
    const target = location.hash.replace(/^#\/?/, '').split('?')[0];
    return !pendingDraft() || target === this.from || confirmLeaveUnsaved();
  }

  /** Lê um arquivo e o mostra, se ele ainda for o último pedido. */
  load(file) {
    this.loading = this.read(file, ++this.turn);
    return this.loading;
  }

  async read(file, mine) {
    this.reset();
    this.reading = true;
    this.draw();
    let opened = null;
    let failed = null;
    try {
      opened = await readExternalFile(file);
    } catch (error) {
      failed = error;
    }
    if (mine !== this.turn) return;
    this.reading = false;
    if (failed) toast.erro(failed.message);
    else if (!opened) {
      if ((await this.openOwnFile(file)) || mine !== this.turn) return;
    } else {
      this.opened = opened;
      this.words = countWords(documentText(opened.doc));
      this.selected = initialSelection(opened.doc);
    }
    this.draw();
    this.focus('h1');
  }

  /** Outra tela perde o texto não salvo na de origem: pergunta antes. */
  async mayLeave() {
    const { turn } = this;
    return (await confirmLeaveUnsaved()) && turn === this.turn;
  }

  /**
   * Um arquivo do app abre onde sempre abriu: os Cadernos abertos ou a lista de arquivos.
   * @returns {Promise<boolean>} false se a pessoa preferiu ficar
   */
  async openOwnFile(file) {
    if (pendingDraft() && !(await this.mayLeave())) return false;
    toast.info(t.ownFile);
    navigate(`${ROUTES.REVISAR}?area=${REVIEW_AREAS.PDF}`, {
      groups: [{ format: 'PDF', files: [file] }],
      ownFile: true,
    });
    return true;
  }

  $(selector) {
    return this.root.querySelector(selector);
  }

  focus(selector) {
    this.$(selector)?.focus();
  }

  get language() {
    return currentUiLanguage();
  }

  get bySection() {
    return this.opened.doc.kind === PART_KINDS.SECTION;
  }

  draw() {
    const area = this.$('[data-viewer]');
    if (this.reading) render(area, readingHtml(this));
    else if (!this.opened) render(area, emptyHtml(this));
    else {
      render(area, frameHtml(this));
      this.drawParts();
      this.updateSelection();
    }
  }

  /** A lista (a página da parte atual) e o texto do meio. */
  drawParts() {
    render(this.$('[data-parts]'), listHtml(this));
    this.drawView();
  }

  drawView() {
    this.free = '';
    render(this.$('[data-view-area]'), viewHtml(this));
  }

  /** Atualiza as marcas e a contagem sem redesenhar a lista, para o foco não sair do lugar. */
  updateSelection() {
    const { parts } = this.opened.doc;
    for (const box of this.root.querySelectorAll('[data-select]')) {
      const on = this.selected.has(Number(box.dataset.select));
      box.checked = on;
      const item = box.closest('li');
      item.classList.toggle('file-part--selected', on);
      item.querySelector('[data-selected-text]').hidden = !on;
    }
    for (const part of this.root.querySelectorAll('[data-view-part]')) {
      part.classList.toggle(
        'file-view__part--selected',
        this.selected.has(Number(part.dataset.viewPart))
      );
    }
    const every = this.selected.size === parts.length;
    this.$('[data-select-all]').textContent = viewerText(
      every ? t.clear : t.selectAll,
      this.language
    );
    this.selectedWords = countWords(excerptText(this.opened.doc, this.selected));
    this.updateCount();
  }

  updateCount() {
    for (const place of this.root.querySelectorAll('[data-selection-count], [data-bar-count]')) {
      place.textContent = countText(this);
    }
  }

  /** Leva a uma parte: a página da lista, o texto e a rolagem. */
  goTo(index) {
    const samePage = pageOf(index) === pageOf(this.current);
    this.current = index;
    if (!samePage) this.drawParts();
    else {
      for (const button of this.root.querySelectorAll('[data-show]')) {
        if (Number(button.dataset.show) === index) button.setAttribute('aria-current', 'true');
        else button.removeAttribute('aria-current');
      }
      if (this.bySection) this.drawView();
    }
    this.updateSelection();
    this.$(`[data-view-part="${index}"]`)?.scrollIntoView?.({ block: 'nearest' });
  }

  readFreeSelection() {
    const view = this.$('[data-view]');
    if (!view) return;
    const selection = document.getSelection();
    const inside =
      selection.rangeCount > 0 &&
      !selection.isCollapsed &&
      view.contains(selection.getRangeAt(0).commonAncestorContainer);
    const free = inside ? selection.toString() : '';
    if (free === this.free) return;
    this.free = free;
    this.updateCount();
  }

  click({ target }) {
    const button = target.closest('button');
    if (!button) return;
    const { dataset } = button;
    if ('chooseFile' in dataset) this.$('#fileViewerInput').click();
    else if ('cancel' in dataset) this.cancel();
    else if ('selectAll' in dataset) this.toggleAll();
    else if ('range' in dataset) this.selectRange();
    else if ('goUse' in dataset) this.focus('#fileUseTitle');
    else if (dataset.show) this.goTo(Number(dataset.show));
    else if (dataset.step) this.move('step', Number(dataset.step), 1);
    else if (dataset.page) this.move('page', Number(dataset.page), PARTS_PER_PAGE);
    else this.study(dataset.study);
  }

  change({ target }) {
    if (target.id === 'fileViewerInput') {
      const [file] = target.files;
      target.value = '';
      if (file) this.load(file);
    } else {
      const index = Number(target.dataset.select);
      if (target.checked) this.selected.add(index);
      else this.selected.delete(index);
      this.updateSelection();
    }
  }

  cancel() {
    this.turn++;
    this.reading = false;
    navigate(this.from);
  }

  toggleAll() {
    const { length } = this.opened.doc.parts;
    this.selected = this.selected.size === length ? new Set() : rangeSelection(0, length - 1);
    this.updateSelection();
  }

  async selectRange() {
    const { doc } = this.opened;
    const range = await chooseRange(doc, this.language);
    if (!range || this.opened?.doc !== doc) return;
    this.selected = range;
    this.goTo(Math.min(...range));
  }

  /**
   * Os botões de ir e voltar, uma parte ou uma página por vez. Na ponta, o botão usado se desliga,
   * e o foco vai para o outro.
   */
  move(name, step, size) {
    const page = pageOf(this.current) * PARTS_PER_PAGE;
    this.goTo(size === 1 ? this.current + step : page + step * size);
    const used = this.$(`[data-${name}="${step}"]`);
    (used.disabled ? this.$(`[data-${name}="${-step}"]`) : used).focus();
  }

  /** Estuda o arquivo inteiro. Na tela que o abriu, o texto entra no campo, para conferir antes. */
  async study(type) {
    const { name, doc, material } = this.opened;
    const route = STUDY_ROUTES[type];
    const draft = viewerDraft();
    if (draft && route === this.from) {
      navigate(route, {
        draft: {
          ...draft,
          texto: documentText(doc),
          titulo: draft.titulo || name.replace(/\.[^.]+$/, ''),
          alignedTranslationText: '',
          marcacoesTexto: [],
          pending: true,
        },
      });
      return;
    }
    const itens =
      type !== TYPES.TEXT &&
      textStudyItems(material, type, { skipCommonWords: settings.get('ignorarComuns') });
    if (itens && !itens.length) {
      toast.aviso(t.nothing);
      return;
    }
    if (pendingDraft() && !(await this.mayLeave())) return;
    addMaterial(material);
    navigate(route, itens ? { itens, idioma: material.idioma } : { material });
  }
}
