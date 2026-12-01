// @vitest-environment node
import { describe, expect, test, vi } from 'vitest';
import { Mp3WorkerClient } from '../js/audio/export/mp3-worker-client.js';

function criarWorker(responder = () => {}) {
  const worker = {
    postMessage: vi.fn((mensagem, transferencias) => {
      responder(worker, mensagem, transferencias);
    }),
    terminate: vi.fn(),
    onmessage: null,
    onerror: null,
  };
  return worker;
}

describe('cliente do Worker de MP3', () => {
  test('transfere PCM, encaminha comandos e recebe o arquivo final', async () => {
    const worker = criarWorker((alvo, mensagem) => {
      queueMicrotask(() => {
        const respostas = {
          iniciar: { tipo: 'pronto' },
          preparar: {
            tipo: 'preparado',
            pcm: new Float32Array([0.25, 0.5]).buffer,
            duracaoMs: 20,
          },
          adicionar: { tipo: 'adicionado', duracaoMs: 5 },
          silencio: { tipo: 'silencio', duracaoMs: 2 },
          finalizar: { tipo: 'arquivo', blob: new Blob(['mp3']), duracao: 1.5 },
        };
        alvo.onmessage({ data: { id: mensagem.id, ...respostas[mensagem.tipo] } });
      });
    });
    const client = new Mp3WorkerClient({ criarWorker: () => worker });

    await client.carregar(24000);
    const buffer = new Float32Array([9, 0.1, 0.2, 9]).subarray(1, 3);
    await expect(client.preparar(buffer, 48000, 24000)).resolves.toMatchObject({
      amostras: new Float32Array([0.25, 0.5]),
      duracaoMs: 20,
    });
    expect(worker.postMessage.mock.calls[1][0].pcm.byteLength).toBe(8);
    expect(worker.postMessage.mock.calls[1][1]).toHaveLength(1);
    await expect(client.adicionar(new Float32Array([0.1]))).resolves.toBe(5);
    await expect(client.silencio(300)).resolves.toBe(2);
    await expect(client.finalizar()).resolves.toMatchObject({
      blob: expect.any(Blob),
      duracao: 1.5,
    });

    client.destruir();
    expect(worker.terminate).toHaveBeenCalledOnce();
  });

  test('propaga erros do Worker para todos os pedidos pendentes', async () => {
    const worker = criarWorker();
    const client = new Mp3WorkerClient({ criarWorker: () => worker });
    const primeiro = client.solicitar('um');
    const segundo = client.solicitar('dois');
    const expectativas = [
      expect(primeiro).rejects.toThrow('Falha ao preparar o MP3.'),
      expect(segundo).rejects.toThrow('Falha ao preparar o MP3.'),
    ];

    worker.onerror({});

    await Promise.all(expectativas);
    expect(client.pendentes.size).toBe(0);
  });

  test('ignora respostas sem pedido e propaga erros do protocolo', async () => {
    const worker = criarWorker((alvo, mensagem) => {
      queueMicrotask(() => {
        alvo.onmessage({ data: { id: 999, tipo: 'pronto' } });
        alvo.onmessage({
          data: { id: mensagem.id, tipo: 'erro', mensagem: 'PCM inválido.' },
        });
      });
    });
    const client = new Mp3WorkerClient({ criarWorker: () => worker });
    const pedido = client.solicitar('preparar');

    await expect(pedido).rejects.toThrow('PCM inválido.');
    expect(client.pendentes.size).toBe(0);
  });

  test('rejeita imediatamente e encerra o Worker ao cancelar', async () => {
    const controle = new AbortController();
    const worker = criarWorker();
    const client = new Mp3WorkerClient({
      signal: controle.signal,
      criarWorker: () => worker,
    });
    const pendente = client.solicitar('demorado');
    controle.abort();

    await expect(pendente).rejects.toMatchObject({ name: 'AbortError' });
    await expect(client.solicitar('depois')).rejects.toMatchObject({ name: 'AbortError' });
    expect(worker.terminate).toHaveBeenCalledOnce();

    const jaCancelado = new AbortController();
    jaCancelado.abort();
    expect(() => new Mp3WorkerClient({ signal: jaCancelado.signal })).toThrow(
      'Exportação cancelada.'
    );
  });
});
