// @vitest-environment node
import { beforeEach, describe, expect, test, vi } from 'vitest';

const preparedSamples = vi.hoisted(() => ({ sizes: [] }));

vi.mock('../js/audio/export/mp3-worker-client.js', () => ({
  Mp3WorkerClient: class {
    async carregar() {}
    async preparar() {
      return { samples: { length: preparedSamples.sizes.shift() }, durationMs: 0 };
    }
    async adicionar() {
      return 0;
    }
    async silencio() {
      return 0;
    }
    async finalizar() {
      return { blob: new Blob(['audio']), duration: 1 };
    }
    destroy() {}
  },
}));

import { _clearAudioCache, generateMp3 } from '../js/audio/export/index.js';

describe('limite do cache de áudio', () => {
  beforeEach(() => {
    _clearAudioCache();
    preparedSamples.sizes = [];
  });

  const engine = () => ({
    carregar: vi.fn(async () => {}),
    synthesize: vi.fn(async () => ({ pcm: new Float32Array(1), rate: 24000 })),
  });

  test('não armazena em cache mais de 40 MB, exceto o trecho atual', async () => {
    preparedSamples.sizes = [6_000_001, 6_000_001];
    const voice = engine();

    await generateMp3({ tipo: 'palavras', itens: ['one', 'two'] }, { motor: voice, vozes: ['v'] });
    await generateMp3({ tipo: 'palavras', itens: ['one'] }, { motor: voice, vozes: ['v'] });

    expect(voice.synthesize).toHaveBeenCalledTimes(3);
  });

  test('não armazena em cache um trecho individual maior que o limite', async () => {
    preparedSamples.sizes = [10_000_001, 10_000_001];
    const voice = engine();
    const content = { tipo: 'palavras', itens: ['long'] };

    await generateMp3(content, { motor: voice, vozes: ['v'] });
    await generateMp3(content, { motor: voice, vozes: ['v'] });

    expect(voice.synthesize).toHaveBeenCalledTimes(2);
  });
});
