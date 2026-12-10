/**
 * Diálogo modal acessível: o único jeito de abrir um diálogo no app (substitui
 * confirm()/alert() nativos). Usa o <dialog> do navegador, que prende o foco e fecha com
 * Esc; o título e a mensagem rotulam o diálogo para leitores de tela, e o foco volta para
 * quem abriu.
 */

import { html, render } from '../core/dom.js';

let contador = 0;

/** Primeiro elemento que recebe o foco quando o diálogo não diz outro. */
function focoInicial(dialogo) {
  return (
    dialogo.querySelector('input, select, .btn--primario') ||
    dialogo.querySelector('.btn--perigo') ||
    dialogo.querySelector('button')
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
export function abrirDialogo(opcoes) {
  const atual = { ...opcoes };
  const n = ++contador;
  const idTitulo = atual.idTitulo || `dialogoTitulo${n}`;
  const idMensagem = `dialogoMensagem${n}`;
  const anterior = document.activeElement;

  const dialogo = document.createElement('dialog');
  dialogo.className = atual.largo ? 'dialogo dialogo--largo' : 'dialogo';
  dialogo.setAttribute('aria-labelledby', idTitulo);

  let resolver;
  const fechado = new Promise((resolve) => (resolver = resolve));
  let finalizado = false;
  const finalizar = (valor) => {
    if (finalizado) return;
    finalizado = true;
    dialogo.remove();
    atual.aoFechar?.();
    if (anterior?.isConnected && typeof anterior.focus === 'function') anterior.focus();
    resolver(valor || null);
  };
  const fechar = (valor = '') => {
    if (finalizado) return;
    if (typeof dialogo.close === 'function' && dialogo.open) dialogo.close(valor);
    finalizar(valor);
  };

  const desenhar = () => {
    const { titulo, mensagem, detalhes, corpo, botoes } = atual;
    if (mensagem) dialogo.setAttribute('aria-describedby', idMensagem);
    else dialogo.removeAttribute('aria-describedby');
    const conteudo = html`
      <h2 id="${idTitulo}" class="dialogo__titulo">${titulo}</h2>
      ${mensagem ? html`<p id="${idMensagem}" class="dialogo__mensagem">${mensagem}</p>` : ''}
      ${detalhes ? html`<div class="dialogo__detalhes">${detalhes}</div>` : ''} ${corpo || ''}
      ${
        botoes?.length
          ? html`<div class="dialogo__acoes">
            ${botoes.map(
              (b) =>
                html`<button class="btn btn--${b.estilo || 'secundario'}" value="${b.valor}">
                  ${b.rotulo}
                </button>`
            )}
          </div>`
          : ''
      }
    `;
    // Com botões, o formulário `method="dialog"` fecha o diálogo com o valor do botão.
    render(
      dialogo,
      botoes?.length
        ? html`<form method="dialog" class="dialogo__conteudo">${conteudo}</form>`
        : html`<div class="dialogo__conteudo">${conteudo}</div>`
    );
  };

  dialogo.addEventListener('close', () => finalizar(dialogo.returnValue));
  dialogo.addEventListener('cancel', (e) => {
    e.preventDefault();
    fechar('');
  });
  dialogo.addEventListener('click', (e) => {
    if (e.target.closest?.('[data-fechar]')) fechar('');
    else if (atual.fecharNoFundo && e.target === dialogo) fechar('');
  });

  desenhar();
  document.body.appendChild(dialogo);
  if (typeof dialogo.showModal === 'function') dialogo.showModal();
  else dialogo.setAttribute('open', '');
  atual.ligar?.(dialogo, fechar);
  (atual.foco ? dialogo.querySelector(atual.foco) : focoInicial(dialogo))?.focus();

  return {
    dialogo,
    fechado,
    fechar,
    /** Troca partes do conteúdo (título, mensagem, corpo...) e desenha de novo. */
    atualizar(novas) {
      Object.assign(atual, novas);
      desenhar();
      atual.ligar?.(dialogo, fechar);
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
export function escolher({ titulo, mensagem = '', detalhes = '', botoes }) {
  return abrirDialogo({ titulo, mensagem, detalhes, botoes, fecharNoFundo: true }).fechado;
}

/** Pergunta simples de confirmação. */
export async function confirmar({
  titulo,
  mensagem,
  detalhes,
  confirmar = 'Confirmar',
  cancelar = 'Cancelar',
  perigo = false,
}) {
  const escolha = await escolher({
    titulo,
    mensagem,
    detalhes,
    botoes: [
      { valor: 'nao', rotulo: cancelar, estilo: 'fantasma' },
      { valor: 'sim', rotulo: confirmar, estilo: perigo ? 'perigo' : 'primario' },
    ],
  });
  return escolha === 'sim';
}

/** Pergunta antes de sair de uma tela com progresso que ainda não foi salvo em arquivo. */
export function confirmarSaidaSemSalvar() {
  return confirmar({
    titulo: 'Sair sem salvar o progresso?',
    mensagem:
      'O progresso desta sessão existe só nesta página. Salve o progresso (JSON) ou exporte um PDF ou EPUB antes de sair, ou ele será perdido.',
    confirmar: 'Sair sem salvar',
    cancelar: 'Continuar aqui',
    perigo: true,
  });
}
