/**
 * Tela inicial organizada pelo Caderno (E13, Decisão 74): as ações, os formatos do "Abrir
 * arquivo", o destino dos arquivos escolhidos e os atalhos gerados do catálogo dos tipos.
 * Funções puras: a tela (`js/screens/MenuScreen.js`) só desenha e liga os botões.
 */

import { LESSON_TYPES, LESSON_TYPE_CATALOG } from '../config.js';
import { REVIEW_AREAS, ROUTES } from '../core/nav.js';
import { contentRoute, isEditorType } from './content-editor.js';
import { viewerFormat } from './file-parts.js';
import { lessonType, notebookType } from './notebook-types.js';

/**
 * Ação que escolhe um Caderno aberto (E13 2/2): "Editar Caderno", com o "Editar um conteúdo"
 * dentro dele (Prompt 3, Decisão 83). Sem Caderno aberto, o seletor de arquivo abre direto.
 * Criar vai para os cartões de "Criar conteúdo".
 */
export const NOTEBOOK_ACTIONS = Object.freeze({ EDIT: 'edit' });

/** As três ações principais, na ordem da demo, todas botões. */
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
    descricao: 'Abra um Caderno (.shn, JSON, PDF ou EPUB) para estudar ou revisar.',
  }),
  Object.freeze({
    key: 'edit',
    icon: '✏️',
    titulo: 'Editar Caderno',
    descricao: 'Mude o título e o tipo, e gerencie os conteúdos e o modo de revisão.',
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
 * Para onde vai o arquivo do "Ler": o TXT, o MD e as legendas, para o visualizador (Prompt 5), que
 * também reconhece um arquivo do app e o manda para o lugar dele (por isso o `.shn` passa por lá).
 * O PDF e o EPUB, para a tela Revisar, com o leitor do formato.
 * @param {string} kind chave de `FILE_KINDS`
 * @param {File[]} files
 * @returns {{route: string, file?: File, groups?: {format: string, files: File[]}[]}}
 */
export function openFileTarget(kind, files) {
  const [file] = files;
  if (viewerFormat(file) || /\.shn$/i.test(file.name)) return { route: ROUTES.FILE, file };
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

/**
 * "Criar conteúdo" (Prompt 3, Decisões 80c e 81b): um cartão por tipo, na ordem da demo. É o
 * lugar único que cada etapa troca: o destino (`href`, ou `ler` para o menu dos formatos) e a
 * ajuda, que diz só o que já existe. Idiomas leva à subpágina; Ler abre os arquivos como o antigo
 * "Abrir arquivo" (até o Prompt 5); os outros, o editor geral com o tipo.
 */
export const CONTENT_CARDS = Object.freeze([
  Object.freeze({
    key: 'idiomas',
    icon: '🌐',
    titulo: 'Idiomas',
    ajuda: 'Texto, frases e palavras, com áudio e flashcards',
    href: `#/${ROUTES.LANGUAGES}`,
  }),
  Object.freeze({
    key: 'documentacao',
    icon: '📄',
    titulo: 'Documentação',
    ajuda: 'Título e texto, para documentação técnica ou geral',
    href: `#/${contentRoute(LESSON_TYPES.DOCUMENTATION)}`,
  }),
  Object.freeze({
    key: 'ler',
    icon: '📖',
    titulo: 'Ler',
    ajuda: 'Escolha o formato e abra o arquivo para ler ou estudar',
    ler: true,
  }),
  Object.freeze({
    key: 'diario',
    icon: '📔',
    titulo: 'Diário',
    ajuda: 'Uma página do diário, com a data de hoje',
    href: `#/${contentRoute(LESSON_TYPES.JOURNAL)}`,
  }),
  Object.freeze({
    key: 'musica',
    icon: '🎵',
    titulo: 'Música',
    ajuda: 'Letra e cifra',
    href: `#/${contentRoute(LESSON_TYPES.LYRICS)}`,
  }),
  Object.freeze({
    key: 'livre',
    icon: '✍️',
    titulo: 'Conteúdo livre',
    ajuda: 'Escreva o que quiser, do seu jeito',
    href: `#/${contentRoute(LESSON_TYPES.FREE)}`,
  }),
]);

/** "Mais tipos" (D11): os outros tipos do catálogo, na ordem da demo. */
export const MORE_CONTENT_TYPES = Object.freeze([
  LESSON_TYPES.RECIPE,
  LESSON_TYPES.POEM,
  LESSON_TYPES.SCRIPT,
  LESSON_TYPES.EXCERPT,
  LESSON_TYPES.NOTE,
  LESSON_TYPES.SENTENCES,
]);

/** Rótulo próprio de um tipo em "Mais tipos" (as Frases, aqui, são citações). */
const MORE_TYPE_LABELS = Object.freeze({ [LESSON_TYPES.SENTENCES]: 'Frases (citações)' });

/**
 * Destino de um tipo de "Mais tipos": o editor geral; as Frases, que são de Idiomas, a tela de
 * Frases (Decisão 83: os tipos de Idiomas têm o editor próprio).
 */
export function contentHref(type) {
  return isEditorType(type) ? `#/${contentRoute(type)}` : `#/${ROUTES.SENTENCES}`;
}

/**
 * As entradas de "Mais tipos": o tipo, o rótulo e o destino.
 * @returns {{type: string, label: string, href: string}[]}
 */
export function moreContentTypes(types = MORE_CONTENT_TYPES) {
  return types.map((type) => ({
    type,
    label: MORE_TYPE_LABELS[type] ?? LESSON_TYPE_CATALOG[type].nome,
    href: contentHref(type),
  }));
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

/** Textos da escolha do Caderno e da lição (traduzidos pelo catálogo, nos 8 idiomas). */
export const NOTEBOOK_CHOICE_TEXTS = Object.freeze({
  titulo: 'Escolha o Caderno',
  [NOTEBOOK_ACTIONS.EDIT]: 'Qual Caderno você quer editar?',
  abrirOutro: 'Abrir outro arquivo',
  novo: 'Novo, ainda não baixado',
  licaoTitulo: 'Escolha o conteúdo',
  licaoMensagem: 'Qual conteúdo você quer editar?',
  gerenciar: 'Gerenciar páginas e conteúdos',
});

/**
 * Formato de um Caderno aberto, pelo arquivo aberto: JSON, PDF ou EPUB. O Caderno criado na
 * visita e ainda não baixado não tem arquivo: "Novo, ainda não baixado".
 * @param {{fileName: string, created?: boolean, pendingDownload?: boolean}} entry
 */
export function notebookFormat(entry) {
  if (entry.created && entry.pendingDownload) return NOTEBOOK_CHOICE_TEXTS.novo;
  if (/\.epub$/i.test(entry.fileName)) return 'EPUB';
  if (/\.pdf$/i.test(entry.fileName)) return 'PDF';
  return entry.arquivo === 'shn' ? 'SHN' : 'JSON';
}

/**
 * Opções de "Escolha o Caderno": os Cadernos abertos com os dados (os do card, na mesma ordem),
 * com o índice no card, o título, o tipo e o formato. Com `tipo` (o atalho de um tipo), só os
 * Cadernos desse tipo. Lista vazia: a tela abre o seletor de arquivo direto.
 * @param {object[]} entries os Cadernos abertos (`notebooks` do estado do card)
 * @param {{tipo?: string}} [options]
 * @returns {{index: number, titulo: string, tipo: string, formato: string}[]}
 */
export function notebookChoice(entries, { tipo } = {}) {
  return entries
    .map((entry, index) => ({
      index,
      titulo: entry.caderno.titulo,
      tipo: notebookType(entry.caderno),
      formato: notebookFormat(entry),
    }))
    .filter((option) => !tipo || option.tipo === tipo);
}

/**
 * Opções de "Escolha o conteúdo": o número, o título e o tipo de cada lição.
 * @param {object} notebook
 */
export function lessonChoices(notebook) {
  return notebook.sessoes.map((lesson, i) => ({
    id: lesson.id,
    number: i + 1,
    titulo: lesson.titulo,
    tipo: lessonType(lesson),
  }));
}

/**
 * Link "Gerenciar páginas e conteúdos" do "Editar Caderno": o Gerenciar do formato do arquivo
 * aberto. O JSON e o Caderno criado vão para o de PDF (os dois aceitam o JSON, e o de PDF leva
 * ao de EPUB).
 * @param {{fileName: string}} entry
 */
export function manageHref(entry) {
  return `#/${/\.epub$/i.test(entry.fileName) ? ROUTES.MANAGE_EPUB : ROUTES.MANAGE_PDF}`;
}

/**
 * Índices no card dos Cadernos abertos agora a partir dos arquivos escolhidos (pelo `id`).
 * @param {object[]} entries
 * @param {string[]} ids
 */
export function openedIndexes(entries, ids) {
  return entries.flatMap((entry, index) => (ids.includes(entry.id) ? [index] : []));
}
