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
  ENTENDI: 'entendi',
  REVISAR: 'revisar',
  PULAR: 'pular',
});

/** Nível do progresso de cada marcação: 'forte' para "Entendi", 'fraca' para "Revisar". */
export const markLevel = (marcacao) => (marcacao === LISTENING_MARKS.REVISAR ? 'fraca' : 'forte');

/** Valor guardado para a marcação: "Pular" apaga a marcação do item. */
export const listeningMarkValue = (marcacao) =>
  marcacao === LISTENING_MARKS.PULAR ? null : marcacao;

/**
 * Itens da sessão com uma marcação.
 * @param {string[]} itens itens da sessão, na ordem dela
 * @param {Map<number, string|null>} marcacoes marcação por índice da sessão
 * @param {string} marcacao
 */
export const markedItems = (itens, marcacoes, marcacao) =>
  itens.filter((_, indice) => marcacoes.get(indice) === marcacao);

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
export function sessionProgress({ anterior, marcacoes, itensSessao, dias, hoje = new Date() }) {
  const progresso = new Map(anterior);
  marcacoes.forEach((marcacao, indice) => {
    const item = itensSessao[indice];
    if (!marcacao || !item) return;
    const revisar = marcacao === LISTENING_MARKS.REVISAR;
    const intervaloDias = revisar ? 1 : Math.max(dias || 1, 1);
    progresso.set(item, {
      revisadoEm: isoDate(hoje),
      revisarEm: createReview({ intervaloDias, hoje }).revisarEm,
      nivel: markLevel(marcacao),
    });
  });
  return progresso;
}

/**
 * Progresso dos itens escolhidos, na ordem deles (`null` para o item sem progresso). Sem
 * nenhum progresso, `undefined`: o pacote sai sem o campo.
 */
export function itemsProgress(itens, progresso) {
  const lista = itens.map((item) => progresso.get(item) || null);
  return lista.some(Boolean) ? lista : undefined;
}

/**
 * Itens do cartão de exportação conforme a escolha: os marcados "Revisar", os "Entendi", os
 * estudados ou todos.
 */
export function selectionItems(selecao, { revisar, entendidos, vistos, todos }) {
  if (selecao === 'revisar') return revisar;
  if (selecao === 'entendi') return entendidos;
  if (selecao === 'vistos') return vistos;
  return todos;
}

/** Modo de estudo guardado nas preferências do material. */
export function studyMode({ quiz, ditado, escutaAtiva, shadowing }) {
  if (quiz) return 'quiz';
  if (ditado) return 'ditado';
  if (!escutaAtiva) return 'flashcards';
  return shadowing ? 'shadowing' : 'escuta-ativa';
}

/** Marcações da escuta para o progresso salvo: só os itens marcados, com o índice. */
export const savedListeningMarks = (marcacoes) =>
  [...marcacoes]
    .filter(([, marcacao]) => marcacao)
    .map(([indice, marcacao]) => ({ indice, marcacao }));

/**
 * Marca ou desmarca um trecho do Texto para revisar.
 * @param {Set<number>} marcacoes trechos marcados
 * @param {number} indice
 * @returns {{marcacoes: Set<number>, marcado: boolean}} o conjunto novo e se o trecho ficou marcado
 */
export function togglePassageMark(marcacoes, indice) {
  const novas = new Set(marcacoes);
  const marcado = !novas.has(indice);
  if (marcado) novas.add(indice);
  else novas.delete(indice);
  return { marcacoes: novas, marcado };
}
