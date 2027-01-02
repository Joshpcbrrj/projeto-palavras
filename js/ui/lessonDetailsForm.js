/**
 * Tipo do Caderno, modo de revisão e o tipo, os campos e as etiquetas da lição nos diálogos
 * de criar Caderno, acrescentar e editar lição (etapa E03 2/2).
 *
 * Só monta e liga (Decisão 68d): as regras ficam em `js/study/lesson-details.js` (tipos
 * oferecidos, troca de tipo que guarda os campos, etiquetas) e em `js/study/notebook-types.js`.
 * O texto da interface é escrito em português e traduzido pelo catálogo; os nomes das
 * etiquetas e os valores dos campos são da pessoa e não são traduzidos.
 */

import {
  FIELD_FORMATS,
  LESSON_FIELDS,
  LESSON_TYPES,
  NOTEBOOK_TYPES,
  NOTEBOOK_TYPE_CATALOG,
  REVIEW_INTERVAL_DAYS,
  REVIEW_MODES,
} from '../config.js';
import { html, render } from '../core/dom.js';
import { translate } from '../services/i18n.js';
import { settings } from '../services/settings.js';
import { REVIEW_MODE_TEXTS, reviewModeText } from '../study/notebook-content.js';
import { chosenReviewMode } from '../study/manage-session.js';
import {
  addTag,
  lessonTypeOptions,
  mergeFieldValues,
  removeTag,
  tagSuggestions,
  typeFieldKeys,
} from '../study/lesson-details.js';
import {
  MAX_FIELD_LENGTH,
  MAX_TAG_LENGTH,
  TAGS_LABEL,
  YEAR_LIMITS,
  initialStudy,
  lessonTypeName,
  perLessonLanguage,
} from '../study/notebook-types.js';
import { otherLessonTypes } from '../study/notebook-type-change.js';
import { MORE_OPTIONS_TEXTS } from './moreOptions.js';
import { receivedTypesHtml } from './receivedTypes.js';
import { RESTRICTED_TYPE_TEXTS } from './restrictedType.js';

/** Textos fixos (traduzidos pelo catálogo, nos 8 idiomas). */
export const LESSON_DETAILS_TEXTS = Object.freeze({
  tipoCaderno: 'Tipo do Caderno',
  modoRevisao: 'Modo de revisão',
  intervalo: 'Intervalo fixo',
  dias: 'Dias entre as revisões',
  languageDefault:
    'Neste tipo, cada conteúdo tem o próprio idioma: o idioma do Caderno é só o padrão dos conteúdos novos.',
  outOfStudy:
    'Neste tipo, os conteúdos nascem fora do estudo. Para revisar um conteúdo, marque "Estudar este conteúdo" no Gerenciar Caderno.',
  licao: 'Dados do conteúdo',
  tipoLicao: 'Tipo do conteúdo',
  campos: 'Campos do conteúdo',
  novaEtiqueta: 'Nova etiqueta',
  acrescentarEtiqueta: 'Acrescentar etiqueta',
  tirarEtiqueta: 'Tirar a etiqueta',
  semEtiquetas: 'Nenhuma etiqueta.',
  sugestoes: 'Etiquetas já usadas neste Caderno',
  camposGuardados: 'Trocar o tipo guarda no arquivo os campos que o tipo novo não usa.',
  detailsHelp: 'Mudar o tipo, os campos ou as etiquetas não conta como dia de estudo.',
});

const uiLanguage = () => settings.get('idiomaInterface');

/** Tipos de Caderno da escolha: os do catálogo (a discografia é reservada e fica fora). */
const NOTEBOOK_TYPE_CHOICES = Object.freeze(Object.keys(NOTEBOOK_TYPE_CATALOG));

/**
 * Tipo do Caderno, no diálogo "Criar Caderno". Sem `tipo`, Idiomas; os atalhos da tela inicial
 * (E13) abrem com o tipo do atalho já escolhido.
 * @param {{tipo?: string}} [options]
 */
