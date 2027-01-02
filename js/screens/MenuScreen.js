/**
 * Tela inicial organizada pelo Caderno (E13, Decisão 74, com o layout das Decisões 80 e 81 no
 * Prompt 3): a faixa "Manual do app" (só com o guia do idioma), as três ações do Caderno (Criar,
 * Abrir e Editar), "Criar conteúdo" (um cartão por tipo e "Mais tipos") e "Continuar" ("Abrir
 * conteúdo salvo", "Abrir marcador", "Verificar arquivo" e a faixa do calendário de revisões, com Caderno aberto). Os três modos de idiomas ficam na subpágina Idiomas.
 * A lógica fica em `study/home-actions.js`.
 */

import { DEFAULT_UI_LANGUAGE, MANUAL_GUIDES } from '../config.js';
import { html, render } from '../core/dom.js';
import { ROUTES, navigate } from '../core/nav.js';
import { settings } from '../services/settings.js';
import {
  CONTENT_CARDS,
  FILE_KINDS,
  MAIN_ACTIONS,
  manualGuide,
  moreContentTypes,
  notebookFilesTarget,
  openFileTarget,
} from '../study/home-actions.js';
import { NOTEBOOK_ACCEPT } from '../study/notebook-file-types.js';
import {
  CHOICE_DEPS,
  NOTEBOOK_DEPS,
  bindProgressButton,
  bindSavedContentButton,
  chooseAndRun,
  createAndOpenNotebook,
  goAs,
  progressButtonHtml,
  savedContentButtonHtml,
} from '../ui/homeActions.js';
import { rememberOpener } from '../ui/backLink.js';
import { openInViewer } from '../ui/fileViewerLink.js';
import { bindFileCheckButton, fileCheckButtonHtml } from '../ui/fileCheck.js';
import { calendarStripClick, calendarStripHtml, onNewDay } from '../ui/reviewCalendar.js';

/** Textos fixos da tela inicial (traduzidos pelo catálogo, nos 8 idiomas). */
export const HOME_TEXTS = Object.freeze({
  greeting: 'Seu conteúdo. Seu ritmo. Seus Cadernos.',
  title: 'O que você quer fazer hoje?',
  intro: 'Guarde, organize e revise o que você aprende, em Cadernos que são seus.',
  notebooks: 'Cadernos',
  createContent: 'Criar conteúdo',
  moreTypes: 'Mais tipos',
  readFormats: 'Escolha o formato do arquivo',
  continue: 'Continuar',
  manual: 'Manual do app',
  manualHelp: 'Tutorial com imagens, passo a passo',
  manualScreen: 'Ver na tela',
});

const uiLanguage = () => settings.get('idiomaInterface') || DEFAULT_UI_LANGUAGE;

/** Faixa "Manual do app" (Decisão 74e): os três botões visíveis, sem menu. Sem guia, nada. */
function manualStripHtml(guide) {
  if (!guide) return '';
  const t = HOME_TEXTS;
  return html`<div class="manual-strip" data-manual-strip>
    <p class="manual-strip__title">
      <span aria-hidden="true">📘</span> <strong id="manualStripTitle">${t.manual}</strong>
      <span class="manual-strip__help">${t.manualHelp}</span>
    </p>
    <nav class="manual-strip__actions" aria-labelledby="manualStripTitle">
      <a class="btn btn--primary btn--small" href="${guide.tela}">${t.manualScreen}</a>
      <a class="btn btn--secondary btn--small" href="${guide.pdf}" download
        ><span aria-hidden="true">⬇</span> PDF</a
      >
      <a class="btn btn--secondary btn--small" href="${guide.epub}" download
        ><span aria-hidden="true">⬇</span> EPUB</a
      >
    </nav>
  </div>`;
}

/** Um cartão das ações principais (os três são botões). */
function mainCardHtml(action) {
  return html`<li>
    <button type="button" class="home-card home-card--${action.key}" data-home-action="${action.key}">
      <span class="home-card__icon" aria-hidden="true">${action.icon}</span>
      <span class="home-card__title">${action.titulo}</span>
      <span class="home-card__description">${action.descricao}</span>
    </button>
  </li>`;
}

