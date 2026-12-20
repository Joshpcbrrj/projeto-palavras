/**
 * Linha de estado do salvamento (Estabilização 11): o ícone e a frase de `saveStatus`, num
 * `role="status"` que existe desde o desenho da tela, para o leitor de tela anunciar cada troca
 * sem tirar o foco. Redesenha só quando o estado muda, para não repetir o anúncio a cada tecla.
 */

import { html, render } from '../core/dom.js';

/** O conteúdo da linha (ícone e textos). */
export const saveStatusContentHtml = ({ icon, title, detail }) =>
  html`<span class="save-status__icon" aria-hidden="true">${icon}</span>
    <span class="save-status__text"
      ><strong>${title}</strong>${detail ? html`<small>${detail}</small>` : ''}</span
    >`;

const statusKey = (status) => (status ? `${status.state}|${status.title}|${status.detail}` : '');

/**
 * A linha inteira (`data-save-status`), já com o estado, ou vazia.
 * @param {object|null} [status] de `saveStatus`
 */
export const saveStatusHtml = (status = null) =>
  html`<div
    class="save-status${status ? ` save-status--${status.state}` : ''}"
    role="status"
    data-save-status
    data-save-state="${status?.state ?? ''}"
    data-save-key="${statusKey(status)}"
  >${status ? saveStatusContentHtml(status) : ''}</div>`;

/**
 * Mostra o estado na linha. Sem mudança (o mesmo estado e o mesmo texto), não mexe no DOM.
 * @param {HTMLElement|null} host a linha (`saveStatusHtml`)
 * @param {object|null} status de `saveStatus`; `null` esvazia a linha
 */
export function showSaveStatus(host, status) {
  if (!host) return;
  const key = statusKey(status);
  if (host.dataset.saveKey === key) return;
  host.dataset.saveKey = key;
  host.dataset.saveState = status?.state ?? '';
  host.className = `save-status${status ? ` save-status--${status.state}` : ''}`;
  render(host, status ? saveStatusContentHtml(status) : '');
}