export function notebookTypeFieldHtml({ tipo: chosen = NOTEBOOK_TYPES.LANGUAGES } = {}) {
  return html`<label class="field">
    <span class="field__label">${LESSON_DETAILS_TEXTS.tipoCaderno}</span>
    <select class="input" id="notebookType">
      ${NOTEBOOK_TYPE_CHOICES.map(
        (type) =>
          html`<option value="${type}" ${type === chosen ? html`selected` : ''}>
            ${NOTEBOOK_TYPE_CATALOG[type].nome}
          </option>`
      )}
    </select>
  </label>`;
}

/** Os avisos do tipo escolhido: o idioma por conteúdo e os conteúdos fora do estudo. */
export function notebookTypeNoticesHtml() {
  const t = LESSON_DETAILS_TEXTS;
  return html`<div data-received-types-host></div>
    <p class="field__help" data-type-language hidden>${t.languageDefault}</p>
    <p class="field__help" data-type-study hidden>${t.outOfStudy}</p>`;
}

/** Modo de revisão do Caderno, em "Mais opções". */
export function reviewModeFieldsHtml() {
  const t = LESSON_DETAILS_TEXTS;
  const { min, max } = REVIEW_INTERVAL_DAYS;
  return html`
    <label class="field">
        <span class="field__label">${t.modoRevisao}</span>
        <select class="input" id="notebookReviewMode">
          <option value="${REVIEW_MODES.LADDER}" selected>
            ${REVIEW_MODE_TEXTS[REVIEW_MODES.LADDER]}
          </option>
          <option value="${REVIEW_MODES.INTERVAL}">${t.intervalo}</option>
          <option value="${REVIEW_MODES.NONE}">${REVIEW_MODE_TEXTS[REVIEW_MODES.NONE]}</option>
        </select>
      </label>
      <label class="field" data-review-days hidden>
        <span class="field__label">${t.dias}</span>
        <input
          class="input"
          type="number"
          id="notebookReviewDays"
          min="${min}"
          max="${max}"
          value="7"
        />
      </label>`;
}

/** O tipo, o modo de revisão e os avisos juntos: o Caderno novo do "Adicionar ao caderno". */
export function notebookOptionsHtml(options) {
  return html`<div class="manage__mode" data-notebook-options>
      ${notebookTypeFieldHtml(options)} ${reviewModeFieldsHtml()}
    </div>
    ${notebookTypeNoticesHtml()}`;
}

/** O criador e o modo de revisão escolhidos, para o resumo de "Mais opções". */
export function notebookOptionsSummary(dialog) {
  const { revisao } = readNotebookOptions(dialog);
  return [
    {
      rotulo: MORE_OPTIONS_TEXTS.criador,
      valor: dialog.querySelector('#notebookCreator').value.trim(),
    },
    { rotulo: MORE_OPTIONS_TEXTS.modoRevisao, valor: reviewModeText({ revisao }, uiLanguage()) },
  ];
}

/** Tipo e modo escolhidos no diálogo "Criar Caderno". */
export function readNotebookOptions(dialog) {
  const mode = dialog.querySelector('#notebookReviewMode').value;
  return {
    tipo: dialog.querySelector('#notebookType').value,
    revisao: chosenReviewMode(mode, dialog.querySelector('#notebookReviewDays').value),
  };
}

/**
 * Liga as opções do Caderno: o campo dos dias só no intervalo, os avisos do tipo (idioma por
 * lição, lições fora do estudo) e `onType` a cada troca do tipo.
 */