/** O conteúdo de um cartão de "Criar conteúdo". */
const contentCardBody = (card) =>
  html`<span class="content-card__icon" aria-hidden="true">${card.icon}</span>
    <span class="content-card__title">${card.titulo}</span>
    <span class="content-card__help">${card.ajuda}</span>`;

/**
 * Um cartão de "Criar conteúdo": um link para a tela do tipo; o Ler, um botão que abre o menu
 * dos formatos (D10).
 */
function contentCardHtml(card) {
  if (!card.ler) {
    return html`<li>
      <a class="content-card" href="${card.href}" data-content-card="${card.key}"
        >${contentCardBody(card)}</a
      >
    </li>`;
  }
  return html`<li class="content-card__read">
    <button
      type="button"
      class="content-card"
      data-content-card="${card.key}"
      aria-expanded="false"
      aria-controls="homeReadFormats"
    >
      ${contentCardBody(card)}
    </button>
    <ul class="home-files" id="homeReadFormats" aria-label="${HOME_TEXTS.readFormats}" hidden>
      ${FILE_KINDS.map(
        (kind) => html`<li>
          <button type="button" class="home-file" data-open-file="${kind.key}">
            <span class="home-file__label">${kind.label}</span>
            <span class="home-file__help">${kind.help}</span>
          </button>
        </li>`
      )}
    </ul>
  </li>`;
}

export class MenuScreen {
  /**
   * @param {object} [deps] injetáveis para testes: create (o diálogo "Criar Caderno" da E11),
   *   open (abre o Caderno criado no card), go (navega) e guides (os guias de uso por idioma)
   */
  constructor({
    create = NOTEBOOK_DEPS.create,
    open = NOTEBOOK_DEPS.open,
    go = NOTEBOOK_DEPS.go,
    guides = MANUAL_GUIDES,
  } = {}) {
    this.deps = { create, open, go };
    this.guides = guides;
    // A ação que espera o arquivo do Caderno (sem Caderno aberto, ou "Abrir outro arquivo").
    this.pendingAction = null;
  }

  /** Navega guardando a ação que abriu a tela: na volta, o foco vai ao botão dela. */
  goAs(key, go = this.deps.go) {
    return goAs(go, { from: ROUTES.MENU, focus: `[data-home-action="${key}"]` });
  }

  /** Dependências da escolha do Caderno: o seletor do Caderno leva a ação junto. */
  get choiceDeps() {
    return {
      ...CHOICE_DEPS,
      go: this.goAs('edit'),
      pick: (action) => {
        this.pendingAction = action;
        this.root.querySelector('#notebookFiles').click();
      },
    };
  }

  /** "Criar Caderno" (E11). */
  createNotebook(options = {}) {
    return createAndOpenNotebook({ ...this.deps, go: this.goAs('create') }, options);
  }

  build(root) {
    this.root = root;
    const t = HOME_TEXTS;
    this.guide = manualGuide(this.guides, uiLanguage());
    render(
      root,
      html`
        <section class="screen screen--menu">
          <div data-manual-host>${manualStripHtml(this.guide)}</div>
          <div class="menu__header">
            <p class="menu__greeting">${t.greeting}</p>
            <h1 class="menu__title">${t.title}</h1>
            <p class="text-soft">${t.intro}</p>
          </div>
          <nav class="home-actions" aria-label="${t.notebooks}">
            <ul class="home-actions__list">
              ${MAIN_ACTIONS.map(mainCardHtml)}
            </ul>
          </nav>
          <section class="home-section" aria-labelledby="homeCreateTitle">
            <h2 class="home-section__title" id="homeCreateTitle">${t.createContent}</h2>
            <ul class="content-cards">
              ${CONTENT_CARDS.map(contentCardHtml)}
            </ul>
            <nav class="home-more" aria-labelledby="homeMoreTitle">
              <h3 class="home-more__title" id="homeMoreTitle">${t.moreTypes}</h3>
              <ul class="home-shortcuts">
                ${moreContentTypes().map(
                  (entry) => html`<li>
                    <a class="home-shortcut" href="${entry.href}" data-more-type="${entry.type}"
                      >${entry.label}</a
                    >
                  </li>`
                )}
              </ul>
            </nav>
          </section>
          <section class="home-section" aria-labelledby="homeContinueTitle">
            <h2 class="home-section__title" id="homeContinueTitle">${t.continue}</h2>
            <div class="home-continue">
              ${savedContentButtonHtml()} ${progressButtonHtml()} ${fileCheckButtonHtml()}
            </div>
            <div data-home-calendar>${calendarStripHtml()}</div>
          </section>
          <input
            type="file"
            id="notebookFiles"
            accept="${NOTEBOOK_ACCEPT}"
            multiple
            hidden
            aria-label="Arquivos do Caderno"
          />
          <input type="file" id="homeFile" hidden aria-label="Arquivo para abrir" />
        </section>
      `
    );
    this.onLanguageChange = () => {
      this.drawManual();
      this.drawCalendar();
    };
    this.stopNewDay = onNewDay(() => this.drawCalendar());
    document.addEventListener('idioma-interface-alterado', this.onLanguageChange);
    this.bind(root);
  }

