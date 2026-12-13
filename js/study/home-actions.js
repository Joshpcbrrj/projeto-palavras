/**
 * Tela inicial organizada pelo Caderno (E13, Decisão 74): as ações, os formatos do "Abrir
 * arquivo", o destino dos arquivos escolhidos e os atalhos gerados do catálogo dos tipos.
 * Funções puras: a tela (`js/screens/MenuScreen.js`) só desenha e liga os botões.
 */

import { LESSON_TYPE_CATALOG, NOTEBOOK_TYPE_CATALOG, NOTEBOOK_TYPES } from '../config.js';
import { REVIEW_AREAS, ROUTES } from '../core/nav.js';

/** O card "Cadernos abertos" da tela Revisar. */
const NOTEBOOKS_HREF = `#/${ROUTES.REVISAR}?area=${REVIEW_AREAS.NOTEBOOKS}`;

/**
 * As três ações principais, na ordem da demo. O "Editar Caderno" leva ao card, onde o botão
 * "Editar Caderno" (E12) já existe; a escolha do Caderno na tela inicial chega na E13 (2/2).
 */
export const MAIN_ACTIONS = Object.freeze([
  Object.freeze({
    key: 'create',
    icon: '➕',
    titulo: 'Criar Caderno',
    descricao: 'Comece um Caderno novo: idiomas, música, culinária, misto…',
  }),
  Object.freeze({
    key: 'open',
    icon: '📂',
    titulo: 'Abrir Caderno',
    descricao: 'Abra um Caderno (JSON, PDF ou EPUB) para estudar ou revisar.',
  }),
  Object.freeze({
    key: 'edit',
    icon: '✏️',
    titulo: 'Editar Caderno',
    descricao: 'Mude o título e o tipo, e gerencie as lições e o modo de revisão.',
    href: NOTEBOOKS_HREF,
  }),
]);

/** Painel "Lições": as ações do card e o Gerenciar de cada formato (o progresso fica à parte). */
export const LESSON_ACTIONS = Object.freeze([
  Object.freeze({ key: 'new-lesson', icon: '➕', texto: 'Criar lição', href: NOTEBOOKS_HREF }),
  Object.freeze({ key: 'edit-lesson', icon: '✏️', texto: 'Editar lição', href: NOTEBOOKS_HREF }),
  Object.freeze({
    key: 'manage-pdf',
    icon: '🗂️',
    texto: 'Gerenciar Caderno (PDF)',
    href: `#/${ROUTES.MANAGE_PDF}`,
  }),
  Object.freeze({
    key: 'manage-epub',
    icon: '🗂️',
    texto: 'Gerenciar Caderno (EPUB)',
    href: `#/${ROUTES.MANAGE_EPUB}`,
  }),
]);

/** Leitores da tela Revisar: a área PDF (PDF, TXT, MD, SRT, VTT e JSON) e a área EPUB. */
const READERS = Object.freeze({ PDF: 'PDF', EPUB: 'EPUB' });

/** Painel "Abrir arquivo": um botão por formato, com os formatos que o app já lê. */
export const FILE_KINDS = Object.freeze([
  Object.freeze({
    key: 'pdf',
    label: 'PDF',
    help: 'Caderno ou texto',
    accept: '.pdf,application/pdf',
  }),
  Object.freeze({
    key: 'epub',
    label: 'EPUB',
    help: 'Caderno ou livro',
    accept: '.epub,application/epub+zip',
  }),
  Object.freeze({
    key: 'srt',
    label: 'SRT',
    help: 'Legendas (também VTT)',
    accept: '.srt,.vtt,text/vtt',
  }),
  Object.freeze({
    key: 'txt',
    label: 'TXT',
    help: 'Texto puro (também MD)',
    accept: '.txt,.md,text/plain,text/markdown',
  }),
]);

/**
 * Para onde vão os arquivos do "Abrir arquivo" (o lugar único que a E15 troca pelo
 * visualizador): a tela Revisar, com o leitor do formato. Um Caderno vai para o card
 * "Cadernos abertos"; um material avulso, para a lista, como hoje.
 * @param {string} kind chave de `FILE_KINDS`
 * @param {File[]} files
 * @returns {{route: string, groups: {format: string, files: File[]}[]}}
 */
export function openFileTarget(kind, files) {
  const epub = kind === 'epub';
  return {
    route: `${ROUTES.REVISAR}?area=${epub ? REVIEW_AREAS.EPUB : REVIEW_AREAS.PDF}`,
    groups: [{ format: epub ? READERS.EPUB : READERS.PDF, files }],
  };
}

/**
 * "Abrir Caderno": o JSON, o PDF ou o EPUB do Caderno, sem a pessoa escolher o formato antes.
 * Cada arquivo vai para o leitor do seu formato, e o destino é o card "Cadernos abertos".
 * @param {File[]} files
 */
export function notebookFilesTarget(files) {
  const epub = files.filter((f) => /\.epub$/i.test(f.name));
  const others = files.filter((f) => !epub.includes(f));
  return {
    route: `${ROUTES.REVISAR}?area=${REVIEW_AREAS.NOTEBOOKS}`,
    groups: [
      ...(others.length ? [{ format: READERS.PDF, files: others }] : []),
      ...(epub.length ? [{ format: READERS.EPUB, files: epub }] : []),
    ],
  };
}

/** Atalhos que ficam sempre visíveis, nesta ordem; os outros tipos vão para "+ mais tipos…". */
export const VISIBLE_SHORTCUTS = Object.freeze([
  NOTEBOOK_TYPES.LANGUAGES,
  NOTEBOOK_TYPES.MUSIC,
  NOTEBOOK_TYPES.COOKING,
  NOTEBOOK_TYPES.NOTES,
]);

/**
 * Ajuda própria de um atalho, no lugar dos nomes dos tipos de lição. A de Música é o lugar
 * único que a E08 troca quando a partitura e a tablatura existirem.
 */
export const SHORTCUT_HELP = Object.freeze({
  [NOTEBOOK_TYPES.MUSIC]: Object.freeze(['Letra e cifra']),
  [NOTEBOOK_TYPES.MIXED]: Object.freeze(['Todos os tipos de lição']),
});

/**
 * Atalhos rápidos, um por tipo do catálogo: o rótulo é o nome do tipo, e a ajuda, os tipos de
 * lição sugeridos. Idiomas leva à subpágina Idiomas; os outros abrem o "Criar Caderno" com o
 * tipo já escolhido (`href` nulo).
 * @returns {{visible: object[], more: object[]}}
 */
export function homeShortcuts(catalog = NOTEBOOK_TYPE_CATALOG, lessons = LESSON_TYPE_CATALOG) {
  const all = Object.entries(catalog).map(([type, entry]) => ({
    type,
    label: entry.nome,
    help: SHORTCUT_HELP[type] || entry.licoes.map((lesson) => lessons[lesson].nome),
    href: type === NOTEBOOK_TYPES.LANGUAGES ? `#/${ROUTES.LANGUAGES}` : null,
  }));
  return {
    visible: VISIBLE_SHORTCUTS.flatMap((type) => all.filter((s) => s.type === type)),
    more: all.filter((s) => !VISIBLE_SHORTCUTS.includes(s.type)),
  };
}

/**
 * Guia de uso do idioma da interface (Decisão 74e), ou null: sem guia, a faixa "Manual do app"
 * não aparece. A lista (`MANUAL_GUIDES`, em `js/config.js`) é preenchida pelo Prompt 52.
 * @param {Record<string, {tela: string, pdf: string, epub: string}>} guides
 * @param {string} language
 */
export function manualGuide(guides, language) {
  return guides[language] || null;
}
