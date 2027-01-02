/**
 * Passo 3 da tela de estudo (Estudar): a sessão de flashcards, o cartão, os controles e o
 * fim da sessão.
 */

import { LANGUAGES, TYPES } from '../../config.js';
import { $, html } from '../../core/dom.js';
import { sample, shuffle } from '../../core/utils.js';
import { speaker } from '../../audio/index.js';
import { nextReview } from '../../contracts/package.js';
import { translate } from '../../services/i18n.js';
import { settings } from '../../services/settings.js';
import { ROUND_NOTICE } from '../../study/practice-round.js';
import { SESSION_STATES, StudySession } from '../../study/session.js';
import { toggle, bindSpeed, speedControl, voiceStatusBox } from '../../ui/components.js';
import { isDialogOpen } from '../../ui/dialog.js';
import { toast } from '../../ui/toast.js';

/** Sessão com os itens, ligada à tela; quem chama mostra o passo e inicia. */
export function createSession(screen, items) {
  const c = screen.config;
  screen.dictationSolved = false;
  screen.quizSolved = false;
  return new StudySession({
    itens: items,
    intervalMs: c.tempo * 1000,
    speak: (item, signal) =>
      !screen.activeListening && c.audioAutomatico
        ? screen.pronounce(item, signal)
        : Promise.resolve(),
    onShow: (item, index, total) => screen.showItem(item, index, total),
    onStateChange: (state) => screen.updateState(state),
    waitForManualAdvance: screen.activeListening || screen.dictationMode || screen.quizMode,
    onFinish: () => {
      screen.updateReview();
      screen.goTo(3);
    },
  });
}

export function startSession(screen, items, resumeState) {
  const c = screen.config;
  let list = items;
  if (!list) {
    list = c.embaralhar
      ? sample(screen.availableItems, c.amount)
      : screen.availableItems.slice(0, c.amount);
    if (c.embaralhar) list = shuffle(list);
  }
  // A recusa vem antes de qualquer mudança na tela (Prompt 2a).
  if (screen.quizMode) {
    list = list.filter((item) => screen.meaningsByItem.get(item)?.trim());
    if (!list.length) {
      toast.aviso('Nenhuma palavra selecionada tem significado para o quiz.');
      return;
    }
  }
  if (screen.lessonReview) screen.progressByItem = screen.reviewProgress();
  screen.setPendingChanges(true);
  screen.marcacoesEscuta.clear();
  screen.answers.clear();
  resumeState?.marcacoesEscuta?.forEach(({ indice: index, marcacao: mark }) =>
    screen.marcacoesEscuta.set(index, mark)
  );

  screen.sessao = createSession(screen, list);
  if (resumeState) {
    resumeState.vistos?.forEach((index) => screen.sessao.vistos.add(index));
    screen.sessao.segundosAtivos = resumeState.segundosAtivos || 0;
  }
  screen.goTo(2);
  screen.sessao.iniciar(resumeState?.indiceAtual ?? 0);
}

