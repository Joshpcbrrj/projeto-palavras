/**
 * Leitor de textos longos, frase a frase.
 *
 * Em vez de entregar o texto inteiro à síntese de voz (o que o Chrome corta após
 * ~15 s e cujo pause/resume é instável no Android), o texto é dividido em trechos
 * curtos. Isso permite pausar e retomar de forma confiável, voltar/avançar frase,
 * repetir a frase atual e destacar na tela o trecho que está sendo lido.
 */

import { splitForReading } from '../text/extract.js';
import { wait } from '../core/utils.js';

export const READER_STATES = Object.freeze({
  STOPPED: 'parado',
  PLAYING: 'tocando',
  PAUSED: 'pausado',
  FINISHED: 'concluido',
  ERROR: 'erro',
});

/** Tempo para repetir em voz alta: cerca de 1,2× a duração estimada da fala. */
export function shadowingPauseMs(text, speed = 1) {
  const rate = Math.max(0.1, Number(speed) || 1);
  return Math.max(800, Math.round((String(text || '').length / (14 * rate)) * 1200));
}

export class TextReader {
  /**
   * @param {import('./speaker.js').Speaker} speaker
   * @param {object} [options]
   * @param {(info: object) => void} [options.aoMudar] chamado a cada mudança de trecho/estado
   */
  constructor(speaker, { onChange } = {}) {
    this.speaker = speaker;
    this.onChange = onChange || (() => {});
    this.passages = [];
    this.indice = 0;
    this.idioma = undefined;
    this.velocidade = 1;
    this.repeatPassage = false;
    this.pauseBetweenPassagesMs = 0;
    this.shadowingPause = false;
    this.loopAB = null;
    this.textLoop = null;
    this.state = READER_STATES.STOPPED;
    this.listenedSeconds = 0;
    /**
     * Permite ajustar o que é falado em cada trecho (ex.: em diálogos, tirar o nome
     * do falante e usar uma voz diferente para cada pessoa).
     * @type {(trecho: {texto: string}) => {texto: string, voz?: SpeechSynthesisVoice}}
     */
    this.preparar = (passage) => ({ texto: passage.texto });
    this._control = null;
  }

  carregar(text, { idioma: language } = {}) {
    this.parar();
    this.idioma = language;
    this.passages = splitForReading(text, { idioma: language });
    this.indice = 0;
    this._notify();
    return this.passages;
  }

  get total() {
    return this.passages.length;
  }

  get tocando() {
    return this.state === READER_STATES.PLAYING;
  }

  setSpeed(speed) {
    this.velocidade = speed;
    // Aplica imediatamente reiniciando o trecho atual.
    if (this.tocando) this.tocar(this.indice);
  }

  setLanguage(language) {
    this.idioma = language;
    if (this.tocando) this.tocar(this.indice);
  }

  async tocar(index = this.indice) {
    if (!this.passages.length) return;
    this._cancelRun();
    const control = new AbortController();
    this._control = control;
    this.indice = Math.min(Math.max(0, index), this.passages.length - 1);
    this._setState(READER_STATES.PLAYING);

    let consecutiveFailures = 0;
    while (!control.signal.aborted && this.indice < this.passages.length) {
      this._notify();
      const start = Date.now();
      const currentPassage = this.textLoop
        ? this.textLoop.passages[this.textLoop.indice]
        : this.passages[this.indice];
      const { texto: text, voice } = this.preparar(currentPassage);
      const ok = await this.speaker.speak(text, {
        idioma: this.idioma,
        velocidade: this.velocidade,
        voice,
        signal: control.signal,
      });
      if (control.signal.aborted) return;
      if (ok === null) return this.pause();
      this.listenedSeconds += (Date.now() - start) / 1000;

      consecutiveFailures = ok ? 0 : consecutiveFailures + 1;
      if (consecutiveFailures >= 3) {
        this._setState(READER_STATES.ERROR);
        return;
      }

      const pauseMs = this.shadowingPause
        ? shadowingPauseMs(text, this.velocidade)
        : this.pauseBetweenPassagesMs;
      if (pauseMs) {
        const resume = await wait(pauseMs, control.signal);
        if (!resume) return;
      }
      if (this.textLoop) {
        this.textLoop.indice = (this.textLoop.indice + 1) % this.textLoop.passages.length;
      } else if (!this.repeatPassage) {
        this.indice =
          this.loopAB && this.indice >= this.loopAB.fim ? this.loopAB.inicio : this.indice + 1;
      }
    }
    if (!control.signal.aborted) {
      if (!this.loopAB && !this.textLoop) this.indice = this.passages.length - 1;
      this._control = null;
      this._setState(READER_STATES.FINISHED);
    }
  }

