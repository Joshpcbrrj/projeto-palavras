/**
 * Detecção do idioma de textos de outras fontes (PDF, EPUB, TXT).
 */
import { describe, expect, test } from 'vitest';
import { combineLanguages, detectLanguage } from '../js/text/language.js';

export const SAMPLES = {
  'pt-BR':
    'O jovem saiu da casa paterna aos vinte anos, quando se sentiu capaz de enfrentar o mundo. Ele não tinha dinheiro, mas tinha coragem e um cavalo velho. Na estrada, encontrou muitos perigos e também alguns amigos que nunca mais esqueceu.',
  'en-US':
    'The young man left his home when he was twenty years old. He did not have money, but he had courage and an old horse. On the road he found many dangers and also some friends that he would never forget.',
  'es-ES':
    'El joven salió de la casa de su padre a los veinte años, cuando se sintió capaz de enfrentar el mundo. No tenía dinero, pero tenía valor y un caballo viejo. En el camino encontró muchos peligros y también algunos amigos.',
  'fr-FR':
    "Le jeune homme a quitté la maison de son père à vingt ans, quand il se sentait capable d'affronter le monde. Il n'avait pas d'argent, mais il avait du courage et un vieux cheval. Sur la route, il a trouvé des dangers et des amis.",
  'it-IT':
    "Il giovane lasciò la casa del padre a vent'anni, quando si sentì capace di affrontare il mondo. Non aveva denaro, ma aveva coraggio e un vecchio cavallo. Sulla strada trovò molti pericoli e anche alcuni amici che non dimenticò mai.",
  'de-DE':
    'Der junge Mann verließ das Haus seines Vaters mit zwanzig Jahren, als er sich fähig fühlte, der Welt zu begegnen. Er hatte kein Geld, aber er hatte Mut und ein altes Pferd. Auf dem Weg fand er viele Gefahren und auch einige Freunde.',
};

describe('detectLanguage', () => {
  test.each(Object.entries(SAMPLES))('reconhece %s pelo vocabulário', (language, text) => {
    expect(detectLanguage(text)).toBe(language);
  });

  test('reconhece idiomas pelo sistema de escrita', () => {
    expect(detectLanguage('これは日本語の文章です。漢字とひらがなが混ざっています。')).toBe(
      'ja-JP'
    );
    expect(detectLanguage('안녕하세요. 이것은 한국어 문장입니다.')).toBe('ko-KR');
    expect(detectLanguage('这是一个中文句子，没有假名。我们在学习语言。')).toBe('zh-CN');
    expect(detectLanguage('Привет! Это русский текст для проверки.')).toBe('ru-RU');
  });

  test('sem certeza, não arrisca', () => {
    expect(detectLanguage('')).toBe('');
    expect(detectLanguage(null)).toBe('');
    expect(detectLanguage('12345 !!! 678')).toBe('');
    // Poucas palavras.
    expect(detectLanguage('Hello world. How are you?')).toBe('');
    // Palavras sem nenhum vocabulário funcional conhecido.
    expect(
      detectLanguage(Array.from({ length: 30 }, (_, i) => `xyz${'a'.repeat(i % 5)}`).join(' '))
    ).toBe('');
    // Empate entre português e inglês: nenhum dos dois com folga.
    expect(detectLanguage(Array(15).fill('the não').join(' '))).toBe('');
  });

  test('analisa só o começo de textos muito longos', () => {
    const long = `${SAMPLES['pt-BR']} `.repeat(400) + SAMPLES['en-US'].repeat(400);
    expect(detectLanguage(long)).toBe('pt-BR');
  });
});

describe('combineLanguages', () => {
  test('mesmo idioma: mantém a variante declarada', () => {
    expect(combineLanguages('pt-PT', 'pt-BR')).toBe('pt-PT');
    expect(combineLanguages('en-GB', 'en-US')).toBe('en-GB');
  });

  test('idiomas diferentes: vale o detectado no texto', () => {
    expect(combineLanguages('en-US', 'pt-BR')).toBe('pt-BR');
    expect(combineLanguages('', 'fr-FR')).toBe('fr-FR');
  });

  test('sem detecção: vale o declarado ou nada', () => {
    expect(combineLanguages('de-DE', '')).toBe('de-DE');
    expect(combineLanguages('', '')).toBe('');
    expect(combineLanguages(undefined, undefined)).toBe('');
  });
});
