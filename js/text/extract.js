/**
 * Extração de palavras e frases de um texto.
 *
 * Funciona com qualquer alfabeto (latino, cirílico, CJK...). Quando o navegador
 * oferece `Intl.Segmenter`, ele é usado para segmentar idiomas sem espaços entre
 * as palavras (japonês, chinês) e para dividir frases respeitando a pontuação local.
 */

import { unique } from '../core/utils.js';
import { withoutCommonWords } from './common-words.js';

const LETTER = /\p{L}/u;
const NON_LETTER_EDGE = /^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu;

function createSegmenter(language, granularity) {
  if (typeof Intl === 'undefined' || typeof Intl.Segmenter !== 'function') return null;
  try {
    // Conferido acima: no Firefox antes do 125, a segmentação usa os espaços.
    // eslint-disable-next-line compat/compat
    return new Intl.Segmenter(language || undefined, { granularity });
  } catch {
    return null;
  }
}

function languageWithoutSpaces(language) {
  return /^(ja|zh|th|lo|km|my)\b/i.test(language || '');
}

/** Normaliza espaços, aspas tipográficas e caracteres invisíveis. */
export function normalizeText(text) {
  return String(text ?? '')
    .replace(/\r\n?/g, '\n')
    .replace(/[\u00A0\u2007\u202F]/g, ' ')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/[ \t]+/g, ' ')
    .trim();
}

/**
 * Extrai palavras do texto.
 * @param {string} text
 * @param {object} [options]
 * @param {string} [options.idioma] código BCP-47 (melhora a segmentação de ja/zh)
 * @param {boolean} [options.removerDuplicadas=true]
 * @param {number} [options.minimo=1] tamanho mínimo da palavra
 * @param {boolean} [options.ignorarComuns=false] remove palavras muito comuns (the, a, to...)
 * @returns {string[]}
 */