export function bindNotebookOptions(dialog, onType) {
  const type = dialog.querySelector('#notebookType');
  const mode = dialog.querySelector('#notebookReviewMode');
  const sync = () => {
    dialog.querySelector('[data-review-days]').hidden = mode.value !== REVIEW_MODES.INTERVAL;
    dialog.querySelector('[data-type-language]').hidden = !perLessonLanguage({ tipo: type.value });
    dialog.querySelector('[data-type-study]').hidden = initialStudy(type.value);
    render(
      dialog.querySelector('[data-received-types-host]'),
      receivedTypesHtml({ tipo: type.value })
    );
  };
  mode.addEventListener('change', sync);
  type.addEventListener('change', () => {
    sync();
    onType(type.value);
  });
  sync();
}

/** Um campo do tipo: texto curto, ano ou data. */
function fieldHtml(key, value) {
  const field = LESSON_FIELDS[key];
  const year = field.formato === FIELD_FORMATS.YEAR;
  if (field.formato === FIELD_FORMATS.DATE) {
    return html`<label class="field">
      <span class="field__label">${field.nome}</span>
      <input class="input" type="date" data-lesson-field="${key}" value="${value ?? ''}" />
    </label>`;
  }
  return html`<label class="field">
    <span class="field__label">${field.nome}</span>
    ${
      year
        ? html`<input
            class="input"
            type="number"
            inputmode="numeric"
            min="${YEAR_LIMITS.min}"
            max="${YEAR_LIMITS.max}"
            data-lesson-field="${key}"
            value="${value ?? ''}"
          />`
        : html`<input
            class="input"
            maxlength="${MAX_FIELD_LENGTH}"
            data-lesson-field="${key}"
            data-i18n-ignore
            value="${value ?? ''}"
          />`
    }
  </label>`;
}

/** Etiquetas da lição, cada uma com o botão "Tirar", e as sugestões do Caderno. */
function tagsHtml(tags, suggestions) {
  const t = LESSON_DETAILS_TEXTS;
  const language = uiLanguage();
  return html`<ul class="lesson-tags" data-tag-list data-i18n-ignore>
      ${
        tags.length
          ? tags.map(
              (tag) => html`<li class="lesson-tags__tag">
                <span class="badge badge--neutral" data-tag>#${tag}</span>
                <button
                  type="button"
                  class="btn btn--ghost btn--small"
                  data-remove-tag="${tag}"
                  aria-label="${translate(t.tirarEtiqueta, language)} · ${tag}"
                >
                  <span aria-hidden="true">✕</span>
                </button>
              </li>`
            )
          : html`<li class="text-soft text-small">${translate(t.semEtiquetas, language)}</li>`
      }
    </ul>
    ${
      suggestions.length
        ? html`<div
            class="lesson-tags lesson-tags--suggestions"
            role="group"
            aria-label="${translate(t.sugestoes, language)}"
            data-i18n-ignore
          >
            <span class="text-soft text-small">${translate(t.sugestoes, language)}:</span>
            ${suggestions.map(
              (tag) => html`<button
                type="button"
                class="btn btn--secondary btn--small"
                data-suggest-tag="${tag}"
              >
                + #${tag}
              </button>`
            )}
          </div>`
        : ''
    }`;
}

/** As etiquetas, a etiqueta nova e o aviso da recusa (a seção "Dados do conteúdo" e o editor geral). */
function tagsBlockHtml({ etiquetas: tags, sugestoes: suggestions, rascunho: draft }) {
  const t = LESSON_DETAILS_TEXTS;
  return html`<div class="lesson-details__tags" role="group" aria-label="${TAGS_LABEL}">
    <p class="field__label">${TAGS_LABEL}</p>
    ${tagsHtml(tags, suggestions)}
    <div class="lesson-details__new-tag">
      <label class="field">
        <span class="field__label">${t.novaEtiqueta}</span>
        <input class="input" maxlength="${MAX_TAG_LENGTH}" data-new-tag data-i18n-ignore value="${draft}" />
      </label>
      <button type="button" class="btn btn--secondary btn--small" data-add-tag>
        ${t.acrescentarEtiqueta}
      </button>
    </div>
    <p class="notebook-notice" data-tags-status data-i18n-ignore role="alert"></p>
  </div>`;
}

