/**
 * Montagem de um arquivo MP3 a partir de trechos de áudio (PCM) e pausas.
 * Usa o lamejs (codificador MP3 em JavaScript), carregado sob demanda.
 */

import { CDN } from '../../config.js';

export const DEFAULT_SAMPLE_RATE = 24000; // Hz — taxa nativa do Kokoro
const SAMPLES_PER_FRAME = 1152;

let lamePromessa = null;
/** Carrega o construtor Mp3Encoder do lamejs. */
export async function getMp3Encoder() {
  lamePromessa ??= import(/* @vite-ignore */ CDN.lame);
  const lame = await lamePromessa;
  return lame.Mp3Encoder;
}

/** Converte amostras float (-1..1) em inteiros de 16 bits. */
export function toInt16(samples) {
  const output = new Int16Array(samples.length);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    output[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  return output;
}

/** Reamostragem linear simples (suficiente para voz). */
export function resample(samples, sourceRate, targetRate) {
  if (sourceRate === targetRate) return samples;
  const ratio = sourceRate / targetRate;
  const total = Math.floor(samples.length / ratio);
  const output = new Float32Array(total);
  for (let i = 0; i < total; i++) {
    const position = i * ratio;
    const a = Math.floor(position);
    const b = Math.min(a + 1, samples.length - 1);
    output[i] = samples[a] + (samples[b] - samples[a]) * (position - a);
  }
  return output;
}

/**
 * Construtor incremental de MP3 mono: adicione trechos e pausas e finalize.
 * Codifica aos poucos para não acumular todo o áudio na memória.
 */
export class Mp3Builder {
  constructor(Mp3Encoder, { rate = DEFAULT_SAMPLE_RATE, kbps = 64 } = {}) {
    this.encoder = new Mp3Encoder(1, rate, kbps);
    this.rate = rate;
    this.parts = [];
    this.samples = 0;
  }

  /** Adiciona amostras float na taxa do construtor. */
  adicionar(samples) {
    const integers = toInt16(samples);
    for (let i = 0; i < integers.length; i += SAMPLES_PER_FRAME) {
      const block = this.encoder.encodeBuffer(integers.subarray(i, i + SAMPLES_PER_FRAME));
      if (block.length) this.parts.push(new Uint8Array(block));
    }
    this.samples += samples.length;
  }

  silencio(ms) {
    if (ms > 0) this.adicionar(new Float32Array(Math.round((this.rate * ms) / 1000)));
  }

  get durationSeconds() {
    return this.samples / this.rate;
  }

  /** @returns {Blob} arquivo audio/mpeg */
  finalizar() {
    const final = this.encoder.flush();
    if (final.length) this.parts.push(new Uint8Array(final));
    return new Blob(this.parts, { type: 'audio/mpeg' });
  }
}

const dbToGain = (db) => 10 ** (db / 20);

/**
 * Nivela o volume ao longo do trecho. O Kokoro começa as frases forte e termina
 * bem mais baixo (de −16 dB para −35 dB numa frase longa); ouvido em sequência,
 * isso soa como "trechos baixos e rompantes". Aqui o volume de cada janela de 50 ms
 * é puxado para um alvo comum, com ganho suavizado (sem efeito de "bombeamento"),
 * silêncio não é amplificado e os picos passam por um limitador suave.
 */
export function normalizeLoudness(
  samples,
  {
    rate = DEFAULT_SAMPLE_RATE,
    targetDb = -19,
    maxGainDb = 9,
    minGainDb = -6,
    dbPort = -45,
    windowMs = 50,
    fadeMs = 200,
    ceiling = 0.89,
  } = {}
) {
  const total = samples.length;
  if (!total) return samples;
  const jan = Math.max(1, Math.round((rate * windowMs) / 1000));
  const windowCount = Math.ceil(total / jan);

  // Ganho desejado (dB) por janela.
  const gains = new Float32Array(windowCount);
  for (let j = 0; j < windowCount; j++) {
    let checksum = 0;
    const end = Math.min(total, (j + 1) * jan);
    for (let i = j * jan; i < end; i++) checksum += samples[i] * samples[i];
    const db = 10 * Math.log10(checksum / (end - j * jan) + 1e-12);
    gains[j] = db < dbPort ? 0 : Math.max(minGainDb, Math.min(maxGainDb, targetDb - db));
  }

  // Suaviza o ganho entre janelas vizinhas (média móvel).
  const radius = Math.max(0, Math.round(fadeMs / windowMs / 2));
  const soft = new Float32Array(windowCount);
  for (let j = 0; j < windowCount; j++) {
    let checksum = 0;
    let n = 0;
    for (let k = Math.max(0, j - radius); k <= Math.min(windowCount - 1, j + radius); k++) {
      checksum += gains[k];
      n++;
    }
    soft[j] = dbToGain(checksum / n);
  }

  // Aplica o ganho interpolado amostra a amostra e limita os picos suavemente.
  const output = new Float32Array(total);
  const knee = ceiling * 0.8;
  for (let i = 0; i < total; i++) {
    const position = i / jan - 0.5;
    const a = Math.max(0, Math.min(windowCount - 1, Math.floor(position)));
    const b = Math.min(windowCount - 1, a + 1);
    const t = Math.max(0, Math.min(1, position - a));
    let v = samples[i] * (soft[a] + (soft[b] - soft[a]) * t);
    const abs = Math.abs(v);
    if (abs > knee) {
      v = Math.sign(v) * (knee + (ceiling - knee) * Math.tanh((abs - knee) / (ceiling - knee)));
    }
    output[i] = v;
  }
  return output;
}

/** Entrada e saída suaves (evita estalos nas emendas entre trechos). */
export function fadeEdges(
  samples,
  { rate = DEFAULT_SAMPLE_RATE, inputMs = 6, outputMs = 25 } = {}
) {
  const input = Math.min(samples.length, Math.round((rate * inputMs) / 1000));
  const output = Math.min(samples.length, Math.round((rate * outputMs) / 1000));
  for (let i = 0; i < input; i++) samples[i] *= i / input;
  for (let i = 0; i < output; i++) samples[samples.length - 1 - i] *= i / output;
  return samples;
}

/** Prepara um trecho sintetizado para o MP3: apara, nivela e suaviza as bordas. */
export function prepareSegment(pcm, sourceRate, rate = DEFAULT_SAMPLE_RATE) {
  return fadeEdges(normalizeLoudness(trimSilence(resample(pcm, sourceRate, rate)), { rate }), {
    rate,
  });
}

/** Remove silêncio no início e no fim de um trecho, para as pausas ficarem regulares. */
export function trimSilence(samples, threshold = 0.01) {
  let start = 0;
  let end = samples.length;
  while (start < end && Math.abs(samples[start]) < threshold) start++;
  while (end > start && Math.abs(samples[end - 1]) < threshold) end--;
  return samples.subarray(Math.max(0, start - 240), Math.min(samples.length, end + 480));
}
