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
    <header class="tela__cabecalho">
      <div class="tela__icone" aria-hidden="true">${icon}</div>
      <div class="tela__titulos">
        <h2 class="tela__titulo">${title}</h2>
        ${subtitle ? html`<p class="tela__subtitulo">${subtitle}</p>` : ''}
      </div>
      ${extra}
    </header>
  `;
}

/** Indicador de etapas (1 Texto → 2 Configurar → 3 Estudar → 4 Resultado). */
export function steps(names, current) {
  return html`
    <ol class="etapas" aria-label="Etapas">
      ${names.map(
        (name, i) => html`
          <li
            class="etapas__item ${i < current ? 'etapas__item--feita' : ''} ${
              i === current ? 'etapas__item--atual' : ''
            }"
            ${i === current ? html`aria-current="step"` : ''}
          >
            <span class="etapas__numero">${i < current ? '✓' : i + 1}</span>
            <span class="etapas__nome">${name}</span>
          </li>
        `
      )}
    </ol>
  `;
}

export function languageSelect({ id, value, label = 'Idioma da pronúncia' }) {
  return html`
    <div class="campo">
      <label class="campo__rotulo" for="${id}">${label}</label>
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
    <div class="campo">
      <label class="campo__rotulo" for="${id}">Voz</label>
      <div class="campo__linha">
        <select id="${id}" class="input" aria-describedby="${id}Aviso"></select>
        <button
          type="button"
          class="btn btn--secundario btn--icone"
          id="${id}Testar"
          title="Testar voz"
          aria-label="Testar voz"
        >
          ▶
        </button>
      </div>
      <p class="campo__ajuda" id="${id}Aviso"></p>
    </div>
  `;
}

/**
 * Preenche e conecta um seletor de voz.
 * @param {HTMLElement} raiz elemento que contém o seletor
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
  const notice = $(`#${id}Aviso`, root);
  const test = $(`#${id}Testar`, root);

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
      notice.className = 'campo__ajuda campo__ajuda--aviso';
    } else if (!voices.vozes.length) {
      notice.textContent = 'Carregando vozes do dispositivo…';
      notice.className = 'campo__ajuda';
    } else if (!list.length) {
      notice.textContent = `Nenhuma voz de ${LANGUAGES[language]?.nome || language} instalada neste dispositivo. A pronúncia pode sair com sotaque de outro idioma. Instale a voz nas configurações de fala do sistema.`;
      notice.className = 'campo__ajuda campo__ajuda--aviso';
    } else {
      const good = list.filter(isHighQualityVoice).length;
      notice.textContent = good
        ? `${list.length} voz(es) disponível(is). ★ indica vozes mais naturais.`
        : `${list.length} voz(es) disponível(is). Dica: no Edge e no Chrome há vozes online mais naturais.`;
      notice.className = 'campo__ajuda';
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
    <div class="campo">
      <label class="campo__rotulo" for="${id}">${label}</label>
      <div class="controle-velocidade">
        <button
          type="button"
          class="btn btn--secundario btn--icone btn--pequeno"
          data-velocidade="-"
          aria-label="Diminuir velocidade"
        >
          −
        </button>
        <input
          type="range"
          id="${id}"
          class="faixa"
          min="${min}"
          max="${max}"
          step="${stepValue}"
          value="${value}"
        />
        <button
          type="button"
          class="btn btn--secundario btn--icone btn--pequeno"
          data-velocidade="+"
          aria-label="Aumentar velocidade"
        >
          +
        </button>
        <output class="pilula" for="${id}" id="${id}Valor">${formatSpeed(value)}</output>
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
  const output = $(`#${id}Valor`, root);
  if (!track) return;
  const { min, max, stepValue } = SPEECH_RATE;
  const apply = (value) => {
    const v = Math.round(Math.min(max, Math.max(min, value)) / stepValue) * stepValue;
    track.value = String(v);
    output.textContent = formatSpeed(v);
    onChange(Number(v.toFixed(2)));
  };
  track.addEventListener('input', () => apply(Number(track.value)));
  track.parentElement.querySelectorAll('[data-velocidade]').forEach((button) => {
    button.addEventListener('click', () =>
      apply(Number(track.value) + (button.dataset.velocidade === '+' ? stepValue : -stepValue))
    );
  });
}

export function toggle({ id, label, help = '', marked = false }) {
  return html`
    <label class="alternador" for="${id}">
      <input type="checkbox" id="${id}" class="alternador__input" ${marked ? html`checked` : ''} />
      <span class="alternador__trilho" aria-hidden="true"></span>
      <span class="alternador__texto">
        <span class="alternador__rotulo">${label}</span>
        ${help ? html`<span class="alternador__ajuda">${help}</span>` : ''}
      </span>
    </label>
  `;
}

/** Grupo de botões de escolha única (ex.: repetições 1×, 2×, 3×). */
export function segmented({ nome: name, label, options, value }) {
  return html`
    <fieldset class="campo">
      <legend class="campo__rotulo">${label}</legend>
      <div class="segmentado" role="radiogroup">
        ${options.map(
          (o) => html`
            <label class="segmentado__opcao">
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
  atrasada: 'selo--perigo',
  hoje: 'selo--aviso',
  futura: 'selo--sucesso',
  'sem-data': 'selo--neutro',
};

export function reviewBadge(status) {
  return html`<span class="selo ${REVIEW_CLASSES[status.state]}">${status.texto}</span>`;
}

export function emptyState({ icon, titulo: title, texto: text }) {
  return html`
    <div class="vazio">
      <div class="vazio__icone" aria-hidden="true">${icon}</div>
      <p class="vazio__titulo">${title}</p>
      ${text ? html`<p class="vazio__texto">${text}</p>` : ''}
    </div>
  `;
}

/** Opções de agendamento da próxima revisão usadas nas exportações. */
export function reviewSelect({ id, suggestedStep = 0, intervals = REVIEW_STEPS }) {
  return html`
    <div class="campo">
      <label class="campo__rotulo" for="${id}">Próxima revisão</label>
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
