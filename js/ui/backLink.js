/**
 * Volta do Calendário de revisões, da Fila do dia, do Gerenciar Caderno e das telas de estudo à tela que
 * os abriu (Prompt 6): o link do topo leva à origem, e o foco volta ao botão usado, também pelo "voltar"
 * do navegador. A origem fica só na memória da visita. Pelo endereço direto, a volta é para o início ou,
 * em Textos, Frases e Palavras, para Idiomas. Na tela inicial, sem origem guardada, o foco vai ao
 * cartão que leva à tela de onde a pessoa veio.
 */

import { LESSON_TYPES } from '../config.js';
import { html } from '../core/dom.js';
import { REVIEW_AREAS, ROUTES, navigate } from '../core/nav.js';
import { translate } from '../services/i18n.js';

/** O card "Cadernos abertos", como origem. */
export const NOTEBOOKS_ORIGIN = `${ROUTES.REVISAR}?area=${REVIEW_AREAS.NOTEBOOKS}`;

const LABELS = Object.freeze({
  [ROUTES.MENU]: 'Voltar ao início',
  [NOTEBOOKS_ORIGIN]: 'Voltar aos Cadernos abertos',
  [ROUTES.CALENDAR]: 'Calendário de revisões',
  [ROUTES.QUEUE]: 'Voltar à Fila do dia',
  [ROUTES.REVISAR]: 'Voltar aos arquivos abertos',
  [ROUTES.LANGUAGES]: 'Voltar a Idiomas',
});

/** As telas de estudo, que moram em Idiomas. */
const STUDY = new Set([ROUTES.WORDS, ROUTES.SENTENCES, ROUTES.TEXT]);

/** As telas que se abrem por um cartão de Idiomas: as de estudo e o "Texto com tradução" (Decisão 125). */
const FROM_LANGUAGES = new Set([...STUDY, `${ROUTES.CONTENT}/${LESSON_TYPES.TRANSLATED}`]);

/** Telas entre as quais a origem continua valendo: uma revisão aberta pela fila volta para ela. */
const KEEPS_ORIGIN = new Set([
  ROUTES.CALENDAR,
  ROUTES.QUEUE,
  ROUTES.ERRORS,
  ...STUDY,
  ROUTES.MANAGE_PDF,
  ROUTES.MANAGE_EPUB,
  ROUTES.FILE,
]);

const origins = new Map();
let lastRoute = ROUTES.MENU;

/**
 * Acha um botão pelos dados dele. Compara os valores, e não um seletor: o identificador de um conteúdo
 * vem do arquivo e pode ter qualquer caractere.
 * @param {Record<string, string>} data os valores esperados em `dataset`
 * @returns {(root: HTMLElement) => HTMLButtonElement | undefined}
 */
export const buttonWith = (data) => (root) =>
  [...root.querySelectorAll('button')].find((button) =>
    Object.entries(data).every(([key, value]) => button.dataset[key] === String(value))
  );

/** Dá o foco a quem abriu a tela, abrindo a parte recolhida em que ele está. */
function focusOpener(root, focus) {
  const opener = typeof focus === 'function' ? focus(root) : root.querySelector(focus);
  const panel = opener?.closest('details:not([open])');
  if (panel) panel.open = true;
  opener?.focus();
}

/** O endereço sem a parte depois do `?`: a tela, como o roteador a informa. */
const screenOf = (route) => route.split('?')[0];

/**
 * Na tela inicial, o que leva à tela de onde a pessoa veio. As telas de estudo moram em Idiomas, e a
 * linha de "Apoie" fica no rodapé, fora da tela.
 */
function homeEntry(root, route) {
  if (route === ROUTES.SUPPORT) return document.querySelector('.footer__support');
  if (route === ROUTES.REVISAR) return root.querySelector('[data-home-action="open"]');
  return root.querySelector(`a[href="#/${FROM_LANGUAGES.has(route) ? ROUTES.LANGUAGES : route}"]`);
}

/**
 * Guarda quem vai abrir uma tela, sem abri-la (um link, ou quem navega por conta própria).
 * @param {string} route o endereço da tela
 * @param {{from: string, focus: string | ((root: HTMLElement) => HTMLElement | undefined)}} origin
 */
export const rememberOpener = (route, { from, focus }) =>
  origins.set(screenOf(route), { from, focus });

/**
 * Abre uma dessas telas, guardando de onde a pessoa veio.
 * @param {string} route o endereço dela (`ROUTES`)
 * @param {{from: string, focus: string | ((root: HTMLElement) => HTMLElement | undefined), params?: object}} options `from`, uma chave de `LABELS`;
 *   `focus`, o seletor de quem recebe o foco na volta, ou uma função que o acha (`buttonWith`)
 */
export function openFrom(route, { from, focus, params }) {
  rememberOpener(route, { from, focus });
  navigate(route, params);
}

/** De onde a tela foi aberta, ou `undefined` pelo endereço direto e por um link comum. */
export const backOrigin = (route) => origins.get(route)?.from;

/** Esquece a origem da tela atual: a tela de destino cuida do próprio foco. */
export const forgetOrigin = () => origins.delete(lastRoute);

/** O link de volta de uma tela, para a origem dela, para Idiomas ou para o início. */
export function backLinkHtml(route, language) {
  const from = backOrigin(route) ?? (STUDY.has(route) ? ROUTES.LANGUAGES : ROUTES.MENU);
  return html`<p class="back-link">
    <a href="#/${from}"><span aria-hidden="true">←</span> ${translate(LABELS[from], language)}</a>
  </p>`;
}

/** Depois de abrir uma tela: na volta à origem, devolve o foco a quem abriu a tela anterior. */
export function finishBack(route, root) {
  const origin = origins.get(lastRoute);
  if (origin && screenOf(origin.from) === route) {
    origins.delete(lastRoute);
    focusOpener(root, origin.focus);
  } else if (route === ROUTES.LANGUAGES && FROM_LANGUAGES.has(lastRoute)) {
    root.querySelector(`a[href="#/${lastRoute}"]`)?.focus();
  } else if (route === ROUTES.MENU && document.activeElement === document.body) {
    homeEntry(root, lastRoute)?.focus();
  }
  // Um estudo aberto depois por um link comum não herda a origem do anterior.
  // O visualizador é ida e volta: o arquivo aberto em Frases devolve a pessoa a Frases.
  if (STUDY.has(lastRoute) && route !== lastRoute && route !== ROUTES.FILE) {
    origins.delete(lastRoute);
  }
  if (!KEEPS_ORIGIN.has(route)) {
    for (const opened of origins.keys()) if (opened !== route) origins.delete(opened);
  }
  lastRoute = route;
}
