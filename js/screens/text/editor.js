/**
 * Aba "Editar" da tela Texto: o texto, a tradução alinhada, o título, a fonte e o nível.
 */

import { $, html, readFileText } from '../../core/dom.js';
import { formatDuration } from '../../core/utils.js';
import { speaker } from '../../audio/index.js';
import { settings } from '../../services/settings.js';
import { extractSubtitleText } from '../../text/subtitles.js';
import { countWords, splitForReading, extractSentences } from '../../text/extract.js';
import { languageSelect, voiceStatusBox } from '../../ui/components.js';
import { updateTranslationToggle } from '../../ui/exportActions.js';
import { toast } from '../../ui/toast.js';

export function editorHtml(screen) {
  return html`
    <div class="card">
      <div class="grid-2 grid-2--compact">
        <div class="field">
          <label class="field__label" for="textTitle">Título</label>
          <input
            id="textTitle"
            class="input"
            maxlength="120"
            placeholder="Ex.: Viagem a Lisboa"
            value="${screen.titulo}"
          />
        </div>
        ${languageSelect({ id: 'textLanguage', value: screen.idioma, label: 'Idioma do texto' })}
      </div>
      ${voiceStatusBox()}
      <div class="field">
        <label class="field__label" for="textContent">Texto</label>
        <textarea
          id="textContent"
          class="input input--area"
          rows="12"
          placeholder="Cole aqui o texto que você quer ouvir e estudar…"
        >
${screen.texto}</textarea
        >
        <p class="field__help" id="textStats" aria-live="polite"></p>
      </div>
      <div class="grid-2 grid-2--compact">
        ${languageSelect({
          id: 'textTargetLanguage',
          value: screen.idiomaDestino,
          label: 'Idioma da tradução',
        })}
        <div class="field">
          <label class="field__label" for="alignedTranslationText">Tradução alinhada</label>
          <textarea
            id="alignedTranslationText"
            class="input input--area"
            rows="6"
            placeholder="Uma tradução por frase, na mesma ordem do texto."
          >${screen.alignedTranslationText}</textarea>
          <p class="field__help" id="translationStatusText" aria-live="polite"></p>
        </div>
      </div>
      <div class="actions actions--between">
        <div class="actions">
          <label class="btn btn--ghost">
            📎 Abrir texto ou legenda
            <input
              type="file"
              id="textFileName"
              accept=".txt,.md,.srt,.vtt,text/plain,text/vtt"
              hidden
            />
          </label>
          <button type="button" class="btn btn--ghost" id="btnClear">🧹 Limpar</button>
        </div>
        <button type="button" class="btn btn--primary btn--large" id="btnGoListen">
          🎧 Ouvir texto
        </button>
      </div>
    </div>
  `;
}

export function bindEditor(screen) {
  const r = screen.root;
  const area = $('#textContent', r);
  const stats = () => {
    const words = countWords(screen.texto);
    const sentences = extractSentences(screen.texto, { removeDuplicates: false }).length;
    const minutes = words / (150 * screen.velocidade);
    $('#textStats', r).textContent = words
      ? `${words} palavras · ${sentences} frases · ≈ ${formatDuration(minutes * 60)} de leitura`
      : '';
  };
  const updateTranslationStatus = () => {
    const status = $('#translationStatusText', r);
    if (!screen.alignedTranslationText.trim()) {
      status.textContent =
        'Opcional. Informe uma linha de tradução para cada frase, na mesma ordem.';
      return;
    }
    const lines = screen.alignedTranslationText.trimEnd().split(/\r?\n/);
    const total = splitForReading(screen.texto, { idioma: screen.idioma }).length;
    status.textContent =
      lines.length === total && lines.every((line) => line.trim())
        ? `${lines.length} traduções alinhadas ao texto.`
        : `Informe exatamente ${total} linhas não vazias, uma por frase do texto.`;
  };
  area.addEventListener('input', () => {
    screen.texto = area.value;
    screen.marcacoesTexto.clear();
    screen.alignedTranslations = [];
    screen.alignedTranslationText = '';
    $('#alignedTranslationText', r).value = '';
    screen.setPendingChanges(Boolean(screen.texto.trim()));
    stats();
    updateTranslationStatus();
  });
  $('#textTitle', r).addEventListener('input', (e) => {
    screen.titulo = e.target.value;
    screen.setPendingChanges(Boolean(screen.texto.trim()));
  });
  $('#textLanguage', r).addEventListener('change', (e) => {
    screen.idioma = e.target.value;
    settings.set('idiomaOrigem', screen.idioma);
    screen.setPendingChanges(Boolean(screen.texto.trim()));
    updateTranslationToggle(r, screen.idioma);
    updateTranslationStatus();
    screen.voiceStatus?.update();
  });
  $('#textTargetLanguage', r).addEventListener('change', (e) => {
    screen.idiomaDestino = e.target.value;
    settings.set('idiomaDestino', screen.idiomaDestino);
    screen.setPendingChanges(Boolean(screen.texto.trim()));
  });
  $('#alignedTranslationText', r).addEventListener('input', (e) => {
    screen.alignedTranslationText = e.target.value;
    screen.alignedTranslations = screen.getAlignedTranslation() || [];
    screen.setPendingChanges(Boolean(screen.texto.trim()));
    updateTranslationStatus();
  });
  $('#textFileName', r).addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const content = await readFileText(file);
    try {
      screen.texto = /\.(?:srt|vtt)$/i.test(file.name) ? extractSubtitleText(content) : content;
    } catch (error) {
      toast.erro(error.message);
      return;
    }
    area.value = screen.texto;
    screen.marcacoesTexto.clear();
    screen.alignedTranslations = [];
    screen.alignedTranslationText = '';
    $('#alignedTranslationText', r).value = '';
    screen.setPendingChanges(Boolean(screen.texto.trim()));
    if (!screen.titulo) {
      screen.titulo = file.name.replace(/\.[^.]+$/, '');
      $('#textTitle', r).value = screen.titulo;
    }
    stats();
  });
  $('#btnClear', r).addEventListener('click', () => {
    screen.texto = '';
    screen.marcacoesTexto.clear();
    screen.setPendingChanges(false);
    screen.titulo = '';
    screen.material = null;
    screen.fonte = null;
    screen.nivel = undefined;
    area.value = '';
    screen.alignedTranslations = [];
    screen.alignedTranslationText = '';
    $('#alignedTranslationText', r).value = '';
    $('#textTitle', r).value = '';
    stats();
    area.focus();
  });
  $('#btnGoListen', r).addEventListener('click', () => {
    speaker.unlock();
    screen.changeMode('ouvir');
  });
  stats();
  updateTranslationStatus();
}
