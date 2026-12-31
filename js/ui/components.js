/**
 * Componentes de interface reutilizados pelas telas.
 */

import { REVIEW_STEPS, LANGUAGES, SPEECH_RATE } from '../config.js';
import { $, html, render } from '../core/dom.js';
import { ROUTES } from '../core/nav.js';
import { speaker, voices } from '../audio/index.js';
import { VOICE_STATUS, baseLanguage, isHighQualityVoice } from '../audio/voices.js';
import { detectSystem, installHelp } from '../audio/voice-help.js';
import { settings } from '../services/settings.js';
import { keepFocusInPlace } from './focusScroll.js';

export function screenHeader({ icon, titulo: title, subtitle, extra = '' }) {
  return html`
    <header class="screen__header">
      <div class="screen__icon" aria-hidden="true">${icon}</div>
      <div class="screen__titles">
        <h2 class="screen__title">${title}</h2>
        ${subtitle ? html`<p class="screen__subtitle">${subtitle}</p>` : ''}
      </div>
      ${extra}
    </header>
  `;
}

/**
 * Caminho de volta das telas de Textos, Frases e Palavras para a subpágina Idiomas (E13), que
 * tem o "Voltar ao início". Sempre o mesmo destino: nada guarda de onde a pessoa veio.
 */
export function languagesBackLink() {
  return html`<p class="back-link">
    <a href="#/${ROUTES.LANGUAGES}" data-back-languages
      ><span aria-hidden="true">←</span> Idiomas</a
    >
  </p>`;
}

/** Indicador de etapas (1 Texto → 2 Configurar → 3 Estudar → 4 Resultado). */
export function steps(names, current) {
  return html`
    <ol class="steps" aria-label="Etapas">
      ${names.map(
        (name, i) => html`
          <li
            class="steps__item ${i < current ? 'steps__item--done' : ''} ${
              i === current ? 'steps__item--current' : ''
            }"
            ${i === current ? html`aria-current="step"` : ''}
          >
            <span class="steps__number">${i < current ? '✓' : i + 1}</span>
            <span class="steps__name">${name}</span>
          </li>
        `
      )}
    </ol>
  `;
}

export function languageSelect({ id, value, label = 'Idioma da pronúncia' }) {
  return html`
    <div class="field">
      <label class="field__label" for="${id}">${label}</label>
      <select id="${id}" class="input">
        ${Object.entries(LANGUAGES).map(
          ([code, info]) =>
            html`<option value="${code}" ${code === value ? html`selected` : ''}>
              ${info.flag} ${info.nome}
            </option>`
        )}
      </select>
    </div>
  `;
}

export function voiceSelect({ id }) {
  return html`
    <div class="field">
      <label class="field__label" for="${id}">Voz</label>
      <div class="field__line">
        <select id="${id}" class="input" aria-describedby="${id}Notice"></select>
        <button
          type="button"
          class="btn btn--secondary btn--icon"
          id="${id}Test"
          title="Testar voz"
          aria-label="Testar voz"
        >
          ▶
        </button>
      </div>
      <p class="field__help" id="${id}Notice"></p>
<p class="field__help">Antes de usar vozes online, o app pede sua autorização. Você pode escolher uma voz local disponível ou estudar sem áudio.</p>
    </div>
  `;
}

/**
 * Preenche e conecta um seletor de voz.
 * @param {HTMLElement} root elemento que contém o seletor
 * @param {string} id id usado em `voiceSelect`
 * @param {() => string} getLanguage idioma atualmente selecionado na tela
 * @param {() => number} [getSpeed]
 * @returns {{atualizar: () => void, destruir: () => void}}
 */
export function bindVoiceSelect(
  root,
  id,
  getLanguage,
  getSpeed = () => settings.get('velocidadeFala')
) {
  const select = $(`#${id}`, root);
  const notice = $(`#${id}Notice`, root);
  const test = $(`#${id}Test`, root);

  const update = () => {
    if (!select) return;
    const language = getLanguage();
    const list = voices.list(language);
    const preferred = settings.getVoice(language);
    const best = list[0];

    render(
      select,
      html`
        <option value="">${best ? `Automática (${best.name})` : 'Automática'}</option>
        ${list.map(
          (voice) =>
            html`<option
              value="${voice.voiceURI}"
              ${voice.voiceURI === preferred ? html`selected` : ''}
            >
              ${isHighQualityVoice(voice) ? '★ ' : ''}${voice.name} (${voice.lang})
            </option>`
        )}
      `
    );

    if (!speaker.available) {
      notice.textContent = 'Este navegador não oferece síntese de voz. Use Chrome, Edge ou Safari.';
      notice.className = 'field__help field__help--notice';
    } else if (!voices.vozes.length && !voices.settled) {
      notice.textContent = 'Carregando vozes do dispositivo…';
      notice.className = 'field__help field__help--voice';
    } else if (!list.length) {
      // Curto, como os outros estados: o aviso completo fica em `voiceStatusBox`.
      notice.textContent = `Nenhuma voz de ${languageName(language)} neste dispositivo.`;
      notice.className = 'field__help field__help--voice';
    } else {
      const good = list.filter(isHighQualityVoice).length;
      notice.textContent = good
        ? `${list.length} voz(es) disponível(is). ★ indica vozes mais naturais.`
        : `${list.length} voz(es) disponível(is). Dica: no Edge e no Chrome há vozes online mais naturais.`;
      notice.className = 'field__help field__help--voice';
    }
  };

  const onSelectChange = () => voices.setPreferred(getLanguage(), select.value);
  const onTest = () => {
    const language = getLanguage();
    speaker.speak(LANGUAGES[language]?.sample || 'Olá!', {
      idioma: language,
      velocidade: getSpeed(),
    });
  };

  select?.addEventListener('change', onSelectChange);
  test?.addEventListener('click', onTest);
  const remove = voices.onChange(update);
  update();
  voices.carregar().then(update);

  return {
    update,
    destroy() {
      remove();
      select?.removeEventListener('change', onSelectChange);
      test?.removeEventListener('click', onTest);
    },
  };
}

