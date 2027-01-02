/**
 * Os trechos de um texto com a tradução de cada um, no editor geral e no "Criar Caderno"
 * (Decisões 85 e 125). Só monta, lê e marca os campos: as regras ficam em
 * `js/study/passage-translations.js`.
 */

import { html, render } from '../core/dom.js';
import { LESSON_TYPES } from '../config.js';
import {
  alignedTranslations,
  carriedTranslations,
  missingIn,
  translationRows,
} from '../study/passage-translations.js';

/** Textos dos trechos (traduzidos pelo catálogo, nos 8 idiomas). */
export const PASSAGE_TEXTS = Object.freeze({
  titulo: 'Tradução de cada trecho',
  contagem: 'Tradução de cada trecho · {atual} de {total}',
  traducao: 'Tradução',
  marcado: 'Revisar',
  ajudaEdicao:
    'O trecho que não mudou fica com a tradução e a marcação "Revisar", mesmo em outro lugar. O trecho novo ou alterado pede a tradução.',
  ajuda:
    'Mudar um trecho mantém a tradução dos outros. Dá para salvar antes do fim: o trecho sem tradução aparece com "…" até você completar.',
  vazio: 'Escreva o texto, e cada trecho aparece aqui com o campo da tradução.',
});

const countText = (rows) =>
  PASSAGE_TEXTS.contagem
    .replace('{atual}', String(rows.length - missingIn(rows)))
    .replace('{total}', String(rows.length));

/**
 * Os trechos do corpo com a tradução de cada um. No conteúdo do Caderno com tradução alinhada (D2
 * da parte 1c), o trecho novo ou alterado leva a marca; no "Texto com tradução" (`guided`), o
 * trecho ainda sem tradução.
 * @param {{trecho: string, chave: string, traducao: string, marcado: boolean, novo: boolean}[]} rows
 * @param {{guided?: boolean}} [options]
 */
export function translationsHtml(rows, { guided = false } = {}) {
  const t = PASSAGE_TEXTS;
  if (guided && !rows.length) {
    return html`<p class="field__label">${t.titulo}</p>
      <p class="field__help">${t.vazio}</p>`;
  }
  const pending = (row) => (guided ? !row.traducao.trim() : row.novo);
  return html`<p class="field__label" id="contentTranslationsTitle" data-translation-count>${guided ? countText(rows) : t.titulo}</p>
    <p class="field__help">${guided ? t.ajuda : t.ajudaEdicao}</p>
    <span class="sr-only" id="contentTranslationLabel">${t.traducao}</span>
    <ol class="content-passages" aria-labelledby="contentTranslationsTitle">
      ${rows.map(
        (row, index) => html`<li
          class="content-passage${pending(row) ? ' content-passage--new' : ''}"
          data-content-passage="${index}"
        >
          <p class="content-passage__text">
            <span data-i18n-ignore id="contentPassage-${index}">${row.trecho}</span>
            ${row.marcado ? html`<span class="content-passage__mark" data-passage-marked>● <span>${t.marcado}</span></span>` : ''}
          </p>
          <input
            class="input"
            maxlength="1000"
            data-content-translation="${row.chave}"
            data-i18n-ignore
            aria-labelledby="contentTranslationLabel contentPassage-${index}"
            placeholder="${t.traducao}"
            value="${row.traducao}"
          />
        </li>`
      )}
    </ol>`;
}

/** As traduções escritas nos campos, pela chave do trecho. */
export const readTranslations = (host) =>
  Object.fromEntries(
    [...host.querySelectorAll('[data-content-translation]')].map((input) => [
      input.dataset.contentTranslation,
      input.value,
    ])
  );

/** Atualiza a contagem e as marcas sem redesenhar os campos, para não tirar o foco de quem escreve. */
export function markTranslations(host, rows) {
  host.querySelector('[data-translation-count]').textContent = countText(rows);
  host.querySelectorAll('[data-content-passage]').forEach((item, index) => {
    item.classList.toggle('content-passage--new', !rows[index].traducao.trim());
  });
}

/**
 * Liga os trechos do "Texto com tradução" num diálogo que só tem o texto (o "Criar Caderno").
 * @param {HTMLElement} host onde os trechos aparecem
 * @param {() => {tipo: string, texto: string, idioma: string}} current o que está no diálogo
 * @returns {{draw: () => void, read: () => string[]|undefined}} `read`: a tradução para a lição
 */
export function bindTranslations(host, current) {
  let typed = {};
  let last = [];
  const rows = () => translationRows({ ...current(), traducoes: typed });
  const draw = () => {
    // Corrigir o texto não apaga a tradução do trecho, como no editor geral.
    typed = { ...typed, ...carriedTranslations(last, rows()) };
    last = rows();
    const guided = current().tipo === LESSON_TYPES.TRANSLATED;
    host.hidden = !guided;
    render(host, guided ? translationsHtml(last, { guided }) : '');
  };
  host.addEventListener('input', () => {
    typed = { ...typed, ...readTranslations(host) };
    last = rows();
    markTranslations(host, last);
  });
  return {
    draw,
    read: () => alignedTranslations(rows()),
  };
}
