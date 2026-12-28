/**
 * Edição de um conteúdo do Caderno no editor geral (Prompt 3, parte 1c; Decisões 83a e 85).
 * Todo tipo de conteúdo é editado no editor geral, menos os de Idiomas (Palavras, Frases e
 * Texto), que continuam no editor próprio (o diálogo "Editar conteúdo"). Aqui ficam: que conteúdo
 * abre no editor, o conteúdo do editor a partir da lição, os trechos do corpo com a tradução e a
 * marcação "Revisar" que os acompanham pelo texto (D2), o salvar da edição e os tipos do
 * "Novo conteúdo" (D3).
 *
 * Funções puras: nenhuma altera o que recebe. O formato do Caderno não muda.
 */

import { LANGUAGES, TYPES, baseLanguage } from '../config.js';
import { isoDate } from '../core/utils.js';
import { createPackage } from '../contracts/package.js';
import { splitForReading } from '../text/extract.js';
import { LANGUAGE_TYPES, editorTypes, isEditorType } from './content-editor.js';
import {
  lessonDetails,
  mergeFieldValues,
  typeFieldKeys,
  applyLessonDetails,
} from './lesson-details.js';
import { newNotebookVersion } from './lesson-review.js';
import { EDIT_MESSAGES } from './notebook-edit.js';
import {
  NOTEBOOK_MESSAGES,
  NotebookError,
  recordStudyDay,
  validateFields,
  validateNotebook,
} from './notebook.js';
import { turnMixed as toMixed, otherLessonTypes } from './notebook-type-change.js';
import {
  acceptedLessonTypes,
  lessonType,
  notebookType,
  perLessonLanguage,
} from './notebook-types.js';
import { writtenLesson } from './written-lesson.js';

/** Recusas do salvar (traduzidas pelo catálogo; `{n}` é o número de trechos). */
export const CONTENT_EDIT_MESSAGES = Object.freeze({
  traducaoUm: 'Falta a tradução de 1 trecho.',
  traducaoVarios: 'Falta a tradução de {n} trechos.',
});

/** A lição abre no editor geral: todo tipo menos os de Idiomas (Decisão 83a). */
export const opensInEditor = (lesson) => isEditorType(lessonType(lesson));

/**
 * Tipos do seletor ao editar um conteúdo do Caderno: os do editor geral e o Texto de Idiomas
 * (D5), para a troca que o "Editar conteúdo" já fazia continuar possível. Todo tipo de Caderno
 * aceita o Texto (a regra B da E11); fora da regra, o aviso de tipo restrito vale ao salvar.
 */
export const editTypes = () => [...editorTypes(), TYPES.TEXT];

const findLesson = (notebook, lessonId) => {
  const position = notebook.sessoes.findIndex((session) => session.id === lessonId);
  if (position < 0) throw new NotebookError(EDIT_MESSAGES.semLicao, 'semLicao');
  return { position, session: notebook.sessoes[position] };
};

/**
 * O conteúdo do editor a partir de uma lição do Caderno: o tipo, o idioma, o título, os campos
 * (os guardados de outros tipos também, Decisão 55d), as etiquetas e o corpo. `licao` guarda o
 * `id`, o número e o pacote de agora, para os trechos e o salvar.
 * @throws {NotebookError} lição fora do Caderno (`semLicao`)
 */
export function contentFromLesson(notebook, lessonId) {
  const { position, session } = findLesson(notebook, lessonId);
  const details = lessonDetails(session);
  return {
    tipo: details.tipo,
    idioma: session.conteudo.idioma,
    titulo: session.titulo,
    texto: session.conteudo.texto,
    campos: details.campos,
    etiquetas: details.etiquetas,
    notaConteudo: session.notaConteudo ?? '',
    traducoes: {},
    licao: { id: session.id, numero: position + 1, conteudo: session.conteudo },
  };
}

/** Chave de um trecho: o texto com os espaços juntados, para reconhecer o mesmo trecho. */
const passageKey = (text) => text.replace(/\s+/g, ' ').trim();