/** Lugar do aviso de voz do idioma do material; `bindVoiceStatus` preenche. */
export function voiceStatusBox() {
  return html`<div class="voice-status" data-voice-status role="status" hidden></div>`;
}

/** Nome do idioma de uma voz (`en_US` → "Inglês (EUA)"); fora de `LANGUAGES`, o código. */
function languageName(code) {
  const key = Object.keys(LANGUAGES).find(
    (k) => k.toLowerCase() === String(code).replace('_', '-').toLowerCase()
  );
  return key ? LANGUAGES[key].nome : String(code);
}

function systemSteps(system, name) {
  return html`
    <ol class="voice-status__steps">
      ${system.passos.map((step) => html`<li>${step.replace('{t}', name)}</li>`)}
    </ol>
    ${system.comando ? html`<pre class="voice-status__command"><code>${system.comando}</code></pre>` : ''}
  `;
}

/**
 * Conteúdo do aviso de voz para um estado de `voiceStatus` (vazio quando a voz é a da
 * variante pedida). Sem voz, traz os passos para instalar uma no sistema detectado.
 * @param {{ state: string, lang: string|null }} status
 * @param {string} language idioma do material
 * @param {string|null} system resultado de `detectSystem`
 */
export function voiceStatusContent(status, language, system) {
  const name = languageName(language);
  if (status.state === VOICE_STATUS.BASE) {
    return html`
      <p>Sem voz de ${name} neste dispositivo.</p>
      <p>Usando uma voz de ${languageName(status.lang)}.</p>
    `;
  }
  if (status.state === VOICE_STATUS.ONLINE_ONLY) {
    return html`<p>A voz de ${name} deste dispositivo precisa de internet.</p>`;
  }
  if (status.state !== VOICE_STATUS.NONE) return '';
  const { current, others } = installHelp(system);
  return html`
    <p class="voice-status__title">Nenhuma voz de ${name} neste dispositivo.</p>
    <p>O app não usa a voz de outro idioma: instale uma voz de ${name} para ouvir o material.</p>
    ${
      baseLanguage(language) === 'en'
        ? html`<p>O MP3 com o Kokoro funciona em inglês mesmo sem voz instalada.</p>`
        : ''
    }
    <details class="voice-status__help">
      <summary>Como instalar uma voz</summary>
      ${current ? html`<p class="voice-status__system">${current.nome}</p>${systemSteps(current, name)}` : ''}
      <details class="voice-status__others" ${current ? '' : html`open`}>
        <summary>Outros sistemas</summary>
        ${others.map(
          (system) =>
            html`<p class="voice-status__system">${system.nome}</p>${systemSteps(system, name)}`
        )}
      </details>
    </details>
  `;
}

/**
 * Conecta os avisos de voz (`voiceStatusBox`) dentro de `root` ao idioma do material. O aviso
 * acompanha a chegada das vozes (`voiceschanged`) e some quando a voz aparece. Nada é
 * guardado: na próxima visita, o aviso volta enquanto faltar a voz.
 * @param {HTMLElement} root
 * @param {() => string} getLanguage
 * @returns {{ update: () => void, destroy: () => void }}
 */
export function bindVoiceStatus(root, getLanguage, nav = globalThis.navigator) {
  const boxes = [...root.querySelectorAll('[data-voice-status]')];
  const system = detectSystem(nav || {});
  let shown = null;

  const update = () => {
    const language = getLanguage();
    // Sem síntese, o aviso do seletor de voz já explica; enquanto as vozes carregam, espera.
    const status =
      speaker.available && voices.settled ? voices.status(language) : { state: null, lang: null };
    const key = `${language}|${status.state}|${status.lang}`;
    // Sem mudança, não redesenha: não fecha o "Como instalar" aberto nem repete a leitura.
    if (key === shown) return;
    shown = key;
    const content = voiceStatusContent(status, language, system);
    keepFocusInPlace(() => {
      for (const box of boxes) {
        render(box, content);
        box.hidden = !content;
        box.classList.toggle('voice-status--none', status.state === VOICE_STATUS.NONE);
      }
    });
  };

  const remove = voices.onChange(update);
  update();
  if (!voices.settled) voices.carregar().then(update);

  return { update, destroy: remove };
}

