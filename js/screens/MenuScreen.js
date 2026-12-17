/**
 * Tela inicial organizada pelo Caderno (E13, Decisão 74): a faixa "Manual do app" (só com o
 * guia do idioma), as três ações do Caderno (Criar, Abrir e Editar), o lugar do calendário
 * (E14), os painéis "Lições" e "Abrir arquivo" e os atalhos por tipo, gerados do catálogo. Os
 * três modos de idiomas ficam na subpágina Idiomas. A lógica fica em `study/home-actions.js`.
 */

import { DEFAULT_UI_LANGUAGE, MANUAL_GUIDES } from '../config.js';
import { html, render } from '../core/dom.js';
import { navigate } from '../core/nav.js';
import { settings } from '../services/settings.js';
import {
  FILE_KINDS,
  LESSON_ACTIONS,
  MAIN_ACTIONS,
  homeShortcuts,
  manualGuide,
  notebookFilesTarget,
  openFileTarget,
} from '../study/home-actions.js';
import {
  CHOICE_DEPS,
  NOTEBOOK_DEPS,
  bindProgressButton,
  chooseAndRun,
  createAndOpenNotebook,
  progressButtonHtml,
  shortcutAction,
} from '../ui/homeActions.js';

/** Textos fixos da tela inicial (traduzidos pelo catálogo, nos 8 idiomas). */
export const HOME_TEXTS = Object.freeze({
  greeting: 'Seu conteúdo. Seu ritmo. Seus Cadernos.',
  title: 'O que você quer fazer hoje?',
  intro: 'Guarde, organize e revise o que você aprende, em Cadernos que são seus.',
  notebooks: 'Cadernos',
  lessonsAndFiles: 'Lições e arquivos',
  lessons: 'Lições e progresso',
  openFile: 'Abrir arquivo',
  openFileHelp: 'Um Caderno abre em "Cadernos abertos"; os outros arquivos abrem para estudar.',
  shortcuts: 'Atalhos rápidos',
  moreTypes: '+ mais tipos…',
  manual: 'Manual do app',
  manualHelp: 'Tutorial com imagens, passo a passo',
  manualScreen: 'Ver na tela',
});

const NOTEBOOK_ACCEPT = '.json,.pdf,.epub,application/json,application/pdf,application/epub+zip';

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

/** Uma entrada do painel "Lições": botão (escolhe o Caderno) ou link (o Gerenciar). */
function lessonActionHtml(action) {
  const content = html`<span aria-hidden="true">${action.icon}</span> ${action.texto}
    <span aria-hidden="true">→</span>`;
  return html`<li>
    ${
      action.href
        ? html`<a class="menu__review" href="${action.href}" data-lesson-action="${action.key}"
            >${content}</a
          >`
        : html`<button type="button" class="menu__review" data-lesson-action="${action.key}">
            ${content}
          </button>`
    }
  </li>`;
}

/** A ajuda de um atalho: cada nome num elemento, para a tradução de cada um. */
const shortcutHelpHtml = (help) =>
  html`<span class="home-shortcut__help"
    >${help.map((name, i) => html`${i ? ' · ' : ''}<span>${name}</span>`)}</span
  >`;