  unmount() {
    document.removeEventListener('idioma-interface-alterado', this.onLanguageChange);
    this.stopNewDay();
  }

  /** Redesenha a faixa do calendário: as datas e os textos já saem no idioma da interface. */
  drawCalendar() {
    render(this.root.querySelector('[data-home-calendar]'), calendarStripHtml());
  }

  /** Redesenha a faixa do manual só quando o guia muda com o idioma da interface. */
  drawManual() {
    const guide = manualGuide(this.guides, uiLanguage());
    if (guide === this.guide) return;
    this.guide = guide;
    render(this.root.querySelector('[data-manual-host]'), manualStripHtml(guide));
  }

  bind(root) {
    const notebookInput = root.querySelector('#notebookFiles');
    const fileInput = root.querySelector('#homeFile');
    const chosen = (input) => {
      const files = Array.from(input.files || []);
      input.value = '';
      return files;
    };

    root.querySelector('[data-home-action="create"]').addEventListener('click', () => {
      this.createNotebook();
    });
    root.querySelector('[data-home-action="open"]').addEventListener('click', () => {
      this.pendingAction = null;
      notebookInput.click();
    });
    notebookInput.addEventListener('change', () => {
      const files = chosen(notebookInput);
      if (!files.length) return;
      const { route } = notebookFilesTarget(files);
      const go = this.goAs(this.pendingAction ? 'edit' : 'open', navigate);
      go(route, this.pendingAction ? { files, then: this.pendingAction } : { files });
    });
    const edit = root.querySelector('[data-home-action="edit"]');
    edit.addEventListener('click', () => {
      // No WebKit, clicar não dá foco ao botão que abriu o diálogo.
      edit.focus();
      chooseAndRun(edit.dataset.homeAction, this.choiceDeps);
    });

    const read = root.querySelector('button[data-content-card="ler"]');
    const formats = root.querySelector('#homeReadFormats');
    read.addEventListener('click', () => {
      formats.hidden = !formats.hidden;
      read.setAttribute('aria-expanded', String(!formats.hidden));
    });
    for (const button of root.querySelectorAll('[data-open-file]')) {
      button.addEventListener('click', () => {
        const kind = FILE_KINDS.find((k) => k.key === button.dataset.openFile);
        this.fileKind = kind.key;
        fileInput.accept = kind.accept;
        fileInput.click();
      });
    }
    fileInput.addEventListener('change', () => {
      const files = chosen(fileInput);
      if (!files.length) return;
      const { route, file } = openFileTarget(this.fileKind, files);
      if (file) {
        openInViewer({ file, route: ROUTES.MENU, focus: 'button[data-content-card="ler"]' });
      } else navigate(route, { files });
    });

    // As telas de estudo voltam para Idiomas; aberta por aqui, Frases volta ao início.
    const sentences = `a[href="#/${ROUTES.SENTENCES}"]`;
    root
      .querySelector(sentences)
      .addEventListener('click', () =>
        rememberOpener(ROUTES.SENTENCES, { from: ROUTES.MENU, focus: sentences })
      );

    root.querySelector('[data-home-calendar]').addEventListener('click', calendarStripClick);
    bindSavedContentButton(root);
    bindProgressButton(root, ROUTES.MENU);
    bindFileCheckButton(root);
  }
}