export function speedControl({ id, value, label = 'Velocidade da fala' }) {
  const { min, max, stepValue } = SPEECH_RATE;
  return html`
    <div class="field">
      <label class="field__label" for="${id}">${label}</label>
      <div class="speed-control">
        <button
          type="button"
          class="btn btn--secondary btn--icon btn--small"
          data-speed="-"
          aria-label="Diminuir velocidade"
        >
          −
        </button>
        <input
          type="range"
          id="${id}"
          class="band"
          min="${min}"
          max="${max}"
          step="${stepValue}"
          value="${value}"
        />
        <button
          type="button"
          class="btn btn--secondary btn--icon btn--small"
          data-speed="+"
          aria-label="Aumentar velocidade"
        >
          +
        </button>
        <output class="pill" for="${id}" id="${id}Value">${formatSpeed(value)}</output>
      </div>
    </div>
  `;
}

export function formatSpeed(value) {
  return `${Number(value).toFixed(2).replace(/0$/, '').replace(/\.0$/, '')}×`;
}

/** Conecta o controle de velocidade; chama `onChange(valor)` a cada alteração. */
export function bindSpeed(root, id, onChange) {
  const track = $(`#${id}`, root);
  const output = $(`#${id}Value`, root);
  if (!track) return;
  const { min, max, stepValue } = SPEECH_RATE;
  const apply = (value) => {
    const v = Math.round(Math.min(max, Math.max(min, value)) / stepValue) * stepValue;
    track.value = String(v);
    output.textContent = formatSpeed(v);
    onChange(Number(v.toFixed(2)));
  };
  track.addEventListener('input', () => apply(Number(track.value)));
  track.parentElement.querySelectorAll('[data-speed]').forEach((button) => {
    button.addEventListener('click', () =>
      apply(Number(track.value) + (button.dataset.speed === '+' ? stepValue : -stepValue))
    );
  });
}

export function toggle({ id, label, help = '', marked = false }) {
  return html`
    <label class="toggle" for="${id}">
      <input type="checkbox" id="${id}" class="toggle__input" ${marked ? html`checked` : ''} />
      <span class="toggle__track" aria-hidden="true"></span>
      <span class="toggle__text">
        <span class="toggle__label">${label}</span>
        ${help ? html`<span class="toggle__help">${help}</span>` : ''}
      </span>
    </label>
  `;
}

/** Grupo de botões de escolha única (ex.: repetições 1×, 2×, 3×). */
export function segmented({ nome: name, label, options, value }) {
  return html`
    <fieldset class="field">
      <legend class="field__label">${label}</legend>
      <div class="segmented" role="radiogroup">
        ${options.map(
          (o) => html`
            <label class="segmented__option">
              <input
                type="radio"
                name="${name}"
                value="${o.value}"
                ${String(o.value) === String(value) ? html`checked` : ''}
              />
              <span>${o.label}</span>
            </label>
          `
        )}
      </div>
    </fieldset>
  `;
}

export function segmentedValue(root, name) {
  return $(`input[name="${name}"]:checked`, root)?.value;
}

const REVIEW_CLASSES = {
  atrasada: 'badge--danger',
  hoje: 'badge--notice',
  futura: 'badge--success',
  'sem-data': 'badge--neutral',
};

export function reviewBadge(status) {
  return html`<span class="badge ${REVIEW_CLASSES[status.state]}">${status.texto}</span>`;
}

export function emptyState({ icon, titulo: title, texto: text }) {
  return html`
    <div class="empty">
      <div class="empty__icon" aria-hidden="true">${icon}</div>
      <p class="empty__title">${title}</p>
      ${text ? html`<p class="empty__text">${text}</p>` : ''}
    </div>
  `;
}

/** Opções de agendamento da próxima revisão usadas nas exportações. */
export function reviewSelect({ id, suggestedStep = 0, intervals = REVIEW_STEPS }) {
  return html`
    <div class="field">
      <label class="field__label" for="${id}">Próxima revisão</label>
      <select id="${id}" class="input">
        ${intervals.map(
          (days, i) =>
            html`<option
              value="${days}"
              ${i === Math.min(suggestedStep, intervals.length - 1) ? html`selected` : ''}
            >
              ${days === 1 ? 'Amanhã' : `Em ${days} dias`}${
                i === Math.min(suggestedStep, intervals.length - 1) ? ' (recomendado)' : ''
              }
            </option>`
        )}
        <option value="0">Não agendar</option>
      </select>
    </div>
  `;
}
