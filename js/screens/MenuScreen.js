/**
 * Tela inicial: escolha entre estudar textos, frases, palavras, revisar um PDF
 * ou continuar um progresso salvo em JSON.
 */

import { TYPES } from '../config.js';
import { html, render } from '../core/dom.js';
import { ROUTES, navigate } from '../core/nav.js';
import { readProgressFile } from '../study/progress.js';
import { toast } from '../ui/toast.js';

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
          <a class="menu__review" href="#/${ROUTES.REVISAR}">
            📂 Abrir PDF ou arquivo para estudar/revisar <span aria-hidden="true">→</span>
          </a>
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
