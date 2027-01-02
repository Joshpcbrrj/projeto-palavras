/**
 * Comparação do modo ditado da tela de estudo: a frase original e a resposta, palavra a
 * palavra, sem diferenciar maiúsculas, acentos e pontuação. Função pura.
 */

/** Estado de cada palavra na comparação. */
export const DICTATION_STATES = Object.freeze({
  CORRECT: 'correct',
  INCORRECT: 'incorrect',
  MISSING: 'missing',
});

/**
 * @param {string} expected frase original
 * @param {string} answer o que a pessoa digitou (já sem espaços nas pontas)
 * @param {string} language idioma da frase (para minúsculas)
 * @returns {{expectedWords: string[], typedWords: string[], expectedStates: string[],
 *   typedStates: string[], correct: number, missing: number, incorrect: number}}
 */
export function compareDictation(expected, answer, language) {
  const normalize = (word) =>
    word
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLocaleLowerCase(language)
      .replace(/[‘’ʼ]/gu, "'")
      .replace(/[^\p{L}\p{N}'-]/gu, '');
  // Um travessão solto aparece na comparação, mas não ocupa o lugar de uma palavra.
  const isWord = (word) => /[\p{L}\p{N}]/u.test(word);
  const expectedWords = expected.split(/\s+/u);
  const typedWords = answer ? answer.split(/\s+/u) : [];
  const states = (words, others, whenAbsent) => {
    const pairs = others.filter(isWord);
    let position = 0;
    return words.map((word) => {
      if (!isWord(word)) return DICTATION_STATES.CORRECT;
      const other = pairs[position++];
      if (!other) return whenAbsent;
      return normalize(word) === normalize(other)
        ? DICTATION_STATES.CORRECT
        : DICTATION_STATES.INCORRECT;
    });
  };
  const expectedStates = states(expectedWords, typedWords, DICTATION_STATES.MISSING);
  const typedStates = states(typedWords, expectedWords, DICTATION_STATES.INCORRECT);
  const count = (words, list, state) =>
    words.filter((word, index) => isWord(word) && list[index] === state).length;
  const correct = count(expectedWords, expectedStates, DICTATION_STATES.CORRECT);
  const missing = count(expectedWords, expectedStates, DICTATION_STATES.MISSING);
  const incorrect = count(typedWords, typedStates, DICTATION_STATES.INCORRECT);
  return { expectedWords, typedWords, expectedStates, typedStates, correct, missing, incorrect };
}
