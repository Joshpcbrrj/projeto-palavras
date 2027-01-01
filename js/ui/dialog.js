/**
 * Diálogo modal acessível: o único jeito de abrir um diálogo no app (substitui
 * confirm()/alert() nativos). Usa o <dialog> do navegador, que prende o foco e fecha com
 * Esc; o título e a mensagem rotulam o diálogo para leitores de tela, e o foco volta para
 * quem abriu.
 */

import { html, render } from '../core/dom.js';

let counter = 0;

/** Há um diálogo aberto? Os atalhos de teclado da tela por trás dele devem esperar. */
export const isDialogOpen = () => Boolean(document.querySelector('dialog[open]'));

/** Primeiro elemento que recebe o foco quando o diálogo não diz outro. */
function initialFocus(dialog) {
  return (
    dialog.querySelector('input, select, .btn--primary') ||
    dialog.querySelector('.btn--danger') ||
    dialog.querySelector('button')
  );
}

/**
 * Abre um diálogo modal.
 * @param {object} options
 * @param {*} options.titulo texto ou template `html`
 * @param {string} [options.mensagem] texto curto abaixo do título (descreve o diálogo)
 * @param {*} [options.detalhes] conteúdo extra com rolagem, abaixo da mensagem
 * @param {*} [options.corpo] conteúdo livre (campos, avisos e botões próprios)
 * @param {{valor: string, rotulo: string, estilo?: string}[]} [options.botoes] botões que
 *   fecham o diálogo devolvendo o próprio `valor`
 * @param {boolean} [options.largo] diálogo mais largo, para formulários
 * @param {boolean} [options.fecharNoFundo] clicar fora do diálogo fecha
 * @param {string} [options.idTitulo] id do título (padrão: um id único)
 * @param {string} [options.foco] seletor do elemento que recebe o foco ao abrir
 * @param {() => HTMLElement|null} [options.returnFocus] quem recebe o foco ao fechar, se quem
 *   abriu o diálogo não existe mais (a tela por trás foi redesenhada)
 * @param {(dialogo: HTMLDialogElement, fechar: Function) => void} [options.ligar] liga os
 *   eventos do conteúdo; chamada ao abrir e a cada `atualizar`
 * @param {() => void} [options.aoFechar] limpeza, chamada uma vez quando o diálogo fecha
 * @returns {{dialogo: HTMLDialogElement, fechado: Promise<string|null>,
 *   fechar: (valor?: string) => void, atualizar: (novas: object) => void}}
 *   `fechado` resolve com o valor do botão escolhido, ou null. Os elementos com
 *   `data-fechar` fecham o diálogo.
 */
