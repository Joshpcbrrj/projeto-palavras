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
 *   idioma-base do Caderno, mantendo o progresso.
 *
 * Salvar a edição gera uma versão nova (`versaoConteudo + 1`, `dataAtualizacao` de hoje) e
 * conta como dia de estudo (Decisão 9). Editar não é revisar: a etapa, a data de revisão e
 * as datas de criação da lição não mudam. Funções puras: o Caderno recebido não muda.
 */

import { LANGUAGES, TYPES, baseLanguage } from '../config.js';
import { isoDate } from '../core/utils.js';
import { createPackage } from '../pdf/format.js';
import { splitForReading } from '../text/extract.js';
import { NotebookError, NOTEBOOK_MESSAGES, recordStudyDay, validateNotebook } from './notebook.js';

export const EDIT_MESSAGES = Object.freeze({
  palavraRepetida: 'Essa palavra já está nesta lição.',
  fraseRepetida: 'Essa frase já está nesta lição.',
  licaoVazia: 'A lição precisa de pelo menos um item.',
  semLicao: 'Esta lição não está no Caderno.',
  semMudanca: 'Nada foi alterado nesta lição.',
  item: 'Este item não está na lição.',
  modo: 'Esta edição não vale para o modo da lição.',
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
 * @param {string[]} existentes itens que ficam na lição
 * @param {string[]} novos itens a acrescentar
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
 * @param {object} conteudo pacote da lição de Texto
 * @param {string} paragrafos
 */
export function newPassages(content, paragraphs) {
  const count = (text) => splitForReading(text, { idioma: content.idioma }).length;
  return count(textWithParagraphs(content.texto, paragraphs)) - count(content.texto);
}

/** Variante final da lição: a escolhida, se for do idioma-base do Caderno. */
function editedVariant(current, chosen, base) {
  if (chosen === undefined || chosen === current) return current;
  if (!LANGUAGES[chosen] || baseLanguage(chosen) !== base) {
    throw new NotebookError(NOTEBOOK_MESSAGES.idiomaLicao, 'idiomaLicao');
  }
  return chosen;
}

/** Campos por item de uma lição de Palavras ou Frases, um registro por item. */
function lessonRecords(content) {
  return content.itens.map((item, i) => ({
    item,
    traducao: content.traducao?.[i] ?? '',
    contexto: content.contextos?.[i] ?? '',
    significado: content.significados?.[i] ?? '',
    nota: content.notas?.[i] ?? '',
    progresso: content.progresso?.[i] ?? null,
    favorito: content.favoritos?.[i] ?? false,
  }));
}

/** Item novo: sem progresso, sem tradução e fora dos favoritos. */
const newRegistration = (item) => ({
  item,
  traducao: '',
  contexto: '',
  significado: '',
  nota: '',
  progresso: null,
  favorito: false,
});

const EDITABLE_FIELDS = ['significado', 'nota', 'contexto'];

/** Itens editados, removidos e acrescentados de uma lição de Palavras ou Frases. */
function editItems(content, { campos: fields = [], remover: remove = [], acrescentar: add = [] }) {
  const records = lessonRecords(content);
  for (const { indice: index, ...values } of fields) {
    if (!records[index]) fail('item');
    for (const field of EDITABLE_FIELDS) {
      if (values[field] === undefined) continue;
      if (field === 'contexto' && content.tipo !== TYPES.WORDS) fail('modo');
      records[index][field] = String(values[field]).trim();
    }
  }
  const removed = new Set(remove);
  if ([...removed].some((index) => !records[index])) fail('item');
  const stay = records.filter((_, i) => !removed.has(i));

  const newOnes = add.map((newOne) => String(newOne).trim()).filter(Boolean);
  const repeated = repeatedItems(
    stay.map((r) => r.item),
    newOnes
  );
  if (repeated.length) {
    fail(content.tipo === TYPES.SENTENCES ? 'fraseRepetida' : 'palavraRepetida', { repeated });
  }
  const all = [...stay, ...newOnes.map(newRegistration)];
  if (!all.length) fail('licaoVazia');

  const list = (field) => all.map((r) => r[field]);
  return {
    itens: list('item'),
    ...(Array.isArray(content.traducao) ? { traducao: list('traducao') } : {}),
    contextos: list('contexto'),
    significados: list('significado'),
    notas: list('nota'),
    progresso: list('progresso'),
    favoritos: list('favorito'),
  };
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
 * @param {object} caderno
 * @param {string} lessonId `id` da lição (item de `sessoes`)
 * @param {object} edicao
 * @param {string} [edicao.variante] nova variante da lição (Decisão 22)
 * @param {{indice: number, significado?: string, nota?: string, contexto?: string}[]} [edicao.campos]
 *   Palavras e Frases: campos editados (contexto só em Palavras)
 * @param {number[]} [edicao.remover] Palavras e Frases: índices dos itens removidos
 * @param {string[]} [edicao.acrescentar] Palavras e Frases: itens novos
 * @param {string} [edicao.paragrafos] Texto: parágrafos novos, acrescentados no fim
 * @param {string} [edicao.traducaoParagrafos] Texto com tradução alinhada: uma tradução
 *   por trecho novo, uma por linha
 * @param {{hoje?: Date}} [opcoes]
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

  const language = editedVariant(content.idioma, edit.variante, current.idioma);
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
