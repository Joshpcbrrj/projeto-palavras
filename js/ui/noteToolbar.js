/**
 * Barra de formatação do Markdown simples, comum às notas gerais (`notebookNotes.js`) e à Nota
 * de cada conteúdo (Prompt 3, parte 2b), e o campo da Nota, usado no editor geral
 * (`ContentEditorScreen`) e no diálogo "Editar conteúdo" de Idiomas (`notebookEdit.js`).
 *
 * Os textos vão em português, e o tradutor da página os troca; o que a pessoa escreve vai com
 * `data-i18n-ignore`.
 */

import { html } from '../core/dom.js';
import { FORMATS, formatSelection } from '../core/markdown.js';

/** Textos do campo (traduzidos pelo catálogo, nos 8 idiomas). */
export const CONTENT_NOTE_TEXTS = Object.freeze({
  rotulo: 'Nota (opcional)',
  rotuloConteudo: 'Nota do conteúdo (opcional)',
  ajuda:
    'Aparece no fim do conteúdo, sob o título "Nota". Aceita Markdown simples. Até 10.000 caracteres.',
  ajudaCurta: 'Aparece no fim do conteúdo, sob o título "Nota".',
});

/** Nome da barra para o leitor de tela. */
export const TOOLBAR_LABEL = 'Formatação';

/** Nome da caixa de marcar, no botão e na visualização. */
export const TASKS_LABEL = 'Checkbox';

/** Botões da barra: formato, texto (lido pelo leitor de tela) e o rótulo visível. */
const BUTTONS = [
  [FORMATS.BOLD, 'Negrito', html`<strong>B</strong>`],
  [FORMATS.ITALIC, 'Itálico', html`<em>I</em>`],
  [FORMATS.H1, 'Título 1', 'H1'],
  [FORMATS.H2, 'Título 2', 'H2'],
  [FORMATS.H3, 'Título 3', 'H3'],
  [FORMATS.BULLETS, 'Lista', '•'],
  [FORMATS.NUMBERED, 'Lista numerada', '1.'],
  [FORMATS.TASKS, TASKS_LABEL, '☐'],
];

/** Os botões de formatação, sem o do link (só as notas gerais o têm). */
export const formatButtonsHtml = () =>
  BUTTONS.map(
    ([format, label, face]) => html`<button
      type="button"
      class="btn btn--ghost btn--small"
      data-format="${format}"
      title="${label}"
    >
      <span aria-hidden="true">${face}</span><span class="sr-only">${label}</span>
    </button>`
  );

/**
 * Formata a seleção da caixa de texto, com o foco e a seleção de volta nela.
 * @param {HTMLTextAreaElement} textarea
 * @param {string} format um de `FORMATS`
 * @param {object} [options] `target`: o destino do link; `max`: o tamanho máximo do texto
 */
export function applyFormat(textarea, format, { target, max } = {}) {
  const { value, selectionStart, selectionEnd } = textarea;
  const result = formatSelection(value, selectionStart, selectionEnd, format, target);
  textarea.value = result.texto.slice(0, max);
  textarea.focus();
  textarea.setSelectionRange(result.inicio, result.fim);
}

/**
 * O campo da Nota de um conteúdo: o rótulo, a barra, a caixa de texto e a ajuda. Sem
 * `maxlength`, que cortaria calado o texto colado: o limite é conferido ao salvar, com o aviso.
 * @param {string} value
 * @param {{rotulo?: string, ajuda?: string}} [texts]
 */
export function contentNoteFieldHtml(
  value,
  { rotulo = CONTENT_NOTE_TEXTS.rotulo, ajuda = CONTENT_NOTE_TEXTS.ajuda } = {}
) {
  return html`<div class="field content-note">
    <label class="field__label" for="contentNote">${rotulo}</label>
    <div class="notes-toolbar" role="toolbar" aria-label="${TOOLBAR_LABEL}" data-note-toolbar>
      ${formatButtonsHtml()}
    </div>
    <textarea
      class="input textarea content-note__text"
      id="contentNote"
      rows="6"
      data-content-note
      data-i18n-ignore
      aria-describedby="contentNoteHelp"
    >
${value}</textarea
    >
    <span class="field__help" id="contentNoteHelp">${ajuda}</span>
  </div>`;
}

/** Liga a barra do campo da Nota; formatar avisa como a digitação (evento `input`). */
export function bindContentNote(root) {
  const textarea = root.querySelector('[data-content-note]');
  root.querySelector('[data-note-toolbar]').addEventListener('click', (e) => {
    const button = e.target.closest('[data-format]');
    if (!button) return;
    applyFormat(textarea, button.dataset.format);
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
  });
}
