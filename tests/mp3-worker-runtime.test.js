// @vitest-environment node
import { afterEach, describe, expect, test, vi } from 'vitest';
import { iniciarWorkerMp3 } from '../js/audio/export/mp3-worker-runtime.js';

afterEach(() => vi.unstubAllGlobals());

describe('protocolo do Worker de MP3', () => {
  test('usa o relógio alternativo e devolve erros de processamento', async () => {
    vi.stubGlobal('performance', undefined);
    const scope = { onmessage: null, postMessage: vi.fn() };
    iniciarWorkerMp3(scope, {
      obterEncoderMp3: vi.fn(),
      Mp3Builder: class {},
      prepararTrecho: () => {
        throw null;
      },
    });

    await scope.onmessage({
      data: { tipo: 'preparar', id: 1, pcm: new Float32Array([0.2]).buffer, taxa: 24000 },
    });
    expect(scope.postMessage).toHaveBeenCalledWith({
      tipo: 'erro',
      id: 1,
      mensagem: 'null',
    });

    await scope.onmessage({ data: { tipo: 'desconhecido', id: 2 } });
    expect(scope.postMessage).toHaveBeenCalledOnce();
  });

  test('devolve a mensagem de erro explícita do processamento', async () => {
    const scope = { onmessage: null, postMessage: vi.fn() };
    iniciarWorkerMp3(scope, {
      obterEncoderMp3: vi.fn(),
      Mp3Builder: class {},
      prepararTrecho: () => {
        throw new Error('taxa de amostragem inválida');
      },
    });

    await scope.onmessage({
      data: { tipo: 'preparar', id: 3, pcm: new Float32Array([0.2]).buffer, taxa: 24000 },
    });
    expect(scope.postMessage).toHaveBeenCalledWith({
      tipo: 'erro',
      id: 3,
      mensagem: 'taxa de amostragem inválida',
    });
  });

  test('instala o protocolo no escopo do Web Worker de MP3', async () => {
    const scope = { postMessage: vi.fn() };
    vi.stubGlobal('self', scope);

    await import('../js/audio/export/mp3-worker.js');

    expect(scope.onmessage).toEqual(expect.any(Function));
  });
});
