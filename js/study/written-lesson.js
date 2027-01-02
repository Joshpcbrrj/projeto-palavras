/**
 * Lição escrita no app e Caderno criado na tela inicial (etapa E11, Decisão 71).
 *
 * Tudo o que se escreve no Caderno é uma lição (Decisão 71a): Palavras e Frases (um item por
 * linha), Texto e os tipos de texto (Anotação, Letra, Poema, Roteiro, Trecho e Receita), com o
 * texto inteiro. A lição escrita é um pacote dos três modos (`createPackage`), sem formato
 * novo. O tipo da lição precisa ser aceito pelo tipo do Caderno (`acceptedLessonTypes`).
 * Trocar o tipo do Caderno fica para o "Editar Caderno" (E12, Decisão 73). Funções puras:
 * nenhuma altera o que recebe.
 */

import { TYPES, baseLanguage } from '../config.js';
import { contentBodyText } from '../contracts/fields.js';
import { NOTEBOOK_MESSAGES, NotebookError, appendLesson, createNotebook } from './notebook.js';
import { lessonDetailsPatch, notebookChoices } from './lesson-details.js';
import { setReviewMode } from './notebook-manage.js';
import { appendLessonFromMaterial, createNotebookFromMaterial } from './notebook-material.js';
import { lessonTypeMode } from './notebook-types.js';

/** Textos deste módulo (traduzidos pela tela). */
export const WRITTEN_MESSAGES = Object.freeze({
  vazia: 'Escreva o texto do conteúdo.',
});

/** Tamanho máximo do título tirado da primeira linha. */
export const WRITTEN_TITLE_LENGTH = 80;

const fail = (messages, key) => {
  throw new NotebookError(messages[key], key);
};

/** Itens de Palavras e Frases: um por linha, sem as vazias, os espaços das pontas e repetições. */
export function writtenItems(text) {
  const lines = String(text ?? '')
    .split(/\r\n?|\n/)
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
  return [...new Set(lines)];
}

/** Título da lição: o escrito; sem ele, a primeira linha do conteúdo (até 80 caracteres). */
export function writtenLessonTitle(title, text) {
  const written = typeof title === 'string' ? title.trim() : '';
  if (written) return written;
  const [first = ''] = writtenItems(text);
  return first.slice(0, WRITTEN_TITLE_LENGTH).trim();
}

/**
 * Lição escrita no app, pronta para `createNotebook` e `appendLesson`: o pacote do modo do
 * tipo (um item por linha em Palavras e Frases; o texto inteiro nos outros) e o tipo, os
 * campos, as etiquetas e a Nota, só quando não são os padrões.
 * @param {{tipo: string, titulo?: string, idioma: string, texto: string, campos?: object,
 *   etiquetas?: string[], notaConteudo?: string, traducaoAlinhada?: string[],
 *   idiomaDestino?: string, marcacoesTexto?: number[]}} lesson `traducaoAlinhada`: uma tradução por
 *   trecho (Decisão 125)
 * @throws {NotebookError} tipo fora do catálogo (`tipo`) ou lição vazia (`vazia`)
 */
export function writtenLesson({
  tipo: type,
  titulo: title,
  idioma: language,
  texto: text,
  campos: fields,
  etiquetas: tags,
  notaConteudo: note,
  traducaoAlinhada: aligned,
  idiomaDestino: target,
  marcacoesTexto: marks,
}) {
  const mode = lessonTypeMode(type);
  if (!mode) fail(NOTEBOOK_MESSAGES, 'tipo');
  const isText = mode === TYPES.TEXT;
  const items = isText ? null : writtenItems(text);
  const body = isText ? contentBodyText(text) : null;
  if (isText ? !body : !items.length) fail(WRITTEN_MESSAGES, 'vazia');
  const lessonTitle = writtenLessonTitle(title, text);
  return {
    titulo: lessonTitle,
    ...lessonDetailsPatch(
      { tipo: type, campos: fields, etiquetas: tags, notaConteudo: note },
      mode
    ),
    conteudo: {
      tipo: mode,
      titulo: lessonTitle,
      idioma: language,
      idiomaOrigem: language,
      ...(isText ? { texto: body } : { itens: items }),
      ...(isText && aligned ? { traducaoAlinhada: aligned } : {}),
      ...(isText && marks ? { marcacoesTexto: marks } : {}),
      ...(target ? { idiomaDestino: target } : {}),
      revisao: null,
    },
  };
}

/**
 * Cria um Caderno com a lição escrita no app (a tela inicial, Decisão 71d). O `idioma` é a
 * variante da primeira lição; o Caderno guarda a base (Decisão 22). Sem título, o da lição.
 * Nos padrões (Idiomas, escada), o Caderno sai igual ao criado a partir de um material.
 * @param {{titulo?: string, criador?: string, idioma: string, tipo?: string, revisao?: object,
 *   licao: object}} options `licao`: tipo, título, texto, campos e etiquetas
 * @param {{hoje?: Date}} [dates]
 * @throws {NotebookError}
 */
export function createWrittenNotebook(
  { titulo: title, criador: creator, idioma: language, tipo: type, revisao: mode, licao: lesson },
  { hoje: today } = {}
) {
  // Um conteúdo de Idiomas aberto avulso (Prompt 3, 1b; D8) entra inteiro, com as traduções e o
  // progresso, como o "Criar Caderno" de um material.
  if (lesson.material) {
    return createNotebookFromMaterial(lesson.material, {
      titulo: title,
      criador: creator,
      tipo: type,
      revisao: mode,
      hoje: today,
    });
  }
  const written = writtenLesson({ ...lesson, idioma: language });
  const created = createNotebook(
    {
      titulo: title?.trim() || written.titulo,
      idioma: baseLanguage(language),
      ...(creator?.trim() ? { criador: creator } : {}),
      ...notebookChoices({ tipo: type }),
    },
    written,
    today ? { hoje: today } : {}
  );
  return mode ? setReviewMode(created, mode) : created;
}

/**
 * Acrescenta uma lição escrita no app no fim do Caderno (`appendLesson`: dia de estudo e
 * versão + 1; o card dos Cadernos abertos guarda a versão para o download).
 * @param {object} notebook
 * @param {object} lesson tipo, título, idioma (a variante), texto, campos e etiquetas
 * @param {{hoje?: Date}} [dates]
 * @throws {NotebookError}
 */
export function appendWrittenLesson(notebook, lesson, { hoje: today } = {}) {
  const dates = today ? { hoje: today } : {};
  // Conteúdo de Idiomas aberto avulso ou o fim do estudo: o material inteiro, com o progresso. No fim
  // do estudo vão também a variante e os dados do conteúdo (`licao`) escolhidos no diálogo.
  if (lesson.material) {
    const { material, variante, licao } = lesson;
    return appendLessonFromMaterial(notebook, material, { ...dates, variante, licao });
  }
  return appendLesson(notebook, writtenLesson(lesson), dates);
}
