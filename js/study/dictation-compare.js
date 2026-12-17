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
      .replace(/[^\p{L}\p{N}'’-]/gu, '');
  const expectedWords = expected.split(/\s+/u);
  const typedWords = answer ? answer.split(/\s+/u) : [];
  const expectedStates = expectedWords.map((word, index) => {
    if (!typedWords[index]) return DICTATION_STATES.MISSING;
    return normalize(word) === normalize(typedWords[index])
      ? DICTATION_STATES.CORRECT
      : DICTATION_STATES.INCORRECT;
  });
  const typedStates = typedWords.map((word, index) =>
    expectedStates[index] === DICTATION_STATES.CORRECT
      ? DICTATION_STATES.CORRECT
      : DICTATION_STATES.INCORRECT
  );
  const correct = expectedStates.filter((state) => state === DICTATION_STATES.CORRECT).length;
  const missing = expectedStates.filter((state) => state === DICTATION_STATES.MISSING).length;
  const incorrect = typedStates.filter((state) => state === DICTATION_STATES.INCORRECT).length;
  return { expectedWords, typedWords, expectedStates, typedStates, correct, missing, incorrect };
}
