// @vitest-environment node
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { Mp3Encoder } from '@breezystack/lamejs';
import {
  isDialogue,
  estimateDuration,
  planejarAudio,
  splitSpeaker,
} from '../js/audio/export/plan.js';
import {
  Mp3Builder,
  trimSilence,
  normalizeLoudness,
  toInt16,
  prepareSegment,
  resample,
  fadeEdges,
} from '../js/audio/export/mp3.js';
import { chooseDevice, KokoroEngine } from '../js/audio/export/engines.js';
import { addId3Metadata } from '../js/audio/export/id3.js';
import { startMp3Worker } from '../js/audio/export/mp3-worker-runtime.js';
import {
  _clearAudioCache,
  createEngine,
  generateMp3,
  mp3FileName,
} from '../js/audio/export/index.js';

let previousWorker;
const testWorkers = [];
beforeEach(() => {
  _clearAudioCache();
  testWorkers.length = 0;
  previousWorker = Object.getOwnPropertyDescriptor(globalThis, 'Worker');
  globalThis.Worker = class TestWorker {
    constructor() {
      const client = this;
      this.finished = false;
      testWorkers.push(this);
      this.scope = {
        onmessage: null,
        postMessage: (data) => {
          queueMicrotask(() => client.onmessage?.({ data }));
        },
      };
      startMp3Worker(this.scope, {
        getMp3Encoder: async () => Mp3Encoder,
        Mp3Builder,
        prepareSegment: prepareSegment,
      });
    }

    postMessage(data) {
      queueMicrotask(() => this.scope.onmessage?.({ data }));
    }

    terminate() {
      this.finished = true;
    }
  };
});

afterEach(() => {
  if (previousWorker) Object.defineProperty(globalThis, 'Worker', previousWorker);
  else delete globalThis.Worker;
});

describe('planejamento do áudio', () => {
  test('separa falante e fala', () => {
    expect(splitSpeaker('Anna: Hi, Ben!')).toEqual({ speaker: 'Anna', speech: 'Hi, Ben!' });
    expect(splitSpeaker('Just a sentence.')).toBeNull();
    expect(splitSpeaker(null)).toBeNull();
    expect(splitSpeaker('Note: this is not')).toEqual({ speaker: 'Note', speech: 'this is not' });
  });

  test('reconhece diálogos (2+ falantes na maioria das linhas)', () => {
    expect(isDialogue('Anna: Hi.\nBen: Hello.\nAnna: Bye.')).toBe(true);
    expect(isDialogue('Note: one line.\nA normal sentence.\nAnother one.')).toBe(false);
    expect(isDialogue('Time: 10:30. We met at noon.')).toBe(false);
  });

  test('palavras: repete cada uma e usa pausa menor entre as repetições', () => {
    const plan = planejarAudio(
      { tipo: 'palavras', itens: ['cat', 'dog'] },
      { repeticoes: 2, pauseMs: 1500 }
    );
    expect(plan).toEqual([
      { texto: 'cat', voice: 0, pauseAfterMs: 500 },
      { texto: 'cat', voice: 0, pauseAfterMs: 1500 },
      { texto: 'dog', voice: 0, pauseAfterMs: 500 },
      { texto: 'dog', voice: 0, pauseAfterMs: 1500 },
    ]);
  });

  test('numerar: fala o número de cada item, como na lista do PDF', () => {
    const plan = planejarAudio(
      { tipo: 'palavras', itens: ['cat', '  ', 'dog'] },
      { numbered: true, pauseMs: 900 }
    );
    // O número vai no mesmo trecho da 1ª leitura (uma chamada à voz a menos por item).
    expect(plan.map((s) => s.texto)).toEqual(['Number 1. cat', 'Number 2. dog']);
  });

  test('ordem aleatória agrupa repetições e mantém os números originais do PDF', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const plan = planejarAudio(
      { tipo: 'frases', itens: ['One.', 'Two.', 'Three.'] },
      { random: true, repeticoes: 2, numbered: true }
    );
    expect(plan.map((s) => s.texto)).toEqual([
      'Number 2. Two.',
      'Two.',
      'Number 3. Three.',
      'Three.',
      'Number 1. One.',
      'One.',
    ]);
  });

  test('diálogo: uma voz por pessoa e sem ler o nome', () => {
    const plan = planejarAudio({
      tipo: 'texto',
      texto: 'Anna: Hi!\nBen: Hello!\nAnna: How are you?',
    });
    expect(plan.map((s) => [s.texto, s.voice])).toEqual([
      ['Hi!', 0],
      ['Hello!', 1],
      ['How are you?', 0],
    ]);
  });

  test('texto: agrupa frases do mesmo parágrafo; pausa maior entre parágrafos e após títulos', () => {
    const plan = planejarAudio({
      tipo: 'texto',
      texto: 'History\n\nFirst sentence. Second one.\n\nNew paragraph.',
    });
    expect(plan.map((s) => [s.texto, s.pauseAfterMs])).toEqual([
      ['History', 900],
      ['First sentence. Second one.', 750],
      ['New paragraph.', 300],
    ]);
    expect(estimateDuration(plan)).toBeGreaterThan(2);
  });

  test('diálogos ignoram linhas sem falante e shadowing alonga pausa entre frases', () => {
    const dialog = planejarAudio({
      tipo: 'texto',
      texto: 'Anna: Hi.\n(door closes)\nBen: Hello.',
    });
    expect(dialog.map((passage) => passage.texto)).toEqual(['Hi.', 'Hello.']);

    const shadowing = planejarAudio(
      { tipo: 'texto', texto: 'Listen carefully. Repeat this.' },
      { shadowingPause: true, pauseMs: 1200 }
    );
    expect(shadowing[0].pauseAfterMs).toBe(1200);
  });
});

