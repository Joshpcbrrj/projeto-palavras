/**
 * Aba "Ouvir" da tela Texto: o leitor com as frases, as marcações para revisar, os
 * controles, a repetição A–B, a escada de velocidade e o shadowing.
 */

import { $, html } from '../../core/dom.js';
import { speaker } from '../../audio/index.js';
import { isDialogue } from '../../audio/export/plan.js';
import { settings } from '../../services/settings.js';
import {
  toggle,
  bindVoiceSelect,
  bindSpeed,
  speedControl,
  segmented,
  languageSelect,
  voiceSelect,
  voiceStatusBox,
  segmentedValue,
} from '../../ui/components.js';
import { isDialogOpen } from '../../ui/dialog.js';
import { updateTranslationToggle } from '../../ui/exportActions.js';
import { togglePassageMark } from '../../study/study-result.js';
import { bindVocabulary, vocabularyHtml } from './vocabulary.js';

export function readerHtml(screen) {
  const passages = screen.reader.carregar(screen.texto, { idioma: screen.idioma });
  const alignedTranslations = screen.getAlignedTranslation(passages.length);
  screen.dialogo = isDialogue(screen.texto);
  screen.dialogueVoices = new Map();
  let cursor = 0;
  const parts = [];
  passages.forEach((t, i) => {
    if (t.inicio > cursor) parts.push(screen.texto.slice(cursor, t.inicio));
    const passage = screen.texto.slice(t.inicio, t.fim);
    const marked = screen.marcacoesTexto.has(i);
    parts.push(
      html`<span
        class="reader__passage ${marked ? 'reader__passage--review' : ''}"
        data-passage="${i}"
        role="button"
        tabindex="0"
        aria-label="Ouvir frase ${i + 1}${marked ? ', marcada para revisar' : ''}: ${passage}"
        >${passage}</span
      >`
    );
    if (alignedTranslations) {
      parts.push(html`<span class="reader__translation" data-passage-translation="${i}">
        <span>${alignedTranslations[i]}</span>
        <button
          type="button"
          class="btn btn--ghost btn--small"
          data-listen-translation="${i}"
          aria-label="Ouvir tradução da frase ${i + 1}"
          title="Ouvir tradução"
        >🔊</button>
      </span>`);
    }
    cursor = t.fim;
  });
  parts.push(screen.texto.slice(cursor));

  return html`
    <div class="card reader">
      <div class="grid-2 grid-2--compact">
        ${
          screen.lessonReview
            ? html`<input type="hidden" id="readerLanguage" value="${screen.idioma}" />`
            : languageSelect({
                id: 'readerLanguage',
                value: screen.idioma,
                label: 'Idioma da leitura',
              })
        }
        ${voiceSelect({ id: 'readerVoice' })}
        ${
          alignedTranslations
            ? languageSelect({
                id: 'readerTargetLanguage',
                value: screen.idiomaDestino,
                label: 'Idioma da tradução',
              })
            : ''
        }
      </div>
      ${voiceStatusBox()}

      <div class="reader__top">
        <span id="readerPosition" class="study__counter">Frase 1 de ${passages.length}</span>
        <span id="readerState" class="badge badge--neutral">Pronto para ouvir</span>
      </div>
      <div class="bar"><div class="bar__fill" id="readerBar"></div></div>

      <!-- Sem espaços em volta do conteúdo: o texto usa white-space: pre-wrap. -->
      <div class="reader__text" id="readerText" tabindex="0" role="region"
        aria-controls="readerPosition readerState readerBar"
        aria-label="Texto. Clique em uma frase para ouvir a partir dela.">${parts}</div>

      <div class="actions reader__review">
        <button
          type="button"
          class="btn btn--secondary"
          id="btnMarkPassage"
          aria-pressed="${screen.marcacoesTexto.has(screen.reader.indice)}"
          ${passages.length ? '' : html`disabled`}
        >
          ${
            screen.marcacoesTexto.has(screen.reader.indice)
              ? 'Remover marcação para revisar'
              : 'Marcar frase para revisar'
          }
        </button>
      </div>
      <p class="field__help" id="passageMarkStatus" aria-live="polite">
        ${
          screen.marcacoesTexto.size
            ? `${screen.marcacoesTexto.size} frase(s) marcada(s) para destacar no PDF.`
            : 'Marque a frase atual para destacá-la no PDF.'
        }
      </p>
      <div class="actions reader__review">
        <button type="button" class="btn btn--ghost" id="btnClozeSentence">
          🧩 Treinar frase atual
        </button>
      </div>

      ${vocabularyHtml(screen)}

      <div class="controls" role="group" aria-label="Controles de leitura">
        <button
          type="button"
          class="btn btn--secondary btn--round"
          id="btnHome"
          title="Voltar ao início"
          aria-label="Voltar ao início"
        >
          ⏮
        </button>
        <button
          type="button"
          class="btn btn--secondary btn--round"
          id="btnSentencePrevious"
          title="Frase anterior (←)"
          aria-label="Frase anterior"
        >
          ◀
        </button>
        <button
          type="button"
          class="btn btn--primary btn--round btn--large"
          id="btnPlay"
          title="Ouvir (Espaço)"
          aria-label="Ouvir"
        >
          ▶
        </button>
        <button
          type="button"
          class="btn btn--secondary btn--round"
          id="btnSentenceNext"
          title="Próxima frase (→)"
          aria-label="Próxima frase"
        >
          ▶▶
        </button>
        <button
          type="button"
          class="btn btn--danger-soft btn--round"
          id="btnStop"
          title="Parar (Esc)"
          aria-label="Parar"
        >
          ⏹
        </button>
      </div>

      <div class="actions actions--center reader__loop">
        <button type="button" class="btn btn--ghost" id="btnLoopA">Marcar início A</button>
        <button type="button" class="btn btn--ghost" id="btnLoopB">Marcar fim B</button>
        <button type="button" class="btn btn--ghost" id="btnLoopSelection" disabled>
          Repetir seleção A–B
        </button>
        <button type="button" class="btn btn--ghost" id="btnClearLoop" disabled>
          Desativar repetição A–B
        </button>
        <button type="button" class="btn btn--ghost" id="btnLadderSpeed">
          Escada de velocidade · frase atual
        </button>
      </div>
      <p class="field__help" id="readerLoopStatus" aria-live="polite">
        Selecione A e B para repetir um trecho.
      </p>

      <details class="more-options reader__speeds">
        <summary class="more-options__title">⚙️ Velocidade por etapa</summary>
        <div class="reader__ladder">
          ${['Primeira escuta', 'Segunda escuta', 'Terceira escuta'].map(
            (label, index) =>
              html`<label class="field">
              <span class="field__label">${label}</span>
              <select class="input" data-ladder="${index}">
                ${[0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.1, 1.2, 1.3, 1.4, 1.5].map(
                  (speed) =>
                    html`<option
                      value="${speed}"
                      ${speed === screen.ladderSpeeds[index] ? html`selected` : ''}
                    >${speed}×</option>`
                )}
              </select>
            </label>`
          )}
        </div>
        <p class="field__help">A escada usa estas velocidades sem alterar a velocidade geral.</p>
      </details>

      <div class="study__settings">
        ${speedControl({ id: 'readerSpeed', value: screen.velocidade })}
        ${segmented({
          nome: 'leitorPausa',
          label: 'Pausa entre frases',
          value: screen.reader.pauseBetweenPassagesMs,
          options: [
            { value: 0, label: '0 s' },
            { value: 1000, label: '1 s' },
            { value: 2500, label: '2,5 s' },
            { value: 5000, label: '5 s' },
          ],
        })}
        ${toggle({
          id: 'readerRepeat',
          label: 'Repetir a frase atual',
          help: 'Ótimo para treinar a pronúncia.',
          marked: screen.reader.repeatPassage,
        })}
        ${toggle({
          id: 'leitorShadowing',
          label: 'Modo shadowing (ocultar texto)',
          help: 'Ouça sem ler; após cada frase há uma pausa para repetir em voz alta.',
          marked: screen.shadowingMode,
        })}
        <button
          type="button"
          class="btn btn--secondary"
          id="btnRevealText"
          ${screen.shadowingMode ? '' : html`hidden`}
        >
          Mostrar texto
        </button>
      </div>
      <p class="shortcuts" aria-hidden="true">
        <kbd>Espaço</kbd> ouvir/pausar · <kbd>←</kbd> <kbd>→</kbd> frase anterior/próxima ·
        <kbd>Esc</kbd> parar
      </p>
    </div>
  `;
}