/**
 * Tipos do seletor: os que o tipo do Caderno aceita e, na edição de uma lição de um arquivo
 * de outra versão, fora da regra (E11), o tipo atual dela, para ele aparecer e ficar. Os outros
 * tipos (E12) vêm à parte: escolher um deles pede "Tornar Misto" ao salvar.
 */
function typeChoices(notebookType, mode, original, only) {
  const allowed = (type) => !only || only.includes(type);
  const options = lessonTypeOptions(notebookType, mode).filter(allowed);
  const accepted = original && !options.includes(original) ? [...options, original] : options;
  return {
    accepted,
    others: otherLessonTypes(notebookType, mode).filter(
      (type) => allowed(type) && !accepted.includes(type)
    ),
  };
}

/** Uma opção do seletor do tipo da lição. */
const typeOptionHtml = (type, chosen) =>
  html`<option value="${type}" ${type === chosen ? html`selected` : ''}>
    ${lessonTypeName(type, 'pt-BR')}
  </option>`;

/** O seletor do tipo: só os compatíveis com o corpo, os sugeridos pelo tipo do Caderno primeiro. */
function typeFieldHtml(state, { notebookType, mode, original, only }) {
  const { accepted, others } = typeChoices(notebookType, mode, original, only);
  return html`<label class="field">
    <span class="field__label">${LESSON_DETAILS_TEXTS.tipoLicao}</span>
    <select class="input" data-lesson-type-select>
      ${accepted.map((type) => typeOptionHtml(type, state.tipo))}
      ${
        others.length
          ? html`<optgroup label="${RESTRICTED_TYPE_TEXTS.outrosTipos}" data-other-types>
              ${others.map((type) => typeOptionHtml(type, state.tipo))}
            </optgroup>`
          : ''
      }
    </select>
  </label>`;
}

/**
 * Os dados do conteúdo: o tipo (sem `typeHost`, que o desenha à parte), os campos do tipo e as
 * etiquetas. Com `plain` (em "Mais opções"), sem a moldura "Dados do conteúdo".
 */
function detailsHtml(state, context) {
  const t = LESSON_DETAILS_TEXTS;
  const { help, plain, typeHost } = context;
  const keys = typeFieldKeys(state.tipo);
  const stored = keys.length > 0 || Object.keys(state.campos).length > 0;
  const body = html`${typeHost ? '' : typeFieldHtml(state, context)}
    ${
      keys.length
        ? html`<div class="lesson-details__fields" role="group" aria-label="${t.campos}">
            ${keys.map((key) => fieldHtml(key, state.campos[key]))}
          </div>`
        : ''
    }
    ${!plain || stored ? html`<p class="field__help">${t.camposGuardados}</p>` : ''}
    ${tagsBlockHtml(state)}
    ${help ? html`<p class="field__help">${t.detailsHelp}</p>` : ''}`;
  if (plain) return html`<div data-lesson-details>${body}</div>`;
  return html`<fieldset class="lesson-details" data-lesson-details>
    <legend class="field__label">${t.licao}</legend>
    ${body}
  </fieldset>`;
}

/**
 * O tipo com que o material entra no Caderno: o "Texto com tradução" continua sendo ele (Decisão 125);
 * os outros começam pelo primeiro tipo aceito.
 */
export const materialLessonType = (material) =>
  material.tipoConteudo === LESSON_TYPES.TRANSLATED ? LESSON_TYPES.TRANSLATED : undefined;

