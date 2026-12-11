/**
 * Diálogo modal acessível: o único jeito de abrir um diálogo no app (substitui
 * confirm()/alert() nativos). Usa o <dialog> do navegador, que prende o foco e fecha com
 * Esc; o título e a mensagem rotulam o diálogo para leitores de tela, e o foco volta para
 * quem abriu.
 */

import { html, render } from '../core/dom.js';

let counter = 0;

/** Primeiro elemento que recebe o foco quando o diálogo não diz outro. */
function initialFocus(dialog) {
  return (
    dialog.querySelector('input, select, .btn--primario') ||
    dialog.querySelector('.btn--perigo') ||
    dialog.querySelector('button')
  );
}

/**
 * Abre um diálogo modal.
 * @param {object} opcoes
 * @param {*} opcoes.titulo texto ou template `html`
 * @param {string} [opcoes.mensagem] texto curto abaixo do título (descreve o diálogo)
 * @param {*} [opcoes.detalhes] conteúdo extra com rolagem, abaixo da mensagem
 * @param {*} [opcoes.corpo] conteúdo livre (campos, avisos e botões próprios)
 * @param {{valor: string, rotulo: string, estilo?: string}[]} [opcoes.botoes] botões que
 *   fecham o diálogo devolvendo o próprio `valor`
 * @param {boolean} [opcoes.largo] diálogo mais largo, para formulários
 * @param {boolean} [opcoes.fecharNoFundo] clicar fora do diálogo fecha
 * @param {string} [opcoes.idTitulo] id do título (padrão: um id único)
 * @param {string} [opcoes.foco] seletor do elemento que recebe o foco ao abrir
 * @param {(dialogo: HTMLDialogElement, fechar: Function) => void} [opcoes.ligar] liga os
 *   eventos do conteúdo; chamada ao abrir e a cada `atualizar`
 * @param {() => void} [opcoes.aoFechar] limpeza, chamada uma vez quando o diálogo fecha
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
  dialog.className = current.wide ? 'dialogo dialogo--largo' : 'dialogo';
  dialog.setAttribute('aria-labelledby', titleId);

  let resolveFn;
  const closed = new Promise((resolve) => (resolveFn = resolve));
  let finished = false;
  const finish = (value) => {
    if (finished) return;
    finished = true;
    dialog.remove();
    current.onClose?.();
    if (previous?.isConnected && typeof previous.focus === 'function') previous.focus();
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
      <h2 id="${titleId}" class="dialogo__titulo">${title}</h2>
      ${message ? html`<p id="${messageId}" class="dialogo__mensagem">${message}</p>` : ''}
      ${details ? html`<div class="dialogo__detalhes">${details}</div>` : ''} ${body || ''}
      ${
        buttons?.length
          ? html`<div class="dialogo__acoes">
            ${buttons.map(
              (b) =>
                html`<button class="btn btn--${b.style || 'secundario'}" value="${b.value}">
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
        ? html`<form method="dialog" class="dialogo__conteudo">${content}</form>`
        : html`<div class="dialogo__conteudo">${content}</div>`
    );
  };

  dialog.addEventListener('close', () => finish(dialog.returnValue));
  dialog.addEventListener('cancel', (e) => {
    e.preventDefault();
    close('');
  });
  dialog.addEventListener('click', (e) => {
    if (e.target.closest?.('[data-fechar]')) close('');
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
    /** Troca partes do conteúdo (título, mensagem, corpo...) e desenha de novo. */
    update(newOnes) {
      Object.assign(current, newOnes);
      draw();
      current.bind?.(dialog, close);
    },
  };
}

/**
 * Mostra um diálogo com várias opções.
 * @param {object} opcoes
 * @param {string} opcoes.titulo
 * @param {string} [opcoes.mensagem]
 * @param {object|string} [opcoes.detalhes] conteúdo extra abaixo da mensagem (template `html`)
 * @param {{valor: string, rotulo: string, estilo?: string}[]} opcoes.botoes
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
      { value: 'nao', label: cancel, style: 'fantasma' },
      { value: 'sim', label: confirmDialog, style: danger ? 'perigo' : 'primario' },
    ],
  });
  return choice === 'sim';
}

/** Pergunta antes de sair de uma tela com progresso que ainda não foi salvo em arquivo. */
export function confirmLeaveUnsaved() {
  return confirmDialog({
    titulo: 'Sair sem salvar o progresso?',
    message:
      'O progresso desta sessão existe só nesta página. Salve o progresso (JSON) ou exporte um PDF ou EPUB antes de sair, ou ele será perdido.',
    confirmDialog: 'Sair sem salvar',
    cancel: 'Continuar aqui',
    perigo: true,
  });
}
