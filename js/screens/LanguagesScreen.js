/**
 * Subpágina Idiomas (E13, Decisão 74): os três modos de estudo de idiomas que ficavam na tela
 * inicial (Textos, Frases e Palavras), com os mesmos textos e as mesmas rotas, o "Texto com tradução",
 * que abre no editor geral (Decisão 125), e dois grupos
 * embaixo (Prompt 6): "Caderno", com o "Criar Caderno" do tipo Idiomas, e "Continuar", com o "Abrir
 * marcador" (o progresso salvo, Decisão 77).
 */

import { LESSON_TYPES, NOTEBOOK_TYPES } from '../config.js';
import { html, render } from '../core/dom.js';
import { ROUTES } from '../core/nav.js';
import { contentRoute } from '../study/content-editor.js';
import {
  NOTEBOOK_DEPS,
  bindProgressButton,
  createAndOpenNotebook,
  goAs,
  progressButtonHtml,
} from '../ui/homeActions.js';

export const LANGUAGES_TEXTS = Object.freeze({
  title: 'Idiomas',
  intro: 'Estude textos, frases e palavras com áudio.',
  back: 'Voltar ao início',
  notebook: 'Caderno',
  create: '📓 Criar Caderno de Idiomas',
  createHelp: 'Para juntar os conteúdos que você estuda, com revisão.',
  resume: 'Continuar',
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
          <div class="mode-grid mode-grid--two">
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
            <a class="mode mode--amber" href="#/${contentRoute(LESSON_TYPES.TRANSLATED)}">
              <span class="mode__icon" aria-hidden="true">🔁</span>
              <span class="mode__title">Texto com tradução</span>
              <span class="mode__description"
                >Escreva o texto e a sua tradução, trecho por trecho</span
              >
            </a>
          </div>
          <div class="languages__groups">
            <section class="card" aria-labelledby="languagesNotebook">
              <h2 class="outputs__heading" id="languagesNotebook">${t.notebook}</h2>
              <button
                type="button"
                class="btn btn--secondary"
                id="btnCreateLanguagesNotebook"
                aria-describedby="languagesNotebookHelp"
              >
                ${t.create}
              </button>
              <p class="field__help" id="languagesNotebookHelp">${t.createHelp}</p>
            </section>
            <section class="card" aria-labelledby="languagesResume">
              <h2 class="outputs__heading" id="languagesResume">${t.resume}</h2>
              ${progressButtonHtml({ button: 'btn btn--secondary' })}
            </section>
          </div>
        </section>
      `
    );
    root.querySelector('#btnCreateLanguagesNotebook').addEventListener('click', () => {
      const go = goAs(this.deps.go, {
        from: ROUTES.LANGUAGES,
        focus: '#btnCreateLanguagesNotebook',
      });
      createAndOpenNotebook({ ...this.deps, go }, { tipo: NOTEBOOK_TYPES.LANGUAGES });
    });
    bindProgressButton(root, ROUTES.LANGUAGES);
  }
}
