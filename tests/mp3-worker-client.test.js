// @vitest-environment node
import { describe, expect, test, vi } from 'vitest';
import { Mp3WorkerClient } from '../js/audio/export/mp3-worker-client.js';

function createWorker(answer = () => {}) {
  const worker = {
    postMessage: vi.fn((message, transfers) => {
      answer(worker, message, transfers);
    }),
    terminate: vi.fn(),
    onmessage: null,
    onerror: null,
  };
  return worker;
}

describe('cliente do Worker de MP3', () => {
  test('transfere PCM, encaminha comandos e recebe o arquivo final', async () => {
    const worker = createWorker((target, message) => {
      queueMicrotask(() => {
        const answers = {
          iniciar: { tipo: 'pronto' },
          preparar: {
            tipo: 'preparado',
            pcm: new Float32Array([0.25, 0.5]).buffer,
            durationMs: 20,
          },
          adicionar: { tipo: 'adicionado', durationMs: 5 },
          silencio: { tipo: 'silencio', durationMs: 2 },
          finalizar: { tipo: 'arquivo', blob: new Blob(['mp3']), duration: 1.5 },
        };
        target.onmessage({ data: { id: message.id, ...answers[message.tipo] } });
      });
    });
    const client = new Mp3WorkerClient({ createWorker: () => worker });

    await client.carregar(24000);
    const buffer = new Float32Array([9, 0.1, 0.2, 9]).subarray(1, 3);
    await expect(client.preparar(buffer, 48000, 24000)).resolves.toMatchObject({
      samples: new Float32Array([0.25, 0.5]),
      durationMs: 20,
    });
    expect(worker.postMessage.mock.calls[1][0].pcm.byteLength).toBe(8);
    expect(worker.postMessage.mock.calls[1][1]).toHaveLength(1);
    await expect(client.adicionar(new Float32Array([0.1]))).resolves.toBe(5);
    await expect(client.silencio(300)).resolves.toBe(2);
    await expect(client.finalizar()).resolves.toMatchObject({
      blob: expect.any(Blob),
      duration: 1.5,
    });

    client.destroy();
    expect(worker.terminate).toHaveBeenCalledOnce();
  });

  test('propaga erros do Worker para todos os pedidos pendentes', async () => {
    const worker = createWorker();
    const client = new Mp3WorkerClient({ createWorker: () => worker });
    const first = client.request('um');
    const second = client.request('dois');
    const expectations = [
      expect(first).rejects.toThrow('Falha ao preparar o MP3.'),
      expect(second).rejects.toThrow('Falha ao preparar o MP3.'),
    ];

    worker.onerror({});

    await Promise.all(expectations);
    expect(client.pending.size).toBe(0);
  });

  test('ignora respostas sem pedido e propaga erros do protocolo', async () => {
    const worker = createWorker((target, message) => {
      queueMicrotask(() => {
        target.onmessage({ data: { id: 999, tipo: 'pronto' } });
        target.onmessage({
          data: { id: message.id, tipo: 'erro', message: 'PCM inválido.' },
        });
      });
    });
    const client = new Mp3WorkerClient({ createWorker: () => worker });
    const request = client.request('preparar');

    await expect(request).rejects.toThrow('PCM inválido.');
    expect(client.pending.size).toBe(0);
  });

  test('rejeita imediatamente e encerra o Worker ao cancelar', async () => {
    const control = new AbortController();
    const worker = createWorker();
    const client = new Mp3WorkerClient({
      signal: control.signal,
      createWorker: () => worker,
    });
    const pending = client.request('demorado');
    control.abort();

    await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
    await expect(client.request('depois')).rejects.toMatchObject({ name: 'AbortError' });
    expect(worker.terminate).toHaveBeenCalledOnce();

    const alreadyCanceled = new AbortController();
    alreadyCanceled.abort();
    expect(() => new Mp3WorkerClient({ signal: alreadyCanceled.signal })).toThrow(
      'Exportação cancelada.'
    );
  });
});
