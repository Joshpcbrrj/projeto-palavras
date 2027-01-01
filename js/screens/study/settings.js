/**
 * Passo 2 da tela de estudo (Configurar): idioma, quantidade, modos (escuta ativa,
 * shadowing, ditado e quiz), áudio e sessão.
 */

import { LIMITS, MAX_PAUSE, MIN_PAUSE, TYPES } from '../../config.js';
import { $, html } from '../../core/dom.js';
import { ROUTES, navigate } from '../../core/nav.js';
import { formatDuration, clamp } from '../../core/utils.js';
import { speaker } from '../../audio/index.js';
import { reviewStatus } from '../../contracts/package.js';
import { settings } from '../../services/settings.js';
import { backOrigin } from '../../ui/backLink.js';
import {
  toggle,
  bindVoiceSelect,
  bindSpeed,
  speedControl,
  segmented,
  languageSelect,
  voiceSelect,
  voiceStatusBox,
  reviewBadge,
  segmentedValue,
} from '../../ui/components.js';

export function settingsHtml(screen) {
  const total = screen.availableItems.length;
  const fallback = Math.min(total, LIMITS[screen.tipo]);
  if (!screen.config.amount || screen.config.amount > total) screen.config.amount = fallback;
  const c = screen.config;

  return html`
    ${screen.material ? screen.materialOriginHtml() : ''}
    <div class="card">
      <div class="grid-2 grid-2--compact">
        ${
          screen.lessonReview
            ? html`<input type="hidden" id="cfgLanguage" value="${c.idioma}" />`
            : languageSelect({ id: 'cfgLanguage', value: c.idioma })
        }
        <div class="field">
          <label class="field__label" for="cfgAmount"
            >Quantidade: <strong id="cfgAmountValue">${c.amount}</strong> de
            ${total}</label
          >
          <input
            type="range"
            id="cfgAmount"
            class="band"
            min="1"
            max="${total}"
            step="1"
            value="${c.amount}"
            ${total === 1 ? html`disabled` : ''}
          />
        </div>
      </div>
      <div class="session-summary" id="sessionSummary"></div>
      ${
        screen.tipo === TYPES.SENTENCES
          ? html`<div class="field">
            ${toggle({
              id: 'cfgActiveListening',
              label: 'Escuta ativa',
              help: 'Ouça cada frase, tente compreendê-la e marque se entendeu ou quer revisar.',
              marked: screen.activeListening,
            })}
            ${
              screen.activeListening
                ? toggle({
                    id: 'cfgShadowing',
                    label: 'Modo shadowing',
                    help: 'Ouça sem ver a frase; ao terminar, você pode repetir, revelar ou continuar sem classificar.',
                    marked: screen.shadowingListening,
                  })
                : ''
            }
            ${toggle({
              id: 'cfgDictation',
              label: 'Modo ditado',
              help: 'Ouça a frase, digite o que entendeu e compare com o original.',
              marked: screen.dictationMode,
            })}
          </div>`
          : ''
      }
      ${
        screen.tipo === TYPES.WORDS
          ? html`<div class="field">
            ${toggle({
              id: 'cfgQuiz',
              label: 'Quiz de reconhecimento',
              help: screen.quizAvailable()
                ? 'Use os significados do arquivo; serão exibidas até quatro opções.'
                : 'Para usar o quiz, adicione significados a pelo menos duas palavras.',
              marked: screen.quizMode,
            })}
            ${
              screen.quizMode
                ? segmented({
                    nome: 'cfgDirecaoQuiz',
                    label: 'Direção do quiz',
                    value: screen.quizDirection,
                    options: [
                      { value: 'palavra-significado', label: 'Palavra → significado' },
                      { value: 'significado-palavra', label: 'Significado → palavra' },
                    ],
                  })
                : ''
            }
          </div>`
          : ''
      }
      <details class="more-options">
        <summary class="more-options__title">
          ⚙️ Mais opções
          <span class="text-soft text-small">voz, repetição, velocidade, pausa e ordem</span>
        </summary>
        <div class="grid-2">
      <div>
        <h3 class="section__title">🔊 Áudio</h3>
        ${voiceSelect({ id: 'cfgVoice' })}
        ${toggle({
          id: 'cfgAudio',
          label: `Falar cada ${screen.singularName} automaticamente`,
          help: 'Você também pode ouvir a qualquer momento pelo botão 🔊.',
          marked: c.audioAutomatico,
        })}
        ${segmented({
          nome: 'cfgRepeticoes',
          label: 'Repetir a pronúncia',
          value: c.repeticoes,
          options: [
            { value: 1, label: '1×' },
            { value: 2, label: '2×' },
            { value: 3, label: '3×' },
          ],
        })}
        ${segmented({
          nome: 'cfgPausaRepeticao',
          label: 'Pausa entre repetições',
          value: c.repetitionPauseMs,
          options: [
            { value: 0, label: '0 s' },
            { value: 450, label: '0,45 s' },
            { value: 1000, label: '1 s' },
            { value: 2000, label: '2 s' },
          ],
        })}
        ${speedControl({ id: 'cfgSpeed', value: c.velocidade })}
      </div>

      <div>
        <h3 class="section__title">⏱️ Sessão</h3>
        <div class="field">
          <label class="field__label" for="cfgPause">Pausa entre ${screen.nome} (segundos)</label>
          <div class="field__line">
            <input
              type="number"
              id="cfgPause"
              class="input input--short"
              min="${MIN_PAUSE}"
              max="${MAX_PAUSE}"
              step="0.5"
              value="${c.tempo}"
              inputmode="decimal"
            />
            <div class="chips">
              ${[1, 2, 3, 5].map(
                (s) => html`<button type="button" class="chip" data-pause="${s}">${s}s</button>`
              )}
            </div>
          </div>
          <p class="field__help">
            Com o áudio ligado, a pausa começa depois que a pronúncia termina.
          </p>
        </div>
        ${toggle({
          id: 'cfgShuffle',
          label: 'Ordem aleatória',
          help: 'Embaralhar ajuda a memorizar sem depender da sequência.',
          marked: c.embaralhar,
        })}
      </div>
        </div>
      </details>
    </div>

    <div class="card actions actions--between">
      <button type="button" class="btn btn--ghost" id="btnBackText">
        ← ${screen.material ? 'Voltar' : 'Editar texto'}
      </button>
      ${
        screen.resumeState
          ? html`<button type="button" class="btn btn--primary btn--large" id="btnResume">
              ▶ Continuar de onde parou (${screen.resumeState.indiceAtual + 1} de
              ${screen.resumeState.itens.length})
            </button>`
          : ''
      }
      <button type="button" class="btn btn--success btn--large" id="btnStart">
        ▶ Iniciar estudo
      </button>
    </div>
    ${/* Depois do botão: o aviso chega com as vozes e não pode empurrá-lo sob o clique. */ ''}
    ${voiceStatusBox()}
  `;
}

