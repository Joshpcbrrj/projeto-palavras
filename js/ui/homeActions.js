/**
 * Ações da tela inicial que a subpágina Idiomas repete (E13): "Criar Caderno" (o diálogo da
 * E11, com o tipo já escolhido nos atalhos) e "Abrir progresso salvo (JSON)".
 */

import { TYPES } from '../config.js';
import { html } from '../core/dom.js';
import { REVIEW_AREAS, ROUTES, navigate } from '../core/nav.js';
import { readProgressFile } from '../study/progress.js';
import { openCreatedNotebook } from './openNotebooks.js';
import { toast } from './toast.js';
import { openCreateWrittenNotebook } from './writtenLesson.js';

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

/**
 * "Criar Caderno" (E11, Decisão 71d): o Caderno criado abre no card "Cadernos abertos" da tela
 * Revisar, com o painel de download. Com `tipo`, o diálogo abre com o tipo já escolhido.
 * @param {{create: Function, open: Function, go: Function}} deps
 * @param {{tipo?: string}} [options]
 */
export async function createAndOpenNotebook({ create, open, go }, options = {}) {
  const created = await create(options);
  if (!created) return;
  // Com "Tornar Misto" na criação (E12), o tipo escolhido fica para o "Desfazer" do card.
  open(created.notebook, { previousType: created.previousType });
  go(`${ROUTES.REVISAR}?area=${REVIEW_AREAS.NOTEBOOKS}`);
}

/** Dependências padrão do "Criar Caderno" (injetáveis nos testes). */
export const NOTEBOOK_DEPS = Object.freeze({
  create: openCreateWrittenNotebook,
  open: openCreatedNotebook,
  go: navigate,
});

/** Botão "Abrir progresso salvo (JSON)" e o seletor de arquivo escondido. */
export function progressButtonHtml() {
  return html`<button type="button" class="menu__review menu__progress" id="btnOpenProgress">
      💾 Abrir progresso salvo (JSON) <span aria-hidden="true">→</span>
    </button>
    <input
      type="file"
      id="progressFile"
      accept=".json,application/json"
      hidden
      aria-label="Arquivo de progresso salvo"
    />`;
}

/** Liga o botão do progresso: um arquivo válido abre a tela do material; um inválido avisa. */
export function bindProgressButton(root) {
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
