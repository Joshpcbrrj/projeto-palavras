/**
 * Vista "PDF" da prévia do Gerenciar Caderno (Prompt 25, fase P8b; tela única desde o Prompt 6,
 * Decisão 124b): as páginas do PDF do Caderno. O que não depende do formato fica em
 * `ManageNotebookScreen.js`.
 *
 * O visualizador desenha o PDF gerado pelo app a partir do Caderno atual, nunca o arquivo
 * enviado (decisão de segurança do Prompt 25, em `js/ui/pdfViewer.js`), então as páginas
 * sempre batem com o mapa (`notebookPageMap`).
 */

import { $, html } from '../../core/dom.js';
import { generateNotebookPdf } from '../../pdf/notebook.js';
import { lessonStartPage, locatePage } from '../../study/manage-session.js';
import { createPdfViewer } from '../../ui/pdfViewer.js';
import { toast } from '../../ui/toast.js';
import { MANAGE_TEXTS, fill, uiLanguage } from './texts.js';

/** Textos da vista (traduzidos pelo catálogo, nos 8 idiomas). */
export const MANAGE_PDF_TEXTS = Object.freeze({
  ...MANAGE_TEXTS,
  visualizador: 'Páginas do Caderno',
  pagina: 'Página',
  desatualizada:
    'A prévia mostra o Caderno antes das últimas alterações. Atualize a prévia para apagar páginas ou marcar itens.',
  semLicao: 'Esta página é da capa, do painel ou do sumário: não tem itens de conteúdo.',
  semItens: 'Esta página não tem itens do conteúdo (tradução ou favoritos).',
  paginaDaLicao: 'Conteúdo {n} · página {total}',
  itensDaPagina: 'Itens desta página',
  apagarPagina: '🗑 Apagar página',
  apagarPaginaTitulo: 'Apagar esta página?',
});

export class PdfView {
  /** @param {import('../ManageNotebookScreen.js').ManageNotebookScreen} screen */
  constructor(screen) {
    this.screen = screen;
    this.page = 1;
  }

  get T() {
    return MANAGE_PDF_TEXTS;
  }

  get root() {
    return this.screen.root;
  }

  get preview() {
    return this.screen.preview;
  }

  get pageChangeKey() {
    return 'apagarPagina';
  }

  // --- Visualizador ------------------------------------------------------------------------

  viewerHtml() {
    return html`<div class="manage__page">
      <canvas
        id="manageCanvas"
        class="manage__canvas"
        role="img"
        aria-label="${this.T.visualizador}"
      ></canvas>
    </div>`;
  }

  mount() {
    const { deps } = this.screen;
    this.viewer = createPdfViewer(
      $('#manageCanvas', this.root),
      deps.loadPdfJs ? { loadPdfJs: deps.loadPdfJs } : {}
    );
  }

  destroy() {
    this.viewer?.destroy().catch(() => {});
  }

  /** Gera o PDF do Caderno atual (leve) e o abre no visualizador. */
  async buildPreview(notebook, isCurrent) {
    const { generatePdf = generateNotebookPdf, hoje } = this.screen.deps;
    const { bytes, pages } = await generatePdf(notebook, {
      hoje: hoje(),
      idiomaInterface: uiLanguage(),
    });
    if (!isCurrent()) return {};
    const total = await this.viewer.load(bytes);
    return { pages, total };
  }

  /**
   * Mostra a prévia nova.
   * @param {{id: string, pagina: number}|null} [place] o lugar mostrado na outra vista
   */
  async showPreview(place) {
    const lesson = place && this.preview.pages.find((entry) => entry.id === place.id);
    if (lesson) this.page = Math.min(lesson.inicio + place.pagina - 1, lesson.fim);
    this.page = Math.min(this.page, this.preview.total);
    await this.showPage(this.page);
  }

  /** Vai para uma página da prévia e a desenha. */
  async showPage(number) {
    if (!this.preview) return;
    const page = Math.min(Math.max(1, Math.trunc(Number(number)) || 1), this.preview.total);
    if (page !== this.page) this.screen.selected.clear();
    this.page = page;
    this.screen.renderLocation();
    const turn = this.screen.previewTurn;
    try {
      await this.viewer.show(page);
    } catch (error) {
      // Desmontar a tela encerra o transporte do PDF mesmo com a página em desenho.
      if (turn !== this.screen.previewTurn) return;
      console.error(error);
      toast.erro(this.T.falhou);
    }
  }

  located() {
    return locatePage(this.preview.pages, this.page);
  }

  /** "Página 3 de 10", traduzido pelo modelo do catálogo. */
  describeLocation() {
    if (!this.preview) return;
    $('#manageCanvas', this.root).setAttribute(
      'aria-label',
      `Página ${this.page} de ${this.preview.total}`
    );
  }

  // A primeira página é a capa. Reservar também a altura da legenda e da navegação evita que o
  // resto da tela desça quando a prévia fica pronta.
  emptyPanelHtml() {
    return html`<p class="field__help manage__caption" inert>${this.T.semLicao}</p>`;
  }

  navHtml() {
    const T = this.T;
    const total = this.preview?.total ?? 1;
    return html`<div class="actions manage__pages" ${this.preview ? '' : html`inert`}>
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
          ${this.preview ? html`id="managePageNumber"` : ''}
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

  viewerActions() {
    return {
      previous: () => this.showPage(this.page - 1),
      next: () => this.showPage(this.page + 1),
    };
  }

  onViewerChange(field) {
    if (field.id !== 'managePageNumber') return false;
    this.showPage(field.value);
    return true;
  }

  gotoLesson(lessonId) {
    const page = this.preview && lessonStartPage(this.preview.pages, lessonId);
    if (page) this.showPage(page);
    else toast.aviso(this.T.desatualizada);
  }
}