function shortcutHtml(shortcut) {
  const content = html`<span class="home-shortcut__label">${shortcut.label}</span>
    ${shortcutHelpHtml(shortcut.help)}`;
  return html`<li>
    ${
      shortcut.href
        ? html`<a class="home-shortcut" href="${shortcut.href}" data-shortcut="${shortcut.type}"
            >${content}</a
          >`
        : html`<button type="button" class="home-shortcut" data-shortcut="${shortcut.type}">
            ${content}
          </button>`
    }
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

  /** Dependências da escolha do Caderno: o seletor do Caderno leva a ação junto. */
  get choiceDeps() {
    return {
      ...CHOICE_DEPS,
      go: this.deps.go,
      pick: (action) => {
        this.pendingAction = action;
        this.root.querySelector('#notebookFiles').click();
      },
    };
  }

  /** "Criar Caderno" (E11), com o tipo do atalho já escolhido. */
  createNotebook(options = {}) {
    return createAndOpenNotebook(this.deps, options);
  }

  build(root) {
    this.root = root;
    const t = HOME_TEXTS;
    const shortcuts = homeShortcuts();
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
          <div data-home-calendar></div>
          <section class="home-section" aria-labelledby="homeLessonsFilesTitle">
            <h2 class="home-section__title" id="homeLessonsFilesTitle">${t.lessonsAndFiles}</h2>
            <div class="home-panels">
              <nav class="home-panel" aria-labelledby="homeLessonsTitle">
                <h3 class="home-panel__title" id="homeLessonsTitle">${t.lessons}</h3>
                <ul class="home-panel__list">
                  ${LESSON_ACTIONS.map(lessonActionHtml)}
                  <li>${progressButtonHtml()}</li>
                </ul>
              </nav>
              <nav class="home-panel" aria-labelledby="homeFilesTitle">
                <h3 class="home-panel__title" id="homeFilesTitle">${t.openFile}</h3>
                <ul class="home-files">
                  ${FILE_KINDS.map(
                    (kind) => html`<li>
                      <button type="button" class="home-file" data-open-file="${kind.key}">
                        <span class="home-file__label">${kind.label}</span>
                        <span class="home-file__help">${kind.help}</span>
                      </button>
                    </li>`
                  )}
                </ul>
                <p class="home-files__help text-soft text-small">${t.openFileHelp}</p>
              </nav>
            </div>
          </section>
          <section class="home-section" aria-labelledby="homeShortcutsTitle">
            <h2 class="home-section__title" id="homeShortcutsTitle">${t.shortcuts}</h2>
            <nav aria-labelledby="homeShortcutsTitle">
              <ul class="home-shortcuts">
                ${shortcuts.visible.map(shortcutHtml)}
                <li>
                  <button
                    type="button"
                    class="home-shortcut home-shortcut--more"
                    id="btnMoreTypes"
                    aria-expanded="false"
                    aria-controls="homeMoreTypes"
                  >
                    ${t.moreTypes}
                  </button>
                </li>
              </ul>
              <ul class="home-shortcuts" id="homeMoreTypes" hidden>
                ${shortcuts.more.map(shortcutHtml)}
              </ul>
            </nav>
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
    this.onLanguageChange = () => this.drawManual();
    document.addEventListener('idioma-interface-alterado', this.onLanguageChange);
    this.bind(root);
  }

  unmount() {
    document.removeEventListener('idioma-interface-alterado', this.onLanguageChange);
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
    const go = ({ route, groups }) => navigate(route, { groups });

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
      const { route, groups } = notebookFilesTarget(files);
      navigate(route, this.pendingAction ? { groups, then: this.pendingAction } : { groups });
    });
    for (const button of root.querySelectorAll(
      'button[data-home-action="edit"], button[data-lesson-action]'
    )) {
      const action = button.dataset.homeAction || button.dataset.lessonAction;
      button.addEventListener('click', () => {
        // No WebKit, clicar não dá foco ao botão que abriu o diálogo.
        button.focus();
        chooseAndRun(action, this.choiceDeps);
      });
    }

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
      if (files.length) go(openFileTarget(this.fileKind, files));
    });

    for (const shortcut of root.querySelectorAll('button[data-shortcut]')) {
      shortcut.addEventListener('click', () => {
        shortcut.focus();
        const tipo = shortcut.dataset.shortcut;
        shortcutAction(tipo, this.choiceDeps, () => this.createNotebook({ tipo }));
      });
    }
    const more = root.querySelector('#btnMoreTypes');
    const moreList = root.querySelector('#homeMoreTypes');
    more.addEventListener('click', () => {
      moreList.hidden = !moreList.hidden;
      more.setAttribute('aria-expanded', String(!moreList.hidden));
    });

    bindProgressButton(root);
  }
}
