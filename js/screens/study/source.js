/**
 * Passo 1 da tela de estudo (Material): o texto ou o arquivo de onde saem as palavras ou
 * as frases.
 */

import { TYPES } from '../../config.js';
import { $, html, readFileText } from '../../core/dom.js';
import { ROUTES } from '../../core/nav.js';
import { extractSubtitleText } from '../../text/subtitles.js';
import { toast } from '../../ui/toast.js';

const EXAMPLES = {
  [TYPES.WORDS]: 'apple\nbridge\ncurious\nmorning\njourney',
  [TYPES.SENTENCES]:
    'Good morning! How are you today? I would like a cup of coffee, please. Where is the train station? Thank you very much for your help.',
};

export function textHtml(screen) {
  return html`
    <div class="card">
      <div class="field">
        <label class="field__label" for="textInput">
          ${screen.tipo === TYPES.WORDS ? 'Cole suas palavras soltas' : 'Cole um texto com frases'}
        </label>
        <textarea
          id="textInput"
          class="input input--area"
          rows="10"
          placeholder="${
            screen.tipo === TYPES.SENTENCES
              ? 'Cole um texto cheio de frases. Cada frase será separada pela pontuação ou por quebras de linha.'
              : 'Cole uma palavra por linha ou separe-as por espaços. Palavras repetidas entram uma vez.'
          }"
        >
${screen.texto}</textarea
        >
        <p class="field__help" id="itemCount" aria-live="polite"></p>
      </div>
      <div class="actions actions--between">
        <div class="actions">
          <label class="btn btn--ghost">
            📎 Abrir arquivo .txt
            <input
              type="file"
              id="textFile"
              accept=".txt,.md,.srt,.vtt,text/plain,text/vtt"
              hidden
            />
          </label>
          <button type="button" class="btn btn--ghost" id="btnExample">✨ Usar exemplo</button>
        </div>
        <button type="button" class="btn btn--primary btn--large" id="btnContinue" disabled>
          Continuar →
        </button>
      </div>
      <p class="text-soft text-small">
        Tem um PDF exportado pelo app? Use <a href="#/${ROUTES.REVISAR}">Revisar arquivo</a> para
        retomar o estudo.
      </p>
    </div>
  `;
}

export function bindText(screen) {
  const area = $('#textInput', screen.root);
  const count = $('#itemCount', screen.root);
  const resume = $('#btnContinue', screen.root);

  const update = () => {
    screen.texto = area.value;
    const total = screen.extract(screen.texto).length;
    resume.disabled = total === 0;
    count.textContent = screen.texto.trim()
      ? total
        ? `${total} ${total === 1 ? screen.singularName : screen.nome} encontrada(s), sem repetições.`
        : `Nenhuma ${screen.singularName} encontrada.`
      : '';
  };
  let wait;
  area.addEventListener('input', () => {
    clearTimeout(wait);
    wait = setTimeout(update, 150);
  });
  update();
  area.focus();

  $('#btnExample', screen.root).addEventListener('click', () => {
    area.value = EXAMPLES[screen.tipo];
    screen.config.idioma = 'en-US';
    update();
  });

  $('#textFile', screen.root).addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const content = await readFileText(file);
    try {
      area.value = /\.(?:srt|vtt)$/i.test(file.name) ? extractSubtitleText(content) : content;
    } catch (error) {
      toast.erro(error.message);
      return;
    }
    update();
  });

  resume.addEventListener('click', () => {
    screen.availableItems = screen.extract(screen.texto);
    if (!screen.availableItems.length) return;
    screen.config.amount = 0;
    screen.goTo(1);
  });
}