export function extractWords(
  text,
  {
    idioma: language,
    removeDuplicates = true,
    min = 1,
    ignorarComuns: skipCommonWords = false,
  } = {}
) {
  const clean = normalizeText(text);
  if (!clean) return [];

  let words;
  const segmenter = createSegmenter(language, 'word');
  if (
    segmenter &&
    (languageWithoutSpaces(language) || !/\s/.test(clean) || /[぀-ヿ一-鿿]/.test(clean))
  ) {
    words = Array.from(segmenter.segment(clean))
      .filter((s) => s.isWordLike)
      .map((s) => s.segment);
  } else {
    words = clean
      .split(/[\s\-\u2013\u2014/\\|]+/u)
      .map((p) => p.replace(NON_LETTER_EDGE, ''))
      .flatMap((p) => p.split(/[^\p{L}\p{M}\p{N}'\u2019]+/u));
  }

  words = words
    .map((p) => p.replace(/^['\u2019]+|['’]+$/g, ''))
    .filter((p) => p.length >= min && LETTER.test(p));

  if (skipCommonWords) words = withoutCommonWords(words, language || 'en');
  return removeDuplicates ? unique(words) : words;
}

/**
 * Divide o texto em frases.
 * @param {string} text
 * @param {object} [options]
 * @param {string} [options.idioma]
 * @param {boolean} [options.removerDuplicadas=true]
 * @param {boolean} [options.manterPontuacao=false] mantém ".", "!" e "?" no final
 * @returns {string[]}
 */
export function extractSentences(
  text,
  { idioma: language, removeDuplicates = true, keepPunctuation = false } = {}
) {
  const clean = normalizeText(text);
  if (!clean) return [];

  const sentences = [];
  for (const block of clean.split(/\n{1,}/)) {
    sentences.push(...segmentSentences(block, language));
  }

  const result = sentences
    .map((f) => f.trim())
    .map((f) => (keepPunctuation ? f : f.replace(/[\s.!?;:。！？\u2026]+$/u, '')))
    .map((f) => f.replace(/^[\s\-\u2013\u2014\u2022*]+/u, '').trim())
    .filter((f) => LETTER.test(f));

  return removeDuplicates ? unique(result) : result;
}

function segmentSentences(block, language) {
  if (!block.trim()) return [];
  const segmenter = createSegmenter(language, 'sentence');
  const parts = segmenter
    ? Array.from(segmenter.segment(block)).map((s) => s.segment)
    : block.match(/[^.!?;。！？]+(?:[.!?;。！？]+["'”’»)]*|$)/gu) || [block];

  // Ponto e vírgula também separa frases (comportamento das versões anteriores).
  return parts.flatMap((p) => p.split(/;\s*/u));
}

/**
 * Divide um texto longo em trechos curtos para a síntese de voz.
 * Navegadores como o Chrome interrompem falas muito longas (~15 s), então cada
 * frase é falada separadamente; frases muito longas são quebradas em vírgulas.
 * @returns {{texto: string, inicio: number, fim: number}[]} trechos com posição no texto original
 */
export function splitForReading(text, { idioma: language, maxCharacters = 220 } = {}) {
  const original = String(text ?? '');
  if (!original.trim()) return [];

  const segmenter = createSegmenter(language, 'sentence');
  let sentences;
  if (segmenter) {
    sentences = Array.from(segmenter.segment(original)).map((s) => ({
      texto: s.segment,
      inicio: s.index,
    }));
  } else {
    sentences = [];
    const regex = /[^.!?。！？\n]+(?:[.!?。！？]+["'”’»)]*|\n|$)/gu;
    let m;
    while ((m = regex.exec(original)) !== null) {
      if (!m[0]) {
        regex.lastIndex++;
        continue;
      }
      sentences.push({ texto: m[0], inicio: m.index });
    }
  }

  const passages = [];
  for (const sentence of sentences) {
    // Quebras de linha separam parágrafos/títulos mesmo sem pontuação.
    let offset = 0;
    for (const line of sentence.texto.split('\n')) {
      const lineStart = sentence.inicio + offset;
      offset += line.length + 1;
      for (const part of breakLong(line, maxCharacters)) {
        const withoutLeadingSpace = part.texto.length - part.texto.trimStart().length;
        const clean = part.texto.trim();
        if (!/[\p{L}\p{N}]/u.test(clean)) continue;
        const start = lineStart + part.inicio + withoutLeadingSpace;
        passages.push({ texto: clean, inicio: start, fim: start + clean.length });
      }
    }
  }
  return passages;
}

/**
 * Parágrafos de um texto: cada linha com conteúdo (títulos de seção incluídos), na ordem do
 * texto. É o "item" de uma lição de Texto no Gerenciar Caderno (Prompt 24). Como os trechos
 * de `splitForReading` nunca atravessam uma linha, cada trecho pertence a um só parágrafo.
 * @returns {{linha: number, inicio: number, fim: number}[]} `linha` é o índice da linha no
 *   texto (separado por `\n`); `inicio` e `fim`, a posição no texto original
 */
export function textParagraphs(text) {
  const paragraphs = [];
  let start = 0;
  String(text ?? '')
    .split('\n')
    .forEach((line, index) => {
      if (line.trim()) paragraphs.push({ linha: index, inicio: start, fim: start + line.length });
      start += line.length + 1;
    });
  return paragraphs;
}

/** Índice do parágrafo de cada trecho de leitura (`-1` se o trecho não cair em nenhum). */
export function passageParagraphs(text, passages) {
  const paragraphs = textParagraphs(text);
  return passages.map((passage) =>
    paragraphs.findIndex((p) => passage.inicio >= p.inicio && passage.inicio < p.fim)
  );
}

function breakLong(text, max) {
  if (text.length <= max) return [{ texto: text, inicio: 0 }];
  const parts = [];
  let start = 0;
  while (start < text.length) {
    let end = Math.min(text.length, start + max);
    if (end < text.length) {
      const window = text.slice(start, end);
      const cut = Math.max(
        window.lastIndexOf(', '),
        window.lastIndexOf('; '),
        window.lastIndexOf(': '),
        window.lastIndexOf('、'),
        window.lastIndexOf('，')
      );
      const space = window.lastIndexOf(' ');
      if (cut > max * 0.4) end = start + cut + 1;
      else if (space > max * 0.4) end = start + space;
    }
    parts.push({ texto: text.slice(start, end), inicio: start });
    start = end;
  }
  return parts;
}

export function countWords(text) {
  return extractWords(text, { removeDuplicates: false }).length;
}

/**
 * A linha parece um título de seção? (curta, sem pontuação final e que não é
 * fala de diálogo). Usado no PDF (título em destaque) e no MP3 (pausa maior).
 */
export function looksLikeTitle(line) {
  const t = String(line).trim();
  return (
    t.length > 0 &&
    t.length < 80 &&
    !/[.!?…:;,"'”)\]]$/u.test(t) &&
    !/^[\p{L}][\p{L} .'-]{0,23}:\s/u.test(t)
  );
}
