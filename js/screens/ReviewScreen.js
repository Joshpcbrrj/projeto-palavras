/**
 * Revisão de arquivos: abre PDFs (novos e antigos), TXT e JSON e, numa área própria,
 * arquivos EPUB; detecta o tipo de cada um e permite retomar o estudo, ouvir o texto
 * ou combinar listas.
 */

import { LANGUAGES, TYPES, typeName } from '../config.js';
import { $, downloadFile, html, render } from '../core/dom.js';
import { REVIEW_AREAS, ROUTES, navigate, routeQuery } from '../core/nav.js';
import { formatDateBR, slug } from '../core/utils.js';
import { reviewStatus } from '../pdf/format.js';
import { NOTEBOOK_FILES, ORIGINS, isAudioFile, readFile } from '../pdf/importer.js';
import { NOTEBOOK_FORMAT } from '../study/notebook.js';
import {
  combinedContexts,
  todayQueue,
  combinableGroups,
  combinedItems,
  weakItems,
  dueItems,
  groupMaterials,
  combinedMetadata,
  studyParams,
} from '../study/open-materials.js';
import {
  updateNotebooksLanguage,
  notifyOpenNotebooks,
  notebookClick,
  notebooksCardHtml,
  clearNotebooks,
  registerNotebookFile,
  hasNotebookInUse,
  hasPendingReviewDownload,
} from '../ui/openNotebooks.js';
import { LESSON_REVIEW_TEXTS } from '../study/lesson-review-flow.js';
import { isEpubFile, readEpubFile } from '../epub/importer.js';
import { settings } from '../services/settings.js';
import { countWords, extractSentences, extractWords } from '../text/extract.js';
import { screenHeader, emptyState, reviewBadge } from '../ui/components.js';
import { confirmDialog } from '../ui/dialog.js';
import { knownTranslations } from '../services/export.js';
import { exportEpubFromButton, exportPdfFromButton } from '../ui/exportActions.js';
import { toast } from '../ui/toast.js';
import { CHOICE_DEPS, runAfterOpen } from '../ui/homeActions.js';
import { CREATE_NOTEBOOK_TEXTS, openCreateNotebook } from '../ui/notebookActions.js';
import { isConvertibleMaterial } from '../study/notebook-material.js';
import { generateAnkiTsv } from '../services/tsv.js';

/** Textos e leitores de cada área de arquivos: PDF e outros formatos, e EPUB. */
const FORMATS = {
  PDF: {
    read: readFile,
    audio: 'O MP3 foi ignorado: o PDF do kit já guarda o conteúdo e a revisão.',
    audios: (n) =>
      `${n} arquivos de áudio ignorados: os PDFs do kit já guardam o conteúdo e a revisão.`,
  },
  EPUB: {
    read: readEpubFile,
    audio: 'O MP3 foi ignorado: o EPUB do kit já guarda o conteúdo e a revisão.',
    audios: (n) =>
      `${n} arquivos de áudio ignorados: os EPUBs do kit já guardam o conteúdo e a revisão.`,
  },
};

const ICONS = { [TYPES.WORDS]: '📖', [TYPES.SENTENCES]: '💬', [TYPES.TEXT]: '🎧' };

// Os arquivos abertos continuam disponíveis ao voltar para esta tela durante a visita. Os
// Cadernos abertos ficam no card próprio (`ui/openNotebooks.js`).
let openMaterials = [];

/** Lembrete fixo (P10): o JSON é o arquivo principal do Caderno. */
export const NOTEBOOK_REMINDER =
  'Lembrete: o JSON é o arquivo principal do Caderno, e o site não guarda nada. O PDF e o EPUB são para ler e estudar.';
/**
 * Aviso dos arquivos avulsos da versão 3 (Decisões 24 e 51): deixam de abrir no app na
 * 4.0.0. Os Cadernos são convertidos, então o aviso não fala deles.
 */
