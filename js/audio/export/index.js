/**
 * Exportação de áudio em MP3: planeja os trechos, sintetiza cada um com o motor
 * escolhido e junta tudo, com pausas, em um único arquivo.
 */

import { fileTimestamp, slug } from '../../core/utils.js';
import { TYPES } from '../../config.js';
import { KokoroEngine } from './engines.js';
import { DEFAULT_SAMPLE_RATE } from './mp3.js';
import { planejarAudio } from './plan.js';
import { addId3Metadata } from './id3.js';
import { Mp3WorkerClient } from './mp3-worker-client.js';

let sharedKokoro = null;

/**
 * Áudio já sintetizado nesta sessão (voz|velocidade|texto → amostras prontas).
 * Gerar de novo com outra pausa, ou o kit depois do MP3, reaproveita tudo.
 * Limite de ≈ 40 MB (cerca de 7 minutos de voz).
 */
const SAMPLE_CACHE_LIMIT = 10_000_000;
const sessionCache = new Map();
let cachedSamples = 0;

function saveToCache(key, samples) {
  if (samples.length > SAMPLE_CACHE_LIMIT) return;
  const previous = sessionCache.get(key);
  if (previous) cachedSamples -= previous.length;
  sessionCache.set(key, samples);
  cachedSamples += samples.length;
  for (const [oldKey, value] of sessionCache) {
    if (cachedSamples <= SAMPLE_CACHE_LIMIT) break;
    sessionCache.delete(oldKey);
    cachedSamples -= value.length;
  }
}

/** Somente para testes. */
export function _clearAudioCache() {
  sessionCache.clear();
  cachedSamples = 0;
}

/** Motor de voz compartilhado (o modelo é carregado uma vez por sessão). */
export function createEngine({ device } = {}) {
  if (sharedKokoro?.destroyed) sharedKokoro = null;
  if (device) {
    sharedKokoro?.destroy();
    sharedKokoro = new KokoroEngine({ device });
    return sharedKokoro;
  }
  sharedKokoro ??= new KokoroEngine();
  return sharedKokoro;
}

/** O padrão do nome é o mesmo do PDF, para agrupar os arquivos do mesmo material. */
export function mp3FileName(content, date = new Date()) {
  const prefix =
    {
      [TYPES.WORDS]: 'palavras',
      [TYPES.SENTENCES]: 'frases',
      [TYPES.TEXT]: 'texto',
    }[content?.tipo] || 'audio';
  return `${prefix}_${slug(content?.titulo || 'audio', 30)}_${fileTimestamp(date)}.mp3`;
}

/**
 * Gera o MP3.
 * @param {object} content { tipo, itens?, texto?, titulo }
 * @param {object} options
 * @param {object} options.motor instância com carregar() e sintetizar()
 * @param {string[]} options.vozes [voz principal, segunda voz para diálogos]
 * @param {number} [options.velocidade]
 * @param {number} [options.repeticoes]
 * @param {number} [options.pausaMs]
 * @param {boolean} [options.numerar] falar o número de cada item
 * @param {boolean} [options.aleatorio] embaralhar a ordem das palavras/frases
 * @param {boolean} [options.pausaShadowing] usar pausa para repetir texto frase a frase
 * @param {(info: {fase: string, atual?: number, total?: number, progresso?: number}) => void} [options.aoProgresso]
 * @param {(pcm: Float32Array, taxa: number, pauseMs: number) => void} [options.aoTrecho] recebe cada
 *   trecho assim que fica pronto (para ouvir enquanto o MP3 é gerado)
 * @param {AbortSignal} [options.signal]
 * @returns {Promise<{blob: Blob, nome: string, duracao: number, trechos: number}>}
 */
export async function generateMp3(
  content,
  {
    motor: engine,
    vozes: voices,
    velocidade: speed = 1,
    repeticoes: repetitions = 1,
    pauseMs = 900,
    numbered = false,
    random = false,
    shadowingPause = false,
    onProgress,
    onPassage,
    signal,
  }
) {
  const segments = planejarAudio(content, {
    repeticoes: repetitions,
    pauseMs,
    numbered,
    random,
    shadowingPause,
  });
  if (!segments.length) throw new Error('Não há conteúdo para gerar o áudio.');

  const now = () => globalThis.performance?.now?.() ?? Date.now();
  const totalStart = now();
  const warmModel = Boolean(engine.loaded);
  const pauses = {
    modelLoadMs: 0,
    synthesisMs: 0,
    postProcessingMs: 0,
    encodingMs: 0,
  };
  onProgress?.({ phase: 'carregando', progresso: 0 });
  const modelStart = now();
  await engine.carregar(
    (progress) => onProgress?.({ phase: 'carregando', progresso: progress }),
    signal
  );
  pauses.modelLoadMs = now() - modelStart;
  onProgress?.({ phase: 'motor', device: engine.device });
  if (signal?.aborted) throw new DOMException('Exportação cancelada.', 'AbortError');

  const mp3 = new Mp3WorkerClient({ signal });
  try {
    const encoderStart = now();
    await mp3.carregar(DEFAULT_SAMPLE_RATE);
    pauses.encodingMs += now() - encoderStart;
    pauses.encodingMs += await mp3.silencio(300);

    for (const [i, segment] of segments.entries()) {
      if (signal?.aborted) throw new DOMException('Exportação cancelada.', 'AbortError');
      onProgress?.({ phase: 'gerando', atual: i + 1, total: segments.length });
      const voice = voices[segment.voice] || voices[0];
      const key = `${voice}|${speed}|${segment.texto}`;
      let samples = sessionCache.get(key);
      if (!samples) {
        const synthesisStart = now();
        const { pcm, rate } = await engine.synthesize(segment.texto, {
          voice,
          velocidade: speed,
          signal,
        });
        pauses.synthesisMs += now() - synthesisStart;
        const result = await mp3.preparar(pcm, rate, DEFAULT_SAMPLE_RATE);
        samples = result.samples;
        pauses.postProcessingMs += result.durationMs;
        saveToCache(key, samples);
      }
      pauses.encodingMs += await mp3.adicionar(samples);
      pauses.encodingMs += await mp3.silencio(segment.pauseAfterMs);
      onPassage?.(samples, DEFAULT_SAMPLE_RATE, segment.pauseAfterMs);
    }

    onProgress?.({ phase: 'finalizando' });
    const finalStart = now();
    const mp3File = await mp3.finalizar();
    const blob = addId3Metadata(mp3File.blob, content);
    pauses.encodingMs += now() - finalStart;
    return {
      blob,
      nome: mp3FileName(content),
      duration: mp3File.duration,
      passages: segments.length,
      pauses: {
        modelState: warmModel ? 'quente' : 'frio',
        ...Object.fromEntries(
          Object.entries(pauses).map(([name, value]) => [name, Math.round(value)])
        ),
        totalMs: Math.round(now() - totalStart),
      },
    };
  } finally {
    mp3.destroy();
  }
}
