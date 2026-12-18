/**
 * Editor geral do conteúdo (Prompt 3, 1/2; Decisões 80e, 81f e 83): os tipos que ele edita, a
 * rota de cada um, o conteúdo novo com os campos já preenchidos, a prévia de como fica no livro,
 * a lição pronta para o Caderno e o "Adicionar ao caderno" (Caderno sugerido, "Onde entra").
 *
 * Tudo sai do catálogo de `js/config.js` (`LESSON_TYPE_CATALOG`, `LESSON_FIELDS`): um tipo novo
 * do catálogo (ou, no Prompt 13a, um tipo criado pela pessoa) entra no editor sem mexer na
 * tela. Os tipos de Idiomas (Palavras, Frases e Texto) têm o editor próprio (Decisão 83) e
 * ficam fora. Funções puras: nenhuma altera o que recebe.
 */

import {
  FIELD_FORMATS,
  LESSON_FIELDS,
  LESSON_TYPE_CATALOG,
  NOTEBOOK_TYPES,
  NOTEBOOK_TYPE_CATALOG,
  TYPES,
} from '../config.js';
import { ROUTES } from '../core/nav.js';
import { isoDate } from '../core/utils.js';
import { mergeFieldValues } from './lesson-details.js';
import { validateFields } from './notebook.js';
import { moveLesson } from './notebook-manage.js';
import { lessonFieldLines, lessonTypeName } from './notebook-types.js';
import { appendOpenLesson } from './open-notebooks.js';
import { writtenLesson } from './written-lesson.js';

/** Textos do editor geral (traduzidos pelo catálogo, nos 8 idiomas). */
export const CONTENT_EDITOR_TEXTS = Object.freeze({
  inicio: 'Início',
  novo: 'Novo conteúdo',
  tipo: 'Tipo',
  idioma: 'Idioma do conteúdo',
  titulo: 'Título',
  conteudo: 'Conteúdo',
  ajudaTexto: 'Escreva como quiser: as quebras de linha ficam.',
  ajudaData: 'Vem com a data de hoje; dá para mudar.',
  previa: 'Como aparece no livro',
  editar: 'Editar',
  verNoLivro: 'Ver no livro',
  vistas: 'Editar ou ver no livro',
  adicionar: 'Adicionar ao caderno',
  sairTitulo: 'Sair sem salvar?',
  sairMensagem:
    'Este conteúdo existe só nesta página. Adicione-o a um Caderno antes de sair, ou ele será perdido.',
  sairConfirmar: 'Sair sem salvar',
  continuar: 'Continuar editando',
});

/** Rótulo da linha do título na prévia ("Título: …", Decisão 80a). */
export const TITLE_LINE = 'Título';

/** Tipos que o editor geral edita: os de corpo em texto, menos o Texto de Idiomas. */
export const editorTypes = (catalog = LESSON_TYPE_CATALOG) =>
  Object.keys(catalog).filter((type) => catalog[type].modo === TYPES.TEXT && type !== TYPES.TEXT);

/** O tipo é editado no editor geral. */
export const isEditorType = (type) => editorTypes().includes(type);

/** Rota do editor de um tipo: `conteudo/<tipo>` (D15: uma rota por tipo, gerada do catálogo). */
export const contentRoute = (type) => `${ROUTES.CONTENT}/${type}`;

/** Valor inicial de um campo ao criar: a data de hoje no formato de data (Decisão 81f). */
function initialFieldValue(key, today) {
  return LESSON_FIELDS[key].formato === FIELD_FORMATS.DATE ? isoDate(today) : undefined;
}

/** Campos de um tipo com os valores iniciais, sem perder os já escritos. */
function fieldsFor(type, fields, today) {
  const result = { ...fields };
  for (const key of LESSON_TYPE_CATALOG[type].campos) {
    if (result[key] === undefined) {
      const value = initialFieldValue(key, today);
      if (value !== undefined) result[key] = value;
    }
  }
  return result;
}

/**
 * Conteúdo novo de um tipo, com os campos já preenchidos (Decisão 81f): no Diário, a data de
 * hoje; nos outros, os campos do catálogo vazios.
 * @param {string} type
 * @param {{idioma: string, hoje?: Date}} options
 */
export function newContent(type, { idioma: language, hoje: today = new Date() }) {
  return {
    tipo: type,
    idioma: language,
    titulo: '',
    texto: '',
    campos: fieldsFor(type, {}, today),
  };
}

/**
 * Troca o tipo: os campos escritos ficam guardados (como a Decisão 55d) e voltam se o tipo
 * voltar; os campos do tipo novo ganham os valores iniciais.
 */
export function changeContentType(content, type, { hoje: today = new Date() } = {}) {
  return { ...content, tipo: type, campos: fieldsFor(type, content.campos, today) };
}

/**
 * Campos do tipo atual, na ordem do catálogo, como o formulário da E03 os grava
 * (`mergeFieldValues`): vazio sai, o ano em algarismos vira número.
 */
