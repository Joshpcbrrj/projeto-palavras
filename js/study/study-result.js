/**
 * Resultado do estudo nas telas Estudo e Texto: o progresso por item, as marcações da escuta
 * ativa e as marcações "Revisar" dos trechos do Texto. O Prompt 22 abre uma lição do Caderno
 * nessas telas e lê este resultado.
 *
 * Funções puras: nenhuma altera os valores recebidos. Todas recebem a data `hoje`.
 */

import { isoDate } from '../core/utils.js';
import { createReview } from '../pdf/format.js';

/** Marcações da escuta ativa: "Entendi", "Revisar" e "Pular" (não marca nada). */
export const LISTENING_MARKS = Object.freeze({
  UNDERSTOOD: 'entendi',
  REVISAR: 'revisar',
  SKIP: 'pular',
});

/** Nível do progresso de cada marcação: 'forte' para "Entendi", 'fraca' para "Revisar". */
export const markLevel = (mark) => (mark === LISTENING_MARKS.REVISAR ? 'fraca' : 'forte');

/** Valor guardado para a marcação: "Pular" apaga a marcação do item. */
export const listeningMarkValue = (mark) => (mark === LISTENING_MARKS.SKIP ? null : mark);

/**
 * Itens da sessão com uma marcação.
 * @param {string[]} itens itens da sessão, na ordem dela
 * @param {Map<number, string|null>} marcacoes marcação por índice da sessão
 * @param {string} marcacao
 */
export const markedItems = (items, marks, mark) =>
  items.filter((_, index) => marks.get(index) === mark);

/**
 * Progresso por item depois da sessão: parte do progresso anterior e grava cada item marcado
 * hoje. "Revisar" volta em 1 dia, com o nível 'fraca'; "Entendi" volta no intervalo escolhido
 * (no mínimo 1 dia), com o nível 'forte'.
 * @param {object} dados
 * @param {Map<string, object>} dados.anterior progresso anterior, por item
 * @param {Map<number, string|null>} dados.marcacoes marcação por índice da sessão
 * @param {string[]} dados.itensSessao itens da sessão, na ordem dela
 * @param {number} [dados.dias] intervalo escolhido para a próxima revisão
 * @param {Date} [dados.hoje]
 * @returns {Map<string, object>}
 */
export function sessionProgress({
  anterior: previous,
  marks,
  lessonItems,
  dias: days,
  hoje: today = new Date(),
}) {
  const progress = new Map(previous);
  marks.forEach((mark, index) => {
    const item = lessonItems[index];
    if (!mark || !item) return;
    const review = mark === LISTENING_MARKS.REVISAR;
    const intervalDays = review ? 1 : Math.max(days || 1, 1);
    progress.set(item, {
      revisadoEm: isoDate(today),
      revisarEm: createReview({ intervaloDias: intervalDays, hoje: today }).revisarEm,
      nivel: markLevel(mark),
    });
  });
  return progress;
}

/**
 * Progresso dos itens escolhidos, na ordem deles (`null` para o item sem progresso). Sem
 * nenhum progresso, `undefined`: o pacote sai sem o campo.
 */
export function itemsProgress(items, progress) {
  const list = items.map((item) => progress.get(item) || null);
  return list.some(Boolean) ? list : undefined;
}

/**
 * Itens do cartão de exportação conforme a escolha: os marcados "Revisar", os "Entendi", os
 * estudados ou todos.
 */
export function selectionItems(
  selection,
  { revisar: review, understood, vistos: seen, todos: all }
) {
  if (selection === 'revisar') return review;
  if (selection === 'entendi') return understood;
  if (selection === 'vistos') return seen;
  return all;
}

/** Modo de estudo guardado nas preferências do material. */
export function studyMode({ quiz, ditado: dictation, activeListening, shadowing }) {
  if (quiz) return 'quiz';
  if (dictation) return 'ditado';
  if (!activeListening) return 'flashcards';
  return shadowing ? 'shadowing' : 'escuta-ativa';
}

/** Marcações da escuta para o progresso salvo: só os itens marcados, com o índice. */
export const savedListeningMarks = (marks) =>
  [...marks].filter(([, mark]) => mark).map(([index, mark]) => ({ indice: index, marcacao: mark }));

/**
 * Marca ou desmarca um trecho do Texto para revisar.
 * @param {Set<number>} marcacoes trechos marcados
 * @param {number} indice
 * @returns {{marcacoes: Set<number>, marcado: boolean}} o conjunto novo e se o trecho ficou marcado
 */
export function togglePassageMark(marks, index) {
  const newOnes = new Set(marks);
  const marked = !newOnes.has(index);
  if (marked) newOnes.add(index);
  else newOnes.delete(index);
  return { marks: newOnes, marked };
}
