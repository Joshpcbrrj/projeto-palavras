/**
 * "Ouvir enquanto gera": toca cada trecho do MP3 assim que ele fica pronto,
 * em sequência e com as mesmas pausas do arquivo final.
 */

export class PlayWhileGenerating {
  /** Precisa ser criado num clique do usuário (regra de áudio dos navegadores). */
  constructor({
    AudioContextClass = globalThis.AudioContext || globalThis.webkitAudioContext,
  } = {}) {
    this.ctx = AudioContextClass ? new AudioContextClass() : null;
    this.nextStart = 0;
    this.sources = new Set();
  }

  get available() {
    return Boolean(this.ctx);
  }

  /** Agenda um trecho para tocar depois do anterior. */
  adicionar(pcm, rate, pauseMs = 0) {
    if (!this.ctx || !pcm?.length) return;
    const buffer = this.ctx.createBuffer(1, pcm.length, rate);
    buffer.copyToChannel(pcm instanceof Float32Array ? pcm : Float32Array.from(pcm), 0);
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(this.ctx.destination);
    // Se a geração atrasar, o trecho toca assim que chega.
    const start = Math.max(this.ctx.currentTime + 0.05, this.nextStart);
    source.start(start);
    this.nextStart = start + buffer.duration + pauseMs / 1000;
    this.sources.add(source);
    source.onended = () => this.sources.delete(source);
  }

  parar() {
    this.sources.forEach((source) => {
      try {
        source.stop();
      } catch {
        // já tinha terminado
      }
    });
    this.sources.clear();
    if (this.ctx && this.ctx.state !== 'closed') this.ctx.close().catch(() => {});
    this.ctx = null;
  }
}
