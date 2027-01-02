/**
 * Lógica pura que saiu da tela de estudo e da tela Texto (Prompt 2, Decisão 68): as opções do
 * quiz, a comparação do ditado e o pacote da exportação.
 */
import { describe, expect, test, vi } from 'vitest';
import { QUIZ_DIRECTIONS, hasQuizMeanings, quizOptions } from '../js/study/quiz-options.js';
import { DICTATION_STATES, compareDictation } from '../js/study/dictation-compare.js';
import { studyExportPackage, textExportPackage } from '../js/study/study-export.js';
import { TYPES } from '../js/config.js';
import { LISTENING_MARKS } from '../js/study/study-result.js';

const keep = (list) => list;

describe('quiz', () => {
  const meanings = new Map([
    ['apple', ' maçã '],
    ['bridge', 'ponte'],
    ['curious', 'ponte'],
    ['morning', ''],
  ]);
  const items = ['apple', 'bridge', 'curious', 'morning'];

  test('pede pelo menos dois significados diferentes', () => {
    expect(hasQuizMeanings(items, meanings)).toBe(true);
    expect(hasQuizMeanings(['bridge', 'curious'], meanings)).toBe(false);
    expect(hasQuizMeanings(['morning'], meanings)).toBe(false);
  });

  test('palavra → significado: a correta e os outros significados, sem repetir', () => {
    const options = quizOptions({
      item: 'apple',
      items,
      meanings,
      direction: QUIZ_DIRECTIONS.WORD_TO_MEANING,
      shuffle: keep,
    });
    expect(options).toEqual([
      { value: 'maçã', label: 'maçã', correta: true },
      { value: 'ponte', label: 'ponte', correta: false },
    ]);
  });

  test('significado → palavra: as palavras com outro significado', () => {
    const options = quizOptions({
      item: 'bridge',
      items,
      meanings,
      direction: QUIZ_DIRECTIONS.MEANING_TO_WORD,
      shuffle: keep,
    });
    expect(options).toEqual([
      { value: 'bridge', label: 'bridge', correta: true },
      { value: 'apple', label: 'apple', correta: false },
    ]);
  });

  // Prompt 2a: a correta sempre entra, com até três distratores; o embaralhamento invertido
  // põe a correta no fim, onde o corte antigo em quatro a deixava de fora.
  describe.each([5, 6, 10])('com %i significados', (total) => {
    const letters = 'abcdefghij'.slice(0, total).split('');
    const many = new Map(letters.map((item) => [item, `m-${item}`]));
    const reverse = vi.fn((list) => [...list].reverse());

    test.each([
      [QUIZ_DIRECTIONS.WORD_TO_MEANING, 'm-a'],
      [QUIZ_DIRECTIONS.MEANING_TO_WORD, 'a'],
    ])('%s: quatro opções, sempre com a correta, sem repetir', (direction, answer) => {
      const options = quizOptions({
        item: 'a',
        items: letters,
        meanings: many,
        direction,
        shuffle: reverse,
      });
      expect(options).toHaveLength(4);
      expect(options.filter((option) => option.correta)).toEqual([
        { value: answer, label: answer, correta: true },
      ]);
      expect(new Set(options.map((option) => option.value)).size).toBe(4);
    });
  });

  test('o embaralhamento padrão nunca deixa a correta de fora', () => {
    const letters = 'abcdefghij'.split('');
    const many = new Map(letters.map((item) => [item, `m-${item}`]));
    for (let round = 0; round < 50; round += 1) {
      const options = quizOptions({
        item: 'j',
        items: letters,
        meanings: many,
        direction: QUIZ_DIRECTIONS.WORD_TO_MEANING,
      });
      expect(options).toHaveLength(4);
      expect(options.some((option) => option.value === 'm-j' && option.correta)).toBe(true);
    }
  });

  test('o embaralhamento padrão mantém a correta entre as opções', () => {
    const options = quizOptions({
      item: 'apple',
      items,
      meanings,
      direction: QUIZ_DIRECTIONS.WORD_TO_MEANING,
    });
    expect(options.filter((option) => option.correta)).toEqual([
      { value: 'maçã', label: 'maçã', correta: true },
    ]);
  });

  test('item sem significado não tem opções', () => {
    expect(
      quizOptions({ item: 'morning', items, meanings, direction: QUIZ_DIRECTIONS.WORD_TO_MEANING })
    ).toEqual([]);
  });
});

