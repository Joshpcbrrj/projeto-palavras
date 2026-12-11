/**
 * Gerencia as vozes de síntese disponíveis no dispositivo.
 *
 * A qualidade das vozes varia muito entre navegadores e sistemas. Este módulo
 * classifica as vozes de cada idioma e escolhe automaticamente a melhor
 * (vozes "Natural", "Neural", "Online", "Premium" e as do Google costumam soar
 * bem mais naturais), respeitando a escolha manual do usuário quando houver.
 */

const HIGH_QUALITY = /natural|neural|online|premium|enhanced|wavenet|studio|journey|siri/i;
const NEW_VOICES =
  /albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|eloquence|good news|hysterical|jester|organ|superstar|trinoids|whisper|wobble|zarvox|espeak/i;

/** Normaliza códigos como "en_US" (Android) para "en-US". */
export function normalizeLanguage(lang) {
  return String(lang || '')
    .replace('_', '-')
    .toLowerCase();
}

export function baseLanguage(lang) {
  return normalizeLanguage(lang).split('-')[0];
}

/** Pontua uma voz para um idioma. Retorna -1 se a voz não serve para o idioma. */
export function scoreVoice(voice, language) {
  const lang = normalizeLanguage(voice.lang);
  const target = normalizeLanguage(language);
  let points;
  if (lang === target) points = 100;
  else if (baseLanguage(lang) === baseLanguage(target)) points = 60;
  else return -1;

  const name = voice.name || '';
  if (HIGH_QUALITY.test(name)) points += 30;
  if (/google/i.test(name)) points += 15;
  if (NEW_VOICES.test(name)) points -= 80;
  if (/compact/i.test(name)) points -= 10;
  if (voice.default) points += 3;
  if (voice.localService) points += 1;
  return points;
}

export function isHighQualityVoice(voice) {
  return HIGH_QUALITY.test(voice?.name || '') || /google/i.test(voice?.name || '');
}

export class VoiceManager {
  constructor({ synth = globalThis.speechSynthesis, preferences } = {}) {
    this.synth = synth;
    this.preferences = preferences; // { getVoice(idioma), setVoice(idioma, uri) }
    this.vozes = [];
    this.listeners = new Set();
    this._loading = null;

    if (this.synth) {
      const update = () => {
        this.vozes = this._read();
        this.listeners.forEach((fn) => fn(this.vozes));
      };
      if (typeof this.synth.addEventListener === 'function') {
        this.synth.addEventListener('voiceschanged', update);
      } else {
        this.synth.onvoiceschanged = update;
      }
      this.vozes = this._read();
    }
  }

  get available() {
    return Boolean(this.synth);
  }

  _read() {
    try {
      return Array.from(this.synth?.getVoices?.() || []);
    } catch {
      return [];
    }
  }

  /**
   * Aguarda as vozes ficarem disponíveis (alguns navegadores carregam de forma assíncrona).
   * @param {number} [limitMs=2500]
   * @returns {Promise<SpeechSynthesisVoice[]>}
   */
  carregar(limitMs = 2500) {
    if (this.vozes.length || !this.synth) return Promise.resolve(this.vozes);
    if (!this._loading) {
      this._loading = new Promise((resolve) => {
        const end = () => {
          clearTimeout(timer);
          clearInterval(probe);
          this.listeners.delete(end);
          this._loading = null;
          this.vozes = this._read();
          resolve(this.vozes);
        };
        const timer = setTimeout(end, limitMs);
        // Safari às vezes não dispara "voiceschanged": consulta periodicamente.
        const probe = setInterval(() => {
          if (this._read().length) end();
        }, 150);
        this.listeners.add(end);
      });
    }
    return this._loading;
  }

  /** Vozes que servem para o idioma, da melhor para a pior. */
  list(language) {
    return this.vozes
      .map((voice) => ({ voice, points: scoreVoice(voice, language) }))
      .filter((v) => v.points >= 0)
      .sort((a, b) => b.points - a.points || a.voice.name.localeCompare(b.voice.name))
      .map((v) => v.voice);
  }

  /** Voz escolhida pelo usuário para o idioma, ou a melhor disponível. */
  choose(language) {
    const preferred = this.preferences?.getVoice?.(language);
    if (preferred) {
      const voice = this.vozes.find((v) => v.voiceURI === preferred);
      if (voice) return voice;
    }
    return this.list(language)[0] || null;
  }

  setPreferred(language, voiceURI) {
    this.preferences?.setVoice?.(language, voiceURI || null);
  }

  hasVoiceFor(language) {
    return this.list(language).length > 0;
  }

  onChange(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
}
