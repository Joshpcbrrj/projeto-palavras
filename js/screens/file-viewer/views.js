/** Desenho do visualizador de arquivos: cada função recebe a tela e devolve um template `html`. */

import { TYPES } from '../../config.js';
import { html } from '../../core/dom.js';
import { markdownHtml, parseMarkdown } from '../../core/markdown.js';
import { ROUTES } from '../../core/nav.js';
import {
  PART_KINDS,
  excerptText,
  formatTime,
  pageOf,
  partsPage,
  rangeSelection,
  rowsPage,
} from '../../study/file-parts.js';
import {
  FILE_VIEWER_TEXTS,
  partMeta,
  rowLabel,
  selectionText,
  sizeText,
  viewerText,
} from '../../study/file-viewer-texts.js';
import { EXTERNAL_ACCEPT } from '../../study/notebook-file-types.js';
import { countWords } from '../../text/extract.js';

const t = FILE_VIEWER_TEXTS;
/** Nome da volta, pela tela que abriu o arquivo. */
const BACK = Object.freeze({
  [ROUTES.WORDS]: 'Palavras',
  [ROUTES.SENTENCES]: 'Frases',
  [ROUTES.TEXT]: 'Textos',
  [ROUTES.REVISAR]: 'Abrir arquivos',
});

const text = (screen, key, values) => viewerText(key, screen.language, values);
const disabled = (off) => (off ? html`disabled` : '');

const backHtml = (screen) => html`<p class="back-link">
  <a href="#/${screen.from}" data-back
    ><span aria-hidden="true">←</span> ${text(screen, BACK[screen.from] ?? 'Início')}</a
  >
</p>`;

const chooseHtml = (screen, label, style) => html`<button
    type="button"
    class="btn btn--${style}"
    data-choose-file
  >
    ${text(screen, label)}
  </button>
  <input
    type="file"
    id="fileViewerInput"
    accept="${EXTERNAL_ACCEPT}"
    aria-label="${text(screen, t.input)}"
    hidden
  />`;

const headingHtml = (content) =>
  html`<h1 class="file-viewer__title" id="fileViewerTitle" tabindex="-1">${content}</h1>`;

export const readingHtml = (screen) => html`<div class="card">
  ${backHtml(screen)} ${headingHtml(text(screen, t.title))}
  <p role="status">${text(screen, t.reading)}</p>
  <progress class="file-viewer__progress" aria-label="${text(screen, t.progress)}" hidden></progress>
  <button type="button" class="btn btn--secondary" data-cancel>${text(screen, t.cancel)}</button>
</div>`;

export const emptyHtml = (screen) => html`<div class="card">
  ${backHtml(screen)} ${headingHtml(text(screen, t.title))}
  <p>${text(screen, t.empty)}</p>
  ${chooseHtml(screen, t.choose, 'primary')}
</div>`;

/** A escolha da vista do PDF e do EPUB. */
const viewsHtml = (screen) => html`<fieldset class="segmented file-viewer__views">
  <legend class="sr-only">${text(screen, t.view)}</legend>
  ${[
    ['pages', t.pagesView],
    ['text', t.textView],
  ].map(
    ([value, label]) => html`<label class="segmented__option">
      <input
        type="radio"
        name="fileView"
        value="${value}"
        ${screen.view === value ? html`checked` : ''}
      />
      <span>${text(screen, label)}</span>
    </label>`
  )}
</fieldset>`;

export const pageErrorHtml = (screen) =>
  html`<p class="file-view__note" role="alert">${text(screen, t.pageError)}</p>`;

/** A moldura com o arquivo aberto. A lista e o texto entram depois, cada um na sua área. */
export const frameHtml = (screen) => html`<header class="card file-viewer__header">
    <div class="file-viewer__name">
      ${backHtml(screen)} ${headingHtml(screen.opened.name)}
      <p class="file-viewer__meta" data-file-size>
        ${sizeText(screen.opened, screen.words, screen.language)}
      </p>
    </div>
    <div class="actions">
      ${screen.pages ? viewsHtml(screen) : ''} ${chooseHtml(screen, t.another, 'ghost')}
    </div>
  </header>
  <div class="file-viewer__columns">
    <section class="card" aria-labelledby="filePartsTitle">
      <h2 class="section__title" id="filePartsTitle">${text(screen, t.parts)}</h2>
      <div class="actions">
        <button type="button" class="btn btn--ghost btn--small" data-select-all></button>
        <button type="button" class="btn btn--ghost btn--small" data-range>
          ${text(screen, t.range)}
        </button>
      </div>
      <div data-parts></div>
    </section>
    <section class="card" aria-labelledby="fileContentTitle">
      <h2 class="section__title" id="fileContentTitle">${text(screen, t.content)}</h2>
      <div data-view-area></div>
    </section>
    <div class="file-viewer__bar">
      <span data-bar-count></span>
      <button type="button" class="btn btn--primary" data-go-use>${text(screen, t.use)}</button>
    </div>
    <section class="card" aria-labelledby="fileUseTitle">
      <h2 class="section__title" id="fileUseTitle" tabindex="-1">${text(screen, t.use)}</h2>
      <p data-selection-count aria-live="polite"></p>
      <p class="field__help">${text(screen, t.hint)}</p>
      ${studyHtml(screen)}
    </section>
  </div>`;

