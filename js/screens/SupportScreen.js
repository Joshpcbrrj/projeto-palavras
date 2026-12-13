/**
 * Página "Apoie o projeto" (E13): os QR codes, os links e a cópia do endereço de Bitcoin que
 * ficavam no fim de todas as telas, com os mesmos textos e as mesmas imagens. O rodapé tem a
 * linha que abre esta página.
 */

import { html, render } from '../core/dom.js';
import { toast } from '../ui/toast.js';

const BITCOIN_ADDRESS = 'bc1qpavyz63u90f5y8mawj0lydn55hr3f9l9kum7mq';
const PIX_URL = 'https://nubank.com.br/cobrar/1i7whc/6b00f69e-18fc-4ede-8251-9aa5ab30882a';
const HIDDENSWAP_URL = 'https://hiddenswap.com/pay/U5SUjiUR';

/** Um QR code de 120 px, que também é link. */
const qrHtml = (href, src, alt, external = true) =>
  html`<a
    class="support__qr"
    href="${href}"
    ${external ? html`target="_blank" rel="noopener"` : ''}
  >
    <img src="${src}" alt="${alt}" width="120" height="120" loading="lazy" />
  </a>`;

export class SupportScreen {
  build(root) {
    render(
      root,
      html`
        <section class="screen support" aria-labelledby="supportTitle">
          <p class="back-link">
            <a href="#/"><span aria-hidden="true">←</span> Voltar ao início</a>
          </p>
          <h1 class="support__title" id="supportTitle">💜 Apoie o projeto</h1>
          <p class="support__text">
            O Aprendendo Palavras é gratuito e aberto. Se ele ajuda você a estudar, você pode
            apoiar o desenvolvimento.
          </p>
          <div class="support__options">
            <div class="support__option">
              <span class="support__name">Pix</span>
              ${qrHtml(PIX_URL, 'docs/img/donate-pix.png', 'QR code para apoiar com Pix')}
              <a
                class="btn btn--secondary btn--small"
                href="${PIX_URL}"
                target="_blank"
                rel="noopener"
                >Pagar com Pix</a
              >
            </div>
            <div class="support__option">
              <span class="support__name">Bitcoin (BlueWallet)</span>
              ${qrHtml(
                `bitcoin:${BITCOIN_ADDRESS}`,
                'docs/img/donate-bitcoin.png',
                'QR code para apoiar com Bitcoin pela BlueWallet',
                false
              )}
              <code class="support__address" data-i18n-ignore>${BITCOIN_ADDRESS}</code>
              <button
                type="button"
                class="btn btn--secondary btn--small"
                id="btnCopyBitcoin"
                data-address="${BITCOIN_ADDRESS}"
              >
                Copiar endereço
              </button>
            </div>
            <div class="support__option">
              <span class="support__name">Outras criptomoedas (HiddenSwap)</span>
              ${qrHtml(
                HIDDENSWAP_URL,
                'docs/img/donate-hiddenswap.png',
                'QR code para apoiar com outras criptomoedas pelo HiddenSwap'
              )}
              <a
                class="btn btn--secondary btn--small"
                href="${HIDDENSWAP_URL}"
                target="_blank"
                rel="noopener"
                >Pagar pelo HiddenSwap</a
              >
            </div>
          </div>
        </section>
      `
    );
    const button = root.querySelector('#btnCopyBitcoin');
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.address);
        toast.sucesso('Endereço copiado.');
      } catch {
        toast.erro('Não foi possível copiar. Selecione o endereço e copie manualmente.');
      }
    });
  }
}
