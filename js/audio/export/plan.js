/**
 * Planejamento do áudio exportado: divide o conteúdo em trechos curtos, escolhe a
 * voz de cada trecho e define as pausas. Independente do motor de voz.
 */

import { TYPES } from '../../config.js';
import { shuffle as shuffleList } from '../../core/utils.js';
import { splitForReading, looksLikeTitle } from '../../text/extract.js';

const SPEAKER = /^([\p{L}][\p{L} .'-]{0,23})\s*:\s+(.+)$/u;

/** Separa "Anna: Olá!" em { falante: 'Anna', fala: 'Olá!' }. Retorna null se não for uma fala. */
export function splitSpeaker(line) {
  const m = String(line || '')
    .trim()
    .match(SPEAKER);
  return m ? { speaker: m[1].trim(), speech: m[2].trim() } : null;
}

/** O texto é um diálogo? (a maioria das linhas no formato "Nome: fala", com 2+ falantes) */
export function isDialogue(text) {
  const lines = String(text || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return false;
  const speechParts = lines.map(splitSpeaker).filter(Boolean);
  const speakers = new Set(speechParts.map((f) => f.speaker.toLowerCase()));
  return speakers.size >= 2 && speakers.size <= 6 && speechParts.length / lines.length >= 0.6;
}

/**
 * @typedef {{texto: string, voz: number, pauseAfterMs: number}} Segmento
 * `voz` é o índice da voz (0 = principal, 1 = segunda voz dos diálogos).
 */

/**
 * Monta a lista de trechos a sintetizar.
 * @param {object} content
 * @param {string} content.tipo 'palavras' | 'frases' | 'texto'
 * @param {string[]} [content.itens]
 * @param {string} [content.texto]
 * @param {object} [options]
 * @param {number} [options.repeticoes=1] quantas vezes falar cada palavra/frase
 * @param {number} [options.pausaMs=900] pausa entre palavras/frases
 * @param {boolean} [options.numerar=false] falar o número do item ("Number 3") para acompanhar no PDF
 * @param {boolean} [options.aleatorio=false] embaralhar palavras/frases sem alterar a numeração do PDF
 * @returns {Segmento[]}
 */
export function planejarAudio(
  { tipo: type, itens: items = [], texto: text = '' },
  {
    repeticoes: repetitions = 1,
    pauseMs = 900,
    numbered = false,
    random = false,
    shadowingPause = false,
  } = {}
) {
  const segments = [];

  if (type === TYPES.WORDS || type === TYPES.SENTENCES) {
    const times = Math.max(1, Math.min(5, Math.round(repetitions)));
    // A numeração segue a do PDF, que conta os itens não vazios.
    const valid = items.map((item) => String(item).trim()).filter(Boolean);
    const sorted = valid.map((item, index) => ({ item, number: index + 1 }));
    const streak = random ? shuffleList(sorted) : sorted;
    for (const { item, number } of streak) {
      for (let i = 0; i < times; i++) {
        segments.push({
          // O número vai junto com a 1ª leitura: cada chamada à voz tem um custo fixo
          // (≈ 1,5 s), então um trecho só sai quase duas vezes mais rápido que dois.
          texto: numbered && i === 0 ? `Number ${number}. ${item}` : item,
          voice: 0,
          pauseAfterMs: i < times - 1 ? 500 : pauseMs,
        });
      }
    }
    return segments;
  }

  if (isDialogue(text)) {
    const voices = new Map();
    for (const line of text.split('\n')) {
      const speech = splitSpeaker(line);
      if (!speech) continue;
      const key = speech.speaker.toLowerCase();
      if (!voices.has(key)) voices.set(key, voices.size % 2);
      segments.push({ texto: speech.speech, voice: voices.get(key), pauseAfterMs: 650 });
    }
    return segments;
  }

  // Texto corrido: frases curtas do mesmo parágrafo são agrupadas (menos chamadas à voz,
  // geração mais rápida e entonação mais natural), com pausas maiores entre parágrafos
  // e após títulos.
  const passages = splitForReading(text);
  passages.forEach((passage, i) => {
    const next = passages[i + 1];
    const entre = next ? text.slice(passage.fim, next.inicio) : '';
    const title = looksLikeTitle(passage.texto);
    let pause = SENTENCE_PAUSE;
    if (title) pause = 900;
    else if (/\n/.test(entre)) pause = 750;
    else if (shadowingPause) pause = Math.max(pause, pauseMs);
    const previous = segments.at(-1);
    if (
      previous?.pauseAfterMs === SENTENCE_PAUSE &&
      !title &&
      previous.texto.length + 1 + passage.texto.length <= MAX_PASSAGE_CHARACTERS
    ) {
      previous.texto += ` ${passage.texto}`;
      previous.pauseAfterMs = pause;
    } else {
      segments.push({ texto: passage.texto, voice: 0, pauseAfterMs: pause });
    }
  });
  return segments;
}

const SENTENCE_PAUSE = 300;
/** Tamanho máximo de um trecho agrupado (o Kokoro lida bem com até ≈ 400 caracteres). */
const MAX_PASSAGE_CHARACTERS = 220;

/** Estimativa grosseira da duração (em segundos), útil para avisar o usuário. */
export function estimateDuration(segments, speed = 1) {
  return segments.reduce(
    (total, s) => total + s.texto.length / (14 * speed) + s.pauseAfterMs / 1000,
    0
  );
}
