// @vitest-environment node
import { beforeEach, describe, expect, test, vi } from 'vitest';

const amostrasPreparadas = vi.hoisted(() => ({ tamanhos: [] }));

vi.mock('../js/audio/export/mp3-worker-client.js', () => ({
  Mp3WorkerClient: class {
    async carregar() {}
    async preparar() {
      return { amostras: { length: amostrasPreparadas.tamanhos.shift() }, duracaoMs: 0 };
    }
    async adicionar() {
      return 0;
    }
    async silencio() {
      return 0;
    }
    async finalizar() {
      return { blob: new Blob(['audio']), duracao: 1 };
    }
    destruir() {}
  },
}));

import { _clearAudioCache, generateMp3 } from '../js/audio/export/index.js';

describe('limite do cache de áudio', () => {
  beforeEach(() => {
    _clearAudioCache();
    amostrasPreparadas.tamanhos = [];
  });

  const motor = () => ({
    carregar: vi.fn(async () => {}),
    sintetizar: vi.fn(async () => ({ pcm: new Float32Array(1), taxa: 24000 })),
  });

  test('não armazena em cache mais de 40 MB, exceto o trecho atual', async () => {
    amostrasPreparadas.tamanhos = [6_000_001, 6_000_001];
    const voz = motor();

    await generateMp3({ tipo: 'palavras', itens: ['one', 'two'] }, { motor: voz, vozes: ['v'] });
    await generateMp3({ tipo: 'palavras', itens: ['one'] }, { motor: voz, vozes: ['v'] });

    expect(voz.sintetizar).toHaveBeenCalledTimes(3);
  });

  test('não armazena em cache um trecho individual maior que o limite', async () => {
    amostrasPreparadas.tamanhos = [10_000_001, 10_000_001];
    const voz = motor();
    const conteudo = { tipo: 'palavras', itens: ['long'] };

    await generateMp3(conteudo, { motor: voz, vozes: ['v'] });
    await generateMp3(conteudo, { motor: voz, vozes: ['v'] });

    expect(voz.sintetizar).toHaveBeenCalledTimes(2);
  });
});
