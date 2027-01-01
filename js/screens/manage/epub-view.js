/**
 * Vista "EPUB" da prévia do Gerenciar Caderno (Prompt 26, fase P8c; tela única desde o Prompt 6,
 * Decisão 124b): os capítulos do EPUB do Caderno, com as mesmas ações da vista do PDF. O que não
 * depende do formato fica em `ManageNotebookScreen.js`.
 *
 * O visualizador (`js/ui/epubViewer.js`) desenha o EPUB gerado pelo app a partir do Caderno
 * atual, nunca o arquivo enviado: um capítulo por vez, com navegação por capítulo e pelo
 * sumário. O EPUB não tem página fixa: as "páginas" são as do PDF (mapa de páginas do Prompt
 * 24, `notebookPageMap`, com os mesmos parâmetros do PDF), mostradas como seções numeradas
 * dentro do capítulo da lição. Assim, "apagar seção" apaga os mesmos itens que "apagar
 * página" no PDF, e o mesmo Caderno editado pelas duas vistas dá o mesmo JSON.
 */

import { $, html } from '../../core/dom.js';
import { buildNotebookEpubFiles } from '../../epub/notebook.js';
import { getJsPdf } from '../../pdf/libs.js';
import { notebookPageMap } from '../../pdf/notebook.js';
import { translate } from '../../services/i18n.js';
import { locateSection, sectionStarts } from '../../study/manage-session.js';
import { createEpubViewer, scopeStylesheet } from '../../ui/epubViewer.js';
import { toast } from '../../ui/toast.js';
import { MANAGE_TEXTS, fill, uiLanguage } from './texts.js';

/** Escopo do estilo do EPUB na tela. */
const PAGE_SCOPE = '.epub-page';
const STYLESHEET_FILE = 'OEBPS/estilo.css';

/** Textos da vista (traduzidos pelo catálogo, nos 8 idiomas). */
export const MANAGE_EPUB_TEXTS = Object.freeze({
  ...MANAGE_TEXTS,
  visualizador: 'Capítulos do Caderno',
  capitulo: 'Capítulo',
  capituloDe: 'Capítulo {n} de {total}',
  secoes: 'Seções deste conteúdo',
  secoesAjuda: 'Cada seção tem os mesmos itens de uma página do PDF do Caderno.',
  secao: 'Seção {n}',
  desatualizada:
    'A prévia mostra o Caderno antes das últimas alterações. Atualize a prévia para apagar seções ou marcar itens.',
  semLicao: 'Este capítulo é da capa, do painel ou do sumário: não tem itens de conteúdo.',
  semItens: 'Esta seção não tem itens do conteúdo (tradução ou favoritos).',
  paginaDaLicao: 'Conteúdo {n} · seção {total}',
  itensDaPagina: 'Itens desta seção',
  apagarPagina: '🗑 Apagar seção',
  apagarPaginaTitulo: 'Apagar esta seção?',
});

/** Capítulo de uma lição no EPUB do Caderno. */
const lessonFile = (number) => `sessao-${number}.xhtml`;

/**
 * Prévia do EPUB: os arquivos do pacote, com as marcas dos itens, e o mapa de páginas do PDF,
 * calculado com os mesmos parâmetros (o idioma da interface e o desenho do texto).
 * @returns {Promise<{files: Record<string, string|Uint8Array>, pages: object[]}>}
 */
export async function buildEpubPreview(
  notebook,
  { hoje: today = new Date(), idiomaInterface: language, loadJsPdf = getJsPdf, rasterize } = {}
) {
  const jsPDF = await loadJsPdf();
  const pages = notebookPageMap(notebook, { jsPDF, rasterize, idiomaInterface: language });
  const { arquivos: files } = buildNotebookEpubFiles(notebook, {
    hoje: today,
    idiomaInterface: language,
    marcarItens: true,
  });
  return { files, pages };
}

export class EpubView {
  /** @param {import('../ManageNotebookScreen.js').ManageNotebookScreen} screen */
  constructor(screen) {
    this.screen = screen;
    this.chapter = null;
    this.section = 1;
  }

  get T() {
    return MANAGE_EPUB_TEXTS;
  }

  get root() {
    return this.screen.root;
  }

  get preview() {
    return this.screen.preview;
  }

  get pageChangeKey() {
    return 'apagarSecao';
  }

  // --- Visualizador ------------------------------------------------------------------------

  viewerHtml() {
    return html`<div
      class="manage__page manage__page--epub"
      id="manageEpubFrame"
      role="region"
      aria-label="${this.T.visualizador}"
      tabindex="0"
    >
      <style id="manageEpubStyle" data-i18n-ignore></style>
      <div class="epub-page" id="manageEpubPage" data-i18n-ignore></div>
    </div>`;
  }

  mount() {
    this.viewer = createEpubViewer($('#manageEpubPage', this.root), {
      onNavigate: (file) => this.showChapter(file),
      sectionLabel: (n) => translate(fill(this.T.secao, { n }), uiLanguage()),
    });
  }

  destroy() {
    this.viewer?.destroy();
    this.viewer = null;
  }

  /** Monta os capítulos do Caderno atual e o mapa de páginas, e os abre no visualizador. */
  async buildPreview(notebook, isCurrent) {
    const { buildEpubPreview: build = buildEpubPreview, hoje } = this.screen.deps;
    const { files, pages } = await build(notebook, {
      hoje: hoje(),
      idiomaInterface: uiLanguage(),
    });
    if (!isCurrent()) return {};
    const chapters = this.viewer.load(files);
    $('#manageEpubStyle', this.root).textContent = scopeStylesheet(
      files[STYLESHEET_FILE],
      PAGE_SCOPE
    );
    return { pages, chapters };
  }

