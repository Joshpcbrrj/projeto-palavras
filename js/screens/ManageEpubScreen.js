/**
 * Gerenciar Caderno (EPUB) (Prompt 26, fase P8c, Decisões 8, 21, 23 e 53): as mesmas ações do
 * Gerenciar Caderno (PDF), vendo os capítulos do EPUB do Caderno. O que é comum às duas telas
 * fica em `ManageNotebookScreen.js`.
 *
 * O visualizador (`js/ui/epubViewer.js`) desenha o EPUB gerado pelo app a partir do Caderno
 * atual, nunca o arquivo enviado: um capítulo por vez, com navegação por capítulo e pelo
 * sumário. O EPUB não tem página fixa: as "páginas" são as do PDF (mapa de páginas do Prompt
 * 24, `notebookPageMap`, com os mesmos parâmetros do PDF), mostradas como seções numeradas
 * dentro do capítulo da lição. Assim, "apagar seção" apaga os mesmos itens que "apagar
 * página" no PDF, e o mesmo Caderno editado pelas duas telas dá o mesmo JSON.
 */

import { $, html } from '../core/dom.js';
import { buildNotebookEpubFiles } from '../epub/notebook.js';
import { getJsPdf } from '../pdf/libs.js';
import { notebookPageMap } from '../pdf/notebook.js';
import { translate } from '../services/i18n.js';
import { acceptFor } from '../study/notebook-file-types.js';
import { locateSection, sectionStarts } from '../study/manage-session.js';
import { createEpubViewer, scopeStylesheet } from '../ui/epubViewer.js';
import { toast } from '../ui/toast.js';
import { MANAGE_TEXTS, ManageNotebookScreen, fill, uiLanguage } from './ManageNotebookScreen.js';

/** Escopo do estilo do EPUB na tela. */
const PAGE_SCOPE = '.epub-page';
const STYLESHEET_FILE = 'OEBPS/estilo.css';

/** Textos da tela (traduzidos pelo catálogo, nos 8 idiomas). */
export const MANAGE_EPUB_TEXTS = Object.freeze({
  ...MANAGE_TEXTS,
  titulo: 'Gerenciar Caderno (EPUB)',
  subtitulo:
    'Veja os capítulos do Caderno, apague seções e conteúdos, mude a ordem e as datas de revisão e marque os itens. O arquivo enviado não muda: o app gera uma versão nova para baixar.',
  enviar: 'Arraste o EPUB, o .shn ou o JSON do Caderno aqui ou clique para escolher',
  enviarHelp: 'EPUB, .shn ou JSON do Caderno',
  semArquivo: 'Envie o EPUB, o .shn ou o JSON do Caderno.',
  pdf: '"{arquivo}" é um PDF. Para ele, use o Gerenciar Caderno (PDF). Aqui, envie o EPUB, o .shn ou o JSON do Caderno.',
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
  verNoPdf: 'Ver no EPUB',
  verLicao: 'Ver no EPUB · Conteúdo {n}',
});

/** Arquivo do PDF, pela extensão ou pelo tipo informado pelo navegador. */
const isPdfFile = (file) => /\.pdf$/i.test(file?.name ?? '') || file?.type === 'application/pdf';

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

export class ManageEpubScreen extends ManageNotebookScreen {
  /**
   * @param {object} [params] parâmetros da rota (não usados)
   * @param {object} [deps] dependências injetáveis para testes
   */
  constructor(params = {}, deps = {}) {
    super(params, { buildEpubPreview, ...deps });
    this.chapter = null;
    this.section = 1;
  }

  get T() {
    return MANAGE_EPUB_TEXTS;
  }

  get accept() {
    return acceptFor('epub', 'shn', 'json');
  }

  /** O PDF vai para o Gerenciar Caderno (PDF). */
  isWrongFormat(file) {
    return isPdfFile(file);
  }

  get outroFormato() {
    return this.T.pdf;
  }

  get pageChangeKey() {
    return 'apagarSecao';
  }

  resetLocation() {
    this.chapter = null;
    this.section = 1;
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

  mountViewer() {
    this.viewer = createEpubViewer($('#manageEpubPage', this.root), {
      onNavigate: (file) => this.showChapter(file),
      sectionLabel: (n) => translate(fill(this.T.secao, { n }), uiLanguage()),
    });
  }

  destroyViewer() {
    this.viewer?.destroy();
    this.viewer = null;
  }

  /** Monta os capítulos do Caderno atual e o mapa de páginas, e os abre no visualizador. */
  async buildPreview(notebook, isCurrent) {
    const { files, pages } = await this.deps.buildEpubPreview(notebook, {
      hoje: this.deps.hoje(),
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

  /** Mostra a prévia nova no mesmo capítulo (ou no último, se a lição saiu). */
  async showPreview() {
    const { chapters } = this.preview;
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
    if (file !== this.chapter || section !== this.section) this.selected.clear();
    this.viewer.show(file, { starts: entry ? sectionStarts(entry.paginas) : [] });
    this.chapter = file;
    this.section = entry ? Math.min(Math.max(1, section), entry.paginas.length) : 1;
    this.renderLocation();
    if (section > 1) this.viewer.scrollToSection(this.section);
  }

  /** Mostra uma seção do capítulo da lição (o painel e a marca no texto). */
  showSection(section) {
    if (section !== this.section) this.selected.clear();
    this.section = section;
    this.renderLocation();
    this.viewer.scrollToSection(section);
  }

  located() {
    const number = this.viewer.current?.licao;
    return number ? locateSection(this.preview.pages, number, this.section) : null;
  }

  renderLocation() {
    super.renderLocation();
    const chapters = this.preview?.chapters;
    const index = chapters?.findIndex((c) => c.arquivo === this.chapter) ?? -1;
    if (index < 0) return;
    // "Capítulo 3 de 10", traduzido pelo modelo do catálogo.
    $('#manageEpubFrame', this.root).setAttribute(
      'aria-label',
      fill(this.T.capituloDe, { n: index + 1, total: chapters.length })
    );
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