export function studyHtml(screen) {
  const s = screen.sessao;
  return html`
    <div class="card study">
      ${
        screen.round
          ? html`<p class="field__help field__help--notice" role="status" data-round-notice>
              <strong>🎯 Repetindo só o que faltou.</strong> <span>${ROUND_NOTICE}</span>
            </p>`
          : html`<p
              class="field__help field__help--notice"
              id="studyChangesNotice"
              role="status"
            >
              O progresso desta sessão existe apenas nesta página. Exporte um novo PDF antes de
              sair para guardá-lo no arquivo.
            </p>`
      }
      ${voiceStatusBox()}
      <div class="study__top">
        <span id="studyCounter" class="study__counter"
          >${screen.singularName} 1 de ${s.total}</span
        >
        <span id="studyState" class="badge badge--neutral">Preparando…</span>
      </div>
      <div
        class="bar"
        role="progressbar"
        aria-label="Progresso do estudo"
        aria-valuemin="0"
        aria-valuemax="${s.total}"
        id="studyBar"
      >
        <div class="bar__fill" id="studyBarValue"></div>
      </div>

      <div class="flashcard ${screen.tipo === TYPES.SENTENCES ? 'flashcard--sentence' : ''}">
        <p class="flashcard__text" id="flashcardText" aria-live="polite"></p>
        ${
          screen.tipo === TYPES.WORDS && screen.contextsByItem.size
            ? html`<p class="flashcard__context" id="flashcardContext" hidden></p>`
            : ''
        }
        <button type="button" class="btn btn--light" id="btnListen" title="Ouvir (Enter)">
          🔊 Ouvir ${LANGUAGES[screen.config.idioma]?.flag || ''}
        </button>
        ${
          screen.activeListening
            ? html`
              <button type="button" class="btn btn--light" id="btnReveal" disabled>
                Revelar frase
              </button>
              <div class="active-listening__marks" id="activeListeningMarks" hidden>
                <p id="activeListeningStatus" aria-live="polite"></p>
                <div class="actions actions--center">
                  <button type="button" class="btn btn--success" data-listening="entendi">
                    Entendi
                  </button>
                  <button type="button" class="btn btn--secondary" data-listening="revisar">
                    Preciso revisar
                  </button>
                  <button type="button" class="btn btn--ghost" data-listening="pular">
                    Continuar sem classificar
                  </button>
                </div>
              </div>
            `
            : ''
        }
        ${
          screen.dictationMode
            ? html`
              <div class="dictation-practice" id="dictationPractice">
                <p>Ouça a frase e digite o que entendeu.</p>
                <label class="field__label" for="dictationAnswer">Sua resposta</label>
                <textarea id="dictationAnswer" class="input input--area" rows="3"></textarea>
                <div class="actions actions--center">
                  <button type="button" class="btn btn--secondary" id="btnCheckDictation">
                    Comparar
                  </button>
                  <button type="button" class="btn btn--ghost" id="btnRevealDictation">
                    Revelar resposta
                  </button>
                </div>
                <div id="dictationFeedback" aria-live="polite"></div>
              </div>
            `
            : ''
        }
        ${
          screen.quizMode
            ? html`
              <div class="quiz-practice" id="quizPractice">
                <p id="quizQuestion"></p>
                <div
                  class="quiz-practice__options"
                  id="quizOptions"
                  role="group"
                  aria-label="Opções de resposta"
                ></div>
                <p id="quizFeedback" aria-live="polite"></p>
              </div>
            `
            : ''
        }
      </div>

      <div class="controls" role="group" aria-label="Controles do estudo">
        <button
          type="button"
          class="btn btn--secondary btn--round"
          id="btnPrevious"
          title="Anterior (←)"
          aria-label="Anterior"
        >
          ⏮
        </button>
        <button
          type="button"
          class="btn btn--primary btn--round btn--large"
          id="btnPause"
          title="Pausar (Espaço)"
          aria-label="Pausar"
        >
          ⏸
        </button>
        <button
          type="button"
          class="btn btn--secondary btn--round"
          id="btnNext"
          title="Próximo (→)"
          aria-label="Próximo"
        >
          ⏭
        </button>
        <button
          type="button"
          class="btn btn--danger-soft btn--round"
          id="btnEnd"
          title="Encerrar (Esc)"
          aria-label="Encerrar"
        >
          ⏹
        </button>
      </div>

      <div class="study__settings">
        ${speedControl({ id: 'studySpeed', value: screen.config.velocidade })}
        ${
          screen.activeListening
            ? ''
            : toggle({
                id: 'studyAudio',
                label: 'Áudio automático',
                marked: screen.config.audioAutomatico,
              })
        }
      </div>
      <p class="shortcuts" aria-hidden="true">
        <kbd>Espaço</kbd> pausar · <kbd>←</kbd> <kbd>→</kbd> navegar · <kbd>Enter</kbd> ouvir ·
        <kbd>Esc</kbd> encerrar
      </p>
    </div>
  `;
}