export function bindReader(screen) {
  const r = screen.root;
  const reader = screen.reader;

  $('#readerLanguage', r).addEventListener('change', (e) => {
    screen.idioma = e.target.value;
    settings.set('idiomaOrigem', screen.idioma);
    reader.setLanguage(screen.idioma);
    screen.voiceSelect.update();
    screen.voiceStatus?.update();
    updateTranslationToggle(r, screen.idioma);
  });
  $('#readerTargetLanguage', r)?.addEventListener('change', (e) => {
    screen.idiomaDestino = e.target.value;
    settings.set('idiomaDestino', screen.idiomaDestino);
    screen.setPendingChanges(true);
  });
  screen.voiceSelect = bindVoiceSelect(
    r,
    'readerVoice',
    () => screen.idioma,
    () => screen.velocidade
  );

  $('#btnPlay', r).addEventListener('click', () => {
    speaker.unlock();
    reader.alternar();
  });
  $('#btnHome', r).addEventListener('click', () => reader.reiniciar());
  $('#btnSentencePrevious', r).addEventListener('click', () => reader.anterior());
  $('#btnSentenceNext', r).addEventListener('click', () => reader.proximo());
  $('#btnStop', r).addEventListener('click', () => reader.parar());
  $('#btnClozeSentence', r).addEventListener('click', () =>
    screen.openSentenceCloze(reader.indice)
  );
  $('#btnMarkPassage', r).addEventListener('click', () => {
    const index = reader.indice;
    if (index < 0 || index >= reader.total) return;
    const passage = r.querySelector(`[data-passage="${index}"]`);
    const { marks, marked } = togglePassageMark(screen.marcacoesTexto, index);
    screen.marcacoesTexto = marks;
    screen.setPendingChanges(true);
    passage?.classList.toggle('reader__passage--review', marked);
    passage?.setAttribute(
      'aria-label',
      `Ouvir frase ${index + 1}${marked ? ', marcada para revisar' : ''}: ${passage.textContent}`
    );
    const button = $('#btnMarkPassage', r);
    button.setAttribute('aria-pressed', String(marked));
    button.textContent = marked ? 'Remover marcação para revisar' : 'Marcar frase para revisar';
    $('#passageMarkStatus', r).textContent = screen.marcacoesTexto.size
      ? `${screen.marcacoesTexto.size} frase(s) marcada(s) para destacar no PDF.`
      : 'Marque a frase atual para destacá-la no PDF.';
  });
  $('#btnLoopA', r).addEventListener('click', () => {
    screen.loopAIndex = reader.indice;
    $('#readerLoopStatus', r).textContent = `Início A marcado na frase ${reader.indice + 1}.`;
    $('#btnLoopB', r).focus();
  });
  $('#btnLoopB', r).addEventListener('click', () => {
    if (screen.loopAIndex === null || !reader.setLoopAB(screen.loopAIndex, reader.indice)) {
      $('#readerLoopStatus', r).textContent =
        'Marque A antes de B; o fim precisa ser igual ou posterior ao início.';
      return;
    }
    $('#readerLoopStatus', r).textContent =
      `Repetindo frases ${screen.loopAIndex + 1}–${reader.indice + 1}. Use Escape ou desative para sair.`;
    $('#btnClearLoop', r).disabled = false;
    reader.tocar(screen.loopAIndex);
  });
  $('#btnLoopSelection', r).addEventListener('click', () => {
    const selection = screen.getReaderTextSelection() || screen.loopSelection;
    if (!selection || !reader.setTextLoop(selection.texto, selection.indice)) {
      $('#readerLoopStatus', r).textContent =
        'Selecione um trecho dentro do texto antes de ativar a repetição A–B.';
      return;
    }
    $('#readerLoopStatus', r).textContent =
      'Repetindo o trecho selecionado. Use Escape ou desative a repetição para sair.';
    $('#btnClearLoop', r).disabled = false;
    reader.tocar(selection.indice);
  });
  $('#btnClearLoop', r).addEventListener('click', () => {
    reader.clearLoopAB();
    screen.loopAIndex = null;
    $('#btnClearLoop', r).disabled = true;
    $('#readerLoopStatus', r).textContent = 'Repetição A–B desativada.';
    reader.pause();
  });
  $('#btnLadderSpeed', r).addEventListener('click', () => {
    speaker.unlock();
    reader.playLadder(reader.indice, screen.ladderSpeeds);
  });
  r.querySelectorAll('[data-ladder]').forEach((selector) =>
    selector.addEventListener('change', () => {
      const index = Number(selector.dataset.ladder);
      const speed = Number(selector.value);
      if (index < 0 || index >= screen.ladderSpeeds.length) return;
      if (!Number.isFinite(speed) || speed < 0.5 || speed > 1.5) return;
      screen.ladderSpeeds[index] = speed;
    })
  );
  // Quem chama já achou a frase: o clique e a tecla só chegam aqui com um [data-trecho].
  const playPassage = (passage) => {
    speaker.unlock();
    reader.tocar(Number(passage.dataset.passage));
  };
  $('#readerText', r).addEventListener('click', (e) => {
    const translationButton = e.target.closest('[data-listen-translation]');
    if (translationButton) {
      const index = Number(translationButton.dataset.listenTranslation);
      const translationText = screen.getAlignedTranslation()?.[index];
      if (translationText) {
        speaker.unlock();
        reader.parar();
        void speaker.speak(translationText, {
          idioma: screen.idiomaDestino,
          velocidade: screen.velocidade,
        });
      }
      return;
    }
    const passage = e.target.closest('[data-passage]');
    if (!passage) return;
    playPassage(passage);
  });
  $('#readerText', r).addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-passage]')) {
      e.preventDefault();
      playPassage(e.target);
    }
  });
  const updateSelection = () => {
    screen.loopSelection = screen.getReaderTextSelection();
    $('#btnLoopSelection', r).disabled = !screen.loopSelection;
    screen.updateVocabularySelection();
  };
  $('#readerText', r).addEventListener('mouseup', updateSelection);
  $('#readerText', r).addEventListener('keyup', updateSelection);
  screen.events.on(document, 'selectionchange', updateSelection);
  bindVocabulary(screen);

  bindSpeed(r, 'readerSpeed', (v) => {
    screen.velocidade = v;
    settings.set('velocidadeFala', v);
    reader.setSpeed(v);
  });
  r.querySelectorAll('input[name="leitorPausa"]').forEach((input) =>
    input.addEventListener('change', () => {
      reader.pauseBetweenPassagesMs = Number(segmentedValue(r, 'leitorPausa')) || 0;
    })
  );
  $('#readerRepeat', r).addEventListener('change', (e) => {
    reader.repeatPassage = e.target.checked;
  });
  $('#leitorShadowing', r).addEventListener('change', (e) => {
    screen.shadowingMode = e.target.checked;
    screen.textRevealed = false;
    screen.shadowingIndex = reader.indice;
    reader.shadowingPause = screen.shadowingMode;
    screen.updateTextVisibility();
  });
  $('#btnRevealText', r).addEventListener('click', () => {
    screen.textRevealed = !screen.textRevealed;
    screen.updateTextVisibility();
  });

  screen.events.on(document, 'keydown', (e) => {
    if (isDialogOpen()) return;
    if (e.target.closest?.('input, textarea, select, button') || e.altKey || e.ctrlKey || e.metaKey)
      return;
    const actions = {
      ' ': () => reader.alternar(),
      ArrowRight: () => reader.proximo(),
      ArrowLeft: () => reader.anterior(),
      Escape: () => {
        if (reader.loopAB || reader.textLoop) {
          reader.clearLoopAB();
          screen.loopAIndex = null;
          $('#btnClearLoop', r).disabled = true;
          $('#readerLoopStatus', r).textContent = 'Repetição A–B desativada.';
          reader.pause();
        } else {
          reader.parar();
        }
      },
    };
    if (actions[e.key]) {
      e.preventDefault();
      actions[e.key]();
    }
  });
  if (screen.initialPassage !== null) {
    reader.goTo(screen.initialPassage);
    screen.initialPassage = null;
  }
  screen.onReaderChange({ state: reader.state, indice: reader.indice, total: reader.total });
  screen.highlightVocabulary();
}
