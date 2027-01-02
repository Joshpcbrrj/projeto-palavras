/**
 * Ações da tela inicial (E13 e Prompt 3): "Criar Caderno" (o diálogo da E11), "Abrir conteúdo
 * salvo" (1b) e "Abrir marcador" (o progresso salvo, Decisão 77), em "Continuar" e, o Marcador,
 * também na subpágina Idiomas, e a escolha do Caderno (2/2) para
 * "Editar Caderno" e o "Editar um conteúdo" dele. As regras da escolha ficam em
 * `study/home-actions.js`; aqui, só a ordem dos diálogos.
 */

import { TYPES } from '../config.js';
import { html, readFileText } from '../core/dom.js';
import { REVIEW_AREAS, ROUTES, navigate } from '../core/nav.js';
import { isEpubFile, readEpubFile } from '../epub/importer.js';
import { parseJson, readFile } from '../pdf/importer.js';
import {
  SavedContentError,
  contentFromPackage,
  contentRoute,
  savedContentFrom,
} from '../study/content-editor.js';
import { BOOKMARK_HELP, PROGRESS_FORMAT, readProgressFile } from '../study/progress.js';
import { notebookChoice, openedIndexes } from '../study/home-actions.js';
import { NOTEBOOK_ACCEPT } from '../study/notebook-file-types.js';
import { openFrom, rememberOpener } from './backLink.js';
import { CHOICE_EXTRA, chooseNotebook } from './chooseNotebook.js';
import { openCreatedNotebook, openNotebookEntries, runNotebookAction } from './openNotebooks.js';
import { toast } from './toast.js';
import { openCreateWrittenNotebook } from './writtenLesson.js';

/**
 * Abre a tela do material com o estado salvo. Só é chamada depois da validação.
 * @param {{material: object, sessao?: object, unsaved?: boolean}} progress `unsaved`: um Texto que ainda
 *   não está em nenhum arquivo, para a tela perguntar antes de sair
 * @param {{from: string, focus: string}} [origin] a tela que tem o botão, para a volta (`openFrom`)
 */
