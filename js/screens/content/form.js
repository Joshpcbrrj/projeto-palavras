/**
 * Formulário e prévia do editor geral (Prompt 3, 1/2; demo aprovada em
 * `prompts/planejamento/saidas/telas/editor-geral-demo.png`): a barra com as ações, o tipo, o
 * idioma, o título, os campos do tipo, o corpo e "Como aparece no livro". Só monta o HTML: a
 * lógica fica em `js/study/content-editor.js`.
 *
 * Os textos da interface vão em português, e o tradutor da página os troca; o que a pessoa
 * escreve vai com `data-i18n-ignore`.
 */

import {
  FIELD_FORMATS,
  LANGUAGES,
  LESSON_FIELDS,
  LESSON_TYPES,
  LESSON_TYPE_CATALOG,
} from '../../config.js';
import { html } from '../../core/dom.js';
import { ROUTES } from '../../core/nav.js';
import { markdownHtml } from '../../core/markdown.js';
import {
  CONTENT_EDITOR_TEXTS,
  SAVE_FORMATS,
  TITLE_LINE,
  contentPreview,
  editorTypes,
  isLanguageContent,
} from '../../study/content-editor.js';
import { MAX_FIELD_LENGTH, TYPE_LABEL, YEAR_LIMITS } from '../../study/notebook-types.js';
import { MAX_TITLE } from '../../study/notebook-manage.js';
import { contentNoteSection } from '../../study/notebook-content.js';
import { hasTranslations } from '../../study/passage-translations.js';
import { languageSelect } from '../../ui/components.js';
import { contentNoteFieldHtml } from '../../ui/noteToolbar.js';
import { saveStatusHtml } from '../../ui/saveStatus.js';

/** Os nomes vão em português na página; o tradutor os troca pelo idioma da interface. */
const SOURCE_LANGUAGE = 'pt-BR';

/** Um campo do tipo: texto curto, ano ou data (o seletor de data do navegador). */
function fieldHtml(key, value) {
  const field = LESSON_FIELDS[key];
  const id = `contentField-${key}`;
  const label = html`<label class="field__label" for="${id}">${field.nome}</label>`;
  if (field.formato === FIELD_FORMATS.DATE) {
    return html`<div class="field">
      ${label}
      <input
        class="input"
        type="date"
        id="${id}"
        data-content-field="${key}"
        value="${value ?? ''}"
        aria-describedby="${id}-help"
      />
      <span class="field__help" id="${id}-help">${CONTENT_EDITOR_TEXTS.ajudaData}</span>
    </div>`;
  }
  if (field.formato === FIELD_FORMATS.YEAR) {
    return html`<div class="field">
      ${label}
      <input
        class="input"
        type="number"
        inputmode="numeric"
        id="${id}"
        min="${YEAR_LIMITS.min}"
        max="${YEAR_LIMITS.max}"
        data-content-field="${key}"
        value="${value ?? ''}"
      />
    </div>`;
  }
  return html`<div class="field">
    ${label}
    <input
      class="input"
      id="${id}"
      maxlength="${MAX_FIELD_LENGTH}"
      data-content-field="${key}"
      data-i18n-ignore
      value="${value ?? ''}"
    />
  </div>`;
}

/** Os campos do tipo atual, na ordem do catálogo (sem campos, nada). */
export function fieldsHtml(content) {
  const keys = LESSON_TYPE_CATALOG[content.tipo].campos;
  return keys.map((key) => fieldHtml(key, content.campos[key]));
}

/** Fora de um Caderno, um link da Nota não leva a nada: fica o texto, como no arquivo avulso. */
const NO_NOTEBOOK = Object.freeze({ sessoes: Object.freeze([]) });

/** A Nota na prévia: o mesmo Markdown do PDF e do EPUB, sob o título "Nota"; vazia, nada. */
function previewNoteHtml(markdown, notebook) {
  const note = contentNoteSection(notebook, markdown, SOURCE_LANGUAGE);
  if (!note) return '';
  const body = markdownHtml(note.blocos, {
    tituloBase: 4,
    link: (span, inner) =>
      span.link.rotulo
        ? html`<span class="content-book__link" title="${span.link.rotulo}">${inner}</span>`
        : inner,
  });
  return html`<section class="content-book__note" data-preview-note>
    <h3 class="content-book__note-title">${note.titulo}</h3>
    <div data-i18n-ignore>${body}</div>
  </section>`;
}

/**
 * "Como aparece no livro": "Título: …", "Tipo: …", os campos, o corpo e a Nota.
 * @param {object} content
 * @param {object} [notebook] o Caderno do conteúdo, para os links da Nota
 */
