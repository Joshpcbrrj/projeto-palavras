import { describe, expect, test, vi } from 'vitest';
import { PlayWhileGenerating } from '../js/audio/export/preview.js';

function createContext() {
  const sources = [];
  const buffers = [];
  const context = {
    currentTime: 2,
    destination: {},
    state: 'running',
    createBuffer: vi.fn((channels, size, rate) => {
      const buffer = {
        duration: size / rate,
        copyToChannel: vi.fn(),
      };
      buffers.push({ channels, size, rate, buffer });
      return buffer;
    }),
    createBufferSource: vi.fn(() => {
      const source = {
        connect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
      };
      sources.push(source);
      return source;
    }),
    close: vi.fn(async () => {}),
  };
  return { contexto: context, sources, buffers };
}

describe('prévia de áudio durante exportação', () => {
  test('agenda os trechos em sequência e remove fontes concluídas', () => {
    const { contexto: context, sources, buffers } = createContext();
    const preview = new PlayWhileGenerating({
      AudioContextClass: vi.fn(function () {
        return context;
      }),
    });

    preview.adicionar(new Float32Array([0.1, 0.2]), 24000, 500);
    preview.adicionar([0.3, 0.4, 0.5], 24000, 0);

    expect(preview.available).toBe(true);
    expect(buffers).toHaveLength(2);
    expect(buffers[0].buffer.copyToChannel).toHaveBeenCalledWith(expect.any(Float32Array), 0);
    expect(sources[0].start).toHaveBeenCalledWith(2.05);
    expect(sources[1].start).toHaveBeenCalledWith(2.05 + 2 / 24000 + 0.5);
    sources[0].onended();
    expect(preview.sources.has(sources[0])).toBe(false);
    expect(preview.sources.has(sources[1])).toBe(true);
  });

  test('ignora amostras vazias e para fontes e contexto ativos', async () => {
    const { contexto: context, sources } = createContext();
    const preview = new PlayWhileGenerating({
      AudioContextClass: vi.fn(function () {
        return context;
      }),
    });

    preview.adicionar([], 24000);
    expect(context.createBuffer).not.toHaveBeenCalled();
    preview.adicionar(new Float32Array([0.1]), 24000);
    preview.parar();

    expect(sources[0].stop).toHaveBeenCalledOnce();
    expect(context.close).toHaveBeenCalledOnce();
    expect(preview.available).toBe(false);
  });

  test('funciona quando áudio não é suportado ou a fonte já terminou', async () => {
    const unavailable = new PlayWhileGenerating({ AudioContextClass: undefined });
    expect(unavailable.available).toBe(false);
    unavailable.adicionar(new Float32Array([1]), 24000);
    unavailable.parar();

    const { contexto: context, sources } = createContext();
    context.state = 'closed';
    const preview = new PlayWhileGenerating({
      AudioContextClass: vi.fn(function () {
        return context;
      }),
    });
    preview.adicionar(new Float32Array([1]), 24000);
    sources[0].stop.mockImplementation(() => {
      throw new Error('já finalizada');
    });
    preview.parar();

    expect(context.close).not.toHaveBeenCalled();
    expect(preview.sources.size).toBe(0);
  });
});