describe('MP3', () => {
  test('conversões de amostras', () => {
    expect(Array.from(toInt16(new Float32Array([0, 1, -1, 2])))).toEqual([0, 32767, -32768, 32767]);
    expect(resample(new Float32Array(48000), 48000, 24000)).toHaveLength(24000);
    expect(trimSilence(new Float32Array([0, 0, 0.5, 0.5, 0, 0]), 0.1).length).toBeLessThanOrEqual(
      6
    );
  });

  test('normalizar deixa PCM vazio intacto e limita picos altos', () => {
    const empty = new Float32Array();
    expect(normalizeLoudness(empty)).toBe(empty);

    const limited = normalizeLoudness(new Float32Array(24000).fill(0.9), {
      targetDb: 0,
      maxGainDb: 20,
      ceiling: 0.89,
    });
    expect(Math.max(...limited)).toBeLessThan(0.89);
  });

  test('gera um arquivo MP3 válido com áudio e silêncio', async () => {
    const mp3 = new Mp3Builder(Mp3Encoder, { rate: 24000 });
    const tone = new Float32Array(24000).map(
      (_, i) => Math.sin((2 * Math.PI * 440 * i) / 24000) * 0.3
    );
    mp3.adicionar(tone);
    mp3.silencio(500);
    const blob = mp3.finalizar();
    const bytes = new Uint8Array(await blob.arrayBuffer());
    expect(blob.type).toBe('audio/mpeg');
    expect(mp3.durationSeconds).toBeCloseTo(1.5, 2);
    expect(bytes.length).toBeGreaterThan(5000);
    // Todo quadro MP3 começa com 11 bits de sincronização (0xFFE).
    expect(bytes[0]).toBe(0xff);
    expect(bytes[1] & 0xe0).toBe(0xe0);
  });

  test('gera e encerra o Worker e informa tempos locais por etapa', async () => {
    const engine = {
      carregar: vi.fn(async () => {}),
      synthesize: vi.fn(async () => ({ pcm: new Float32Array(2400).fill(0.1), rate: 24000 })),
    };
    const result = await generateMp3(
      { tipo: 'palavras', titulo: 'Local', itens: ['word'] },
      { motor: engine, vozes: ['af_heart'], pauseMs: 0 }
    );

    expect(result.pauses).toEqual(
      expect.objectContaining({
        modelState: 'frio',
        modelLoadMs: expect.any(Number),
        synthesisMs: expect.any(Number),
        postProcessingMs: expect.any(Number),
        encodingMs: expect.any(Number),
        totalMs: expect.any(Number),
      })
    );
    expect(testWorkers).toHaveLength(1);
    expect(testWorkers[0].finished).toBe(true);
  });

  test('usa Date.now quando performance.now não está disponível', async () => {
    vi.stubGlobal('performance', undefined);
    try {
      const result = await generateMp3(
        { tipo: 'palavras', itens: ['clock'] },
        {
          motor: {
            carregar: async () => {},
            synthesize: async () => ({ pcm: new Float32Array(2400).fill(0.1), rate: 24000 }),
          },
          vozes: ['af_heart'],
          pauseMs: 0,
        }
      );

      expect(result.pauses.totalMs).toEqual(expect.any(Number));
    } finally {
      vi.unstubAllGlobals();
    }
  });

  test('marca modelo carregado e reutiliza a voz principal se faltar a voz secundária', async () => {
    const engine = {
      loaded: Promise.resolve(),
      carregar: async () => {},
      synthesize: vi.fn(async () => ({ pcm: new Float32Array(2400).fill(0.1), rate: 24000 })),
    };
    const result = await generateMp3(
      { tipo: 'texto', texto: 'Anna: Hi.\nBen: Hello.' },
      { motor: engine, vozes: ['af_heart', ''], pauseMs: 0 }
    );

    expect(engine.synthesize.mock.calls.map(([, options]) => options.voice)).toEqual([
      'af_heart',
      'af_heart',
    ]);
    expect(result.pauses.modelState).toBe('quente');
  });

  test('avisa quando cada trecho fica pronto e respeita cancelamento entre trechos', async () => {
    const control = new AbortController();
    const engine = {
      carregar: vi.fn(async () => {}),
      synthesize: vi.fn(async () => ({ pcm: new Float32Array(2400).fill(0.1), rate: 24000 })),
    };
    const onPassage = vi.fn(() => control.abort());

    await expect(
      generateMp3(
        { tipo: 'palavras', itens: ['one', 'two'] },
        { motor: engine, vozes: ['af_heart'], pauseMs: 0, signal: control.signal, onPassage }
      )
    ).rejects.toMatchObject({ name: 'AbortError' });

    expect(onPassage).toHaveBeenCalledOnce();
    expect(engine.synthesize).toHaveBeenCalledOnce();
    expect(testWorkers[0].finished).toBe(true);
  });

  test('cancelar durante a síntese rejeita a exportação e encerra o Worker de codificação', async () => {
    const control = new AbortController();
    const engine = {
      carregar: vi.fn(async () => {}),
      synthesize: vi.fn(
        (_text, { signal }) =>
          new Promise((_, reject) => {
            signal.addEventListener(
              'abort',
              () => reject(new DOMException('Exportação cancelada.', 'AbortError')),
              { once: true }
            );
          })
      ),
    };
    const result = generateMp3(
      { tipo: 'palavras', itens: ['word'] },
      { motor: engine, vozes: ['af_heart'], signal: control.signal }
    );
    await vi.waitFor(() => expect(engine.synthesize).toHaveBeenCalledOnce());
    control.abort();

    await expect(result).rejects.toMatchObject({ name: 'AbortError' });
    expect(testWorkers[0].finished).toBe(true);
  });

  test('adiciona tags ID3 com título, idioma e data de revisão ao MP3', async () => {
    const blob = addId3Metadata(
      new Blob(['audio']),
      {
        tipo: 'frases',
        titulo: 'Revisão — viagem',
        idioma: 'en-US',
        revisao: { revisarEm: '2026-12-04' },
      },
      new Date(2026, 11, 1)
    );
    const bytes = new Uint8Array(await blob.arrayBuffer());
    const containsUtf16 = (text) => {
      const expected = new Uint8Array(2 + text.length * 2);
      expected.set([0xff, 0xfe]);
      for (let i = 0; i < text.length; i++) {
        expected[2 + i * 2] = text.charCodeAt(i) & 0xff;
        expected[3 + i * 2] = text.charCodeAt(i) >> 8;
      }
      return Array.from({ length: bytes.length - expected.length + 1 }, (_, start) =>
        expected.every((byte, index) => bytes[start + index] === byte)
      ).some(Boolean);
    };

    expect(String.fromCharCode(...bytes.slice(0, 3))).toBe('ID3');
    expect(bytes[3]).toBe(3);
    expect(blob.type).toBe('audio/mpeg');
    expect(containsUtf16('Revisão — viagem')).toBe(true);
    expect(containsUtf16('Idioma: en-US · Revisar em: 2026-12-04')).toBe(true);
  });

  test('generateMp3 sintetiza cada trecho, reaproveita repetições e informa o progresso', async () => {
    const engine = {
      carregar: vi.fn(async (onProgress) => onProgress?.(1)),
      synthesize: vi.fn(async () => ({ pcm: new Float32Array(4800).fill(0.2), rate: 24000 })),
    };
    const progress = [];
    const r = await generateMp3(
      { tipo: 'palavras', titulo: 'Lição 1', itens: ['cat', 'dog'] },
      {
        motor: engine,
        vozes: ['af_heart'],
        repeticoes: 3,
        pauseMs: 900,
        onProgress: (p) => progress.push(p.phase),
      }
    );
    expect(engine.synthesize).toHaveBeenCalledTimes(2); // 6 trechos, 2 textos diferentes
    expect(r.passages).toBe(6);
    expect(r.nome).toMatch(/^palavras_licao-1_.*\.mp3$/);
    expect(r.duration).toBeGreaterThan(5);
    expect(progress).toContain('gerando');
    expect(progress.at(-1)).toBe('finalizando');
  });

  test('generateMp3 aplica a ordem aleatória sem perder os números de referência', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const engine = {
      carregar: async () => {},
      synthesize: vi.fn(async () => ({ pcm: new Float32Array(2400).fill(0.1), rate: 24000 })),
    };
    const result = await generateMp3(
      {
        tipo: 'palavras',
        titulo: 'Vocabulário',
        idioma: 'en-US',
        itens: ['cat', 'dog'],
        revisao: { revisarEm: '2026-12-04' },
      },
      { motor: engine, vozes: ['af_heart'], numbered: true, random: true }
    );
    const bytes = new Uint8Array(await result.blob.arrayBuffer());

    expect(engine.synthesize.mock.calls.map(([text]) => text)).toEqual([
      'Number 2. dog',
      'Number 1. cat',
    ]);
    expect(String.fromCharCode(...bytes.slice(0, 3))).toBe('ID3');
    expect(result.blob.type).toBe('audio/mpeg');
  });

  test('nivelar aproxima o volume das partes fortes e fracas, sem amplificar silêncio', () => {
    const rate = 24000;
    const tone = (amp) =>
      Float32Array.from({ length: rate }, (_, i) => Math.sin((2 * Math.PI * 220 * i) / rate) * amp);
    const rmsDb = (a) => 10 * Math.log10(a.reduce((s, v) => s + v * v, 0) / a.length);
    // Começo forte, fim fraco e silêncio: como uma frase longa do Kokoro.
    const input = new Float32Array(rate * 3);
    input.set(tone(0.5), 0);
    input.set(tone(0.03), rate);
    const middle = (a, s) => a.subarray(rate * (s + 0.3), rate * (s + 0.7));
    const before = rmsDb(middle(input, 0)) - rmsDb(middle(input, 1));
    const output = normalizeLoudness(input, { rate });
    const after = rmsDb(middle(output, 0)) - rmsDb(middle(output, 1));
    expect(after).toBeLessThan(before - 12);
    expect(Math.max(...output.map(Math.abs))).toBeLessThanOrEqual(0.89);
    expect(Math.max(...output.subarray(rate * 2.3).map(Math.abs))).toBe(0);
  });

  test('bordas suaves começam e terminam em zero', () => {
    const a = fadeEdges(new Float32Array(2400).fill(0.5));
    expect(a[0]).toBe(0);
    expect(Math.abs(a.at(-1))).toBeLessThan(0.01);
    expect(a[1200]).toBe(0.5);
  });

  test('gerar de novo na mesma sessão reaproveita o áudio já sintetizado', async () => {
    const engine = {
      carregar: async () => {},
      synthesize: vi.fn(async () => ({ pcm: new Float32Array(2400).fill(0.1), rate: 24000 })),
    };
    const content = { tipo: 'palavras', itens: ['cat', 'dog'] };
    await generateMp3(content, { motor: engine, vozes: ['af_heart'], pauseMs: 900 });
    await generateMp3(content, { motor: engine, vozes: ['af_heart'], pauseMs: 2500 });
    expect(engine.synthesize).toHaveBeenCalledTimes(2);
    await generateMp3(content, { motor: engine, vozes: ['af_heart'], velocidade: 0.8 });
    expect(engine.synthesize).toHaveBeenCalledTimes(4); // outra velocidade, outro áudio
  });

  test('diálogo usa a segunda voz para a segunda pessoa', async () => {
    const engine = {
      carregar: async () => {},
      synthesize: vi.fn(async () => ({ pcm: new Float32Array(100), rate: 24000 })),
    };
    await generateMp3(
      { tipo: 'texto', texto: 'Anna: Hi.\nBen: Hello.' },
      { motor: engine, vozes: ['af_heart', 'am_michael'] }
    );
    expect(engine.synthesize.mock.calls.map((c) => c[1].voice)).toEqual(['af_heart', 'am_michael']);
  });

  test('pode ser cancelado e recusa conteúdo vazio', async () => {
    const engine = {
      carregar: async () => {},
      synthesize: async () => ({ pcm: new Float32Array(10), rate: 24000 }),
    };
    const control = new AbortController();
    control.abort();
    await expect(
      generateMp3(
        { tipo: 'palavras', itens: ['a'] },
        { motor: engine, vozes: ['v'], signal: control.signal }
      )
    ).rejects.toThrow('cancelada');
    await expect(
      generateMp3({ tipo: 'palavras', itens: [] }, { motor: engine, vozes: ['v'] })
    ).rejects.toThrow('conteúdo');
  });

  test('o nome do MP3 identifica o tipo, o título e a data', () => {
    const data = new Date(2026, 9, 18, 9, 5);
    expect(mp3FileName({ tipo: 'texto', titulo: 'Diálogo: Restaurante' }, data)).toBe(
      'texto_dialogo-restaurante_2026-10-18_09h05.mp3'
    );
    expect(mp3FileName({ tipo: 'frases', titulo: 'Lição 1' }, data)).toBe(
      'frases_licao-1_2026-10-18_09h05.mp3'
    );
    expect(mp3FileName({ tipo: 'palavras', titulo: 'Lição 1' }, data)).toBe(
      'palavras_licao-1_2026-10-18_09h05.mp3'
    );
    expect(mp3FileName({}, data)).toBe('audio_audio_2026-10-18_09h05.mp3');
  });
});