  /**
   * Mostra a prévia nova no mesmo capítulo (ou no primeiro, se a lição saiu).
   * @param {{id: string, pagina: number}|null} [place] o lugar mostrado na outra vista
   */
  async showPreview(place) {
    const { chapters, pages } = this.preview;
    const lesson = place && pages.find((entry) => entry.id === place.id);
    if (lesson) {
      this.showChapter(lessonFile(lesson.numero), place.pagina);
      return;
    }
    const index = chapters.findIndex((c) => c.arquivo === this.chapter);
    const file = index >= 0 ? this.chapter : chapters[0].arquivo;
    this.showChapter(file, this.section);
  }

  /** Lições do mapa de páginas da prévia: a do capítulo mostrado. */
  get chapterLesson() {
    const number = this.viewer?.current?.licao;
    return number ? this.preview.pages.find((entry) => entry.numero === number) : null;
  }

  /**
   * Mostra um capítulo da prévia. Nos capítulos de lição, as seções ganham a marca no texto.
   * @param {string} file capítulo (`capa.xhtml`, `sessao-2.xhtml`…)
   * @param {number} [section] seção mostrada no painel (1 é a primeira)
   */
  showChapter(file, section = 1) {
    if (!this.preview) return;
    const chapter = this.preview.chapters.find((c) => c.arquivo === file);
    if (!chapter) return;
    const entry = chapter.licao ? this.preview.pages.find((e) => e.numero === chapter.licao) : null;
    if (file !== this.chapter || section !== this.section) this.screen.selected.clear();
    this.viewer.show(file, { starts: entry ? sectionStarts(entry.paginas) : [] });
    this.chapter = file;
    this.section = entry ? Math.min(Math.max(1, section), entry.paginas.length) : 1;
    this.screen.renderLocation();
    if (section > 1) this.viewer.scrollToSection(this.section);
  }

  /** Mostra uma seção do capítulo da lição (o painel e a marca no texto). */
  showSection(section) {
    if (section !== this.section) this.screen.selected.clear();
    this.section = section;
    this.screen.renderLocation();
    this.viewer.scrollToSection(section);
  }

  located() {
    const number = this.viewer.current?.licao;
    return number ? locateSection(this.preview.pages, number, this.section) : null;
  }

  describeLocation() {
    const chapters = this.preview?.chapters;
    const index = chapters?.findIndex((c) => c.arquivo === this.chapter) ?? -1;
    if (index < 0) return;
    // "Capítulo 3 de 10", traduzido pelo modelo do catálogo.
    $('#manageEpubFrame', this.root).setAttribute(
      'aria-label',
      fill(this.T.capituloDe, { n: index + 1, total: chapters.length })
    );
  }

  emptyPanelHtml() {
    return '';
  }

  navHtml() {
    const T = this.T;
    if (!this.preview) return '';
    const { chapters } = this.preview;
    const index = chapters.findIndex((c) => c.arquivo === this.chapter);
    const entry = this.chapterLesson;
    return html`<div class="actions manage__pages">
        <button
          type="button"
          class="btn btn--ghost btn--small"
          data-action="previous"
          ${index <= 0 ? html`disabled` : ''}
        >
          ${T.anterior}
        </button>
        <label class="manage__page-field">
          <span>${T.capitulo}</span>
          <select class="input manage__chapter" id="manageChapter" data-i18n-ignore>
            ${chapters.map(
              (chapter, i) =>
                html`<option value="${chapter.arquivo}" ${i === index ? html`selected` : ''}>
                  ${i + 1}. ${chapter.titulo}
                </option>`
            )}
          </select>
          <span>${fill(T.deTotal, { total: chapters.length })}</span>
        </label>
        <button
          type="button"
          class="btn btn--ghost btn--small"
          data-action="next"
          ${index >= chapters.length - 1 ? html`disabled` : ''}
        >
          ${T.proxima}
        </button>
      </div>
      ${
        entry
          ? html`<div class="manage__sections" role="group" aria-labelledby="manageSectionsTitle">
              <p class="field__label" id="manageSectionsTitle">${T.secoes}</p>
              <div class="actions">
                ${entry.paginas.map(
                  ({ pagina: page }) =>
                    html`<button
                      type="button"
                      class="btn btn--small ${page === this.section ? 'btn--secondary' : 'btn--ghost'}"
                      data-action="section"
                      data-section="${page}"
                      aria-pressed="${page === this.section ? 'true' : 'false'}"
                    >
                      ${fill(T.secao, { n: page })}
                    </button>`
                )}
              </div>
              <p class="field__help">${T.secoesAjuda}</p>
            </div>`
          : ''
      }`;
  }

  /** Vai para o capítulo anterior ou o seguinte. */
  stepChapter(step) {
    const { chapters } = this.preview;
    const index = chapters.findIndex((c) => c.arquivo === this.chapter);
    const next = chapters[index + step];
    if (next) this.showChapter(next.arquivo);
  }

  viewerActions(button) {
    return {
      previous: () => this.stepChapter(-1),
      next: () => this.stepChapter(1),
      section: () => this.showSection(Number(button.dataset.section)),
    };
  }

  onViewerChange(field) {
    if (field.id !== 'manageChapter') return false;
    this.showChapter(field.value);
    return true;
  }

  gotoLesson(lessonId) {
    const entry = this.preview?.pages.find((e) => e.id === lessonId);
    if (entry) this.showChapter(lessonFile(entry.numero));
    else toast.aviso(this.T.desatualizada);
  }

  /** O texto selecionado no capítulo mostrado (para o Prompt 33). */
  selectedText() {
    return this.viewer?.selectedText() ?? '';
  }
}