export function openDialog(options) {
  const current = { ...options };
  const n = ++counter;
  const titleId = current.titleId || `dialogoTitulo${n}`;
  const messageId = `dialogoMensagem${n}`;
  const previous = document.activeElement;

  const dialog = document.createElement('dialog');
  dialog.className = current.wide ? 'dialog dialog--wide' : 'dialog';
  dialog.setAttribute('aria-labelledby', titleId);

  let resolveFn;
  const closed = new Promise((resolve) => (resolveFn = resolve));
  let finished = false;
  const finish = (value) => {
    if (finished) return;
    finished = true;
    dialog.remove();
    current.onClose?.();
    (previous?.isConnected ? previous : current.returnFocus?.())?.focus?.();
    resolveFn(value || null);
  };
  const close = (value = '') => {
    if (finished) return;
    if (typeof dialog.close === 'function' && dialog.open) dialog.close(value);
    finish(value);
  };

  const draw = () => {
    const { titulo: title, message, details, body, buttons } = current;
    if (message) dialog.setAttribute('aria-describedby', messageId);
    else dialog.removeAttribute('aria-describedby');
    const content = html`
      <h2 id="${titleId}" class="dialog__title">${title}</h2>
      ${message ? html`<p id="${messageId}" class="dialog__message">${message}</p>` : ''}
      ${
        // Com rolagem, a área precisa receber o foco para ser lida pelo teclado.
        details ? html`<div class="dialog__details" tabindex="0">${details}</div>` : ''
      }
      ${body || ''}
      ${
        buttons?.length
          ? html`<div class="dialog__actions">
            ${buttons.map(
              (b) =>
                html`<button class="btn btn--${b.style || 'secondary'}" value="${b.value}">
                  ${b.label}
                </button>`
            )}
          </div>`
          : ''
      }
    `;
    // Com botões, o formulário `method="dialog"` fecha o diálogo com o valor do botão.
    render(
      dialog,
      buttons?.length
        ? html`<form method="dialog" class="dialog__content">${content}</form>`
        : html`<div class="dialog__content">${content}</div>`
    );
  };

  dialog.addEventListener('close', () => finish(dialog.returnValue));
  dialog.addEventListener('cancel', (e) => {
    // Desistir do seletor de um campo de arquivo também dispara `cancel`, que borbulha até aqui.
    if (e.target !== dialog) return;
    e.preventDefault();
    close('');
  });
  dialog.addEventListener('click', (e) => {
    if (e.target.closest?.('[data-close]')) close('');
    else if (current.closeOnBackdrop && e.target === dialog) close('');
  });

  draw();
  document.body.appendChild(dialog);
  if (typeof dialog.showModal === 'function') dialog.showModal();
  else dialog.setAttribute('open', '');
  current.bind?.(dialog, close);
  (current.focus ? dialog.querySelector(current.focus) : initialFocus(dialog))?.focus();

  return {
    dialogo: dialog,
    closed,
    fechar: close,
    /**
     * Troca partes do conteúdo (título, mensagem, corpo...) e desenha de novo. O foco fica no
     * controle de mesmo `id`; sem `id`, quem chama diz para onde ele vai.
     */
    update(newOnes) {
      const active = document.activeElement;
      const focusedId = dialog.contains(active) ? active.id : '';
      Object.assign(current, newOnes);
      draw();
      current.bind?.(dialog, close);
      if (focusedId) document.getElementById(focusedId)?.focus({ preventScroll: true });
    },
  };
}

/**
 * Mostra um diálogo com várias opções.
 * @param {object} options
 * @param {string} options.titulo
 * @param {string} [options.mensagem]
 * @param {object|string} [options.detalhes] conteúdo extra abaixo da mensagem (template `html`)
 * @param {{valor: string, rotulo: string, estilo?: string}[]} options.botoes
 * @returns {Promise<string|null>} valor do botão escolhido, ou null se fechado
 */
export function choose({ titulo: title, message = '', details = '', buttons }) {
  return openDialog({ titulo: title, message, details, buttons, closeOnBackdrop: true }).closed;
}

/** Pergunta simples de confirmação. */
export async function confirmDialog({
  titulo: title,
  message,
  details,
  confirmDialog = 'Confirmar',
  cancel = 'Cancelar',
  perigo: danger = false,
}) {
  const choice = await choose({
    titulo: title,
    message,
    details,
    buttons: [
      { value: 'nao', label: cancel, style: 'ghost' },
      { value: 'sim', label: confirmDialog, style: danger ? 'danger' : 'primary' },
    ],
  });
  return choice === 'sim';
}

/** Pergunta antes de sair de uma tela com progresso que ainda não foi salvo em arquivo. */
export function confirmLeaveUnsaved() {
  return confirmDialog({
    titulo: 'Sair sem salvar o progresso?',
    message:
      'O progresso desta sessão existe só nesta página. Salve o Marcador, guarde-o num Caderno ou exporte um PDF ou EPUB antes de sair, ou ele será perdido.',
    confirmDialog: 'Sair sem salvar',
    cancel: 'Continuar aqui',
    perigo: true,
  });
}
