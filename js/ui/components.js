/**
 * Componentes de interface reutilizados pelas telas.
 */

import { REVIEW_STEPS, LANGUAGES, SPEECH_RATE } from '../config.js';
import { $, html, render } from '../core/dom.js';
import { speaker, voices } from '../audio/index.js';
import { isHighQualityVoice } from '../audio/voices.js';
import { settings } from '../services/settings.js';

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
    } else if (!voices.vozes.length) {
      notice.textContent = 'Carregando vozes do dispositivo…';
      notice.className = 'field__help';
    } else if (!list.length) {
      notice.textContent = `Nenhuma voz de ${LANGUAGES[language]?.nome || language} instalada neste dispositivo. A pronúncia pode sair com sotaque de outro idioma. Instale a voz nas configurações de fala do sistema.`;
      notice.className = 'field__help field__help--notice';
    } else {
      const good = list.filter(isHighQualityVoice).length;
      notice.textContent = good
        ? `${list.length} voz(es) disponível(is). ★ indica vozes mais naturais.`
        : `${list.length} voz(es) disponível(is). Dica: no Edge e no Chrome há vozes online mais naturais.`;
      notice.className = 'field__help';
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