  async playLadder(index = this.indice, speeds = [0.7, 1, 1.3]) {
    if (!this.passages.length || !speeds.length) return;
    this._cancelRun();
    const control = new AbortController();
    this._control = control;
    this.indice = Math.min(Math.max(0, index), this.passages.length - 1);
    this._setState(READER_STATES.PLAYING);
    const { texto: text, voice } = this.preparar(this.passages[this.indice]);

    for (const speed of speeds) {
      this.onChange({
        state: this.state,
        indice: this.indice,
        total: this.passages.length,
        trecho: this.passages[this.indice],
        temporarySpeed: speed,
      });
      const ok = await this.speaker.speak(text, {
        idioma: this.idioma,
        velocidade: speed,
        voice,
        signal: control.signal,
      });
      if (control.signal.aborted) return;
      if (ok === null) return this.pause();
      if (!ok) {
        this._setState(READER_STATES.ERROR);
        return;
      }
    }

    this._control = null;
    this._setState(READER_STATES.PAUSED);
  }

  setLoopAB(start, end) {
    if (
      !Number.isInteger(start) ||
      !Number.isInteger(end) ||
      start < 0 ||
      end < start ||
      end >= this.passages.length
    ) {
      return false;
    }
    this.textLoop = null;
    this.loopAB = { inicio: start, fim: end };
    return true;
  }

  setTextLoop(text, index = this.indice) {
    const passages = splitForReading(text, { idioma: this.idioma });
    if (!passages.length) return false;
    this.loopAB = null;
    this.textLoop = { passages, indice: 0 };
    if (Number.isInteger(index)) {
      this.indice = Math.min(Math.max(0, index), this.passages.length - 1);
    }
    return true;
  }

  clearLoopAB() {
    this.loopAB = null;
    this.textLoop = null;
  }

  pause() {
    if (!this.tocando) return;
    this._cancelRun();
    this._setState(READER_STATES.PAUSED);
  }

  resume() {
    if (this.state === READER_STATES.FINISHED) return this.tocar(0);
    return this.tocar(this.indice);
  }

  alternar() {
    if (this.tocando) this.pause();
    else this.resume();
  }

  parar() {
    this._cancelRun();
    this.indice = 0;
    this._setState(READER_STATES.STOPPED);
  }

  goTo(index) {
    if (!this.passages.length) return;
    const target = Math.min(Math.max(0, index), this.passages.length - 1);
    if (this.tocando) {
      this.tocar(target);
    } else {
      this.indice = target;
      if (this.state === READER_STATES.FINISHED) this.state = READER_STATES.PAUSED;
      this._notify();
    }
  }

  proximo() {
    this.goTo(this.indice + 1);
  }

  anterior() {
    this.goTo(this.indice - 1);
  }

  reiniciar() {
    if (this.tocando) this.tocar(0);
    else this.goTo(0);
  }

  destroy() {
    this._cancelRun();
    this.onChange = () => {};
  }

  _cancelRun() {
    if (this._control) {
      this._control.abort();
      this._control = null;
    }
  }

  _setState(state) {
    this.state = state;
    this._notify();
  }

  _notify() {
    this.onChange({
      state: this.state,
      indice: this.indice,
      total: this.passages.length,
      trecho: this.passages[this.indice] || null,
    });
  }
}