export function bindStudy(screen) {
  const r = screen.root;
  const s = screen.sessao;
  // Botão e atalho chamam a mesma função, para não divergirem (Prompt 2a).
  const togglePause = () => {
    if (s.state === SESSION_STATES.RUNNING) screen.listeningControl?.abort();
    s.alternar();
  };
  const listen = () => {
    if (screen.activeListening) screen.listenActiveSentence();
    else {
      speaker.unlock();
      screen.pronounce(s.currentItem);
    }
  };
  $('#btnPrevious', r).addEventListener('click', () => s.anterior());
  $('#btnNext', r).addEventListener('click', () => screen.advanceStudy());
  $('#btnPause', r).addEventListener('click', togglePause);
  $('#btnEnd', r).addEventListener('click', () => screen.endSession());
  $('#btnListen', r).addEventListener('click', listen);
  if (screen.activeListening) {
    $('#btnReveal', r).addEventListener('click', () => {
      if (!screen.listeningReadyToReveal) return;
      screen.listeningRevealed = true;
      screen.cardInstruction = null;
      $('#flashcardText', r).textContent = s.currentItem;
      $('#activeListeningMarks', r).hidden = false;
      $('#activeListeningMarks [data-listening="entendi"]', r).focus();
      $('#btnReveal', r).setAttribute('aria-expanded', 'true');
      $('#activeListeningStatus', r).textContent = 'Marque sua compreensão para continuar.';
      $('#btnReveal', r).disabled = true;
    });
    $('#activeListeningMarks', r).addEventListener('click', (e) => {
      const button = e.target.closest('[data-listening]');
      if (button) screen.markListening(button.dataset.listening);
    });
  }
  if (screen.dictationMode) {
    $('#btnCheckDictation', r).addEventListener('click', () => screen.checkDictation());
    $('#btnRevealDictation', r).addEventListener('click', () => screen.revealDictation());
  }
  if (screen.quizMode) {
    $('#quizOptions', r).addEventListener('click', (e) => {
      const button = e.target.closest('[data-quiz-option]');
      if (button) screen.answerQuiz(Number(button.dataset.quizOption));
    });
  }
  bindSpeed(r, 'studySpeed', (v) => {
    screen.config.velocidade = v;
    settings.set('velocidadeFala', v);
  });
  if (!screen.activeListening) {
    $('#studyAudio', r).addEventListener('change', (e) => {
      screen.config.audioAutomatico = e.target.checked;
      settings.set('audioAutomatico', e.target.checked);
      if (!e.target.checked) speaker.cancel();
    });
  }

  screen.events.on(document, 'keydown', (e) => {
    if (isDialogOpen()) return;
    if (e.target.closest?.('input, textarea, select') || e.altKey || e.ctrlKey || e.metaKey) return;
    const actions = {
      ' ': togglePause,
      ArrowRight: () => screen.advanceStudy(),
      ArrowLeft: () => s.anterior(),
      Enter: listen,
      Escape: () => screen.endSession(),
    };
    const action = actions[e.key];
    if (action && !(e.key === 'Enter' && e.target.closest?.('button'))) {
      e.preventDefault();
      action();
    }
  });

  screen.events.on(document, 'idioma-interface-alterado', (e) =>
    screen.showCardInstruction(screen.cardInstruction, e.detail.idioma)
  );

  if (s.vistos.size) screen.showItem(s.currentItem, s.indice, s.total);
  screen.updateState(s.state);
}

