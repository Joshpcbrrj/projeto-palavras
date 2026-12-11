/**
 * Sessão de estudo com flashcards (independente da interface).
 *
 * Um único laço assíncrono e cancelável controla a sequência:
 * mostra o item → fala (se o áudio automático estiver ligado) → aguarda o intervalo → avança.
 * Pausar, avançar ou voltar cancelam o laço atual antes de iniciar outro, então
 * nunca existem dois temporizadores rodando ao mesmo tempo.
 */

import { wait } from '../core/utils.js';

export const SESSION_STATES = Object.freeze({
  READY: 'pronta',
  RUNNING: 'rodando',
  PAUSED: 'pausada',
  FINISHED: 'concluida',
  ENDED: 'encerrada',
});

export class StudySession {
  /**
   * @param {object} options
   * @param {string[]} options.itens
   * @param {number} options.intervaloMs pausa após cada item (depois da fala)
   * @param {(item: string, signal: AbortSignal) => Promise<unknown>} [options.falar]
   * @param {(item: string, indice: number, total: number) => void} [options.aoMostrar]
   * @param {(estado: string) => void} [options.aoMudarEstado]
   * @param {() => void} [options.aoConcluir]
   */
  constructor({
    itens: items,
    intervalMs,
    speak,
    onShow,
    onStateChange,
    onFinish,
    waitForManualAdvance = false,
  }) {
    if (!Array.isArray(items) || items.length === 0) {
      throw new Error('A sessão precisa de pelo menos um item.');
    }
    this.itens = [...items];
    this.intervalMs = intervalMs;
    this.speak = speak || (async () => {});
    this.onShow = onShow || (() => {});
    this.onStateChange = onStateChange || (() => {});
    this.onFinish = onFinish || (() => {});
    this.waitForManualAdvance = Boolean(waitForManualAdvance);
    this.indice = 0;
    this.state = SESSION_STATES.READY;
    this.vistos = new Set();
    this.inicio = null;
    this.segundosAtivos = 0;
    this._activeMark = null;
    this._control = null;
    this._waitForAdvance = null;
  }

  get total() {
    return this.itens.length;
  }

  get currentItem() {
    return this.itens[this.indice];
  }

  /** Itens já exibidos, na ordem da sessão. */
  get seenItems() {
    return this.itens.filter((_, i) => this.vistos.has(i));
  }

  get progresso() {
    // O construtor recusa a sessão sem itens: o total nunca é zero.
    return this.vistos.size / this.total;
  }

  iniciar(index = 0) {
    this.inicio ??= Date.now();
    this._run(index);
  }

  pause() {
    if (this.state !== SESSION_STATES.RUNNING) return;
    this._cancel();
    this._setState(SESSION_STATES.PAUSED);
  }

  resume() {
    if (this.state === SESSION_STATES.PAUSED || this.state === SESSION_STATES.READY) {
      this._run(this.indice);
    }
  }

  alternar() {
    if (this.state === SESSION_STATES.RUNNING) this.pause();
    else this.resume();
  }

  proximo() {
    if (this._finished()) return;
    if (this.waitForManualAdvance && this._waitForAdvance) {
      this._waitForAdvance();
      return;
    }
    if (this.indice >= this.total - 1) {
      this.vistos.add(this.indice);
      this._finish();
      return;
    }
    this._goTo(this.indice + 1);
  }

  anterior() {
    if (this._finished() || this.indice === 0) return;
    this._goTo(this.indice - 1);
  }

  /** Fala o item atual sob demanda (botão "ouvir"), sem alterar a sequência. */
  async listenCurrent() {
    const control = new AbortController();
    return this.speak(this.currentItem, control.signal);
  }

  setIntervalValue(ms) {
    this.intervalMs = ms;
  }

  end() {
    if (this._finished()) return;
    this._cancel();
    this._setState(SESSION_STATES.ENDED);
  }

  _finished() {
    return this.state === SESSION_STATES.FINISHED || this.state === SESSION_STATES.ENDED;
  }

  _goTo(index) {
    if (this.state === SESSION_STATES.RUNNING) {
      this._run(index);
    } else {
      this._cancel();
      this.indice = index;
      this._show();
      const control = new AbortController();
      this._control = control;
      this.speak(this.currentItem, control.signal);
    }
  }

  async _run(index) {
    this._cancel();
    const control = new AbortController();
    this._control = control;
    const { signal } = control;
    this.indice = index;
    this._setState(SESSION_STATES.RUNNING);

    while (!signal.aborted) {
      this._show();
      await this.speak(this.currentItem, signal);
      if (signal.aborted) return;
      if (this.waitForManualAdvance) {
        await new Promise((resolve) => {
          this._waitForAdvance = resolve;
        });
        this._waitForAdvance = null;
        if (signal.aborted) return;
      } else {
        const resume = await wait(this.intervalMs, signal);
        if (!resume || signal.aborted) return;
      }
      if (this.indice >= this.total - 1) {
        this._finish();
        return;
      }
      this.indice++;
    }
  }

  _show() {
    this.vistos.add(this.indice);
    this.onShow(this.currentItem, this.indice, this.total);
  }

  _finish() {
    this._cancel();
    this._setState(SESSION_STATES.FINISHED);
    this.onFinish();
  }

  _cancel() {
    this._waitForAdvance?.();
    this._waitForAdvance = null;
    if (this._control) {
      this._control.abort();
      this._control = null;
    }
  }

  _setState(state) {
    const now = Date.now();
    if (this._activeMark !== null) {
      this.segundosAtivos += (now - this._activeMark) / 1000;
      this._activeMark = null;
    }
    if (state === SESSION_STATES.RUNNING) this._activeMark = now;
    this.state = state;
    this.onStateChange(state);
  }
}
