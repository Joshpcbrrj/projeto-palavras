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

/** Vozes que servem para o idioma, da melhor para a pior (nunca de outro idioma). */
export function rankVoices(voices, language) {
  return (voices || [])
    .map((voice) => ({ voice, points: scoreVoice(voice, language) }))
    .filter((v) => v.points >= 0)
    .sort((a, b) => b.points - a.points || (a.voice.name || '').localeCompare(b.voice.name || ''))
    .map((v) => v.voice);
}

/** Voz escolhida pela pessoa para o idioma (se ainda existir e servir), ou a melhor. */
export function pickVoice(voices, language, preferredURI) {
  const ranked = rankVoices(voices, language);
  return (preferredURI && ranked.find((v) => v.voiceURI === preferredURI)) || ranked[0] || null;
}

/** Estados de `voiceStatus`. */
export const VOICE_STATUS = Object.freeze({
  VARIANT: 'variante',
  BASE: 'idioma-base',
  ONLINE_ONLY: 'so-online',
  NONE: 'nenhuma',
});

const isOnline = (voice) => voice?.localService === false;

/**
 * Diz se o dispositivo tem voz para o idioma do material (com a variante, como `en-GB`):
 * - `variante`: a voz usada é da variante pedida;
 * - `idioma-base`: só há voz de outra variante (`lang` traz a variante usada);
 * - `so-online`: a voz usada precisa de internet e não há voz local do idioma;
 * - `nenhuma`: nenhuma voz do idioma. Voz de outro idioma nunca serve.
 * @param {Array<{name?: string, lang: string, voiceURI?: string, localService?: boolean}>} voices
 * @param {string} language
 * @param {string} [preferredURI] voz escolhida pela pessoa para o idioma
 * @returns {{ state: string, voice: object|null, lang: string|null }}
 */
export function voiceStatus(voices, language, preferredURI) {
  const ranked = rankVoices(voices, language);
  const voice = pickVoice(voices, language, preferredURI);
  if (!voice) return { state: VOICE_STATUS.NONE, voice: null, lang: null };
  const lang = normalizeLanguage(voice.lang);
  if (isOnline(voice) && ranked.every(isOnline)) {
    return { state: VOICE_STATUS.ONLINE_ONLY, voice, lang };
  }
  const exact = lang === normalizeLanguage(language);
  return { state: exact ? VOICE_STATUS.VARIANT : VOICE_STATUS.BASE, voice, lang };
}

export class VoiceManager {
  constructor({ synth = globalThis.speechSynthesis, preferences } = {}) {
    this.synth = synth;
    this.preferences = preferences; // { getVoice(idioma), setVoice(idioma, uri) }
    this.vozes = [];
    this.listeners = new Set();
    this._loading = null;
    this._waited = false;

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
          this._waited = true;
          this.vozes = this._read();
          resolve(this.vozes);
          // Sem nenhuma voz, avisa quem acompanha: a tela troca "Carregando" pelo aviso.
          if (!this.vozes.length) this.listeners.forEach((fn) => fn(this.vozes));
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
    return rankVoices(this.vozes, language);
  }

  /** Voz escolhida pelo usuário para o idioma, ou a melhor disponível. */
  choose(language) {
    return pickVoice(this.vozes, language, this.preferences?.getVoice?.(language));
  }

  /** Situação da voz do idioma (`voiceStatus`), com a preferência da pessoa. */
  status(language) {
    return voiceStatus(this.vozes, language, this.preferences?.getVoice?.(language));
  }

  /**
   * Verdadeiro quando já dá para concluir algo sobre as vozes: chegou alguma voz ou terminou
   * o tempo de espera de `carregar()` sem nenhuma (sem síntese, também).
   */
  get settled() {
    return !this.synth || this.vozes.length > 0 || this._waited;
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