export function openProgress({ material, sessao: session, unsaved = false }, origin) {
  const go = (route, params) =>
    origin ? openFrom(route, { ...origin, params }) : navigate(route, params);
  if (material.tipo === TYPES.TEXT) {
    go(ROUTES.TEXT, { material, resumeState: session, ...(unsaved ? { unsaved } : {}) });
    return;
  }
  go(material.tipo === TYPES.SENTENCES ? ROUTES.SENTENCES : ROUTES.WORDS, {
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

/**
 * A navegação de um botão: guarda que foi ele quem abriu a tela, para o foco na volta.
 * @param {Function} go
 * @param {{from: string, focus: string}} origin a tela do botão e o seletor dele
 */
export const goAs =
  (go, origin) =>
  (route, ...params) => {
    rememberOpener(route, origin);
    go(route, ...params);
  };

/** Dependências padrão do "Criar Caderno" (injetáveis nos testes). */
export const NOTEBOOK_DEPS = Object.freeze({
  create: openCreateWrittenNotebook,
  open: openCreatedNotebook,
  go: navigate,
});

/**
 * Botão "Abrir marcador" (o progresso salvo, Decisão 77), a ajuda e o seletor escondido.
 * @param {{button?: string}} [options] `button`: as classes do botão (Idiomas usa o botão comum)
 */
export function progressButtonHtml({ button = 'menu__review menu__progress' } = {}) {
  return html`<button
      type="button"
      class="${button}"
      id="btnOpenProgress"
      aria-describedby="progressHelp"
    >
      🔖 Abrir marcador <span aria-hidden="true">→</span>
    </button>
    <p class="field__help menu__progress-help" id="progressHelp">${BOOKMARK_HELP}</p>
    <input
      type="file"
      id="progressFile"
      accept=".json,application/json"
      hidden
      aria-label="Arquivo do Marcador"
    />`;
}

/**
 * Liga o botão do progresso: um arquivo válido abre a tela do material; um inválido avisa.
 * @param {HTMLElement} root
 * @param {string} from a tela do botão (`ROUTES`), para onde o estudo volta
 */
export function bindProgressButton(root, from) {
  const input = root.querySelector('#progressFile');
  root.querySelector('#btnOpenProgress').addEventListener('click', () => input.click());
  input.addEventListener('change', async () => {
    const [file] = input.files;
    input.value = '';
    if (!file) return;
    try {
      openProgress(await readProgressFile(file), { from, focus: '#btnOpenProgress' });
    } catch (error) {
      toast.erro(error.message || 'Não foi possível abrir o Marcador.');
    }
  });
}

/**
 * Lê o arquivo do "Abrir conteúdo salvo" (Prompt 3, 1b): `.shn`, JSON, PDF ou EPUB com o pacote do
 * app. O leitor comum reconhece o `.shn` pelo nome ou pelos primeiros bytes.
 * Um Marcador (o JSON do progresso), um Caderno ou um arquivo de fora são recusados com o
 * caminho certo (questão 5 da 1b).
 * @param {File} file
 * @param {{readEpub?: Function, read?: Function}} [readers] injetáveis nos testes
 * @returns {Promise<object>} o pacote
 * @throws {SavedContentError|Error}
 */
export async function readSavedContent(file, { readEpub = readEpubFile, read = readFile } = {}) {
  if (/\.json$/i.test(file.name)) {
    const text = await readFileText(file);
    let data = null;
    try {
      data = JSON.parse(text);
    } catch {
      // O leitor do JSON dá a mensagem própria do arquivo inválido.
    }
    if (data?.formato === PROGRESS_FORMAT) throw new SavedContentError('marcador');
    return savedContentFrom(parseJson(text, file.name));
  }
  return savedContentFrom(await (isEpubFile(file) ? readEpub(file) : read(file)));
}

/** Botão "Abrir conteúdo salvo" e o seletor de arquivo escondido (em "Continuar"). */
export function savedContentButtonHtml() {
  return html`<button type="button" class="menu__review menu__saved" id="btnOpenSaved">
      📂 Abrir conteúdo salvo <span aria-hidden="true">→</span>
    </button>
    <input
      type="file"
      id="savedContentFile"
      accept="${NOTEBOOK_ACCEPT}"
      hidden
      aria-label="Arquivo do conteúdo salvo"
    />`;
}

/**
 * Liga o "Abrir conteúdo salvo": o arquivo válido abre no editor com tudo preenchido; o
 * inválido avisa, com o caminho certo.
 * @param {HTMLElement} root
 * @param {{read?: Function, go?: Function}} [deps] injetáveis nos testes
 */
export function bindSavedContentButton(root, { read = readSavedContent, go = navigate } = {}) {
  const input = root.querySelector('#savedContentFile');
  root.querySelector('#btnOpenSaved').addEventListener('click', () => input.click());
  input.addEventListener('change', async () => {
    const [file] = input.files;
    input.value = '';
    if (!file) return;
    try {
      const pkg = await read(file);
      const route = contentRoute(contentFromPackage(pkg).tipo);
      rememberOpener(route, { from: ROUTES.MENU, focus: '#btnOpenSaved' });
      go(route, { conteudo: pkg });
    } catch (error) {
      toast.erro(error.message || 'Não foi possível abrir o conteúdo salvo.');
    }
  });
}

/** Dependências padrão da escolha do Caderno (injetáveis nos testes). */
export const CHOICE_DEPS = Object.freeze({
  entries: openNotebookEntries,
  choose: chooseNotebook,
  run: runNotebookAction,
});

const CARD_ROUTE = `${ROUTES.REVISAR}?area=${REVIEW_AREAS.NOTEBOOKS}`;

/** Faz a ação no Caderno escolhido (o "Editar um conteúdo" fica dentro do "Editar Caderno"). */
const runOn = (action, index, deps, onChange) => deps.run(action, index, { onChange });

/** Na tela inicial: a ação por cima dela e, se o Caderno mudou, o card "Cadernos abertos". */
async function runAndGo(action, index, deps) {
  if (await runOn(action, index, deps)) deps.go(CARD_ROUTE);
}

/**
 * "Editar Caderno" pela tela inicial (Decisão 74g): sem Caderno
 * aberto, o seletor de arquivo (`pick`); com algum, "Escolha o Caderno", com "Abrir outro
 * arquivo".
 * @param {string} action `NOTEBOOK_ACTIONS`
 * @param {{entries, choose, run, go, pick: (action: string) => void}} deps
 */
export async function chooseAndRun(action, deps) {
  const options = notebookChoice(deps.entries());
  if (!options.length) return deps.pick(action);
  const chosen = await deps.choose({ action, options, extra: CHOICE_EXTRA.OPEN });
  if (chosen === CHOICE_EXTRA.OPEN) return deps.pick(action);
  if (chosen !== null) await runAndGo(action, chosen, deps);
}

/**
 * Na tela Revisar, depois de abrir os arquivos escolhidos pela tela inicial: a ação no Caderno
 * aberto agora (vários: a escolha só entre eles). Sem Caderno com os dados, nada além dos avisos
 * do card.
 * @param {string} action
 * @param {string[]} ids os Cadernos abertos dos arquivos escolhidos
 * @param {object} deps `CHOICE_DEPS`
 * @param {() => void} onChange redesenha o card
 */
export async function runAfterOpen(action, ids, deps, onChange) {
  const indexes = openedIndexes(deps.entries(), ids);
  const options = notebookChoice(deps.entries()).filter((o) => indexes.includes(o.index));
  if (!options.length) return;
  const index = options.length === 1 ? options[0].index : await deps.choose({ action, options });
  if (index !== null) await runOn(action, index, deps, onChange);
}