export function materialOriginHtml(screen) {
  const status = reviewStatus(screen.material.revisao);
  return html`
    <div class="card card--info">
      <p>
        <strong>📄 ${screen.material.titulo}</strong> — ${screen.availableItems.length} ${screen.nome}
      </p>
      ${screen.material.revisao ? html`<p>${reviewBadge(status)}</p>` : ''}
    </div>
  `;
}

export function bindSettings(screen) {
  const r = screen.root;
  const c = screen.config;
  const total = screen.availableItems.length;

  const summary = () => {
    const secondsPerItem =
      c.tempo +
      (c.audioAutomatico
        ? ((screen.tipo === TYPES.SENTENCES ? 2.5 : 1) * c.repeticoes) / c.velocidade +
          (c.repetitionPauseMs * Math.max(0, c.repeticoes - 1)) / 1000
        : 0);
    $('#sessionSummary', r).textContent =
      `≈ ${formatDuration(c.amount * secondsPerItem)} para ${c.amount} ${screen.nome}`;
  };

  $('#cfgLanguage', r).addEventListener('change', (e) => {
    c.idioma = e.target.value;
    settings.set('idiomaOrigem', c.idioma);
    screen.voiceSelect.update();
    screen.voiceStatus?.update();
  });
  screen.voiceSelect = bindVoiceSelect(
    r,
    'cfgVoice',
    () => c.idioma,
    () => c.velocidade
  );

  $('#cfgAudio', r).addEventListener('change', (e) => {
    c.audioAutomatico = e.target.checked;
    settings.set('audioAutomatico', c.audioAutomatico);
    summary();
  });
  if (screen.tipo === TYPES.SENTENCES) {
    $('#cfgActiveListening', r).addEventListener('change', (e) => {
      screen.activeListening = e.target.checked;
      if (screen.activeListening) screen.dictationMode = false;
      else screen.shadowingListening = false;
      screen.draw();
    });
    $('#cfgDictation', r).addEventListener('change', (e) => {
      screen.dictationMode = e.target.checked;
      if (screen.dictationMode) {
        screen.activeListening = false;
        screen.shadowingListening = false;
      }
      screen.draw();
    });
  }
  if (screen.tipo === TYPES.WORDS) {
    $('#cfgQuiz', r).disabled = !screen.quizAvailable();
    $('#cfgQuiz', r).addEventListener('change', (e) => {
      screen.quizMode = e.target.checked;
      screen.draw();
    });
    r.querySelectorAll('input[name="cfgDirecaoQuiz"]').forEach((input) =>
      input.addEventListener('change', () => {
        screen.quizDirection = segmentedValue(r, 'cfgDirecaoQuiz');
      })
    );
  }
  if (screen.tipo === TYPES.SENTENCES) {
    $('#cfgShadowing', r)?.addEventListener('change', (e) => {
      screen.shadowingListening = e.target.checked;
    });
  }
  r.querySelectorAll('input[name="cfgRepeticoes"]').forEach((input) =>
    input.addEventListener('change', () => {
      c.repeticoes = Number(segmentedValue(r, 'cfgRepeticoes'));
      settings.set('repeticoes', c.repeticoes);
      summary();
    })
  );
  r.querySelectorAll('input[name="cfgPausaRepeticao"]').forEach((input) =>
    input.addEventListener('change', () => {
      c.repetitionPauseMs = Number(segmentedValue(r, 'cfgPausaRepeticao')) || 0;
      summary();
    })
  );
  bindSpeed(r, 'cfgSpeed', (v) => {
    c.velocidade = v;
    settings.set('velocidadeFala', v);
    summary();
  });

  const pause = $('#cfgPause', r);
  const setPause = (value) => {
    const v = clamp(Number(value), MIN_PAUSE, MAX_PAUSE);
    if (!Number.isFinite(v)) return;
    c.tempo = v;
    pause.value = String(v);
    settings.setPause(screen.tipo, v);
    summary();
  };
  pause.addEventListener('change', () => setPause(pause.value || screen.config.tempo));
  r.querySelectorAll('[data-pause]').forEach((chip) =>
    chip.addEventListener('click', () => setPause(chip.dataset.pause))
  );

  const amount = $('#cfgAmount', r);
  amount.addEventListener('input', () => {
    c.amount = clamp(Number(amount.value), 1, total);
    $('#cfgAmountValue', r).textContent = String(c.amount);
    summary();
  });

  $('#cfgShuffle', r).addEventListener('change', (e) => {
    c.embaralhar = e.target.checked;
    settings.set('embaralhar', c.embaralhar);
  });

  $('#btnBackText', r).addEventListener('click', () => {
    if (screen.material) navigate(backOrigin(screen.route) ?? ROUTES.REVISAR);
    else screen.goTo(0);
  });
  $('#btnStart', r).addEventListener('click', () => {
    speaker.unlock();
    screen.startSession();
  });
  $('#btnResume', r)?.addEventListener('click', () => {
    speaker.unlock();
    const resumeState = screen.resumeState;
    screen.resumeState = null;
    screen.startSession(resumeState.itens, resumeState);
  });
  summary();
}