/**
 * Liga a seção "Dados do conteúdo" num elemento do diálogo e devolve o controle dela.
 * @param {HTMLElement} host onde a seção é desenhada
 * @param {object} options
 * @param {string} [options.notebookType] tipo do Caderno (sem ele, Idiomas)
 * @param {string} options.mode modo do corpo da lição (`TYPES`)
 * @param {object} [options.details] tipo, campos e etiquetas atuais (a lição editada)
 * @param {object} [options.notebook] Caderno, para as sugestões de etiquetas
 * @param {boolean} [options.help] mostra "não conta como dia de estudo" (edição)
 * @param {string[]} [options.only] só estes tipos no seletor (o "Novo conteúdo" de Idiomas, parte
 *   1c do Prompt 3: os outros tipos vão ao editor geral)
 * @param {string} [options.tipo] o tipo já escolhido (o "Novo conteúdo" depois da escolha do tipo) ou o do
 *   material
 * @param {boolean} [options.plain] sem a moldura, dentro de "Mais opções"
 * @param {HTMLElement} [options.typeHost] onde desenhar o seletor do tipo, fora de "Mais opções"
 * @returns {{read: () => object, setNotebookType: (type: string) => void, summary: () => object[]}}
 * `summary` dá as partes do resumo de "Mais opções". `read` devolve `{tipo, campos, etiquetas}`, com a etiqueta digitada e ainda não
 * acrescentada (lança `NotebookError` se ela for recusada).
 */
export function lessonDetailsEditor(host, options) {
  const context = { ...options, original: options.details?.tipo };
  const { typeHost } = options;
  const suggestionsFor = (tags) => (context.notebook ? tagSuggestions(context.notebook, tags) : []);
  const state = {
    tipo:
      options.details?.tipo ??
      options.tipo ??
      typeChoices(options.notebookType, options.mode, undefined, options.only).accepted[0],
    campos: { ...(options.details?.campos ?? {}) },
    etiquetas: [...(options.details?.etiquetas ?? [])],
    rascunho: '',
  };
  state.sugestoes = suggestionsFor(state.etiquetas);

  const formValues = () =>
    Object.fromEntries(
      [...host.querySelectorAll('[data-lesson-field]')].map((input) => [
        input.dataset.lessonField,
        input.value,
      ])
    );
  /** Guarda o que está no formulário antes de redesenhar. */
  const keep = () => {
    state.campos = mergeFieldValues(state.campos, state.tipo, formValues()) ?? {};
    state.rascunho = host.querySelector('[data-new-tag]').value;
  };
  const draw = (focus) => {
    if (typeHost) render(typeHost, typeFieldHtml(state, context));
    render(host, detailsHtml(state, context));
    if (focus) (typeHost?.querySelector(focus) ?? host.querySelector(focus)).focus();
  };
  const showError = (error) => {
    host.querySelector('[data-tags-status]').textContent = translate(error.message, uiLanguage());
  };
  const changeTags = (change, focus) => {
    keep();
    try {
      state.etiquetas = change(state.etiquetas);
    } catch (error) {
      showError(error);
      return false;
    }
    state.sugestoes = suggestionsFor(state.etiquetas);
    draw(focus);
    return true;
  };
  const addDraft = () => {
    const input = host.querySelector('[data-new-tag]');
    const tag = input.value;
    // O rascunho sai do campo; recusada, a etiqueta volta para a pessoa corrigir.
    input.value = '';
    if (!changeTags((tags) => addTag(tags, tag), '[data-new-tag]')) input.value = tag;
  };

  (typeHost ?? host).addEventListener('change', (e) => {
    if (!e.target.matches('[data-lesson-type-select]')) return;
    // Os campos do tipo anterior ficam guardados (Decisão 55d) e voltam se o tipo voltar.
    keep();
    state.tipo = e.target.value;
    draw('[data-lesson-type-select]');
  });
  host.addEventListener('click', (e) => {
    const remove = e.target.closest('[data-remove-tag]');
    if (remove) {
      changeTags((tags) => removeTag(tags, remove.dataset.removeTag), '[data-new-tag]');
      return;
    }
    const suggestion = e.target.closest('[data-suggest-tag]');
    if (suggestion) {
      changeTags((tags) => addTag(tags, suggestion.dataset.suggestTag), '[data-new-tag]');
      return;
    }
    if (e.target.closest('[data-add-tag]')) addDraft();
  });
  host.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || !e.target.matches('[data-new-tag]')) return;
    e.preventDefault();
    addDraft();
  });
  draw();

  return {
    read() {
      keep();
      const draft = state.rascunho.trim();
      const tags = draft ? addTag(state.etiquetas, draft) : state.etiquetas;
      return {
        tipo: state.tipo,
        campos: Object.keys(state.campos).length ? { ...state.campos } : undefined,
        etiquetas: tags,
      };
    },
    summary() {
      const t = MORE_OPTIONS_TEXTS;
      const filled = Object.values(formValues()).filter((value) => value.trim()).length;
      return [
        ...(typeHost ? [] : [{ rotulo: t.tipo, valor: lessonTypeName(state.tipo, uiLanguage()) }]),
        ...(typeFieldKeys(state.tipo).length
          ? [{ rotulo: t.campos, valor: filled ? String(filled) : '' }]
          : []),
        { rotulo: t.etiquetas, valor: state.etiquetas.map((tag) => `#${tag}`).join(', ') },
      ];
    },
    setNotebookType(type) {
      keep();
      context.notebookType = type;
      const { accepted } = typeChoices(type, context.mode, undefined, context.only);
      state.tipo = accepted.includes(options.tipo) ? options.tipo : accepted[0];
      draw();
    },
  };
}

