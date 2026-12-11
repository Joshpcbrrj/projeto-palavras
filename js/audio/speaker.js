/**
 * Camada de fala sobre a Web Speech API.
 *
 * Contorna problemas conhecidos dos navegadores:
 * - o Chrome descarta a utterance pelo coletor de lixo e nunca dispara `onend`
 *   (mantemos uma referência até a fala terminar);
 * - `cancel()` seguido imediatamente de `speak()` às vezes perde a nova fala
 *   (aguardamos um instante após cancelar);
 * - eventos `onend` que nunca chegam (há um tempo-limite de segurança);
 * - o iOS só libera a síntese depois de uma fala iniciada por gesto do usuário
 *   (`desbloquear()`).
 */

import { wait } from '../core/utils.js';

/** Estima a duração (ms) de uma fala, usada como tempo-limite de segurança. */
export function estimateDurationMs(text, speed = 1) {
  const characters = String(text || '').length;
  const perSecond = 14 * (speed || 1);
  return Math.round((characters / perSecond) * 1000 * 2 + 4000);
}

export class Speaker {
  constructor({
    synth = globalThis.speechSynthesis,
    Utterance = globalThis.SpeechSynthesisUtterance,
    vozes: voices = null,
  } = {}) {
    this.synth = synth;
    this.Utterance = Utterance;
    this.vozes = voices;
    this.active = new Set();
    this._unlocked = false;
  }

  get available() {
    return Boolean(this.synth && this.Utterance);
  }

  get speaking() {
    return Boolean(this.synth?.speaking);
  }

  /** Deve ser chamado dentro de um gesto do usuário (clique/toque). */
  unlock() {
    if (this._unlocked || !this.available) return;
    this._unlocked = true;
    try {
      const empty = new this.Utterance(' ');
      empty.volume = 0;
      this.synth.speak(empty);
    } catch {
      /* ignora */
    }
  }

  cancel() {
    if (!this.synth) return;
    try {
      this.synth.cancel();
    } catch {
      /* ignora */
    }
  }

  /**
   * Fala um texto e resolve quando terminar.
   * @param {string} text
   * @param {object} [options]
   * @param {string} [options.idioma]
   * @param {number} [options.velocidade=1]
   * @param {number} [options.tom=1]
   * @param {number} [options.volume=1]
   * @param {SpeechSynthesisVoice} [options.voz] força uma voz específica
   * @param {AbortSignal} [options.signal] cancela a fala
   * @returns {Promise<boolean>} true se a fala terminou normalmente
   */
  async speak(
    text,
    { idioma: language, velocidade: speed = 1, tone = 1, volume = 1, voice, signal } = {}
  ) {
    const content = String(text ?? '').trim();
    if (!content || !this.available || signal?.aborted) return false;

    if (this.vozes) await this.vozes.carregar();
    if (signal?.aborted) return false;

    if (this.synth.speaking || this.synth.pending) {
      this.cancel();
      await wait(60);
      if (signal?.aborted) return false;
    }

    const utterance = new this.Utterance(content);
    if (language) utterance.lang = language;
    utterance.rate = speed;
    utterance.pitch = tone;
    utterance.volume = volume;
    const chosenVoice = voice || (language && this.vozes ? this.vozes.choose(language) : null);
    if (language && this.vozes && !chosenVoice) return false;
    if (chosenVoice) utterance.voice = chosenVoice;

    return new Promise((resolve) => {
      let finished = false;
      const finish = (ok) => {
        if (finished) return;
        finished = true;
        clearTimeout(limit);
        signal?.removeEventListener('abort', onAbort);
        this.active.delete(utterance);
        resolve(ok);
      };
      const onAbort = () => {
        this.cancel();
        finish(false);
      };

      utterance.onend = () => finish(true);
      utterance.onerror = () => finish(false);
      signal?.addEventListener('abort', onAbort, { once: true });
      const limit = setTimeout(() => finish(true), estimateDurationMs(content, speed));

      this.active.add(utterance);
      try {
        if (this.synth.paused) this.synth.resume();
        this.synth.speak(utterance);
      } catch {
        finish(false);
      }
    });
  }
}
