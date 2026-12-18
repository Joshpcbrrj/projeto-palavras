/**
 * Subpágina Idiomas (E13, Decisão 74): os três modos de estudo de idiomas que ficavam na tela
 * inicial (Textos, Frases e Palavras), com os mesmos textos e as mesmas rotas, o "Criar Caderno"
 * com o tipo Idiomas e o "Abrir marcador" (o progresso salvo, Decisão 77).
 */

import { NOTEBOOK_TYPES } from '../config.js';
import { html, render } from '../core/dom.js';
import { ROUTES } from '../core/nav.js';
import {
  NOTEBOOK_DEPS,
  bindProgressButton,
  createAndOpenNotebook,
  progressButtonHtml,
} from '../ui/homeActions.js';

export const LANGUAGES_TEXTS = Object.freeze({
  title: 'Idiomas',
  intro: 'Estude textos, frases e palavras com áudio.',
  back: 'Voltar ao início',
  create: '📓 Criar Caderno de Idiomas',
});

export class LanguagesScreen {
  /** @param {object} [deps] injetáveis para testes: create, open e go (ver `NOTEBOOK_DEPS`) */
  constructor({
    create = NOTEBOOK_DEPS.create,
    open = NOTEBOOK_DEPS.open,
    go = NOTEBOOK_DEPS.go,
  } = {}) {
    this.deps = { create, open, go };
  }

  build(root) {
    const t = LANGUAGES_TEXTS;
    render(
      root,
      html`
        <section class="screen screen--menu">
          <p class="back-link"><a href="#/"><span aria-hidden="true">←</span> ${t.back}</a></p>
          <div class="menu__header">
            <h1 class="menu__title">${t.title}</h1>
            <p class="text-soft">${t.intro}</p>
          </div>
          <div class="mode-grid">
            <a class="mode mode--blue" href="#/${ROUTES.TEXT}">
              <span class="mode__icon" aria-hidden="true">🎧</span>
              <span class="mode__title">Textos</span>
              <span class="mode__description">Cole um texto para ouvir frase a frase</span>
            </a>
            <a class="mode mode--pink" href="#/${ROUTES.SENTENCES}">
              <span class="mode__icon" aria-hidden="true">💬</span>
              <span class="mode__title">Frases</span>
              <span class="mode__description">Cole um texto com frases para praticar</span>
            </a>
            <a class="mode mode--violet" href="#/${ROUTES.WORDS}">
              <span class="mode__icon" aria-hidden="true">📖</span>
              <span class="mode__title">Palavras</span>
              <span class="mode__description">Cole palavras soltas, uma por linha</span>
            </a>
          </div>
          <div class="languages__actions">
            <button type="button" class="menu__review menu__create" id="btnCreateLanguagesNotebook">
              ${t.create}
            </button>
            ${progressButtonHtml()}
          </div>
        </section>
      `
    );
    root.querySelector('#btnCreateLanguagesNotebook').addEventListener('click', () => {
      createAndOpenNotebook(this.deps, { tipo: NOTEBOOK_TYPES.LANGUAGES });
    });
    bindProgressButton(root);
  }
}
