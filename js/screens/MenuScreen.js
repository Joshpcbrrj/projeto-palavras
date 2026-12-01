/** Tela inicial: escolha entre estudar textos, frases, palavras ou revisar um PDF. */

import { html, render } from '../core/dom.js';
import { ROTAS } from '../core/nav.js';

export class MenuScreen {
  montar(raiz) {
    render(
      raiz,
      html`
        <section class="tela tela--menu">
          <div class="menu__cabecalho">
            <p class="menu__saudacao">Seu conteúdo. Seu ritmo. Seu material de estudo.</p>
            <h1 class="menu__titulo">O que você quer estudar?</h1>
            <p class="texto-suave">
              Transforme textos, frases e palavras em prática de escuta e arquivos para revisar
              quando quiser.
            </p>
          </div>
          <div class="grade-modos">
            <a class="modo modo--azul" href="#/${ROTAS.TEXTO}">
              <span class="modo__icone" aria-hidden="true">🎧</span>
              <span class="modo__titulo">Textos</span>
              <span class="modo__descricao">Cole um texto para ouvir frase a frase</span>
            </a>
            <a class="modo modo--rosa" href="#/${ROTAS.FRASES}">
              <span class="modo__icone" aria-hidden="true">💬</span>
              <span class="modo__titulo">Frases</span>
              <span class="modo__descricao">Cole um texto com frases para praticar</span>
            </a>
            <a class="modo modo--violeta" href="#/${ROTAS.PALAVRAS}">
              <span class="modo__icone" aria-hidden="true">📖</span>
              <span class="modo__titulo">Palavras</span>
              <span class="modo__descricao">Cole palavras soltas, uma por linha</span>
            </a>
          </div>
          <a class="menu__revisar" href="#/${ROTAS.REVISAR}">
            📂 Abrir PDF ou arquivo para estudar/revisar <span aria-hidden="true">→</span>
          </a>
        </section>
      `
    );
  }
}