/** O corpo como o Caderno o grava (como a lição escrita no app). */
const bodyText = (text) => text.replace(/\r\n?/g, '\n').trim();

/**
 * Os trechos do corpo editado (D2): cada trecho que já existia (o mesmo texto, mesmo em outro
 * lugar) fica com a tradução e a marcação "Revisar" dele; o trecho novo ou alterado vem sem
 * tradução (`novo`). O que a pessoa escreveu no editor (`typed`, pela chave do trecho) vale
 * sobre a tradução antiga.
 * @param {object} original o pacote da lição antes da edição
 * @param {string} text o corpo editado
 * @param {string} language o idioma do conteúdo
 * @param {Record<string, string>} [typed]
 * @returns {{trecho: string, chave: string, traducao: string, marcado: boolean, novo: boolean}[]}
 */
export function passageRows(original, text, language, typed = {}) {
  const queue = new Map();
  splitForReading(original.texto, { idioma: original.idioma }).forEach((passage, index) => {
    const key = passageKey(passage.texto);
    queue.set(key, [...(queue.get(key) ?? []), index]);
  });
  const marks = new Set(original.marcacoesTexto ?? []);
  const aligned = original.traducaoAlinhada ?? [];
  return splitForReading(bodyText(text), { idioma: language }).map((passage) => {
    const key = passageKey(passage.texto);
    const old = queue.get(key)?.shift();
    const known = old !== undefined;
    return {
      trecho: passage.texto.trim(),
      chave: key,
      traducao: typed[key] ?? (known ? (aligned[old] ?? '') : ''),
      marcado: known && marks.has(old),
      novo: !known,
    };
  });
}

/** Quantos trechos ficam sem tradução, quando a lição tem tradução alinhada (0 sem ela). */
export function missingTranslations(content) {
  const original = content.licao.conteudo;
  if (!original.traducaoAlinhada) return 0;
  return passageRows(original, content.texto, content.idioma, content.traducoes).filter(
    (row) => !row.traducao.trim()
  ).length;
}

/** A recusa por falta de tradução, com o número de trechos. */
const missingError = (n) =>
  new NotebookError(
    n === 1 ? CONTENT_EDIT_MESSAGES.traducaoUm : CONTENT_EDIT_MESSAGES.traducaoVarios,
    'traducaoFaltando',
    { n }
  );

/**
 * O pacote da lição depois da edição: o título, o idioma e o corpo, com as marcações e a
 * tradução alinhada que acompanham os trechos (D2). Sem `semTraducao`, falta de tradução é
 * recusada; com ela, a tradução alinhada sai.
 */
function editedPackage(original, content, { title, text, semTraducao }) {
  const rows = passageRows(original, text, content.idioma, content.traducoes);
  const marks = rows.flatMap((row, index) => (row.marcado ? [index] : []));
  let aligned;
  if (original.traducaoAlinhada) {
    const missing = rows.filter((row) => !row.traducao.trim()).length;
    if (missing && !semTraducao) throw missingError(missing);
    aligned = missing ? undefined : rows.map((row) => row.traducao.trim());
  }
  const { marcacoesTexto: _marks, traducaoAlinhada: _aligned, ...rest } = structuredClone(original);
  const pkg = createPackage({
    ...rest,
    titulo: title,
    idioma: content.idioma,
    idiomaOrigem: content.idioma,
    texto: text,
    ...(marks.length ? { marcacoesTexto: marks } : {}),
    ...(aligned ? { traducaoAlinhada: aligned } : {}),
    revisao: null,
  });
  return { ...pkg, revisao: null };
}

/** O pacote sem o título, para saber se o corpo (o estudo) mudou. */
const withoutTitle = ({ titulo: _title, ...rest }) => JSON.stringify(rest);

