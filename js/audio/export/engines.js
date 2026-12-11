/**
 * Motor de voz que gera áudio de verdade (a Web Speech API só reproduz, não permite gravar):
 * Kokoro, grátis, roda no navegador, vozes inglesas neurais (download único de ≈ 90 MB,
 * ou ≈ 330 MB na versão para placa de vídeo, bem mais rápida).
 */

/** Usa a placa de vídeo (WebGPU) quando disponível; senão, o processador (WebAssembly). */
export async function chooseDevice(gpu = globalThis.navigator?.gpu) {
  try {
    return gpu && (await gpu.requestAdapter()) ? 'webgpu' : 'wasm';
  } catch {
    return 'wasm';
  }
}

/** Motor Kokoro executado em um Web Worker. */
export class KokoroEngine {
  constructor({ createWorker, device } = {}) {
    this.createWorker =
      createWorker ||
      (() => new Worker(new URL('./kokoro-worker.js', import.meta.url), { type: 'module' }));
    this.requestedDevice = device;
    this.worker = null;
    this.pending = new Map();
    this.nextId = 1;
    this.loaded = null;
    this.destroyed = false;
    this.isLoading = false;
    this.webgpuLoadFailure = false;
  }

  _send(message, signal) {
    if (signal?.aborted) {
      return Promise.reject(new DOMException('Exportação cancelada.', 'AbortError'));
    }
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      const clear = () => signal?.removeEventListener('abort', abort);
      const abort = () => {
        this.destroy(new DOMException('Exportação cancelada.', 'AbortError'));
      };
      this.pending.set(id, {
        resolve: (answer) => {
          clear();
          resolve(answer);
        },
        reject: (error) => {
          clear();
          reject(error);
        },
      });
      signal?.addEventListener('abort', abort, { once: true });
      try {
        this.worker.postMessage({ ...message, id });
      } catch (error) {
        this.pending.delete(id);
        clear();
        reject(error);
      }
    });
  }

  /** Baixa (se necessário) e carrega o modelo. `onProgress(0..1)` informa o download. */
  carregar(onProgress, signal) {
    if (this.loaded) {
      if (this.isLoading && signal) {
        return new Promise((resolve, reject) => {
          const clear = () => signal.removeEventListener('abort', abort);
          const abort = () => {
            const error = new DOMException('Exportação cancelada.', 'AbortError');
            this.destroy(error);
            reject(error);
          };
          if (signal.aborted) {
            abort();
            return;
          }
          signal.addEventListener('abort', abort, { once: true });
          this.loaded.then(
            (value) => {
              clear();
              resolve(value);
            },
            (error) => {
              clear();
              reject(error);
            }
          );
        });
      }
      return this.loaded;
    }
    this.worker = this.createWorker();
    const files = new Map();
    this.worker.onmessage = ({ data }) => {
      if (data.tipo === 'progresso') {
        files.set(data.arquivo, {
          loaded: data.loaded,
          total: data.total || data.loaded,
        });
        const checksum = [...files.values()].reduce(
          (a, f) => ({ c: a.c + f.loaded, t: a.t + f.total }),
          { c: 0, t: 0 }
        );
        onProgress?.(checksum.t ? checksum.c / checksum.t : 0);
        return;
      }
      const pending = this.pending.get(data.id);
      if (!pending) return;
      this.pending.delete(data.id);
      if (data.tipo === 'erro') pending.reject(new Error(data.message));
      else pending.resolve(data);
    };
    this.worker.onerror = (event) => {
      const error = new Error(event.message || 'Falha no motor de voz Kokoro.');
      this.pending.forEach((p) => p.reject(error));
      this.pending.clear();
    };
    this.isLoading = true;
    this.loaded = Promise.resolve(this.requestedDevice || chooseDevice())
      .then((device) => {
        this.device = device;
        return this._send({ tipo: 'carregar', device }, signal);
      })
      .catch((error) => {
        this.webgpuLoadFailure = this.device === 'webgpu' && error?.name !== 'AbortError';
        this.destroy(error);
        if (error?.name === 'AbortError') throw error;
        throw new Error(`Não foi possível carregar a voz Kokoro. ${error.message}`, {
          cause: error,
        });
      });
    const loading = this.loaded;
    loading.then(
      () => {
        if (this.loaded === loading) this.isLoading = false;
      },
      () => {
        if (this.loaded === loading) this.isLoading = false;
      }
    );
    return this.loaded;
  }

  /** @returns {Promise<{pcm: Float32Array, taxa: number}>} */
  async synthesize(text, { voice, velocidade: speed = 1, signal } = {}) {
    const answer = await this._send(
      { tipo: 'gerar', texto: text, voice, velocidade: speed },
      signal
    );
    return { pcm: answer.pcm, rate: answer.rate };
  }

  destroy(error = new Error('O Worker de voz foi encerrado.')) {
    this.worker?.terminate();
    this.worker = null;
    this.loaded = null;
    this.destroyed = true;
    this.isLoading = false;
    this.pending.forEach((pending) => pending.reject(error));
    this.pending.clear();
  }
}