export function showItem(screen, item, index, total) {
  screen.listeningControl?.abort();
  const text = $('#flashcardText', screen.root);
  if (!text) return;
  text.hidden = screen.quizMode;
  screen.showCardInstruction(screen.dictationMode ? 'Ouça a frase e digite o que entendeu.' : null);
  if (!screen.cardInstruction) {
    text.textContent =
      screen.tipo === TYPES.WORDS ? item.toLocaleUpperCase(screen.config.idioma) : item;
  }
  text.dataset.size =
    item.length > 120 ? 'pp' : item.length > 60 ? 'p' : item.length > 14 ? 'm' : 'g';
  text.classList.remove('flashcard__text--input');
  void text.offsetWidth; // reinicia a animação
  text.classList.add('flashcard__text--input');
  const context = $('#flashcardContext', screen.root);
  if (context) {
    context.textContent = screen.contextsByItem.get(item) || '';
    context.hidden = !context.textContent;
  }

  $('#studyCounter', screen.root).textContent =
    `${screen.singularName.replace(/^./, (l) => l.toUpperCase())} ${index + 1} de ${total}`;
  const seen = screen.sessao.vistos.size;
  $('#studyBarValue', screen.root).style.width = `${(seen / total) * 100}%`;
  $('#studyBar', screen.root).setAttribute('aria-valuenow', String(seen));
  $('#btnPrevious', screen.root).disabled = index === 0;
  if (screen.activeListening) {
    screen.listeningReadyToReveal = false;
    screen.listeningRevealed = false;
    $('#btnListen', screen.root).textContent =
      `🔊 Ouvir ${LANGUAGES[screen.config.idioma]?.flag || ''}`;
    screen.showCardInstruction('Ouça a frase e tente compreendê-la.');
    $('#btnReveal', screen.root).disabled = true;
    $('#btnReveal', screen.root).setAttribute('aria-expanded', 'false');
    $('#activeListeningMarks', screen.root).hidden = true;
    $('#activeListeningStatus', screen.root).textContent = '';
    $('#btnNext', screen.root).disabled = !screen.marcacoesEscuta.has(index);
  }
  if (screen.dictationMode) {
    screen.dictationSolved = false;
    $('#dictationAnswer', screen.root).value = '';
    $('#dictationFeedback', screen.root).replaceChildren();
    $('#btnNext', screen.root).disabled = true;
  }
  if (screen.quizMode) {
    screen.quizSolved = false;
    screen.quizOptions = screen.createQuizOptions(item);
    $('#quizQuestion', screen.root).textContent = screen.quizQuestion(item);
    screen.renderQuizOptions();
    $('#quizFeedback', screen.root).textContent = '';
    $('#btnNext', screen.root).disabled = true;
  }
}

/** Instrução do app dentro do cartão, que o tradutor automático não alcança. */
export function showCardInstruction(screen, instruction, language) {
  screen.cardInstruction = instruction;
  const card = $('#flashcardText', screen.root);
  if (card && instruction) card.textContent = translate(instruction, language);
}

export function advanceStudy(screen) {
  if (screen.activeListening && !screen.marcacoesEscuta.has(screen.sessao.indice)) return;
  if (screen.dictationMode && !screen.dictationSolved) return;
  if (screen.quizMode && !screen.quizSolved) return;
  screen.sessao.proximo();
}

export function updateState(screen, state) {
  const badge = $('#studyState', screen.root);
  const pause = $('#btnPause', screen.root);
  if (!badge || !pause) return;
  const running = state === SESSION_STATES.RUNNING;
  badge.textContent = running
    ? 'Estudando'
    : state === SESSION_STATES.PAUSED
      ? 'Pausado'
      : 'Pronto';
  badge.className = `badge ${running ? 'badge--success' : 'badge--notice'}`;
  pause.textContent = running ? '⏸' : '▶';
  pause.title = running ? 'Pausar (Espaço)' : 'Continuar (Espaço)';
  pause.setAttribute('aria-label', running ? 'Pausar' : 'Continuar');
}

export function endSession(screen) {
  const s = screen.sessao;
  if (!s) return;
  screen.listeningControl?.abort();
  s.end();
  speaker.cancel();
  screen.updateReview();
  screen.goTo(3);
}

export function updateReview(screen) {
  const s = screen.sessao;
  // A rodada do que faltou é treino: não conta como revisão.
  if (!s || screen.round) return;
  // Revisar um material conta como uma revisão concluída: agenda a próxima (uma vez por abertura).
  if (screen.material && s.state === SESSION_STATES.FINISHED && !screen.advancedReview) {
    screen.advancedReview = true;
    screen.material = { ...screen.material, revisao: nextReview(screen.material.revisao) };
  }
}