describe('motores de voz', () => {
  test('escolhe WebGPU quando disponível e usa WASM como fallback', async () => {
    await expect(chooseDevice()).resolves.toBe('wasm');
    await expect(chooseDevice({ requestAdapter: async () => ({}) })).resolves.toBe('webgpu');
    await expect(chooseDevice({ requestAdapter: async () => null })).resolves.toBe('wasm');
    await expect(
      chooseDevice({
        requestAdapter: async () => {
          throw new Error('WebGPU indisponível');
        },
      })
    ).resolves.toBe('wasm');
  });

  test('recusa síntese já cancelada sem enviar mensagem ao Worker', async () => {
    const worker = { postMessage: vi.fn(), terminate: vi.fn() };
    const engine = new KokoroEngine({ createWorker: () => worker });
    const control = new AbortController();
    control.abort();

    await expect(engine.synthesize('Hello', { signal: control.signal })).rejects.toMatchObject({
      name: 'AbortError',
    });
    expect(worker.postMessage).not.toHaveBeenCalled();
  });

  test('cancelar uma espera compartilhada rejeita o carregamento e encerra o Worker', async () => {
    const worker = { postMessage: vi.fn(), terminate: vi.fn() };
    const engine = new KokoroEngine({ createWorker: () => worker });
    const loading = engine.carregar();
    await vi.waitFor(() => expect(worker.postMessage).toHaveBeenCalledOnce());
    const control = new AbortController();
    const sharedWait = engine.carregar(undefined, control.signal);
    control.abort();

    await expect(sharedWait).rejects.toMatchObject({ name: 'AbortError' });
    await expect(loading).rejects.toMatchObject({ name: 'AbortError' });
    expect(worker.terminate).toHaveBeenCalledOnce();
  });

  test('descarta o motor compartilhado depois de destruído', () => {
    const first = createEngine();
    expect(createEngine()).toBe(first);
    first.destroy();
    expect(createEngine()).not.toBe(first);
  });

  test('Kokoro: conversa com o worker, informa o download e repassa erros', async () => {
    class FakeWorker {
      postMessage(msg) {
        setTimeout(() => {
          if (msg.tipo === 'carregar') {
            this.onmessage({
              data: { tipo: 'progresso', arquivo: 'model.onnx', loaded: 50, total: 100 },
            });
            this.onmessage({
              data: { tipo: 'progresso', arquivo: 'empty', loaded: 0, total: 0 },
            });
            this.onmessage({ data: { tipo: 'audio', id: -1 } });
            this.onmessage({ data: { tipo: 'pronto', id: msg.id } });
          } else if (msg.texto === 'falha') {
            this.onmessage({ data: { tipo: 'erro', id: msg.id, message: 'boom' } });
          } else {
            this.onmessage({
              data: { tipo: 'audio', id: msg.id, pcm: new Float32Array([0.1]), rate: 24000 },
            });
          }
        }, 0);
      }
      terminate() {}
    }
    const engine = new KokoroEngine({ createWorker: () => new FakeWorker() });
    const progress = [];
    await engine.carregar((p) => progress.push(p));
    expect(progress).toEqual([0.5, 0.5]);
    const r = await engine.synthesize('Hello', { voice: 'af_heart' });
    expect(r.rate).toBe(24000);
    await expect(engine.synthesize('falha', { voice: 'af_heart' })).rejects.toThrow('boom');
    engine.destroy();
  });

  test('compartilha o carregamento e rejeita a promessa se o worker falhar', async () => {
    const worker = {
      postMessage: vi.fn(),
      terminate: vi.fn(),
    };
    const createWorker = vi.fn(() => worker);
    const engine = new KokoroEngine({ createWorker });
    const loading = engine.carregar();

    expect(engine.carregar()).toBe(loading);
    await vi.waitFor(() => expect(worker.postMessage).toHaveBeenCalledOnce());
    worker.onerror({ message: 'worker indisponível' });

    await expect(loading).rejects.toThrow('worker indisponível');
    expect(createWorker).toHaveBeenCalledOnce();
    expect(worker.terminate).toHaveBeenCalledOnce();
    expect(engine.pending.size).toBe(0);
  });

  test('mantém o backend solicitado e identifica falha de carregamento WebGPU', async () => {
    const worker = {
      postMessage: vi.fn((message) => {
        queueMicrotask(() =>
          worker.onmessage({
            data: { tipo: 'erro', id: message.id, message: 'inicialização falhou' },
          })
        );
      }),
      terminate: vi.fn(),
    };
    const engine = new KokoroEngine({ createWorker: () => worker, device: 'webgpu' });

    await expect(engine.carregar()).rejects.toThrow('inicialização falhou');
    expect(worker.postMessage).toHaveBeenCalledWith(
      expect.objectContaining({ tipo: 'carregar', device: 'webgpu' })
    );
    expect(engine.webgpuLoadFailure).toBe(true);
    expect(worker.terminate).toHaveBeenCalledOnce();
  });

  test('abortar síntese termina o Worker de voz sem esperar a geração', async () => {
    class WorkerWithPendingSynthesis {
      postMessage(message) {
        this.message = message;
        if (message.tipo === 'carregar') {
          queueMicrotask(() => this.onmessage({ data: { tipo: 'pronto', id: message.id } }));
        }
      }

      terminate = vi.fn();
    }
    const worker = new WorkerWithPendingSynthesis();
    const engine = new KokoroEngine({ createWorker: () => worker });
    await engine.carregar();
    const control = new AbortController();
    const synthesis = engine.synthesize('texto demorado', {
      voice: 'af_heart',
      signal: control.signal,
    });
    control.abort();

    await expect(synthesis).rejects.toMatchObject({ name: 'AbortError' });
    expect(worker.terminate).toHaveBeenCalledOnce();
    expect(engine.destroyed).toBe(true);
  });

  test('cria o worker padrão e rejeita com uma mensagem genérica quando ele falha', async () => {
    class FakeWorker {
      postMessage(message) {
        queueMicrotask(() => this.onmessage({ data: { tipo: 'pronto', id: message.id } }));
      }

      terminate() {}
    }
    vi.stubGlobal('Worker', FakeWorker);
    try {
      const engine = new KokoroEngine();
      await engine.carregar();
      expect(engine.device).toBe('wasm');
      engine.destroy();

      const worker = { postMessage: vi.fn(), terminate: vi.fn() };
      const failingEngine = new KokoroEngine({ createWorker: () => worker });
      const loading = failingEngine.carregar();
      await vi.waitFor(() => expect(worker.postMessage).toHaveBeenCalledOnce());
      worker.onerror({});
      await expect(loading).rejects.toThrow('Falha no motor de voz Kokoro.');
    } finally {
      vi.unstubAllGlobals();
    }
  });

  test('aborta imediatamente o carregamento compartilhado com sinal já cancelado', async () => {
    const worker = { postMessage: vi.fn(), terminate: vi.fn() };
    const engine = new KokoroEngine({ createWorker: () => worker });
    const loading = engine.carregar();
    await vi.waitFor(() => expect(worker.postMessage).toHaveBeenCalledOnce());
    const control = new AbortController();
    control.abort();

    await expect(engine.carregar(undefined, control.signal)).rejects.toMatchObject({
      name: 'AbortError',
    });
    await expect(loading).rejects.toMatchObject({ name: 'AbortError' });
    expect(worker.terminate).toHaveBeenCalledOnce();
  });

  test('aceita progresso sem callback e reutiliza um modelo já carregado', async () => {
    const worker = {
      postMessage(message) {
        queueMicrotask(() => {
          this.onmessage({
            data: { tipo: 'progresso', id: message.id, arquivo: 'model', loaded: 1, total: 1 },
          });
          this.onmessage({ data: { tipo: 'pronto', id: message.id } });
        });
      },
      terminate: vi.fn(),
    };
    const engine = new KokoroEngine({ createWorker: () => worker });
    const loading = engine.carregar();
    await loading;
    expect(engine.carregar()).toBe(loading);
    const control = new AbortController();
    expect(engine.carregar(undefined, control.signal)).toBe(loading);
  });

  test('rejeita quando o Worker não aceita a mensagem de carregamento', async () => {
    const worker = {
      postMessage: () => {
        throw new Error('Worker indisponível');
      },
      terminate: vi.fn(),
    };
    const engine = new KokoroEngine({ createWorker: () => worker });

    await expect(engine.carregar()).rejects.toThrow('Worker indisponível');
    expect(worker.terminate).toHaveBeenCalledOnce();
  });
});