export const VERSION_3_FILES_NOTICE =
  'Aviso: a partir da versão 4.0.0, os PDFs, EPUBs e JSONs de progresso avulsos desta versão deixam de abrir no app. O PDF e o EPUB continuam legíveis em qualquer leitor. Para guardar o progresso, transforme o material num Caderno: os Cadernos serão convertidos.';
/** Pedido de "Revisar Caderno" (menu) sem Caderno aberto, em cada área. */
export const OPEN_NOTEBOOK_PDF = 'Abra o JSON ou o PDF do Caderno para revisar as lições.';
export const OPEN_NOTEBOOK_EPUB = 'Abra o EPUB do Caderno para revisar as lições.';
/** Há um arquivo avulso do app aberto (PDF, EPUB ou JSON de progresso), e não texto livre. */
const hasStandaloneFromApp = () =>
  openMaterials.some((m) => m.origin === ORIGINS.PACKAGE || m.origin === ORIGINS.LEGACY);

export class ReviewScreen {
  /**
   * @param {{groups?: {format: 'PDF'|'EPUB', files: File[]}[]}} [params] arquivos escolhidos na
   *   tela inicial (E13): "Abrir Caderno" e "Abrir arquivo" abrem cada grupo no leitor do
   *   formato, como as áreas desta tela, e depois levam à área do endereço. Com `then` (E13
   *   2/2: "Editar Caderno", "Criar lição" ou "Editar lição" sem Caderno aberto), a ação
   *   acontece no Caderno aberto agora.
   */
  constructor({ groups, then } = {}) {
    this.groups = groups;
    this.then = then;
    // Cadernos abertos pelos arquivos escolhidos (pelo `id`), para a ação do `then`.
    this.openedIds = [];
  }

