/**
 * Gerenciar Caderno (PDF) (Prompt 25, fases P8b e P8d, Decisões 8, 21, 23 e 53): editar o
 * Caderno como um todo, vendo as páginas do PDF dele. O que é comum ao EPUB (envio, sessão,
 * lições, alterações, ações e download) fica em `ManageNotebookScreen.js`.
 *
 * O visualizador desenha o PDF gerado pelo app a partir do Caderno atual, nunca o arquivo
 * enviado (decisão de segurança do Prompt 25, em `js/ui/pdfViewer.js`), então as páginas
 * sempre batem com o mapa (`notebookPageMap`).
 */

import { $, html } from '../core/dom.js';
import { isEpubFile } from '../epub/importer.js';
import { generateNotebookPdf } from '../pdf/notebook.js';
import { acceptFor } from '../study/notebook-file-types.js';
import { lessonStartPage, locatePage } from '../study/manage-session.js';
import { createPdfViewer } from '../ui/pdfViewer.js';
import { anchorManageControls } from '../ui/manageFocus.js';
import { toast } from '../ui/toast.js';
import {
  AUTO_PREVIEW_LIMIT,
  MANAGE_TEXTS,
  ManageNotebookScreen,
  PREVIEW_DELAY,
  fill,
  uiLanguage,
} from './ManageNotebookScreen.js';

export { AUTO_PREVIEW_LIMIT, PREVIEW_DELAY };

/** Textos da tela (traduzidos pelo catálogo, nos 8 idiomas). */
export const MANAGE_PDF_TEXTS = Object.freeze({
  ...MANAGE_TEXTS,
  titulo: 'Gerenciar Caderno (PDF)',
  subtitulo:
    'Veja as páginas do Caderno, apague páginas e conteúdos, mude a ordem e as datas de revisão e marque os itens. O arquivo enviado não muda: o app gera uma versão nova para baixar.',
  enviar: 'Arraste o PDF, o .shn ou o JSON do Caderno aqui ou clique para escolher',
  enviarHelp: 'PDF, .shn ou JSON do Caderno',
  semArquivo: 'Envie o PDF, o .shn ou o JSON do Caderno.',
  epub: '"{arquivo}" é um EPUB. Para ele, use o Gerenciar Caderno (EPUB). Aqui, envie o PDF, o .shn ou o JSON do Caderno.',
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
  verNoPdf: 'Ver no PDF',
  verLicao: 'Ver no PDF · Conteúdo {n}',
});

export class ManagePdfScreen extends ManageNotebookScreen {
  /**
   * @param {object} [params] parâmetros da rota e Caderno escolhido na visita
   * @param {object} [deps] dependências injetáveis para testes
   */
  constructor(params = {}, deps = {}) {
    super(params, { generatePdf: generateNotebookPdf, loadPdfJs: undefined, ...deps });
    this.page = 1;
  }

  get T() {
    return MANAGE_PDF_TEXTS;
  }

  get accept() {
    return acceptFor('pdf', 'shn', 'json');
  }

  /** O EPUB vai para o Gerenciar Caderno (EPUB) (Prompt 26). */
  isWrongFormat(file) {
    return isEpubFile(file);
  }

  get outroFormato() {
    return this.T.epub;
  }

  get pageChangeKey() {
    return 'apagarPagina';
  }

  resetLocation() {
    this.page = 1;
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

  mountViewer() {
    this.anchor = anchorManageControls(this.root);
    this.viewer = createPdfViewer(
      $('#manageCanvas', this.root),
      this.deps.loadPdfJs ? { loadPdfJs: this.deps.loadPdfJs } : {}
    );
  }

  destroyViewer() {
    this.anchor?.disconnect();
    this.viewer?.destroy().catch(() => {});
  }

  /** Gera o PDF do Caderno atual (leve) e o abre no visualizador. */
  async buildPreview(notebook, isCurrent) {
    const { bytes, pages } = await this.deps.generatePdf(notebook, {
      hoje: this.deps.hoje(),
      idiomaInterface: uiLanguage(),
    });
    if (!isCurrent()) return {};
    const total = await this.viewer.load(bytes);
    return { pages, total };
  }

  async showPreview() {
    this.page = Math.min(this.page, this.preview.total);
    await this.showPage(this.page);
  }

  /** Vai para uma página da prévia e a desenha. */
  async showPage(number) {
    if (!this.preview) return;
    const page = Math.min(Math.max(1, Math.trunc(Number(number)) || 1), this.preview.total);
    if (page !== this.page) this.selected.clear();
    this.page = page;
    this.renderLocation();
    const turn = this.previewTurn;
    try {
      await this.viewer.show(page);
    } catch (error) {
      // Desmontar a tela encerra o transporte do PDF mesmo com a página em desenho.
      if (turn !== this.previewTurn) return;
      console.error(error);
      toast.erro(this.T.falhou);
    }
  }

  located() {
    return locatePage(this.preview.pages, this.page);
  }

  renderLocation() {
    super.renderLocation();
    // "Página 3 de 10", traduzido pelo modelo do catálogo.
    if (this.preview) {
      $('#manageCanvas', this.root).setAttribute(
        'aria-label',
        `Página ${this.page} de ${this.preview.total}`
      );
    }
  }

  // A primeira página é a capa. Reservar também a altura da legenda e da navegação
  // evita deslocar os controles enquanto a pessoa pressiona Salvar.
  pagePanelHtml() {
    return this.preview
      ? super.pagePanelHtml()
      : html`<p class="field__help manage__caption" inert>${this.T.semLicao}</p>`;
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
