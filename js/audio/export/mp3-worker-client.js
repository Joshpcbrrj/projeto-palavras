/** Cliente cancelável do Worker que prepara PCM e gera o arquivo MP3. */
export class Mp3WorkerClient {
  constructor({ signal, createWorker } = {}) {
    if (signal?.aborted) throw new DOMException('Exportação cancelada.', 'AbortError');
    this.worker =
      createWorker?.() ||
      new Worker(new URL('./mp3-worker.js', import.meta.url), { type: 'module' });
    this.pending = new Map();
    this.nextId = 1;
    this.signal = signal;
    this.onAbort = () => this.cancel();
    signal?.addEventListener('abort', this.onAbort, { once: true });
    this.worker.onmessage = ({ data }) => {
      const pending = this.pending.get(data.id);
      if (!pending) return;
      this.pending.delete(data.id);
      if (data.tipo === 'erro') pending.reject(new Error(data.message));
      else pending.resolve(data);
    };
    this.worker.onerror = (event) => {
      const error = new Error(event.message || 'Falha ao preparar o MP3.');
      this.pending.forEach((pending) => pending.reject(error));
      this.pending.clear();
    };
  }

  request(type, data = {}, transfers = []) {
    if (this.signal?.aborted) {
      return Promise.reject(new DOMException('Exportação cancelada.', 'AbortError'));
    }
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.worker.postMessage({ ...data, tipo: type, id }, transfers);
    });
  }

  async carregar(rate) {
    await this.request('iniciar', { rate });
  }

  async preparar(pcm, sourceRate, rate) {
    const input =
      pcm.byteOffset === 0 && pcm.byteLength === pcm.buffer.byteLength
        ? pcm.buffer
        : pcm.slice().buffer;
    const answer = await this.request('preparar', { pcm: input, sourceRate, rate }, [input]);
    return { samples: new Float32Array(answer.pcm), durationMs: answer.durationMs };
  }

  async adicionar(samples) {
    const copy = samples.slice();
    const answer = await this.request('adicionar', { pcm: copy.buffer }, [copy.buffer]);
    return answer.durationMs;
  }

  async silencio(ms) {
    const answer = await this.request('silencio', { ms });
    return answer.durationMs;
  }

  async finalizar() {
    const answer = await this.request('finalizar');
    return { blob: answer.blob, duration: answer.duration };
  }

  cancel() {
    this.worker.terminate();
    const error = new DOMException('Exportação cancelada.', 'AbortError');
    this.pending.forEach((pending) => pending.reject(error));
    this.pending.clear();
    this.signal?.removeEventListener('abort', this.onAbort);
  }

  destroy() {
    this.worker.terminate();
    this.pending.clear();
    this.signal?.removeEventListener('abort', this.onAbort);
  }
}
