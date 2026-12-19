/**
 * Itens de uma lição com todos os campos por item juntos (Prompt 24).
 *
 * O pacote guarda listas paralelas a `itens` (`ITEM_FIELDS`, em `js/contracts/package.js`). Aqui
 * cada item vira um registro com todos os campos, e as funções removem, movem e acrescentam
 * registros; `itemLists` devolve as listas de novo, sempre alinhadas. Usado pelo "Editar"
 * (`notebook-edit.js`) e pelo Gerenciar (`notebook-manage.js`). Não mexe na versão do Caderno
 * nem no dia de estudo: quem chama decide. Funções puras.
 */

import { ITEM_FIELDS } from '../contracts/package.js';

/** Registro de um item novo: sem progresso, sem tradução e fora dos favoritos. */
export const newItemRecord = (item) => ({
  item,
  ...Object.fromEntries(ITEM_FIELDS.map(({ field, empty }) => [field, empty])),
});

/**
 * Um registro por item de uma lição de Palavras ou Frases, com todos os campos por item.
 * @param {{itens: string[]}} content pacote da lição
 */
export const itemRecords = (content) =>
  content.itens.map((item, index) => ({
    item,
    ...Object.fromEntries(
      ITEM_FIELDS.map(({ field, empty }) => [field, content[field]?.[index] ?? empty])
    ),
  }));

/** Listas paralelas (`itens` e cada campo de `ITEM_FIELDS`) a partir dos registros. */
export const itemLists = (records) => ({
  itens: records.map((record) => record.item),
  ...Object.fromEntries(
    ITEM_FIELDS.map(({ field }) => [field, records.map((record) => record[field])])
  ),
});

/** Os índices existem nos registros (inteiros, de 0 ao último item). */
export const validIndices = (records, indices) =>
  Array.isArray(indices) &&
  indices.every((index) => Number.isInteger(index) && index >= 0 && index < records.length);

/** Registros sem os índices informados (os índices já foram validados). */
export function withoutIndices(records, indices) {
  const removed = new Set(indices);
  return records.filter((_, index) => !removed.has(index));
}

/** Registros com o item de `from` levado para a posição `to` (os dois já validados). */
export function moveRecord(records, from, to) {
  const result = [...records];
  const [moved] = result.splice(from, 1);
  result.splice(to, 0, moved);
  return result;
}

/** Registros com os itens novos no fim, sem progresso. */
export const withNewItems = (records, items) => [...records, ...items.map(newItemRecord)];
