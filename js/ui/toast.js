/**
 * Notificações curtas e não intrusivas.
 */

import { html, render } from '../core/dom.js';

const ICONS = { sucesso: '✓', erro: '✕', aviso: '!', info: 'i' };

function getContainer() {
  let container = document.getElementById('toasts');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toasts';
    container.className = 'toasts';
    container.setAttribute('role', 'status');
    container.setAttribute('aria-live', 'polite');
    document.body.appendChild(container);
  }
  return container;
}

/**
 * @param {string} mensagem
 * @param {'sucesso'|'erro'|'aviso'|'info'} [tipo='info']
 * @param {number} [duracao=3500]
 */
export function toast(message, type = 'info', duration = 3500) {
  const item = document.createElement('div');
  item.className = `toast toast--${type}`;
  render(
    item,
    html`<span class="toast__icone" aria-hidden="true">${ICONS[type] || 'i'}</span
      ><span>${message}</span>`
  );
  getContainer().appendChild(item);
  requestAnimationFrame(() => item.classList.add('toast--visivel'));

  const remove = () => {
    item.classList.remove('toast--visivel');
    setTimeout(() => item.remove(), 250);
  };
  setTimeout(remove, type === 'erro' ? Math.max(duration, 6000) : duration);
}

toast.sucesso = (m) => toast(m, 'sucesso');
toast.erro = (m) => toast(m, 'erro');
toast.aviso = (m) => toast(m, 'aviso');
toast.info = (m) => toast(m, 'info');
