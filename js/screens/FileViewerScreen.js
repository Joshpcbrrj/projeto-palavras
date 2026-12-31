/**
 * Visualizador de arquivos (Prompt 5, Decisões 14 e 74f): abre um arquivo de fora do app, mostra
 * as partes e o conteúdo e deixa escolher um trecho, que vai para o estudo, para um conteúdo novo ou
 * para a área de transferência. Sem nada escolhido, vale o arquivo inteiro. Abre PDF, EPUB, TXT, MD,
 * SRT e VTT.
 *
 * O arquivo fica só na memória da tela. Cada leitura tem a sua vez (`turn`): trocar de arquivo,
 * cancelar ou sair descarta a anterior, mesmo que ela termine depois, e fecha o documento aberto. A
 * lógica das partes fica em `study/file-parts.js` e `study/page-parts.js`; a do trecho, em
 * `study/file-excerpt.js`; o desenho, em `screens/file-viewer/`.
 */

import { TYPES } from '../config.js';
import { html, render } from '../core/dom.js';
import { REVIEW_AREAS, ROUTES, navigate } from '../core/nav.js';
import { contentBodyText } from '../contracts/fields.js';
import { ORIGINS, createMaterial } from '../files/importer.js';
import { readExternalFile } from '../services/external-file.js';
import { currentUiLanguage } from '../services/i18n.js';
import { settings } from '../services/settings.js';
import { contentRoute } from '../study/content-editor.js';
import {
  excerptFields,
  excerptPlace,
  excerptTitle,
  isWholeFile,
  suggestDestination,
} from '../study/file-excerpt.js';
import {
  PARTS_PER_PAGE,
  PART_KINDS,
  documentText,
  excerptText,
  firstLine,
  initialSelection,
  pageOf,
  rangeSelection,
  rowAt,
  rowOf,
  viewerFormat,
} from '../study/file-parts.js';
import { FILE_VIEWER_TEXTS, viewerText } from '../study/file-viewer-texts.js';
import { notebookType } from '../study/notebook-types.js';
import { textStudyItems } from '../study/open-materials.js';
import { countWords, normalizeText } from '../text/extract.js';
import { confirmLeaveUnsaved } from '../ui/dialog.js';
import { createFilePages } from '../ui/filePages.js';
import { pendingDraft, viewerDraft } from '../ui/fileViewerLink.js';
import { openNotebookEntries } from '../ui/openNotebooks.js';
import { toast } from '../ui/toast.js';
import { chooseRange } from './file-viewer/range.js';
import { chooseContentType, copyExcerpt, destinationsHtml } from './file-viewer/use.js';
import {
  emptyHtml,
  frameHtml,
  listHtml,
  pageErrorHtml,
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

/** Formatos mostrados uma parte por vez: a seção, a página ou o capítulo. */
const ONE_BY_ONE = new Set([PART_KINDS.SECTION, PART_KINDS.PAGE, PART_KINDS.CHAPTER]);
const RESIZE_WAIT = 200;

/**
 * A seleção é do conteúdo do arquivo? Um triplo clique no último parágrafo termina no começo do
 * elemento seguinte: fora do conteúdo, mas sem mostrar nenhum texto de lá. Por isso compara o texto
 * mostrado, e não as pontas (entre elas pode haver texto escondido, como a barra do celular).
 */
function isInside(view, range, shown) {
  if (view.contains(range.commonAncestorContainer)) return true;
  if (!range.intersectsNode(view)) return false;
  const inside = range.cloneRange();
  if (!view.contains(range.startContainer)) inside.setStart(view, 0);
  if (!view.contains(range.endContainer)) inside.setEnd(view, view.childNodes.length);
  const letters = (text) => text.replace(/\s+/g, '');
  return letters(inside.toString()) === letters(shown);
}

export class FileViewerScreen {
  /**
   * @param {{file?: File, from?: string}} [params] o arquivo escolhido e a tela que o abriu. Sem
   *   arquivo (a página foi recarregada), a tela pede um.
   */
  constructor({ file, from = ROUTES.MENU } = {}) {
    this.file = file;
    this.from = from;
    this.turn = 0;
    this.view = 'pages';
    this.reset();
  }

  /** Esquece o arquivo aberto e para a leitura em curso. */
  reset() {
    this.controller?.abort();
    this.pages?.close();
    this.opened?.close();
    this.pages = null;
    this.opened = null;
    this.selected = new Set();
    this.current = 0;
    this.row = 0;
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
    this.width = window.innerWidth;
    // No celular, a barra de endereço muda só a altura: redesenhar apagaria a seleção livre.
    this.onResize = () => {
      if (window.innerWidth === this.width) return;
      this.width = window.innerWidth;
      clearTimeout(this.resizing);
      this.resizing = setTimeout(() => this.showPage(), RESIZE_WAIT);
    };
    document.addEventListener('idioma-interface-alterado', this.redraw);
    document.addEventListener('selectionchange', this.onSelection);
    window.addEventListener('beforeunload', this.beforeUnload);
    window.addEventListener('resize', this.onResize);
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
    window.removeEventListener('resize', this.onResize);
    clearTimeout(this.resizing);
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
    const { signal } = (this.controller = new AbortController());
    let opened = null;
    let failed = null;
    try {
      opened = await readExternalFile(file, {
        signal,
        onProgress: (page, total) => mine === this.turn && this.showProgress(page, total),
      });
    } catch (error) {
      failed = error;
    }
    if (mine !== this.turn) {
      opened?.close();
      return;
    }
    this.reading = false;
    if (failed) toast.erro(failed.message);
    else if (!opened) {
      if ((await this.openOwnFile(file)) || mine !== this.turn) return;
    } else {
      this.opened = opened;
      if (opened.pdf || opened.book) this.pages = createFilePages(opened);
      this.words = countWords(documentText(opened.doc));
      this.selected = initialSelection(opened.doc);
    }
    this.draw();
    this.focus('h1');
  }

  showProgress(page, total) {
    const progress = this.$('progress');
    progress.max = total;
    progress.value = page;
    progress.hidden = false;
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
    const format = viewerFormat(file) === 'epub' ? 'EPUB' : 'PDF';
    navigate(`${ROUTES.REVISAR}?area=${REVIEW_AREAS[format]}`, {
      groups: [{ format, files: [file] }],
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

  get oneByOne() {
    return ONE_BY_ONE.has(this.opened.doc.kind);
  }

  /** A vista "Páginas" está na tela? Só o PDF e o EPUB a têm. */
  get showsPages() {
    return Boolean(this.pages) && this.view === 'pages';
  }

  draw() {
    const area = this.$('[data-viewer]');
    if (this.reading) render(area, readingHtml(this));
    else if (!this.opened) render(area, emptyHtml(this));
    else {
      this.suggestion = null;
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
    render(this.$('[data-view-area]'), viewHtml(this));
    this.showPage();
  }

  /** Desenha a página ou o capítulo atual, na largura que a tela tem agora. */
  async showPage() {
    if (!this.showsPages) return;
    const { pages, current } = this;
    const slot = this.$('[data-page-slot]');
    slot.replaceChildren(pages.element);
    try {
      await pages.show(current);
    } catch (error) {
      if (!slot.isConnected || pages !== this.pages) return;
      console.error(error);
      render(slot, pageErrorHtml(this));
    }
  }

  /** Atualiza as marcas e a contagem sem redesenhar a lista, para o foco não sair do lugar. */
  updateSelection() {
    const { doc } = this.opened;
    for (const box of this.root.querySelectorAll('[data-select]')) {
      const { from, to } = rowOf(doc, Number(box.dataset.select));
      const total = to - from + 1;
      let n = 0;
      for (let part = from; part <= to; part++) n += this.selected.has(part);
      box.checked = n === total;
      box.indeterminate = n > 0 && n < total;
      const item = box.closest('li');
      item.classList.toggle('file-part--selected', n > 0);
      const label = item.querySelector('[data-selected-text]');
      label.hidden = !n;
      label.textContent = viewerText(n < total ? t.selectedSome : t.selected, this.language, {
        n,
        total,
      });
    }
    for (const part of this.root.querySelectorAll('[data-view-part]')) {
      part.classList.toggle(
        'file-view__part--selected',
        this.selected.has(Number(part.dataset.viewPart))
      );
    }
    const every = this.selected.size === doc.parts.length;
    this.$('[data-select-all]').textContent = viewerText(
      every ? t.clear : t.selectAll,
      this.language
    );
    this.selectedText = excerptText(doc, this.selected);
    this.selectedWords = countWords(this.selectedText);
    this.updateUse();
  }

  /** O texto que os destinos recebem: a seleção livre, as partes marcadas ou o arquivo inteiro. */
  get text() {
    if (this.free) return this.free;
    return isWholeFile(this.opened.doc, this) ? documentText(this.opened.doc) : this.selectedText;
  }

  /** O painel "Usar o trecho". Os botões só são redesenhados quando a sugestão muda. */
  updateUse() {
    this.updateCount();
    this.$('[data-free]').hidden = !this.free;
    this.$('[data-free-text]').textContent = firstLine(this.free);
    const suggestion = suggestDestination({
      format: this.opened.format,
      text: this.text,
      notebookTypes: openNotebookEntries().map(({ caderno }) => notebookType(caderno)),
    });
    const { type, reason } = this.suggestion ?? {};
    if (this.suggestion && type === suggestion.type && reason === suggestion.reason) return;
    this.suggestion = suggestion;
    render(this.$('[data-destinations]'), destinationsHtml(suggestion, this.language));
  }

  updateCount() {
    for (const place of this.root.querySelectorAll('[data-selection-count], [data-bar-count]')) {
      place.textContent = countText(this);
    }
  }

  /** Leva a uma parte: a página da lista, o conteúdo e a rolagem. */
  goTo(index, row = rowAt(this.opened.doc, index)) {
    const samePage = pageOf(row) === pageOf(this.row);
    this.current = index;
    this.row = row;
    if (!samePage) this.drawParts();
    else {
      for (const button of this.root.querySelectorAll('[data-show]')) {
        if (Number(button.dataset.show) === row) button.setAttribute('aria-current', 'true');
        else button.removeAttribute('aria-current');
      }
      if (this.oneByOne) this.drawView();
    }
    this.updateSelection();
    this.$(`[data-view-part="${index}"]`)?.scrollIntoView?.({ block: 'nearest' });
  }

  /**
   * A seleção livre continua valendo quando o navegador a desfaz: no celular, tocar num botão já
   * basta. Sai com "Limpar seleção", com um toque no texto ou ao marcar partes.
   */
  readFreeSelection() {
    const view = this.$('[data-view]');
    if (!view) return;
    const selection = document.getSelection();
    if (!selection.rangeCount || selection.isCollapsed) return;
    const range = selection.getRangeAt(0);
    const shown = selection.toString();
    if (!isInside(view, range, shown)) return;
    const free = contentBodyText(this.originalText(range) ?? shown);
    if (!free || (free === this.free && this.freePart === this.current)) return;
    this.free = free;
    this.freePart = this.current;
    this.updateUse();
  }

  /**
   * No TXT, a seleção é o pedaço do original, com os espaços e as linhas em branco que o navegador
   * não copia. Nos outros formatos, null.
   */
  originalText(range) {
    const { doc } = this.opened;
    if (doc.kind !== PART_KINDS.PARAGRAPH || this.opened.format === 'md') return null;
    const shown = [...this.root.querySelectorAll('[data-view-part]')].filter((part) =>
      range.intersectsNode(part)
    );
    if (!shown.length) return null;
    const position = (part, container, offset, outside) => {
      const { start, end } = doc.parts[Number(part.dataset.viewPart)];
      if (!part.contains(container)) return outside === 'start' ? start : end;
      const before = document.createRange();
      before.selectNodeContents(part);
      before.setEnd(container, offset);
      return start + before.toString().length;
    };
    return doc.source.slice(
      position(shown[0], range.startContainer, range.startOffset, 'start'),
      position(shown.at(-1), range.endContainer, range.endOffset, 'end')
    );
  }

  clearFree() {
    this.free = '';
    this.updateUse();
  }

  click({ target }) {
    const button = target.closest('button');
    if (!button) {
      const cleared = target.closest('[data-view]') && document.getSelection().isCollapsed;
      if (this.free && cleared) this.clearFree();
      return;
    }
    const { dataset } = button;
    if ('chooseFile' in dataset) this.$('#fileViewerInput').click();
    else if ('cancel' in dataset) this.cancel();
    else if ('selectAll' in dataset) this.toggleAll();
    else if ('range' in dataset) this.selectRange();
    else if ('clearFree' in dataset) {
      document.getSelection().removeAllRanges();
      this.clearFree();
      this.focus('#fileUseTitle');
    } else if ('copy' in dataset) this.copy();
    else if ('otherType' in dataset) this.chooseType();
    else if (dataset.newContent) this.createContent(dataset.newContent);
    else if ('goUse' in dataset) this.focus('#fileUseTitle');
    else if (dataset.show) this.goToRow(Number(dataset.show));
    else if (dataset.step) this.move('step', Number(dataset.step));
    else if (dataset.page) this.move('page', Number(dataset.page));
    else this.study(dataset.study);
  }

  change({ target }) {
    if (target.id === 'fileViewerInput') {
      const [file] = target.files;
      target.value = '';
      if (file) this.load(file);
    } else if (target.name === 'fileView') {
      this.view = target.value;
      this.drawView();
      this.updateSelection();
    } else {
      const { from, to } = rowOf(this.opened.doc, Number(target.dataset.select));
      this.free = '';
      for (const part of rangeSelection(from, to)) {
        if (target.checked) this.selected.add(part);
        else this.selected.delete(part);
      }
      this.updateSelection();
    }
  }

  cancel() {
    this.turn++;
    this.reading = false;
    this.controller.abort();
    navigate(this.from);
  }

  toggleAll() {
    const { length } = this.opened.doc.parts;
    this.free = '';
    this.selected = this.selected.size === length ? new Set() : rangeSelection(0, length - 1);
    this.updateSelection();
  }

  async selectRange() {
    const { doc } = this.opened;
    const range = await chooseRange(doc, this.language);
    if (!range || this.opened?.doc !== doc) return;
    this.free = '';
    this.selected = range;
    this.goTo(Math.min(...range));
  }

  goToRow(row) {
    this.goTo(rowOf(this.opened.doc, row).from, row);
  }

  /**
   * Os botões de ir e voltar, uma parte ou uma página por vez. Na ponta, o botão usado se desliga,
   * e o foco vai para o outro.
   */
  move(name, step) {
    if (name === 'step') this.goTo(this.current + step);
    else this.goToRow((pageOf(this.row) + step) * PARTS_PER_PAGE);
    const used = this.$(`[data-${name}="${step}"]`);
    (used.disabled ? this.$(`[data-${name}="${-step}"]`) : used).focus();
  }

  /**
   * O trecho escolhido, com o título e de onde saiu.
   * @returns {{texto: string, titulo: string, place: object}|null} null, com um aviso, sem texto
   */
  excerpt() {
    const { doc, material } = this.opened;
    const { text } = this;
    if (!normalizeText(text)) {
      toast.aviso(t.nothing);
      return null;
    }
    const place = excerptPlace(doc, this, this.language);
    return { texto: text, titulo: excerptTitle(material.titulo, place), place };
  }

  /** Estuda o trecho. Na tela que abriu o arquivo, ele entra no campo, para conferir antes. */
  async study(type) {
    const excerpt = this.excerpt();
    if (!excerpt) return;
    const { name, doc } = this.opened;
    const { texto, titulo } = excerpt;
    const route = STUDY_ROUTES[type];
    const draft = viewerDraft();
    if (draft && route === this.from) {
      navigate(route, {
        draft: {
          ...draft,
          texto,
          titulo: draft.titulo || titulo,
          alignedTranslationText: '',
          marcacoesTexto: [],
          pending: true,
        },
      });
      return;
    }
    const whole = this.opened.material;
    // O idioma é o do arquivo: um trecho curto pode não bastar para reconhecê-lo.
    const material = isWholeFile(doc, this)
      ? whole
      : createMaterial(
          { tipo: TYPES.TEXT, titulo, texto: normalizeText(texto), idioma: whole.idioma },
          { fileName: name, origin: ORIGINS.FREE_TEXT }
        );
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

  /** Abre o editor com o trecho. O conteúdo nasce avulso e de lá vai para um Caderno. */
  async createContent(type) {
    const excerpt = this.excerpt();
    if (!excerpt) return;
    const { info } = this.opened;
    const { texto, titulo, place } = excerpt;
    if (pendingDraft() && !(await this.mayLeave())) return;
    navigate(contentRoute(type), {
      trecho: { titulo, texto, idioma: info.language, campos: excerptFields(info, place) },
    });
  }

  async chooseType() {
    const { turn } = this;
    const type = await chooseContentType(this.suggestion.type, this.language);
    if (type && turn === this.turn) await this.createContent(type);
  }

  copy() {
    const excerpt = this.excerpt();
    return excerpt && copyExcerpt(contentBodyText(excerpt.texto), this.language);
  }
}