function studyHtml(screen) {
  const modes = [
    [TYPES.TEXT, 'Texto', '🎧'],
    [TYPES.SENTENCES, 'Frases', '💬'],
    [TYPES.WORDS, 'Palavras', '📖'],
  ];
  return html`<h3 class="file-viewer__subtitle">${text(screen, t.study)}</h3>
    <p class="field__help">${text(screen, t.studyHelp)}</p>
    <div class="actions">
      ${modes.map(
        ([type, label, icon]) => html`<button
          type="button"
          class="btn btn--secondary"
          data-study="${type}"
        >
          <span aria-hidden="true">${icon}</span> ${text(screen, label)}
        </button>`
      )}
    </div>`;
}

/** Os botões de ir e voltar, da lista (páginas) ou do texto (seções). */
const pagerHtml = (screen, { name, position, total, previous, next, label }) => html`<div
  class="file-viewer__pager"
>
  <button
    type="button"
    class="btn btn--ghost btn--small"
    data-${name}="-1"
    aria-label="${text(screen, previous)}"
    ${disabled(position === 0)}
  >
    <span aria-hidden="true">←</span>
  </button>
  <span aria-live="polite">${text(screen, label, { n: position + 1, total })}</span>
  <button
    type="button"
    class="btn btn--ghost btn--small"
    data-${name}="1"
    aria-label="${text(screen, next)}"
    ${disabled(position === total - 1)}
  >
    <span aria-hidden="true">→</span>
  </button>
</div>`;

export function listHtml(screen) {
  const page = pageOf(screen.row);
  const { rows, first, pages } = rowsPage(screen.opened.doc, page);
  return html`<ul class="file-parts">
      ${rows.map((row, i) => rowHtml(screen, row, first + i))}
    </ul>
    ${
      pages > 1
        ? pagerHtml(screen, {
            name: 'page',
            position: page,
            total: pages,
            previous: t.previousPage,
            next: t.nextPage,
            label: t.page,
          })
        : ''
    }`;
}

/** O que vem embaixo do nome: as páginas ou os capítulos da linha, ou a parte, com as palavras. */
function rowMeta({ opened: { doc }, language }, { from, to }) {
  const part = doc.parts[from];
  if (doc.kind === PART_KINDS.CUE) return partMeta(part, from, 0, language);
  const words = countWords(excerptText(doc, rangeSelection(from, to)));
  return partMeta(part, from, words, language, rowLabel(doc, { from, to }, language));
}

function rowHtml(screen, row, index) {
  const title = row.title || rowLabel(screen.opened.doc, row, screen.language);
  return html`<li class="${row.level ? 'file-part file-part--inner' : 'file-part'}">
    <input
      type="checkbox"
      data-select="${index}"
      aria-label="${text(screen, t.select, { titulo: title })}"
    />
    <button
      type="button"
      class="file-part__show"
      data-show="${index}"
      ${index === screen.row ? html`aria-current="true"` : ''}
    >
      <span class="file-part__title">${title}</span>
      <span class="file-part__meta" data-part-meta>${rowMeta(screen, row)}</span>
      <span class="file-part__meta" data-selected-text hidden>${text(screen, t.selected)}</span>
    </button>
  </li>`;
}

/** O conteúdo do meio: a seção, a página ou o capítulo atual, ou as partes da página da lista. */
export function viewHtml(screen) {
  const { doc, format } = screen.opened;
  const paged = doc.kind === PART_KINDS.PAGE;
  const { parts, first } = screen.oneByOne
    ? { parts: [doc.parts[screen.current]], first: screen.current }
    : partsPage(doc, pageOf(screen.current));
  return html`<div
      class="${screen.showsPages ? 'file-view file-view--pages' : 'file-view'}"
      data-view
      role="region"
      aria-labelledby="fileContentTitle"
      tabindex="0"
    >
      ${
        screen.showsPages
          ? html`<div class="file-view__part" data-view-part="${first}" data-page-slot></div>`
          : parts.map((part, i) => viewPartHtml(screen, part, first + i, format))
      }
    </div>
    ${
      screen.oneByOne && doc.parts.length > 1
        ? pagerHtml(screen, {
            name: 'step',
            position: screen.current,
            total: doc.parts.length,
            previous: paged ? t.previousPdfPage : t.previousPart,
            next: paged ? t.nextPdfPage : t.nextPart,
            label: paged ? t.page : t.part,
          })
        : ''
    }`;
}

function viewPartHtml(screen, part, index, format) {
  if (screen.pages) {
    return html`<div class="file-view__part file-view__part--prose" data-view-part="${index}">
      ${part.text || html`<p class="file-view__note">${text(screen, t.noText)}</p>`}
    </div>`;
  }
  if (format === 'md') {
    return html`<div class="file-view__part file-view__part--markdown" data-view-part="${index}">
      ${markdownHtml(parseMarkdown(part.text), { tituloBase: 3 })}
    </div>`;
  }
  // O tempo sai pelo CSS (`data-time`): não entra na seleção livre. A lista já o diz por texto.
  const time = part.from === undefined ? '' : html`data-time="${formatTime(part.from)}"`;
  return html`<div class="file-view__part" data-view-part="${index}" ${time}>${part.text}</div>`;
}

export function countText(screen) {
  const { free, selected, selectedWords } = screen;
  return selectionText(
    {
      free: Boolean(free),
      selected: selected.size,
      words: free ? countWords(free) : selectedWords,
      kind: screen.opened.doc.kind,
    },
    screen.language
  );
}