export function previewHtml(content, notebook = NO_NOTEBOOK) {
  const preview = contentPreview(content, SOURCE_LANGUAGE);
  return html`<p class="content-book__line">
      <strong><span>${TITLE_LINE}</span>:</strong> <span data-i18n-ignore>${preview.titulo}</span>
    </p>
    <p class="content-book__line"><strong><span>${TYPE_LABEL}</span>:</strong> <span>${preview.tipo}</span></p>
    ${preview.campos.map(
      ([label, value]) =>
        html`<p class="content-book__line">
          <strong><span>${label}</span>:</strong> <span data-i18n-ignore>${value}</span>
        </p>`
    )}
    <hr class="content-book__rule" />
    ${
      preview.trechos.length
        ? preview.trechos.map(
            ([passage, translation]) =>
              html`<p class="content-book__line" data-i18n-ignore data-preview-passage>
                <span>${passage}</span><br /><em>${translation}</em>
              </p>`
          )
        : html`<p class="content-book__body" data-i18n-ignore>${preview.texto}</p>`
    }
    ${previewNoteHtml(preview.notaConteudo, notebook)}`;
}

/** O nome do tipo no título da barra ("Novo conteúdo · Diário"). */
export const typeTitleHtml = (type) => html`<span>${LESSON_TYPE_CATALOG[type].nome}</span>`;

/** Rótulos dos formatos do "Salvar avulso" (siglas, iguais em todos os idiomas). */
const FORMAT_LABELS = Object.freeze({
  [SAVE_FORMATS.SHN]: '.shn',
  [SAVE_FORMATS.JSON]: 'JSON',
  [SAVE_FORMATS.PDF]: 'PDF',
  [SAVE_FORMATS.EPUB]: 'EPUB',
});

/** "Salvar avulso ▾" e os formatos (como o menu do cartão Ler). */
function saveMenuHtml() {
  const t = CONTENT_EDITOR_TEXTS;
  return html`<div class="content-save">
    <button
      type="button"
      class="btn btn--secondary"
      data-content-save-toggle
      aria-expanded="false"
      aria-controls="contentSaveFormats"
    >
      ${t.salvarAvulso} <span aria-hidden="true">▾</span>
    </button>
    <div class="content-save__formats" id="contentSaveFormats" role="group" aria-label="${t.formatos}" hidden>
      ${Object.values(SAVE_FORMATS).map(
        (format) =>
          html`<button type="button" class="btn btn--ghost btn--small" data-content-save="${format}">
            ${FORMAT_LABELS[format]}
          </button>`
      )}
    </div>
  </div>`;
}

/**
 * O tipo: no editor geral, a escolha entre os tipos; no Idiomas, só o tipo do arquivo (D8); ao
 * editar um conteúdo do Caderno, os tipos de `editTypes` (com o Texto, D5 da parte 1c).
 */
function typeSelectHtml(content, locked, types = editorTypes()) {
  if (locked) types = [content.tipo];
  return html`<select class="input" id="contentType" data-content-type ${locked ? html`disabled` : ''}>
    ${types.map(
      (type) =>
        html`<option value="${type}" ${type === content.tipo ? html`selected` : ''}>
          ${LESSON_TYPE_CATALOG[type].nome}
        </option>`
    )}
  </select>`;
}

/**
 * "Estudar agora": os de Idiomas e o "Texto com tradução" que não veio de um Caderno: o do Caderno entra
 * nele, com as etiquetas, e se estuda no card.
 */
export const studyButtonHtml = (content, { inNotebook }) =>
  isLanguageContent(content) || (content.tipo === LESSON_TYPES.TRANSLATED && !inNotebook)
    ? html`<button type="button" class="btn btn--secondary" data-content-study>
        ${CONTENT_EDITOR_TEXTS.estudar}
      </button>`
    : '';

/** A parte da tradução: o idioma dela (só no "Texto com tradução") e os trechos. */
export function translationAreaHtml(content) {
  if (!hasTranslations(content)) return '';
  return html`${
    content.tipo === LESSON_TYPES.TRANSLATED
      ? languageSelect({
          id: 'contentTargetLanguage',
          value: content.idiomaDestino,
          label: 'Idioma da tradução',
        })
      : ''
  }
    <div class="content-translations" data-content-translations></div>`;
}

/** O título da barra: o conteúdo novo, o salvo ou, ao editar, a lição e o Caderno. */
function barTitleHtml(content, edit) {
  const t = CONTENT_EDITOR_TEXTS;
  if (edit) {
    return html`<span>${t.editarConteudo}</span> ·
      <span>${t.licao.replace('{n}', String(edit.numero))}</span> ·
      <span data-i18n-ignore>${edit.caderno}</span>`;
  }
  return html`<span>${content.pacote ? t.salvo : t.novo}</span> ·
    <span data-content-type-title>${typeTitleHtml(content.tipo)}</span>`;
}

