/**
 * Editar uma lição do Caderno (fases P5d e P5e).
 *
 * A edição só existe no app, ao abrir o Caderno: cada lição tem o seu botão "Editar".
 *
 * - **Palavras e Frases (P5d):** acrescentar itens (entram sem progresso), editar o
 *   significado, a nota e o contexto (só Palavras) e remover itens. Os itens que ficam
 *   mantêm o progresso. Item que já está na lição não entra de novo (Decisão 19).
 * - **Texto (P5e):** acrescentar parágrafos no fim. As marcações "Revisar" e a tradução
 *   alinhada dos trechos antigos continuam valendo, porque apontam para a posição dos
 *   trechos; com tradução alinhada, cada trecho novo precisa da sua tradução.
 * - **Variante (Decisão 22):** a variante da lição pode ser trocada, só dentro do
 *   idioma-base do Caderno, mantendo o progresso. Fora do tipo Idiomas (Decisão 64), a lição
 *   pode passar para qualquer idioma.
 *
 * Salvar a edição gera uma versão nova (`versaoConteudo + 1`, `dataAtualizacao` de hoje) e
 * conta como dia de estudo (Decisão 9). Editar não é revisar: a etapa, a data de revisão e
 * as datas de criação da lição não mudam. Funções puras: o Caderno recebido não muda.
 */

import { LANGUAGES, TYPES, baseLanguage } from '../config.js';
import { isoDate } from '../core/utils.js';
import { createPackage } from '../contracts/package.js';
import { splitForReading } from '../text/extract.js';
import { NotebookError, NOTEBOOK_MESSAGES, recordStudyDay, validateNotebook } from './notebook.js';
import {
  itemLists,
  itemRecords,
  validIndices,
  withNewItems,
  withoutIndices,
} from './notebook-items.js';
import { perLessonLanguage } from './notebook-types.js';

export const EDIT_MESSAGES = Object.freeze({
  palavraRepetida: 'Essa palavra já está neste conteúdo.',
  fraseRepetida: 'Essa frase já está neste conteúdo.',
  licaoVazia: 'O conteúdo precisa de pelo menos um item.',
  semLicao: 'Este conteúdo não está no Caderno.',
  semMudanca: 'Nada foi alterado neste conteúdo.',
  item: 'Este item não está no conteúdo.',
  modo: 'Esta edição não vale para o modo do conteúdo.',
  traducaoNovos: 'Escreva uma tradução para cada trecho novo: {n} no total, uma por linha.',
});

const fail = (key, values = null) => {
  const message = EDIT_MESSAGES[key].replace('{n}', String(values?.n));
  throw new NotebookError(message, key, values);
};

/**
 * Chave de comparação de um item (Decisão 19): o mesmo texto, sem diferenciar maiúsculas e
 * minúsculas e sem os espaços das pontas; acentos diferenciam. A forma Unicode é
 * normalizada (NFC), para "é" composto e decomposto contarem como o mesmo texto.
 */
export const itemKey = (text) =>
  String(text ?? '')
    .normalize('NFC')
    .trim()
    .toLowerCase();

/** Dois itens são o mesmo item (Decisão 19)? O Prompt 14 reutiliza esta comparação. */
export const sameItem = (a, b) => itemKey(a) === itemKey(b);

/**
 * Itens novos que já estão na lição ou que se repetem entre si, na ordem em que aparecem.
 * @param {string[]} existing itens que ficam na lição
 * @param {string[]} newOnes itens a acrescentar
 * @returns {string[]}
 */
export function repeatedItems(existing, newOnes) {
  const seen = new Set(existing.map(itemKey));
  const repeated = [];
  for (const item of newOnes) {
    const key = itemKey(item);
    if (seen.has(key)) repeated.push(item);
    seen.add(key);
  }
  return repeated;
}

