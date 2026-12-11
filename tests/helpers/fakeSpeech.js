/**
 * Simulação mínima da Web Speech API para testes.
 */

export class FakeUtterance {
  constructor(text) {
    this.text = text;
    this.lang = '';
    this.voice = null;
    this.rate = 1;
    this.pitch = 1;
    this.volume = 1;
    this.onend = null;
    this.onerror = null;
  }
}

export function createFakeSynth({ durationMs = 50, vozes: voices = [] } = {}) {
  const listeners = {};
  return {
    speaking: false,
    pending: false,
    paused: false,
    speechParts: [],
    vozes: voices,
    atual: null,
    getVoices() {
      return this.vozes;
    },
    addEventListener(event, fn) {
      (listeners[event] ||= []).push(fn);
    },
    speak(utterance) {
      this.speechParts.push(utterance);
      this.speaking = true;
      this.atual = utterance;
      utterance._timer = setTimeout(() => {
        this.speaking = false;
        this.atual = null;
        utterance.onend?.();
      }, durationMs);
    },
    cancel() {
      const u = this.atual;
      if (u) {
        clearTimeout(u._timer);
        this.speaking = false;
        this.atual = null;
        u.onerror?.({ error: 'interrupted' });
      }
    },
    resume() {
      this.paused = false;
    },
    setVoices(newOnes) {
      this.vozes = newOnes;
      (listeners.voiceschanged || []).forEach((fn) => fn());
    },
  };
}

export const voice = (name, lang, extra = {}) => ({
  name,
  lang,
  voiceURI: `${name}|${lang}`,
  default: false,
  localService: true,
  ...extra,
});