/**
 * A tela inteira do editor.
 * @param {object} content o conteúdo (`newContent`, `contentFromPackage` ou `contentFromLesson`)
 * @param {object} [view] `edit`: a lição editada (`numero`, o título do `caderno` e o próprio Caderno, `notebook`); `fromNotebook`:
 *   o editor veio de um Caderno (o "Novo conteúdo" ou a edição: a volta leva ao card e as etiquetas
 *   aparecem, D4); `fromLanguages`: veio do cartão de Idiomas, e a volta leva a ela; `types`: os tipos do seletor
 */
export function editorHtml(
  content,
  { edit, fromNotebook = Boolean(edit), fromLanguages = false, types } = {}
) {
  const t = CONTENT_EDITOR_TEXTS;
  const locked = isLanguageContent(content);
  return html`<section class="screen screen--content" data-content-view="edit">
    <div class="content-bar">
      <p class="back-link content-bar__back">
        ${
          fromNotebook
            ? html`<a href="#/revisar?area=cadernos"><span aria-hidden="true">←</span> ${t.caderno}</a>`
            : fromLanguages
              ? html`<a href="#/${ROUTES.LANGUAGES}"><span aria-hidden="true">←</span> ${t.idiomas}</a>`
              : html`<a href="#/"><span aria-hidden="true">←</span> ${t.inicio}</a>`
        }
      </p>
      <h1 class="content-bar__title">${barTitleHtml(content, edit)}</h1>
      <div class="content-bar__actions">
        ${saveMenuHtml()}
        <span class="content-bar__study" data-content-study-slot>${studyButtonHtml(content, { inNotebook: fromNotebook })}</span>
        ${
          edit
            ? html`<button type="button" class="btn btn--primary" data-content-save-notebook>
                ${t.salvarNoCaderno}
              </button>`
            : html`<button type="button" class="btn btn--primary" data-content-add>${t.adicionar}</button>`
        }
      </div>
    </div>
    <div class="content-bar__status">${saveStatusHtml()}</div>
    <div class="content-views" role="group" aria-label="${t.vistas}">
      <button type="button" class="btn btn--secondary btn--small" data-content-view-button="edit" aria-pressed="true">
        ${t.editar}
      </button>
      <button type="button" class="btn btn--secondary btn--small" data-content-view-button="preview" aria-pressed="false">
        ${t.verNoLivro}
      </button>
    </div>
    <div class="content-editor">
      <form class="content-editor__form" data-content-form novalidate>
        <div class="content-editor__row">
          <div class="field">
            <label class="field__label" for="contentType">${t.tipo}</label>
            ${typeSelectHtml(content, locked, types)}
          </div>
          <div class="field">
            <label class="field__label" for="contentLanguage">${t.idioma}</label>
            <select class="input" id="contentLanguage" data-content-language ${locked ? html`disabled` : ''}>
              ${Object.keys(LANGUAGES).map(
                (code) =>
                  html`<option value="${code}" ${code === content.idioma ? html`selected` : ''}>
                    ${LANGUAGES[code].flag} ${LANGUAGES[code].nome}
                  </option>`
              )}
            </select>
          </div>
        </div>
        <div class="field">
          <label class="field__label" for="contentTitle">${t.titulo}</label>
          <input
            class="input"
            id="contentTitle"
            maxlength="${MAX_TITLE}"
            data-content-title
            data-i18n-ignore
            value="${content.titulo}"
          />
        </div>
        <div class="content-editor__fields" data-content-fields>${fieldsHtml(content)}</div>
        <div class="field">
          <label class="field__label" for="contentText">${t.conteudo}</label>
          <textarea
            class="input textarea content-editor__text"
            id="contentText"
            rows="12"
            data-content-text
            data-i18n-ignore
            aria-describedby="contentTextHelp"
            ${locked ? html`readonly` : ''}
          >
${content.texto}</textarea
          >
          <span class="field__help" id="contentTextHelp">${locked ? t.somenteLeitura : t.ajudaTexto}</span>
        </div>
        <div data-content-translation-area>${translationAreaHtml(content)}</div>
        ${contentNoteFieldHtml(content.notaConteudo)}
        ${
          fromNotebook
            ? html`<div class="field content-tags">
                <div data-content-tags></div>
                <span class="field__help">${t.etiquetasAjuda}</span>
              </div>`
            : ''
        }
        ${edit ? html`<p class="field__help">${t.editarNaoRevisa}</p>` : ''}
        <p class="notebook-notice" data-content-status data-i18n-ignore role="alert"></p>
      </form>
      <aside class="content-book" aria-labelledby="contentBookTitle">
        <h2 class="content-book__title" id="contentBookTitle">${t.previa}</h2>
        <div class="content-book__page" data-content-preview>${previewHtml(content, edit?.notebook)}</div>
      </aside>
    </div>
  </section>`;
}