/**
 * O campo de etiquetas sozinho (o editor geral, quando vem de um Caderno; parte 1c do Prompt 3,
 * D4): as etiquetas, as sugestões do Caderno e a etiqueta nova, com as mesmas regras da seção
 * "Dados do conteúdo".
 * @param {HTMLElement} host
 * @param {{etiquetas?: string[], notebook?: object, onChange?: (tags: string[]) => void}} [options]
 * @returns {{hasDraft: () => boolean, read: () => string[]}} `read` devolve as etiquetas, com a digitada e ainda não
 *   acrescentada (lança `NotebookError` se ela for recusada)
 */
export function tagsEditor(host, { etiquetas: tags = [], notebook, onChange = () => {} } = {}) {
  const state = { etiquetas: [...tags], rascunho: '', sugestoes: [] };
  const draw = (focus) => {
    state.sugestoes = notebook ? tagSuggestions(notebook, state.etiquetas) : [];
    render(host, tagsBlockHtml(state));
    if (focus) host.querySelector(focus).focus();
  };
  const change = (update) => {
    state.rascunho = host.querySelector('[data-new-tag]').value;
    try {
      state.etiquetas = update(state.etiquetas);
    } catch (error) {
      host.querySelector('[data-tags-status]').textContent = translate(error.message, uiLanguage());
      return false;
    }
    draw('[data-new-tag]');
    onChange([...state.etiquetas]);
    return true;
  };
  const addDraft = () => {
    const input = host.querySelector('[data-new-tag]');
    const tag = input.value;
    input.value = '';
    if (!change((current) => addTag(current, tag))) input.value = tag;
  };
  host.addEventListener('click', (e) => {
    const remove = e.target.closest('[data-remove-tag]');
    const suggestion = e.target.closest('[data-suggest-tag]');
    if (remove) change((current) => removeTag(current, remove.dataset.removeTag));
    else if (suggestion) change((current) => addTag(current, suggestion.dataset.suggestTag));
    else if (e.target.closest('[data-add-tag]')) addDraft();
  });
  host.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || !e.target.matches('[data-new-tag]')) return;
    e.preventDefault();
    addDraft();
  });
  draw();
  return {
    hasDraft: () => Boolean(host.querySelector('[data-new-tag]').value.trim()),
    read() {
      const draft = host.querySelector('[data-new-tag]').value.trim();
      return draft ? addTag(state.etiquetas, draft) : [...state.etiquetas];
    },
  };
}
