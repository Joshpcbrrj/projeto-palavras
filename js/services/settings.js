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

const MP3_PADRAO = Object.freeze({
  vozKokoro: KOKORO_VOICES[0].id,
  vozKokoro2: 'am_michael', // segunda voz, usada nos diálogos
  pausaMs: 900,
  numerar: true, // falar "Number 3" antes de cada item, para acompanhar no PDF
  aleatorio: true,
  ouvirAoGerar: true, // tocar os trechos enquanto o MP3 é gerado
  pausaShadowing: false,
});

const PADRAO = Object.freeze({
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
  mp3: { ...MP3_PADRAO },
});

function criarPreferencias() {
  return {
    ...PADRAO,
    vozes: {},
    tempo: { ...DEFAULT_PAUSE },
    mp3: { ...MP3_PADRAO },
  };
}

let cache = null;
const ouvintes = new Set();

export const settings = {
  carregar() {
    cache ||= criarPreferencias();
    return cache;
  },

  get(chave) {
    return this.carregar()[chave];
  },

  set(chave, valor) {
    const prefs = this.carregar();
    prefs[chave] = valor;
    ouvintes.forEach((fn) => fn(chave, valor));
  },

  getVoz(idioma) {
    return this.carregar().vozes[idioma] || null;
  },

  setVoz(idioma, voiceURI) {
    const vozes = { ...this.carregar().vozes };
    if (voiceURI) vozes[idioma] = voiceURI;
    else delete vozes[idioma];
    this.set('vozes', vozes);
  },

  getTempo(tipo) {
    return this.carregar().tempo[tipo] ?? DEFAULT_PAUSE[tipo] ?? DEFAULT_PAUSE[TYPES.PALAVRAS];
  },

  setTempo(tipo, segundos) {
    this.set('tempo', { ...this.carregar().tempo, [tipo]: segundos });
  },

  /** Atualiza parte das preferências de exportação de MP3. */
  setMp3(parcial) {
    this.set('mp3', { ...this.carregar().mp3, ...parcial });
  },

  aoMudar(fn) {
    ouvintes.add(fn);
    return () => ouvintes.delete(fn);
  },

  /** Somente para testes. */
  _resetar() {
    cache = null;
    ouvintes.clear();
  },
};