  build(root) {
    this.root = root;
    this.onLanguageChange = () => updateNotebooksLanguage(this.root);
    this.beforeLeave = (event) => {
      if (!hasPendingReviewDownload()) return;
      event.preventDefault();
      event.returnValue = '';
    };
    document.addEventListener('idioma-interface-alterado', this.onLanguageChange);
    window.addEventListener('beforeunload', this.beforeLeave);
    this.draw();
    const area = routeQuery().get('area');
    if (!this.groups) {
      this.showArea(area);
      return;
    }
    this.opening = (async () => {
      for (const { files, format } of this.groups) await this.open(files, format);
      this.showArea(area);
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

  unmount() {
    document.removeEventListener('idioma-interface-alterado', this.onLanguageChange);
    window.removeEventListener('beforeunload', this.beforeLeave);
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
                accept=".pdf,.txt,.md,.srt,.vtt,.json,application/pdf,text/plain,text/vtt,application/json"
                multiple
                hidden
              />
              <span class="file-area__icon" aria-hidden="true">📥</span>
              <span class="file-area__title"
                >Arraste os arquivos aqui ou clique para escolher</span
              >
              <span class="file-area__help"
                >PDF, TXT, MD ou JSON · vários arquivos de uma vez</span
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

  /**
   * Topo da tela: o lembrete, só quando um Caderno está em uso, e o aviso da versão 3, só
   * quando um arquivo avulso do app está aberto.
   */
  reminderHtml() {
    return html`${
      hasNotebookInUse()
        ? html`<p class="notebook-reminder" role="note">📓 ${NOTEBOOK_REMINDER}</p>`
        : ''
    }${
      hasStandaloneFromApp()
        ? html`<p class="version-3-notice" role="note" data-version-3-notice>
          ⚠️ ${VERSION_3_FILES_NOTICE}
        </p>`
        : ''
    }`;
  }

  materialsHtml() {
    if (!openMaterials.length && !hasNotebookInUse()) {
      return html`<div class="card">
        ${emptyState({
          icon: '🗂️',
          titulo: 'Nenhum arquivo aberto',
          texto:
            'Abra um PDF exportado para retomar uma revisão ou um PDF com texto selecionável para estudar o conteúdo.',
        })}
      </div>`;
    }

    return html`${notebooksCardHtml()}${openMaterials.length ? this.materialListHtml() : ''}`;
  }

  materialListHtml() {
    // Só combina arquivos do mesmo tipo e do mesmo idioma (a pronúncia depende do idioma).
    const combinable = combinableGroups(openMaterials);

    return html`
      <div class="card">
        <div class="section__header">
          <h3 class="section__title">Arquivos abertos (${openMaterials.length})</h3>
          <div class="actions">
            <button type="button" class="btn btn--ghost btn--small" id="btnClearList">
              ✕ Limpar lista
            </button>
          </div>
        </div>
        <ul class="materials">
          ${openMaterials.map((m, i) => this.materialHtml(m, i))}
        </ul>
      </div>
      ${combinable.map(
        (c) => html`
          <div class="card card--info">
            <h3 class="section__title">
              🔗 Combinar ${typeName(c.tipo)} · ${LANGUAGES[c.idioma]?.flag || ''}
              ${LANGUAGES[c.idioma]?.nome || c.idioma}
            </h3>
            <p>
              <strong>${c.itens.length}</strong> ${typeName(c.tipo)} únicas em ${c.arquivos}
              arquivos.
            </p>
            <div class="actions">
              <button
                type="button"
                class="btn btn--primary"
                data-combine="${c.tipo}"
                data-language="${c.idioma}"
              >
                ▶ Estudar todas
              </button>
              <button
                type="button"
                class="btn btn--secondary"
                data-combine-pdf="${c.tipo}"
                data-language="${c.idioma}"
              >
                📄 Exportar PDF combinado
              </button>
              <button
                type="button"
                class="btn btn--secondary"
                data-combine-epub="${c.tipo}"
                data-language="${c.idioma}"
              >
                📚 Exportar EPUB combinado
              </button>
            </div>
          </div>
        `
      )}
      ${this.todayQueueHtml()}
    `;
  }

  todayQueueHtml() {
    const queue = todayQueue(openMaterials);
    if (!queue.length) return '';
    return html`
      <div class="card card--info" aria-labelledby="todayQueueTitle">
        <h3 class="section__title" id="todayQueueTitle">📅 Para hoje nesta visita</h3>
        <p>Fila temporária calculada somente a partir dos arquivos abertos agora.</p>
        <ul class="item-list">
          ${queue.map(
            ({ material, indice: index, status }) => html`<li class="item-list__item">
              <span class="item-list__text">${material.titulo}</span>
              <span class="badge badge--notice">${status.texto}</span>
              <button
                type="button"
                class="btn btn--primary btn--small"
                data-queue-i="${index}"
                data-action="${material.tipo === TYPES.TEXT ? 'ouvir' : 'estudar'}"
              >${material.tipo === TYPES.TEXT ? 'Ouvir' : 'Estudar'}</button>
            </li>`
          )}
        </ul>
      </div>
    `;
  }

  materialHtml(m, i) {
    const review = m.revisao;
    const language = LANGUAGES[m.idioma];
    const amount =
      m.tipo === TYPES.TEXT
        ? `${countWords(m.texto)} palavras`
        : `${m.itens.length} ${typeName(m.tipo)}`;
    const origin = {
      [ORIGINS.LEGACY]: html`<span
        class="badge badge--neutral"
        title="Gerado por uma versão anterior do app"
        >formato antigo</span
      >`,
      [ORIGINS.FREE_TEXT]: html`<span class="badge badge--neutral">texto simples</span>`,
    }[m.origin];
    const weak = weakItems(m);
    const due = dueItems(m);

    return html`
      <li class="material">
        <div class="material__icon" aria-hidden="true">${ICONS[m.tipo]}</div>
        <div class="material__info">
          <p class="material__title">${m.titulo}</p>
          <p class="material__meta">
            ${amount} · ${language?.flag || ''} ${language?.nome || m.idioma} · ${m.fileName}
          </p>
          <p class="material__badges">
            ${review ? reviewBadge(reviewStatus(review)) : ''} ${origin || ''}
          </p>
        </div>
        <div class="material__actions">
          ${
            m.tipo === TYPES.TEXT
              ? html`
                <button
                  type="button"
                  class="btn btn--primary btn--small"
                  data-action="ouvir"
                  data-i="${i}"
                >
                  🎧 Ouvir
                </button>
                <button
                  type="button"
                  class="btn btn--secondary btn--small"
                  data-action="palavras"
                  data-i="${i}"
                >
                  📖 Palavras
                </button>
                <button
                  type="button"
                  class="btn btn--secondary btn--small"
                  data-action="frases"
                  data-i="${i}"
                >
                  💬 Frases
                </button>
              `
              : html`<button
                type="button"
                class="btn btn--primary btn--small"
                data-action="estudar"
                data-i="${i}"
              >
                ▶ Estudar
              </button>`
          }
          ${
            m.tipo !== TYPES.TEXT && weak.length
              ? html`<button
                type="button"
                class="btn btn--secondary btn--small"
                data-action="fracas"
                data-i="${i}"
              >Revisar fracas (${weak.length})</button>`
              : ''
          }
          ${
            m.tipo !== TYPES.TEXT && due.length
              ? html`<button
                type="button"
                class="btn btn--secondary btn--small"
                data-action="vencidas"
                data-i="${i}"
              >Revisar vencidas (${due.length})</button>`
              : ''
          }
          ${
            isConvertibleMaterial(m)
              ? html`<button
                type="button"
                class="btn btn--secondary btn--small"
                data-action="converter"
                data-i="${i}"
              >${CREATE_NOTEBOOK_TEXTS.converter}</button>`
              : ''
          }
          ${
            m.tipo !== TYPES.TEXT
              ? html`<button
                type="button"
                class="btn btn--ghost btn--small"
                data-action="tsv"
                data-i="${i}"
              >Exportar TSV</button>`
              : ''
          }
          <button
            type="button"
            class="btn btn--ghost btn--small"
            data-action="ver"
            data-i="${i}"
            aria-expanded="false"
          >
            👁 Ver
          </button>
          <button
            type="button"
            class="btn btn--ghost btn--icon btn--small"
            data-action="remover"
            data-i="${i}"
            aria-label="Remover ${m.titulo} da lista"
          >
            ✕
          </button>
        </div>
        <div class="material__preview" id="previa${i}" hidden>
          ${
            m.tipo === TYPES.TEXT
              ? html`<p class="material__text">${m.texto}</p>`
              : html`<ol class="material__items">
                ${m.itens.map(
                  (item, index) => html`<li>
                    <span data-i18n-ignore>${item}</span>
                    ${
                      m.contextos?.[index]
                        ? html`<p class="text-soft text-small">
                          Contexto: ${m.contextos[index]}
                        </p>`
                        : ''
                    }
                    ${m.significados?.[index] ? html`<p>Significado: ${m.significados[index]}</p>` : ''}
                    ${m.notas?.[index] ? html`<p>Nota: ${m.notas[index]}</p>` : ''}
                    ${
                      m.progresso?.[index]
                        ? html`<p class="text-soft text-small">
                          Revisado: ${m.progresso[index].revisadoEm || '—'} · Revisar:
                          ${m.progresso[index].revisarEm || '—'} · Nível:
                          ${m.progresso[index].nivel || '—'}
                        </p>`
                        : ''
                    }
                  </li>`
                )}
              </ol>`
          }
        </div>
      </li>
    `;
  }

  bind() {
    const r = this.root;
    this.bindArea($('#fileArea', r), $('#filesInput', r), 'PDF');
    this.bindArea($('#epubArea', r), $('#epubInput', r), 'EPUB');
    this.bindMaterials();
  }

  /** Seleção por clique, teclado ou arrastar e soltar numa área de arquivos. */
  bindArea(area, input, format) {
    input.addEventListener('change', () => {
      this.open(Array.from(input.files || []), format);
      input.value = '';
    });
    area.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        input.click();
      }
    });
    ['dragenter', 'dragover'].forEach((ev) =>
      area.addEventListener(ev, (e) => {
        e.preventDefault();
        area.classList.add('file-area--active');
      })
    );
    ['dragleave', 'drop'].forEach((ev) =>
      area.addEventListener(ev, () => area.classList.remove('file-area--active'))
    );
    area.addEventListener('drop', (e) => {
      e.preventDefault();
      this.open(Array.from(e.dataTransfer?.files || []), format);
    });
  }

  bindMaterials() {
    const r = this.root;
    const materialsArea = $('#materialsArea', r);

    materialsArea.onclick = (e) => {
      const button = e.target.closest('button');
      if (!button) return;

      if (button.id === 'btnClearList') {
        openMaterials = [];
        this.updateList();
        return;
      }
      if (notebookClick(button, () => this.updateList())) return;
      const { combine, combinePdf, combineEpub, language } = button.dataset;
      if (combine) return this.studyCombined(combine, language);
      if (combinePdf) return this.exportCombined(button, combinePdf, language, 'PDF');
      if (combineEpub) return this.exportCombined(button, combineEpub, language, 'EPUB');

      // Um botão de uma lista já redesenhada não tem mais o seu material.
      const material = openMaterials[Number(button.dataset.i ?? button.dataset.queueI)];
      if (!material) return;
      const options = { idioma: material.idioma };

      switch (button.dataset.action) {
        case 'estudar':
          this.navigateStudy(material, material.itens);
          break;
        case 'fracas':
          this.navigateStudy(material, weakItems(material));
          break;
        case 'vencidas':
          this.navigateStudy(material, dueItems(material));
          break;
        case 'tsv':
          this.exportTsv(material);
          break;
        case 'converter':
          // P5b: o material avulso vira a primeira lição de um Caderno novo, com o progresso.
          openCreateNotebook(material, { converter: true });
          break;
        case 'ouvir':
          navigate(ROUTES.TEXT, { material });
          break;
        case 'palavras':
        case 'frases': {
          const items =
            button.dataset.action === 'frases'
              ? extractSentences(material.texto, options)
              : extractWords(material.texto, {
                  ...options,
                  ignorarComuns: settings.get('ignorarComuns'),
                });
          if (!items.length) return toast.aviso('Nada encontrado neste texto.');
          navigate(button.dataset.action === 'frases' ? ROUTES.SENTENCES : ROUTES.WORDS, {
            itens: items,
            idioma: material.idioma,
          });
          break;
        }
        case 'ver': {
          const preview = $(`#previa${button.dataset.i}`, r);
          preview.hidden = !preview.hidden;
          button.setAttribute('aria-expanded', String(!preview.hidden));
          break;
        }
        case 'remover':
          openMaterials.splice(Number(button.dataset.i), 1);
          this.updateList();
          break;
      }
    };
  }

  navigateStudy(material, items) {
    navigate(
      material.tipo === TYPES.SENTENCES ? ROUTES.SENTENCES : ROUTES.WORDS,
      studyParams(material, items)
    );
  }

  exportTsv(material) {
    const file = generateAnkiTsv({
      itens: material.itens,
      traducao: material.traducao || [],
      contextos: material.contextos || [],
    });
    downloadFile(
      new Blob([file], { type: 'text/tab-separated-values;charset=utf-8' }),
      `anki_${slug(material.titulo, 30)}.tsv`
    );
  }

  updateList() {
    render($('#reminderNotebook', this.root), this.reminderHtml());
    render($('#materialsArea', this.root), this.materialsHtml());
  }

  /**
   * Abre os arquivos escolhidos numa das áreas.
   * @param {File[]} selected
   * @param {'PDF'|'EPUB'} [format] área de origem: define o leitor usado
   */
  async open(selected, format = 'PDF') {
    const { read, audio, audios: audiosText } = FORMATS[format];
    // O MP3 do kit costuma estar na mesma pasta do PDF/EPUB: é ignorado, pois o arquivo
    // já guarda todo o conteúdo e a data de revisão.
    const files = selected.filter((a) => !isAudioFile(a));
    const audios = selected.length - files.length;
    if (audios) toast.info(audios === 1 ? audio : audiosText(audios));
    if (!files.length) return;
    const status = $('#filesStatus', this.root);
    const errors = [];
    let openedCount = 0;
    let openedFull = false;
    let openedBroken = false;

    for (const [n, file] of files.entries()) {
      status.textContent = `Lendo ${file.name} (${n + 1} de ${files.length})…`;
      try {
        if (format === 'PDF' && isEpubFile(file)) {
          throw new Error(`"${file.name}" é um EPUB. Use a área de EPUB logo abaixo para abri-lo.`);
        }
        const materials = await read(file);
        for (const material of materials) {
          openedCount++;
          if (material.formato === NOTEBOOK_FORMAT) {
            if (material.arquivo === NOTEBOOK_FILES.FULL) openedFull = true;
            if (material.arquivo === NOTEBOOK_FILES.BROKEN) openedBroken = true;
            registerNotebookFile(material, file);
            if (material.caderno) this.openedIds.push(material.caderno.id);
            continue;
          }
          const existing = openMaterials.findIndex((m) => m.id === material.id);
          if (existing !== -1) openMaterials.splice(existing, 1, material);
          else openMaterials.push(material);
        }
      } catch (error) {
        console.error(error);
        errors.push(error.message || `Falha ao ler ${file.name}.`);
      }
    }

    status.textContent = '';
    this.updateList();
    if (openedCount)
      toast.sucesso(openedCount === 1 ? 'Arquivo aberto.' : `${openedCount} arquivos abertos.`);
    notifyOpenNotebooks({ openedFull, openedBroken });
    errors.forEach((message) => toast.erro(message));
  }

  studyCombined(type, language) {
    const items = combinedItems(openMaterials, type, language);
    navigate(type === TYPES.SENTENCES ? ROUTES.SENTENCES : ROUTES.WORDS, {
      itens: items,
      contextos: combinedContexts(openMaterials, type, language, items),
      ...combinedMetadata(openMaterials, type, language, items),
      idioma: language,
      // As traduções dos PDFs originais são reaproveitadas no PDF combinado.
      known: knownTranslations(...groupMaterials(openMaterials, type, language)),
    });
  }

  async exportCombined(button, type, language, format = 'PDF') {
    const list = groupMaterials(openMaterials, type, language);
    const items = combinedItems(openMaterials, type, language);
    const ok = await confirmDialog({
      titulo: `Exportar ${format} combinado`,
      message: `Gerar um único ${format} com ${items.length} ${typeName(type)} de ${list.length} arquivos?`,
      confirmDialog: `Gerar ${format}`,
    });
    if (!ok) return;
    const exportFile = format === 'EPUB' ? exportEpubFromButton : exportPdfFromButton;
    await exportFile(
      button,
      {
        tipo: type,
        titulo: `${typeName(type, { uppercase: true })} combinadas (${formatDateBR(new Date())})`,
        idioma: language,
        itens: items,
        contextos: combinedContexts(openMaterials, type, language, items),
        ...combinedMetadata(openMaterials, type, language, items),
        idiomaInterface: settings.get('idiomaInterface'),
      },
      { known: knownTranslations(...list) }
    );
  }
}

/** Somente para testes. */
export function _clearOpenMaterials() {
  openMaterials = [];
  clearNotebooks();
}
