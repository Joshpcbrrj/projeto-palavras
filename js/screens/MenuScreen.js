/**
 * Tela inicial: escolha entre estudar textos, frases ou palavras, criar um Caderno (E11), as
 * áreas PDF e EPUB (abrir, revisar e gerenciar o Caderno) ou continuar um progresso salvo em JSON.
 */

import { TYPES } from '../config.js';
import { html, render } from '../core/dom.js';
import { REVIEW_AREAS, ROUTES, navigate } from '../core/nav.js';
import { readProgressFile } from '../study/progress.js';
import { openCreatedNotebook } from '../ui/openNotebooks.js';
import { toast } from '../ui/toast.js';
import { WRITTEN_LESSON_TEXTS, openCreateWrittenNotebook } from '../ui/writtenLesson.js';

/**
 * Áreas por formato da tela inicial (Decisão 8, Prompt 25): cada uma reúne abrir o arquivo
 * para estudar ou revisar, revisar o Caderno (o card "Cadernos abertos" da tela Revisar) e
 * gerenciar o Caderno (o do EPUB desde o Prompt 26). Os modos de estudo e o progresso em JSON
 * ficam fora das áreas.
 */
export const FORMAT_AREAS = Object.freeze([
  {
    id: 'menuPdf',
    titulo: 'PDF',
    entradas: [
      {
        key: 'abrir-pdf',
        texto: '📂 Abrir PDF ou arquivo para estudar/revisar',
        href: `#/${ROUTES.REVISAR}?area=${REVIEW_AREAS.PDF}`,
      },
      {
        key: 'revisar-pdf',
        texto: '📓 Revisar Caderno (PDF)',
        href: `#/${ROUTES.REVISAR}?area=${REVIEW_AREAS.NOTEBOOKS_PDF}`,
      },
      {
        key: 'gerenciar-pdf',
        texto: '🗂️ Gerenciar Caderno (PDF)',
        href: `#/${ROUTES.MANAGE_PDF}`,
      },
    ],
  },
  {
    id: 'menuEpub',
    titulo: 'EPUB',
    entradas: [
      {
        key: 'abrir-epub',
        texto: '📚 Abrir EPUB para estudar/revisar',
        href: `#/${ROUTES.REVISAR}?area=${REVIEW_AREAS.EPUB}`,
      },
      {
        key: 'revisar-epub',
        texto: '📓 Revisar Caderno (EPUB)',
        href: `#/${ROUTES.REVISAR}?area=${REVIEW_AREAS.NOTEBOOKS_EPUB}`,
      },
      {
        key: 'gerenciar-epub',
        texto: '🗂️ Gerenciar Caderno (EPUB)',
        href: `#/${ROUTES.MANAGE_EPUB}`,
      },
    ],
  },
]);

/** Abre a tela do material com o estado salvo. Só é chamada depois da validação. */
export function openProgress({ material, sessao: session }) {
  if (material.tipo === TYPES.TEXT) {
    navigate(ROUTES.TEXT, { material, resumeState: session });
    return;
  }
  navigate(material.tipo === TYPES.SENTENCES ? ROUTES.SENTENCES : ROUTES.WORDS, {
    itens: material.itens,
    contextos: material.contextos || [],
    material,
    resumeState: session,
  });
}

export class MenuScreen {
  /**
   * @param {object} [deps] injetáveis para testes: create (o diálogo "Criar Caderno" da E11),
   *   open (abre o Caderno criado no card) e 
avigate
   */
  constructor({
    create = openCreateWrittenNotebook,
    open = openCreatedNotebook,
    navigate: go = navigate,
  } = {}) {
    this.deps = { create, open, go };
  }

  /**
   * "Criar Caderno" (E11, Decisão 71d): o Caderno criado abre no card "Cadernos abertos" da
   * tela Revisar, com o painel de download.
   */
  async createNotebook() {
    const created = await this.deps.create();
    if (!created) return;
    // Com "Tornar Misto" na criação (E12), o tipo escolhido fica para o "Desfazer" do card.
    this.deps.open(created.notebook, { previousType: created.previousType });
    this.deps.go(`${ROUTES.REVISAR}?area=${REVIEW_AREAS.NOTEBOOKS}`);
  }

  build(root) {
    render(
      root,
      html`
        <section class="screen screen--menu">
          <div class="menu__header">
            <p class="menu__greeting">Seu conteúdo. Seu ritmo. Seu material de estudo.</p>
            <h1 class="menu__title">O que você quer estudar?</h1>
            <p class="text-soft">
              Transforme textos, frases e palavras em prática de escuta e arquivos para revisar
              quando quiser.
            </p>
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
          <div class="menu__notebook">
            <button
              type="button"
              class="menu__review menu__create"
              id="btnCreateNotebookHome"
              aria-describedby="createNotebookHelp"
            >
              ${WRITTEN_LESSON_TEXTS.homeButton} <span aria-hidden="true">→</span>
            </button>
            <p class="text-soft text-small" id="createNotebookHelp">${WRITTEN_LESSON_TEXTS.homeHelp}</p>
          </div>
          <div class="menu__formats">
            ${FORMAT_AREAS.map(
              (area) => html`<nav class="menu__format" aria-labelledby="${area.id}">
                <h2 class="menu__format-title" id="${area.id}">${area.titulo}</h2>
                <ul class="menu__format-list">
                  ${area.entradas.map(
                    (entry) => html`<li>
                      <a class="menu__review" href="${entry.href}" data-menu-entry="${entry.key}">
                        ${entry.texto} <span aria-hidden="true">→</span>
                      </a>
                    </li>`
                  )}
                </ul>
              </nav>`
            )}
          </div>
          <button type="button" class="menu__review menu__progress" id="btnOpenProgress">
            💾 Abrir progresso salvo (JSON) <span aria-hidden="true">→</span>
          </button>
          <input
            type="file"
            id="progressFile"
            accept=".json,application/json"
            hidden
            aria-label="Arquivo de progresso salvo"
          />
        </section>
      `
    );
    root
      .querySelector('#btnCreateNotebookHome')
      .addEventListener('click', () => this.createNotebook());
    const input = root.querySelector('#progressFile');
    root.querySelector('#btnOpenProgress').addEventListener('click', () => input.click());
    input.addEventListener('change', async () => {
      const [file] = input.files;
      input.value = '';
      if (!file) return;
      try {
        openProgress(await readProgressFile(file));
      } catch (error) {
        toast.erro(error.message || 'Não foi possível abrir o progresso.');
      }
    });
  }
}