/** Linhas não vazias de um texto (um item ou uma tradução por linha). */
export const filledLines = (text) =>
  String(text ?? '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

/** Texto da lição com os parágrafos novos no fim, separados por uma linha em branco. */
function textWithParagraphs(text, paragraphs) {
  const newOnes = String(paragraphs ?? '').trim();
  return newOnes ? `${text.trimEnd()}\n\n${newOnes}` : text;
}

/**
 * Quantos trechos de leitura os parágrafos novos acrescentam ao texto da lição (cada trecho
 * novo precisa de uma tradução, se a lição tiver tradução alinhada).
 * @param {object} content pacote da lição de Texto
 * @param {string} paragraphs
 */
export function newPassages(content, paragraphs) {
  const count = (text) => splitForReading(text, { idioma: content.idioma }).length;
  return count(textWithParagraphs(content.texto, paragraphs)) - count(content.texto);
}

/**
 * Variante final da lição: a escolhida, se for do idioma-base do Caderno. Fora do tipo
 * Idiomas, cada lição tem o próprio idioma (Decisão 64): vale qualquer idioma de `IDIOMAS`.
 */
function editedVariant(current, chosen, notebook) {
  if (chosen === undefined || chosen === current) return current;
  const sameBase = perLessonLanguage(notebook) || baseLanguage(chosen) === notebook.idioma;
  if (!LANGUAGES[chosen] || !sameBase) {
    throw new NotebookError(NOTEBOOK_MESSAGES.idiomaLicao, 'idiomaLicao');
  }
  return chosen;
}

/** Campos editáveis no "Editar" (nome no pedido → lista por item do pacote). */
const EDITABLE_FIELDS = Object.freeze({
  significado: 'significados',
  nota: 'notas',
  contexto: 'contextos',
});

/**
 * Itens editados, removidos e acrescentados de uma lição de Palavras ou Frases. Os campos
 * por item andam juntos (`notebook-items.js`), então as listas continuam alinhadas.
 */
function editItems(content, { campos: fields = [], remover: remove = [], acrescentar: add = [] }) {
  const records = itemRecords(content);
  for (const { indice: index, ...values } of fields) {
    if (!records[index]) fail('item');
    for (const [name, field] of Object.entries(EDITABLE_FIELDS)) {
      if (values[name] === undefined) continue;
      if (name === 'contexto' && content.tipo !== TYPES.WORDS) fail('modo');
      records[index][field] = String(values[name]).trim();
    }
  }
  if (!validIndices(records, remove)) fail('item');
  const stay = withoutIndices(records, remove);

  const newOnes = add.map((newOne) => String(newOne).trim()).filter(Boolean);
  const repeated = repeatedItems(
    stay.map((r) => r.item),
    newOnes
  );
  if (repeated.length) {
    fail(content.tipo === TYPES.SENTENCES ? 'fraseRepetida' : 'palavraRepetida', { repeated });
  }
  const all = withNewItems(stay, newOnes);
  if (!all.length) fail('licaoVazia');
  return itemLists(all);
}

/** Parágrafos novos no fim de uma lição de Texto, com a tradução dos trechos novos. */
function editText(content, { paragrafos: paragraphs, traducaoParagrafos: paragraphsTranslation }) {
  const text = textWithParagraphs(content.texto, paragraphs);
  if (text === content.texto || !content.traducaoAlinhada) return { texto: text };
  const total = newPassages(content, paragraphs);
  const translations = filledLines(paragraphsTranslation);
  if (translations.length !== total) fail('traducaoNovos', { n: total });
  return { texto: text, traducaoAlinhada: [...content.traducaoAlinhada, ...translations] };
}

/**
 * Edita uma lição do Caderno e devolve um Caderno novo, validado (P5d e P5e).
 * @param {object} notebook
 * @param {string} lessonId `id` da lição (item de `sessoes`)
 * @param {object} edit
 * @param {string} [edit.variante] nova variante da lição (Decisão 22)
 * @param {{indice: number, significado?: string, nota?: string, contexto?: string}[]} [edit.campos]
 *   Palavras e Frases: campos editados (contexto só em Palavras)
 * @param {number[]} [edit.remover] Palavras e Frases: índices dos itens removidos
 * @param {string[]} [edit.acrescentar] Palavras e Frases: itens novos
 * @param {string} [edit.paragrafos] Texto: parágrafos novos, acrescentados no fim
 * @param {string} [edit.traducaoParagrafos] Texto com tradução alinhada: uma tradução
 *   por trecho novo, uma por linha
 * @param {{hoje?: Date}} [options]
 * @throws {NotebookError}
 */
export function editLesson(notebook, lessonId, edit = {}, { hoje: today = new Date() } = {}) {
  const current = validateNotebook(notebook);
  const position = current.sessoes.findIndex((session) => session.id === lessonId);
  if (position < 0) fail('semLicao');
  const session = current.sessoes[position];
  const { conteudo: content } = session;
  const isText = session.modo === TYPES.TEXT;
  const asksForItems = ['campos', 'remover', 'acrescentar'].some((c) => edit[c]?.length);
  if ((isText && asksForItems) || (!isText && edit.paragrafos?.trim())) fail('modo');

  const language = editedVariant(content.idioma, edit.variante, current);
  const newOne = createPackage({
    ...structuredClone(content),
    idioma: language,
    idiomaOrigem: language,
    ...(isText ? editText(content, edit) : editItems(content, edit)),
    revisao: null,
  });
  if (JSON.stringify(newOne) === JSON.stringify(content)) fail('semMudanca');

  const lessons = current.sessoes.map((s, i) =>
    i === position ? { ...session, conteudo: { ...newOne, revisao: null } } : s
  );
  // Versão nova e dia de estudo; `recordStudyDay` valida o Caderno inteiro.
  return recordStudyDay(
    {
      ...current,
      versaoConteudo: current.versaoConteudo + 1,
      dataAtualizacao: isoDate(today),
      sessoes: lessons,
    },
    { hoje: today }
  );
}