describe('ditado', () => {
  const { CORRECT, INCORRECT, MISSING } = DICTATION_STATES;

  test('ignora maiúsculas, acentos e pontuação', () => {
    const result = compareDictation('Olá, você está bem?', 'ola VOCE esta bem', 'pt-BR');
    expect(result.expectedStates).toEqual([CORRECT, CORRECT, CORRECT, CORRECT]);
    expect(result.typedStates).toEqual([CORRECT, CORRECT, CORRECT, CORRECT]);
    expect(result).toMatchObject({ correct: 4, missing: 0, incorrect: 0 });
  });

  test('conta as corretas, as ausentes e as incorretas', () => {
    const result = compareDictation('I would like a coffee', 'I wood like', 'en-US');
    expect(result.expectedWords).toEqual(['I', 'would', 'like', 'a', 'coffee']);
    expect(result.typedWords).toEqual(['I', 'wood', 'like']);
    expect(result.expectedStates).toEqual([CORRECT, INCORRECT, CORRECT, MISSING, MISSING]);
    expect(result.typedStates).toEqual([CORRECT, INCORRECT, CORRECT]);
    expect(result).toMatchObject({ correct: 2, missing: 2, incorrect: 1 });
  });

  test('palavras a mais contam como incorretas', () => {
    const result = compareDictation('Thank you', 'Thank you very much', 'en-US');
    expect(result.typedStates).toEqual([CORRECT, CORRECT, INCORRECT, INCORRECT]);
    expect(result.incorrect).toBe(2);
  });

  test('apóstrofo curvo ou reto é o mesmo', () => {
    const result = compareDictation('I don’t know.', "I don't know", 'en-US');
    expect(result).toMatchObject({ correct: 3, missing: 0, incorrect: 0 });
  });

  test('o travessão solto não conta nem tira as palavras do lugar', () => {
    const result = compareDictation('We drink tea – every day', 'We drink tea every day', 'en-US');
    expect(result).toMatchObject({ correct: 5, missing: 0, incorrect: 0 });
    expect(result.expectedWords).toContain('–');
    expect(result.expectedStates).not.toContain(MISSING);
    const typed = compareDictation('We drink tea', 'We – drink tea', 'en-US');
    expect(typed).toMatchObject({ correct: 3, missing: 0, incorrect: 0 });
  });

  test('sem resposta, todas as palavras estão ausentes', () => {
    const result = compareDictation('Good morning', '', 'en-US');
    expect(result.typedWords).toEqual([]);
    expect(result.expectedStates).toEqual([MISSING, MISSING]);
    expect(result).toMatchObject({ correct: 0, missing: 2, incorrect: 0 });
  });
});

describe('pacote da exportação do estudo', () => {
  const today = new Date(2026, 11, 17, 12, 0);
  const study = (overrides = {}) => ({
    tipo: TYPES.WORDS,
    material: null,
    availableItems: ['apple', 'bridge', 'curious'],
    config: {
      idioma: 'en-US',
      repeticoes: 2,
      repetitionPauseMs: 450,
      tempo: 3,
      velocidade: 0.9,
      audioAutomatico: true,
    },
    sessao: { itens: ['apple', 'bridge'] },
    marcacoesEscuta: new Map(),
    progressByItem: new Map(),
    contextsByItem: new Map(),
    meaningsByItem: new Map([['apple', 'maçã']]),
    notesByItem: new Map([['bridge', 'nota']]),
    favoritesByItem: new Set(['bridge']),
    quizMode: false,
    quizDirection: QUIZ_DIRECTIONS.WORD_TO_MEANING,
    dictationMode: false,
    activeListening: false,
    shadowingListening: false,
    ...overrides,
  });
  const choices = (overrides = {}) => ({
    days: 0,
    selection: 'vistos',
    title: '  ',
    includeFavorites: false,
    interfaceLanguage: 'pt-BR',
    seen: ['apple', 'bridge'],
    understood: [],
    review: [],
    ...overrides,
  });

  test('os itens escolhidos com significados, notas e favoritos, sem revisão', () => {
    const pack = studyExportPackage(study(), choices());
    expect(pack).toEqual({
      tipo: TYPES.WORDS,
      titulo: 'Palavras estudadas',
      idioma: 'en-US',
      idiomaInterface: 'pt-BR',
      itens: ['apple', 'bridge'],
      significados: ['maçã', ''],
      notas: ['', 'nota'],
      favoritos: [false, true],
      preferenciasEstudo: {
        modo: 'flashcards',
        repeticoes: 2,
        repetitionPauseMs: 450,
        pauseBetweenItemsSeconds: 3,
        velocidade: 0.9,
        audioAutomatico: true,
      },
      incluirFavoritos: false,
      revisao: null,
      id: undefined,
    });
    expect(Object.keys(pack)).toEqual([
      'tipo',
      'titulo',
      'idioma',
      'idiomaInterface',
      'itens',
      'significados',
      'notas',
      'favoritos',
      'preferenciasEstudo',
      'incluirFavoritos',
      'revisao',
      'id',
    ]);
  });

  test('título digitado, contextos, quiz, favoritos incluídos, progresso e revisão', () => {
    vi.useFakeTimers();
    vi.setSystemTime(today);
    try {
      const pack = studyExportPackage(
        study({
          material: { id: 'm1', revisao: { etapa: 2, historico: ['2026-12-01'] } },
          contextsByItem: new Map([['bridge', 'a long bridge']]),
          quizMode: true,
          marcacoesEscuta: new Map([[0, LISTENING_MARKS.UNDERSTOOD]]),
        }),
        choices({ days: 7, selection: 'todos', title: ' Minhas palavras ', includeFavorites: true })
      );
      expect(pack.titulo).toBe('Minhas palavras');
      expect(pack.itens).toEqual(['apple', 'bridge', 'curious']);
      expect(pack.contextos).toEqual(['', 'a long bridge', '']);
      expect(pack.preferenciasEstudo).toMatchObject({
        modo: 'quiz',
        quizDirection: QUIZ_DIRECTIONS.WORD_TO_MEANING,
      });
      expect(pack.incluirFavoritos).toBe(true);
      expect(pack.progresso).toHaveLength(3);
      expect(pack.revisao).toMatchObject({ etapa: 2, intervaloDias: 7 });
      expect(pack.id).toBe('m1');
    } finally {
      vi.useRealTimers();
    }
  });

  test('favoritos marcados sem nenhum favorito entre os itens não incluem a seção', () => {
    const pack = studyExportPackage(study(), choices({ includeFavorites: true, seen: ['apple'] }));
    expect(pack.incluirFavoritos).toBe(false);
  });
});