/**
 * Salva a edição de um conteúdo do Caderno feita no editor geral e devolve o Caderno novo,
 * validado. Corpo, idioma ou tradução mudados: a versão nova e o dia de estudo, como o "Editar
 * lição" (`editLesson`). Só o título, o tipo, os campos, as etiquetas ou a Nota: a versão nova, sem
 * dia de estudo (`newNotebookVersion`). Editar não é revisar: a etapa e a data de revisão ficam.
 * @param {object} notebook
 * @param {string} lessonId
 * @param {object} content o conteúdo do editor (`contentFromLesson`, editado)
 * @param {{hoje?: Date, turnMixed?: boolean, semTraducao?: boolean}} [options] `turnMixed`: o
 *   Caderno vira Misto antes (o aviso de tipo restrito, E12); `semTraducao`: salvar sem a
 *   tradução alinhada quando falta alguma
 * @throws {NotebookError} conteúdo vazio, campo inválido, idioma, tipo recusado, tradução
 *   faltando (`traducaoFaltando`) ou nada alterado (`semMudanca`)
 */
export function saveContentEdit(
  notebook,
  lessonId,
  content,
  { hoje: today = new Date(), turnMixed = false, semTraducao = false } = {}
) {
  const original = validateNotebook(notebook);
  const current = turnMixed ? toMixed(original) : original;
  const { position, session } = findLesson(current, lessonId);
  const typeKeys = typeFieldKeys(content.tipo);
  const values = Object.fromEntries(
    typeKeys
      .filter((key) => content.campos[key] !== undefined)
      .map((key) => [key, content.campos[key]])
  );
  const fields = mergeFieldValues(session.campos, content.tipo, values);
  validateFields({ campos: fields });
  // O corpo vazio e o tipo fora do catálogo são recusados como na lição escrita no app.
  const written = writtenLesson({
    tipo: content.tipo,
    titulo: content.titulo,
    idioma: content.idioma,
    texto: content.texto,
  });
  if (
    !LANGUAGES[content.idioma] ||
    (!perLessonLanguage(current) && baseLanguage(content.idioma) !== current.idioma)
  ) {
    throw new NotebookError(NOTEBOOK_MESSAGES.idiomaLicao, 'idiomaLicao');
  }
  const pkg = editedPackage(session.conteudo, content, {
    title: written.titulo,
    text: written.conteudo.texto,
    semTraducao,
  });
  const studied = withoutTitle(pkg) !== withoutTitle(session.conteudo);
  const lessons = current.sessoes.map((s, i) =>
    i === position
      ? {
          ...s,
          titulo: written.titulo,
          conteudo: studied ? pkg : { ...s.conteudo, titulo: written.titulo },
        }
      : s
  );
  const result = applyLessonDetails({ ...current, sessoes: lessons }, lessonId, {
    tipo: content.tipo,
    campos: fields,
    etiquetas: content.etiquetas ?? lessonDetails(session).etiquetas,
    ...(content.notaConteudo === undefined ? {} : { notaConteudo: content.notaConteudo }),
  });
  if (studied) {
    return recordStudyDay(
      { ...result, versaoConteudo: original.versaoConteudo + 1, dataAtualizacao: isoDate(today) },
      { hoje: today }
    );
  }
  if (JSON.stringify(result) === JSON.stringify(original)) {
    throw new NotebookError(EDIT_MESSAGES.semMudanca, 'semMudanca');
  }
  return newNotebookVersion(result, original, { hoje: today });
}

/**
 * Tipos do "Novo conteúdo" (D3), na ordem do catálogo, os sugeridos primeiro: os que o Caderno
 * aceita no editor geral, os de Idiomas (o diálogo de hoje) e os outros tipos do editor, que
 * pedem "Tornar Misto". Num Caderno sem tipo do editor aceito (o de Idiomas), o diálogo abre
 * direto.
 */
export function newLessonTypes(notebook) {
  const type = notebookType(notebook);
  const accepted = acceptedLessonTypes(type);
  const editor = editorTypes();
  return {
    editor: accepted.filter((key) => editor.includes(key)),
    idiomas: accepted.filter((key) => LANGUAGE_TYPES.includes(key)),
    outros: otherLessonTypes(type).filter((key) => editor.includes(key)),
  };
}
