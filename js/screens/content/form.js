/**
 * Formulário e prévia do editor geral (Prompt 3, 1/2; demo aprovada em
 * `prompts/planejamento/saidas/telas/editor-geral-demo.png`): a barra com as ações, o tipo, o
 * idioma, o título, os campos do tipo, o corpo e "Como aparece no livro". Só monta o HTML: a
 * lógica fica em `js/study/content-editor.js`.
 *
 * Os textos da interface vão em português, e o tradutor da página os troca; o que a pessoa
 * escreve vai com `data-i18n-ignore`.
 */

import { FIELD_FORMATS, LANGUAGES, LESSON_FIELDS, LESSON_TYPE_CATALOG } from '../../config.js';
import { html } from '../../core/dom.js';
import {
  CONTENT_EDITOR_TEXTS,
  TITLE_LINE,
  contentPreview,
  editorTypes,
} from '../../study/content-editor.js';
import { MAX_FIELD_LENGTH, TYPE_LABEL, YEAR_LIMITS } from '../../study/notebook-types.js';
import { MAX_TITLE } from '../../study/notebook-manage.js';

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

/** "Como aparece no livro": "Título: …", "Tipo: …", os campos e o corpo. */
export function previewHtml(content) {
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
    <p class="content-book__body" data-i18n-ignore>${preview.texto}</p>`;
}

/** O nome do tipo no título da barra ("Novo conteúdo · Diário"). */
export const typeTitleHtml = (type) => html`<span>${LESSON_TYPE_CATALOG[type].nome}</span>`;

/**
 * A tela inteira do editor.
 * @param {object} content o conteúdo (`newContent`)
 */
export function editorHtml(content) {
  const t = CONTENT_EDITOR_TEXTS;
  return html`<section class="screen screen--content" data-content-view="edit">
    <div class="content-bar">
      <p class="back-link content-bar__back">
        <a href="#/"><span aria-hidden="true">←</span> ${t.inicio}</a>
      </p>
      <h1 class="content-bar__title">
        <span>${t.novo}</span> ·
        <span data-content-type-title>${typeTitleHtml(content.tipo)}</span>
      </h1>
      <div class="content-bar__actions">
        <button type="button" class="btn btn--primary" data-content-add>${t.adicionar}</button>
      </div>
    </div>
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
            <select class="input" id="contentType" data-content-type>
              ${editorTypes().map(
                (type) =>
                  html`<option value="${type}" ${type === content.tipo ? html`selected` : ''}>
                    ${LESSON_TYPE_CATALOG[type].nome}
                  </option>`
              )}
            </select>
          </div>
          <div class="field">
            <label class="field__label" for="contentLanguage">${t.idioma}</label>
            <select class="input" id="contentLanguage" data-content-language>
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
          >
${content.texto}</textarea
          >
          <span class="field__help" id="contentTextHelp">${t.ajudaTexto}</span>
        </div>
        <p class="notebook-notice" data-content-status data-i18n-ignore role="alert"></p>
      </form>
      <aside class="content-book" aria-labelledby="contentBookTitle">
        <h2 class="content-book__title" id="contentBookTitle">${t.previa}</h2>
        <div class="content-book__page" data-content-preview>${previewHtml(content)}</div>
      </aside>
    </div>
  </section>`;
}
