/**
 * Motor de voz que gera áudio de verdade (a Web Speech API só reproduz, não permite gravar):
 * Kokoro, grátis, roda no navegador, vozes inglesas neurais (download único de ≈ 90 MB,
 * ou ≈ 330 MB na versão para placa de vídeo, bem mais rápida).
 */

/** Usa a placa de vídeo (WebGPU) quando disponível; senão, o processador (WebAssembly). */
export async function escolherDispositivo(gpu = globalThis.navigator?.gpu) {
  try {
    return gpu && (await gpu.requestAdapter()) ? 'webgpu' : 'wasm';
  } catch {
    return 'wasm';
  }
}

/** Motor Kokoro executado em um Web Worker. */
export class KokoroMotor {
  constructor({ criarWorker, dispositivo } = {}) {
    this.criarWorker =
      criarWorker ||
      (() => new Worker(new URL('./kokoro-worker.js', import.meta.url), { type: 'module' }));
    this.dispositivoSolicitado = dispositivo;
    this.worker = null;
    this.pendentes = new Map();
    this.proximoId = 1;
    this.carregado = null;
    this.destruido = false;
    this.estaCarregando = false;
    this.falhaCarregamentoWebgpu = false;
  }

  _enviar(mensagem, signal) {
    if (signal?.aborted) {
      return Promise.reject(new DOMException('Exportação cancelada.', 'AbortError'));
    }
    const id = this.proximoId++;
    return new Promise((resolve, reject) => {
      const limpar = () => signal?.removeEventListener('abort', abortar);
      const abortar = () => {
        this.destruir(new DOMException('Exportação cancelada.', 'AbortError'));
      };
      this.pendentes.set(id, {
        resolve: (resposta) => {
          limpar();
          resolve(resposta);
        },
        reject: (erro) => {
          limpar();
          reject(erro);
        },
      });
      signal?.addEventListener('abort', abortar, { once: true });
      try {
        this.worker.postMessage({ ...mensagem, id });
      } catch (erro) {
        this.pendentes.delete(id);
        limpar();
        reject(erro);
      }
    });
  }

  /** Baixa (se necessário) e carrega o modelo. `aoProgresso(0..1)` informa o download. */
  carregar(aoProgresso, signal) {
    if (this.carregado) {
      if (this.estaCarregando && signal) {
        return new Promise((resolve, reject) => {
          const limpar = () => signal.removeEventListener('abort', abortar);
          const abortar = () => {
            const erro = new DOMException('Exportação cancelada.', 'AbortError');
            this.destruir(erro);
            reject(erro);
          };
          if (signal.aborted) {
            abortar();
            return;
          }
          signal.addEventListener('abort', abortar, { once: true });
          this.carregado.then(
            (valor) => {
              limpar();
              resolve(valor);
            },
            (erro) => {
              limpar();
              reject(erro);
            }
          );
        });
      }
      return this.carregado;
    }
    this.worker = this.criarWorker();
    const arquivos = new Map();
    this.worker.onmessage = ({ data }) => {
      if (data.tipo === 'progresso') {
        arquivos.set(data.arquivo, {
          carregado: data.carregado,
          total: data.total || data.carregado,
        });
        const soma = [...arquivos.values()].reduce(
          (a, f) => ({ c: a.c + f.carregado, t: a.t + f.total }),
          { c: 0, t: 0 }
        );
        aoProgresso?.(soma.t ? soma.c / soma.t : 0);
        return;
      }
      const pendente = this.pendentes.get(data.id);
      if (!pendente) return;
      this.pendentes.delete(data.id);
      if (data.tipo === 'erro') pendente.reject(new Error(data.mensagem));
      else pendente.resolve(data);
    };
    this.worker.onerror = (evento) => {
      const erro = new Error(evento.message || 'Falha no motor de voz Kokoro.');
      this.pendentes.forEach((p) => p.reject(erro));
      this.pendentes.clear();
    };
    this.estaCarregando = true;
    this.carregado = Promise.resolve(this.dispositivoSolicitado || escolherDispositivo())
      .then((dispositivo) => {
        this.dispositivo = dispositivo;
        return this._enviar({ tipo: 'carregar', dispositivo }, signal);
      })
      .catch((erro) => {
        this.falhaCarregamentoWebgpu = this.dispositivo === 'webgpu' && erro?.name !== 'AbortError';
        this.destruir(erro);
        if (erro?.name === 'AbortError') throw erro;
        throw new Error(`Não foi possível carregar a voz Kokoro. ${erro.message}`, { cause: erro });
      });
    const carregamento = this.carregado;
    carregamento.then(
      () => {
        if (this.carregado === carregamento) this.estaCarregando = false;
      },
      () => {
        if (this.carregado === carregamento) this.estaCarregando = false;
      }
    );
    return this.carregado;
  }

  /** @returns {Promise<{pcm: Float32Array, taxa: number}>} */
  async sintetizar(texto, { voz, velocidade = 1, signal } = {}) {
    const resposta = await this._enviar({ tipo: 'gerar', texto, voz, velocidade }, signal);
    return { pcm: resposta.pcm, taxa: resposta.taxa };
  }

  destruir(erro = new Error('O Worker de voz foi encerrado.')) {
    this.worker?.terminate();
    this.worker = null;
    this.carregado = null;
    this.destruido = true;
    this.estaCarregando = false;
    this.pendentes.forEach((pendente) => pendente.reject(erro));
    this.pendentes.clear();
  }
}
