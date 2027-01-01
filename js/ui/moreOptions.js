/**
 * "Mais opções" dos diálogos do Caderno e do conteúdo (Prompt 6, Decisão 124c): o essencial fica à
 * vista, e o resto vai para uma parte recolhida que diz o que guarda, com os valores atuais. Ela abre
 * sozinha quando há um erro num campo dela.
 */

import { DEFAULT_UI_LANGUAGE } from '../config.js';
import { html } from '../core/dom.js';
import { translate } from '../services/i18n.js';
import { settings } from '../services/settings.js';

/** Textos fixos (traduzidos pelo catálogo, nos 8 idiomas). */
export const MORE_OPTIONS_TEXTS = Object.freeze({
  titulo: 'Mais opções',
  criador: 'criador',
  modoRevisao: 'modo de revisão',
  variante: 'variante',
  tipo: 'tipo',
  campos: 'campos do conteúdo',
  etiquetas: 'etiquetas',
});

const TAG_FIELD = '[data-new-tag]';
const LESSON_FIELD = '[data-lesson-field]';
/** Motivo da recusa (`NotebookError`) → os campos das opções de que ela fala. */
const ERROR_FIELDS = Object.freeze({
  etiqueta: TAG_FIELD,
  etiquetaRepetida: TAG_FIELD,
  muitasEtiquetas: TAG_FIELD,
  modoRevisao: '#notebookReviewDays',
  ano: LESSON_FIELD,
  data: LESSON_FIELD,
  campo: LESSON_FIELD,
});

const uiLanguage = () => settings.get('idiomaInterface') || DEFAULT_UI_LANGUAGE;

/**
 * "Criador, modo de revisão (Escada) e etiquetas", no idioma da interface.
 * @param {{rotulo: string, valor?: string}[]} parts o que há nas opções, com o valor atual já traduzido
 */
export function moreOptionsSummary(parts, language = uiLanguage()) {
  const names = parts.map(({ rotulo: label, valor: value }) => {
    const name = translate(label, language);
    return value ? `${name} (${value})` : name;
  });
  const text = new Intl.ListFormat(language, { type: 'conjunction' }).format(names);
  return text.charAt(0).toLocaleUpperCase(language) + text.slice(1);
}

/** A parte recolhida; `bindMoreOptions` escreve o resumo. O fim do estudo usa outro título. */
export function moreOptionsHtml(body, title = MORE_OPTIONS_TEXTS.titulo) {
  return html`<details class="more-options more-options--dialog" data-more-options>
    <summary class="more-options__title">
      <span>${title}</span>
      <span class="more-options__summary" data-more-summary data-i18n-ignore></span>
    </summary>
    ${body}
  </details>`;
}

/**
 * Liga o resumo, que acompanha os campos, e a abertura no erro.
 * @param {HTMLElement} dialog o diálogo ou o cartão que contém a parte recolhida
 * @param {(language: string) => {rotulo: string, valor?: string}[]} parts
 * @returns {{refresh: (language?: string) => void, reveal: (error: Error) => void}} `refresh` reescreve o resumo;
 *   `reveal`, numa recusa: se o erro é de um campo das opções, abre a parte e leva o foco até ele
 */
export function bindMoreOptions(dialog, parts) {
  const details = dialog.querySelector('[data-more-options]');
  const summary = details.querySelector('[data-more-summary]');
  const refresh = (language = uiLanguage()) => {
    const text = moreOptionsSummary(parts(language), language);
    // O toque no resumo tira o foco de um campo, e o `change` dele chega antes do clique: trocar o
    // texto sob o ponteiro sem necessidade faz o WebKit descartar o clique.
    if (summary.textContent !== text) summary.textContent = text;
  };
  // Os campos são redesenhados pelos próprios eventos, que chegam ao diálogo depois.
  for (const event of ['input', 'change', 'click', 'keydown']) {
    dialog.addEventListener(event, () => refresh());
  }
  refresh();
  return {
    refresh,
    reveal(error) {
      const selector = ERROR_FIELDS[error.motivo];
      if (!selector) return;
      const fields = [...details.querySelectorAll(selector)];
      const field = fields.find((input) => !input.validity.valid) ?? fields[0];
      if (!field) return;
      details.open = true;
      field.focus();
    },
  };
}