export function currentFields(content) {
  const values = {};
  for (const key of LESSON_TYPE_CATALOG[content.tipo].campos) {
    if (content.campos[key] !== undefined) values[key] = content.campos[key];
  }
  return mergeFieldValues({}, content.tipo, values) ?? {};
}

/** Houve mudança desde o conteúdo novo (para perguntar antes de sair). */
export const contentChanged = (content, initial) =>
  JSON.stringify({ ...content, campos: currentFields(content) }) !==
  JSON.stringify({ ...initial, campos: currentFields(initial) });

/**
 * Prévia de como o conteúdo aparece no livro: "Título: …", "Tipo: …", os campos do tipo e o
 * corpo. Os rótulos saem no idioma da interface.
 * @param {object} content
 * @param {string} uiLanguage
 */
export function contentPreview(content, uiLanguage) {
  return {
    titulo: content.titulo.trim(),
    tipo: lessonTypeName(content.tipo, uiLanguage),
    campos: lessonFieldLines(
      { tipo: content.tipo, modo: TYPES.TEXT, campos: currentFields(content) },
      uiLanguage
    ),
    texto: content.texto.replace(/\r\n?/g, '\n').trim(),
  };
}

/**
 * A lição pronta para o Caderno (`writtenLesson`), com os campos do tipo atual, já validados
 * (a data falsa é recusada aqui, antes de escolher o Caderno).
 * @throws {import('./notebook.js').NotebookError} conteúdo vazio ou campo inválido
 */
export function contentLesson(content) {
  const fields = currentFields(content);
  validateFields({ campos: fields });
  return writtenLesson({
    tipo: content.tipo,
    titulo: content.titulo,
    idioma: content.idioma,
    texto: content.texto,
    ...(Object.keys(fields).length ? { campos: fields } : {}),
  });
}

/** Entrada da lição para `createWrittenNotebook` e `appendWrittenLesson` (sem o idioma). */
export function contentLessonInput(content) {
  const fields = currentFields(content);
  return {
    tipo: content.tipo,
    titulo: content.titulo,
    texto: content.texto,
    ...(Object.keys(fields).length ? { campos: fields } : {}),
  };
}

/**
 * Tipo de Caderno sugerido para um conteúdo novo: o primeiro do catálogo que sugere o tipo do
 * conteúdo (Música para a Letra, Diário para o Diário); sem nenhum, o Misto (o Conteúdo livre,
 * D4).
 */
export function notebookTypeFor(type) {
  const found = Object.keys(NOTEBOOK_TYPE_CATALOG).find(
    (key) => key !== NOTEBOOK_TYPES.MIXED && NOTEBOOK_TYPE_CATALOG[key].licoes.includes(type)
  );
  return found ?? NOTEBOOK_TYPES.MIXED;
}

/** Onde o conteúdo entra no Caderno: o padrão é o fim. */
export const END_POSITION = 'fim';

/** Textos de "Onde entra" (traduzidos pelo catálogo; `{n}` é o número da lição). */
export const POSITION_TEXTS = Object.freeze({
  rotulo: 'Onde entra',
  fim: 'No fim do Caderno',
  inicio: 'No início do Caderno',
  depois: 'Depois da lição {n}',
});

/**
 * Opções de "Onde entra" para um Caderno: no fim (o padrão), no início e depois de cada lição
 * (menos a última, que é o fim). `value` é a posição final da lição nova.
 * @param {object} notebook
 * @returns {{value: string, texto: string, n?: number}[]}
 */
export function positionOptions(notebook) {
  return [
    { value: END_POSITION, texto: POSITION_TEXTS.fim },
    { value: '0', texto: POSITION_TEXTS.inicio },
    ...notebook.sessoes.slice(0, -1).map((_, i) => ({
      value: String(i + 1),
      texto: POSITION_TEXTS.depois,
      n: i + 1,
    })),
  ];
}

/**
 * Acrescenta o conteúdo a um Caderno aberto (`appendOpenLesson`: dia de estudo, versão nova no
 * próximo download, "Tornar Misto" quando pedido) e o leva à posição escolhida.
 * @param {object} openEntry o Caderno aberto
 * @param {object} lesson a entrada de `contentLessonInput`, com o `idioma`
 * @param {{turnMixed?: boolean, posicao?: string, hoje?: Date}} [options]
 * @throws {import('./notebook.js').NotebookError}
 */
export function addContentToOpen(openEntry, lesson, { turnMixed, posicao, hoje } = {}) {
  const added = appendOpenLesson(openEntry, lesson, {
    turnMixed: Boolean(turnMixed),
    ...(hoje ? { hoje } : {}),
  });
  const lessons = added.caderno.sessoes;
  const target = posicao === undefined || posicao === END_POSITION ? null : Number(posicao);
  if (target === null || target >= lessons.length - 1) return added;
  return { ...added, caderno: moveLesson(added.caderno, lessons.at(-1).id, target) };
}
