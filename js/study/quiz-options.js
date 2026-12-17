/**
 * Quiz de reconhecimento da tela de estudo (Palavras): quando ele está disponível e as opções
 * de cada pergunta. Funções puras; o embaralhamento pode ser trocado nos testes.
 */

import { shuffle as shuffleList } from '../core/utils.js';

/** Direções do quiz. */
export const QUIZ_DIRECTIONS = Object.freeze({
  WORD_TO_MEANING: 'palavra-significado',
  MEANING_TO_WORD: 'significado-palavra',
});

/**
 * O quiz pede pelo menos dois significados diferentes entre os itens.
 * @param {string[]} items itens disponíveis
 * @param {Map<string, string>} meanings significado por item
 */
export const hasQuizMeanings = (items, meanings) =>
  new Set(items.map((item) => meanings.get(item)?.trim()).filter(Boolean)).size >= 2;

/**
 * Até quatro opções embaralhadas para a pergunta de um item: a correta, sempre, e até três
 * distratores sorteados, conforme a direção. Sem significado do item, nenhuma opção.
 * @param {object} quiz
 * @param {string} quiz.item item da pergunta
 * @param {string[]} quiz.items itens disponíveis (os distratores saem deles)
 * @param {Map<string, string>} quiz.meanings significado por item
 * @param {string} quiz.direction `QUIZ_DIRECTIONS`
 * @param {(list: object[]) => object[]} [quiz.shuffle]
 * @returns {{value: string, label: string, correta: boolean}[]}
 */
export function quizOptions({ item, items, meanings, direction, shuffle = shuffleList }) {
  const records = items
    .map((word) => ({ palavra: word, significado: meanings.get(word)?.trim() }))
    .filter((registration) => registration.significado);
  const correctMeaning = meanings.get(item)?.trim();
  if (!correctMeaning) return [];

  const correct =
    direction === QUIZ_DIRECTIONS.WORD_TO_MEANING
      ? [{ value: correctMeaning, label: correctMeaning, correta: true }]
      : [{ value: item, label: item, correta: true }];
  const distractors =
    direction === QUIZ_DIRECTIONS.WORD_TO_MEANING
      ? [
          ...new Set(
            records
              .map((registration) => registration.significado)
              .filter((meaning) => meaning !== correctMeaning)
          ),
        ].map((meaning) => ({ value: meaning, label: meaning, correta: false }))
      : records
          .filter((registration) => registration.significado !== correctMeaning)
          .map((registration) => ({
            value: registration.palavra,
            label: registration.palavra,
            correta: false,
          }));

  // A correta sempre entra; os distratores são sorteados antes, até três (Prompt 2a).
  return shuffle([...correct, ...shuffle(distractors).slice(0, 3)]);
}
