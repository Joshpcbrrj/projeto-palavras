/** Preferências voláteis, disponíveis somente enquanto a página está aberta. */

import {
  DEFAULT_TARGET_LANGUAGE,
  DEFAULT_UI_LANGUAGE,
  DEFAULT_LANGUAGE,
  DEFAULT_PAUSE,
  TYPES,
  SPEECH_RATE,
  KOKORO_VOICES,
} from '../config.js';

const DEFAULT_MP3 = Object.freeze({
  kokoroVoice: KOKORO_VOICES[0].id,
  kokoroVoice2: 'am_michael', // segunda voz, usada nos diálogos
  pauseMs: 900,
  numbered: true, // falar "Number 3" antes de cada item, para acompanhar no PDF
  random: true,
  playWhileGenerating: true, // tocar os trechos enquanto o MP3 é gerado
  shadowingPause: false,
});

const DEFAULTS = Object.freeze({
  tema: null, // null = segue o sistema operacional
  idiomaInterface: DEFAULT_UI_LANGUAGE,
  idiomaOrigem: DEFAULT_LANGUAGE,
  idiomaDestino: DEFAULT_TARGET_LANGUAGE,
  vozes: {}, // { 'en-US': 'voiceURI' }
  audioAutomatico: true,
  velocidadeFala: SPEECH_RATE.padrao,
  repeticoes: 1,
  tempo: { ...DEFAULT_PAUSE },
  embaralhar: true,
  ignorarComuns: true, // tira "the", "a", "to"... das listas de palavras
  incluirTraducao: true, // tradução para o português no fim do PDF
  mp3: { ...DEFAULT_MP3 },
});

function createPreferences() {
  return {
    ...DEFAULTS,
    vozes: {},
    tempo: { ...DEFAULT_PAUSE },
    mp3: { ...DEFAULT_MP3 },
  };
}

let cache = null;
const listeners = new Set();

export const settings = {
  carregar() {
    cache ||= createPreferences();
    return cache;
  },

  get(key) {
    return this.carregar()[key];
  },

  set(key, value) {
    const prefs = this.carregar();
    prefs[key] = value;
    listeners.forEach((fn) => fn(key, value));
  },

  getVoice(language) {
    return this.carregar().vozes[language] || null;
  },

  setVoice(language, voiceURI) {
    const voices = { ...this.carregar().vozes };
    if (voiceURI) voices[language] = voiceURI;
    else delete voices[language];
    this.set('vozes', voices);
  },

  getPause(type) {
    return this.carregar().tempo[type] ?? DEFAULT_PAUSE[type] ?? DEFAULT_PAUSE[TYPES.WORDS];
  },

  setPause(type, seconds) {
    this.set('tempo', { ...this.carregar().tempo, [type]: seconds });
  },

  /** Atualiza parte das preferências de exportação de MP3. */
  setMp3(partial) {
    this.set('mp3', { ...this.carregar().mp3, ...partial });
  },

  onChange(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },

  /** Somente para testes. */
  _reset() {
    cache = null;
    listeners.clear();
  },
};
