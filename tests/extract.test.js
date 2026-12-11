import { describe, expect, test, vi } from 'vitest';
import {
  countWords,
  splitForReading,
  extractSentences,
  extractWords,
  normalizeText,
  looksLikeTitle,
} from '../js/text/extract.js';

describe('extractWords', () => {
  test('extrai palavras ignorando pontuação e repetições', () => {
    expect(extractWords('Casa, carro! Escola? casa.')).toEqual(['Casa', 'carro', 'Escola']);
  });

  test('mantém palavras curtas (bug antigo descartava itens com menos de 5 letras)', () => {
    expect(extractWords('I am at the sea')).toEqual(['I', 'am', 'at', 'the', 'sea']);
  });

  test('preserva acentos, cedilha e apóstrofos internos', () => {
    expect(extractWords('coração, ação; don’t café-da-manhã')).toEqual([
      'coração',
      'ação',
      'don’t',
      'café',
      'da',
      'manhã',
    ]);
  });

  test('funciona com alfabetos não latinos', () => {
    expect(extractWords('Привет, как дела?')).toEqual(['Привет', 'как', 'дела']);
    expect(extractWords('Γειά σου κόσμε')).toEqual(['Γειά', 'σου', 'κόσμε']);
  });

  test('segmenta japonês (sem espaços) quando Intl.Segmenter existe', () => {
    const words = extractWords('私は日本語を勉強します', { idioma: 'ja-JP' });
    expect(words.length).toBeGreaterThan(2);
    expect(words.join('')).not.toMatch(/[。、]/);
  });

  test('ignora números isolados, mas mantém palavras com letras', () => {
    expect(extractWords('casa 123 2pac 4you')).toEqual(['casa', '2pac', '4you']);
  });

  test('pode manter repetições quando pedido', () => {
    expect(extractWords('a a b', { removeDuplicates: false })).toEqual(['a', 'a', 'b']);
  });

  test('pode remover palavras comuns quando solicitado', () => {
    expect(extractWords('the apple and the pear', { idioma: 'en', ignorarComuns: true })).toEqual([
      'apple',
      'pear',
    ]);
  });

  test('retorna lista vazia para texto vazio', () => {
    expect(extractWords('')).toEqual([]);
    expect(extractWords('   ...  ')).toEqual([]);
    expect(extractWords(null)).toEqual([]);
  });
});

describe('extractSentences', () => {
  test('separa por ponto, exclamação, interrogação, ponto e vírgula e quebra de linha', () => {
    const text = 'Bom dia! Como vai? Tudo bem; obrigado.\nAté amanhã';
    expect(extractSentences(text)).toEqual([
      'Bom dia',
      'Como vai',
      'Tudo bem',
      'obrigado',
      'Até amanhã',
    ]);
  });

  test('pode manter a pontuação final', () => {
    expect(extractSentences('Olá! Tudo bem?', { keepPunctuation: true })).toEqual([
      'Olá!',
      'Tudo bem?',
    ]);
  });

  test('remove marcadores de lista e duplicadas', () => {
    expect(extractSentences('- Primeira frase\n• Primeira frase\n* Segunda')).toEqual([
      'Primeira frase',
      'Segunda',
    ]);
  });

  test('entende pontuação japonesa', () => {
    expect(extractSentences('おはよう。元気ですか？', { idioma: 'ja-JP' })).toEqual([
      'おはよう',
      '元気ですか',
    ]);
  });

  test('retorna lista vazia para texto sem frases', () => {
    expect(extractSentences('')).toEqual([]);
    expect(extractSentences('   \n   ')).toEqual([]);
  });
});

describe('splitForReading', () => {
  test('retorna lista vazia para texto ausente ou em branco', () => {
    expect(splitForReading(null)).toEqual([]);
    expect(splitForReading('   ')).toEqual([]);
  });

  test('divide em frases com a posição exata no texto original', () => {
    const text = 'Primeira frase. Segunda frase!\n\nTerceira?';
    const passages = splitForReading(text);
    expect(passages.map((t) => t.texto)).toEqual([
      'Primeira frase.',
      'Segunda frase!',
      'Terceira?',
    ]);
    for (const t of passages) expect(text.slice(t.inicio, t.fim)).toBe(t.texto);
  });

  test('quebra frases muito longas em trechos menores (limite do Chrome)', () => {
    const long = Array.from({ length: 40 }, (_, i) => `parte ${i}`).join(', ') + '.';
    const passages = splitForReading(long, { maxCharacters: 80 });
    expect(passages.length).toBeGreaterThan(3);
    for (const t of passages) {
      expect(t.texto.length).toBeLessThanOrEqual(80);
      expect(long.slice(t.inicio, t.fim)).toBe(t.texto);
    }
  });

  test('ignora linhas sem letras', () => {
    expect(splitForReading('---\n\nOlá.')).toEqual([{ texto: 'Olá.', inicio: 5, fim: 9 }]);
  });
});

test('normalizeText remove espaços especiais e invisíveis', () => {
  expect(normalizeText('a b​c\r\nd   e')).toBe('a bc\nd e');
});

test('countWords conta repetições', () => {
  expect(countWords('o gato e o rato')).toBe(5);
});

test('looksLikeTitle reconhece títulos de seção, mas não frases nem falas', () => {
  expect(looksLikeTitle('A short history')).toBe(true);
  expect(looksLikeTitle('Markets today')).toBe(true);
  expect(looksLikeTitle('People trade goods every day.')).toBe(false);
  expect(looksLikeTitle('Anna: Hi there')).toBe(false);
  expect(looksLikeTitle('')).toBe(false);
  expect(looksLikeTitle('x'.repeat(90))).toBe(false);
});

test('usa segmentação alternativa quando o código de idioma é inválido', () => {
  expect(extractWords('Hello, world!', { idioma: 'invalid_locale!' })).toEqual(['Hello', 'world']);
  expect(extractSentences('First. Second!', { idioma: 'invalid_locale!' })).toEqual([
    'First',
    'Second',
  ]);
  expect(
    splitForReading('A sentence. Another sentence.', { idioma: 'invalid_locale!' }).map(
      (passage) => passage.texto
    )
  ).toEqual(['A sentence.', 'Another sentence.']);
});

test('usa os separadores de compatibilidade quando Intl.Segmenter não existe', () => {
  vi.stubGlobal('Intl', { Segmenter: undefined });
  try {
    expect(extractWords('Hello, world!')).toEqual(['Hello', 'world']);
    expect(extractSentences('First. Second!')).toEqual(['First', 'Second']);
    expect(
      splitForReading('First sentence.\nSecond sentence.').map((passage) => passage.texto)
    ).toEqual(['First sentence.', 'Second sentence.']);
  } finally {
    vi.unstubAllGlobals();
  }
});

test('quebra frases longas em espaços e preserva o texto original em cada trecho', () => {
  const original = `${'palavra '.repeat(24)}fim.`;
  const parts = splitForReading(original, { maxCharacters: 30 });
  expect(parts.length).toBeGreaterThan(3);
  for (const part of parts) {
    expect(original.slice(part.inicio, part.fim)).toBe(part.texto);
    expect(part.texto.length).toBeLessThanOrEqual(30);
  }
});
