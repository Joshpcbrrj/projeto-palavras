/** Cliente cancelável do Worker que prepara PCM e gera o arquivo MP3. */
export class Mp3WorkerClient {
  constructor({ signal, criarWorker } = {}) {
    if (signal?.aborted) throw new DOMException('Exportação cancelada.', 'AbortError');
    this.worker =
      criarWorker?.() ||
      new Worker(new URL('./mp3-worker.js', import.meta.url), { type: 'module' });
    this.pendentes = new Map();
    this.proximoId = 1;
    this.signal = signal;
    this.aoAbortar = () => this.cancelar();
    signal?.addEventListener('abort', this.aoAbortar, { once: true });
    this.worker.onmessage = ({ data }) => {
      const pendente = this.pendentes.get(data.id);
      if (!pendente) return;
      this.pendentes.delete(data.id);
      if (data.tipo === 'erro') pendente.reject(new Error(data.mensagem));
      else pendente.resolve(data);
    };
    this.worker.onerror = (evento) => {
      const erro = new Error(evento.message || 'Falha ao preparar o MP3.');
      this.pendentes.forEach((pendente) => pendente.reject(erro));
      this.pendentes.clear();
    };
  }

  solicitar(tipo, dados = {}, transferencias = []) {
    if (this.signal?.aborted) {
      return Promise.reject(new DOMException('Exportação cancelada.', 'AbortError'));
    }
    const id = this.proximoId++;
    return new Promise((resolve, reject) => {
      this.pendentes.set(id, { resolve, reject });
      this.worker.postMessage({ ...dados, tipo, id }, transferencias);
    });
  }

  async carregar(taxa) {
    await this.solicitar('iniciar', { taxa });
  }

  async preparar(pcm, taxaOrigem, taxa) {
    const entrada =
      pcm.byteOffset === 0 && pcm.byteLength === pcm.buffer.byteLength
        ? pcm.buffer
        : pcm.slice().buffer;
    const resposta = await this.solicitar('preparar', { pcm: entrada, taxaOrigem, taxa }, [
      entrada,
    ]);
    return { amostras: new Float32Array(resposta.pcm), duracaoMs: resposta.duracaoMs };
  }

  async adicionar(amostras) {
    const copia = amostras.slice();
    const resposta = await this.solicitar('adicionar', { pcm: copia.buffer }, [copia.buffer]);
    return resposta.duracaoMs;
  }

  async silencio(ms) {
    const resposta = await this.solicitar('silencio', { ms });
    return resposta.duracaoMs;
  }

  async finalizar() {
    const resposta = await this.solicitar('finalizar');
    return { blob: resposta.blob, duracao: resposta.duracao };
  }

  cancelar() {
    this.worker.terminate();
    const erro = new DOMException('Exportação cancelada.', 'AbortError');
    this.pendentes.forEach((pendente) => pendente.reject(erro));
    this.pendentes.clear();
    this.signal?.removeEventListener('abort', this.aoAbortar);
  }

  destruir() {
    this.worker.terminate();
    this.pendentes.clear();
    this.signal?.removeEventListener('abort', this.aoAbortar);
  }
}