describe('pacote da exportação do Texto', () => {
  const text = (overrides = {}) => ({
    titulo: '',
    idioma: 'en-US',
    idiomaDestino: 'pt-BR',
    texto: 'Hello world.',
    material: null,
    fonte: 'livro',
    nivel: 'B1',
    marcacoesTexto: new Set([1]),
    shadowingMode: false,
    velocidade: 1,
    ladderSpeeds: [0.7, 0.85, 1],
    reader: { pauseBetweenPassagesMs: 800, repeatPassage: false },
    savedTranslation: null,
    ...overrides,
  });

  test('o texto com as preferências de leitura, sem revisão nem tradução', () => {
    const pack = textExportPackage(text(), {
      days: 0,
      alignedTranslation: ['Olá mundo.'],
      interfaceLanguage: 'pt-BR',
    });
    expect(pack).toEqual({
      tipo: TYPES.TEXT,
      titulo: 'Texto de estudo',
      idioma: 'en-US',
      idiomaDestino: 'pt-BR',
      idiomaInterface: 'pt-BR',
      texto: 'Hello world.',
      id: undefined,
      fonte: 'livro',
      nivel: 'B1',
      marcacoesTexto: [1],
      traducaoAlinhada: ['Olá mundo.'],
      preferenciasEstudo: {
        modo: 'leitura',
        velocidade: 1,
        ladderSpeeds: [0.7, 0.85, 1],
        pauseBetweenSentencesMs: 800,
        repetirFrase: false,
      },
      traducao: undefined,
      revisao: null,
    });
  });

  test('shadowing, tradução do mesmo texto e a revisão a partir da anterior', () => {
    const pack = textExportPackage(
      text({
        titulo: ' Meu texto ',
        shadowingMode: true,
        material: { id: 't1', revisao: { etapa: 1, historico: [] } },
        savedTranslation: { texto: 'Hello world.', traducao: 'Olá mundo.' },
      }),
      { days: 3, alignedTranslation: [] }
    );
    expect(pack.titulo).toBe('Meu texto');
    expect(pack.preferenciasEstudo.modo).toBe('shadowing');
    expect(pack.traducao).toBe('Olá mundo.');
    expect(pack.revisao).toMatchObject({ etapa: 1, intervaloDias: 3 });
    expect(pack.id).toBe('t1');
  });

  test('a tradução guardada de outro texto não vai, e a revisão começa na etapa 0', () => {
    const pack = textExportPackage(
      text({ savedTranslation: { texto: 'Outro.', traducao: 'Outro.' } }),
      { days: 1, alignedTranslation: [] }
    );
    expect(pack.traducao).toBeUndefined();
    expect(pack.revisao).toMatchObject({ etapa: 0, intervaloDias: 1 });
  });
});
