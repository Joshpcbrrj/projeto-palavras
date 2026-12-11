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

let workerAnterior;
const workersDeTeste = [];
beforeEach(() => {
  _clearAudioCache();
  workersDeTeste.length = 0;
  workerAnterior = Object.getOwnPropertyDescriptor(globalThis, 'Worker');
  globalThis.Worker = class WorkerDeTeste {
    constructor() {
      const cliente = this;
      this.terminado = false;
      workersDeTeste.push(this);
      this.scope = {
        onmessage: null,
        postMessage: (data) => {
          queueMicrotask(() => cliente.onmessage?.({ data }));
        },
      };
      startMp3Worker(this.scope, {
        obterEncoderMp3: async () => Mp3Encoder,
        Mp3Builder,
        prepararTrecho: prepareSegment,
      });
    }

    postMessage(data) {
      queueMicrotask(() => this.scope.onmessage?.({ data }));
    }

    terminate() {
      this.terminado = true;
    }
  };
});

afterEach(() => {
  if (workerAnterior) Object.defineProperty(globalThis, 'Worker', workerAnterior);
  else delete globalThis.Worker;
});

describe('planejamento do áudio', () => {
  test('separa falante e fala', () => {
    expect(splitSpeaker('Anna: Hi, Ben!')).toEqual({ falante: 'Anna', fala: 'Hi, Ben!' });
    expect(splitSpeaker('Just a sentence.')).toBeNull();
    expect(splitSpeaker(null)).toBeNull();
    expect(splitSpeaker('Note: this is not')).toEqual({ falante: 'Note', fala: 'this is not' });
  });

  test('reconhece diálogos (2+ falantes na maioria das linhas)', () => {
    expect(isDialogue('Anna: Hi.\nBen: Hello.\nAnna: Bye.')).toBe(true);
    expect(isDialogue('Note: one line.\nA normal sentence.\nAnother one.')).toBe(false);
    expect(isDialogue('Time: 10:30. We met at noon.')).toBe(false);
  });

  test('palavras: repete cada uma e usa pausa menor entre as repetições', () => {
    const plano = planejarAudio(
      { tipo: 'palavras', itens: ['cat', 'dog'] },
      { repeticoes: 2, pausaMs: 1500 }
    );
    expect(plano).toEqual([
      { texto: 'cat', voz: 0, pausaDepoisMs: 500 },
      { texto: 'cat', voz: 0, pausaDepoisMs: 1500 },
      { texto: 'dog', voz: 0, pausaDepoisMs: 500 },
      { texto: 'dog', voz: 0, pausaDepoisMs: 1500 },
    ]);
  });

  test('numerar: fala o número de cada item, como na lista do PDF', () => {
    const plano = planejarAudio(
      { tipo: 'palavras', itens: ['cat', '  ', 'dog'] },
      { numerar: true, pausaMs: 900 }
    );
    // O número vai no mesmo trecho da 1ª leitura (uma chamada à voz a menos por item).
    expect(plano.map((s) => s.texto)).toEqual(['Number 1. cat', 'Number 2. dog']);
  });

  test('ordem aleatória agrupa repetições e mantém os números originais do PDF', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const plano = planejarAudio(
      { tipo: 'frases', itens: ['One.', 'Two.', 'Three.'] },
      { aleatorio: true, repeticoes: 2, numerar: true }
    );
    expect(plano.map((s) => s.texto)).toEqual([
      'Number 2. Two.',
      'Two.',
      'Number 3. Three.',
      'Three.',
      'Number 1. One.',
      'One.',
    ]);
  });

  test('diálogo: uma voz por pessoa e sem ler o nome', () => {
    const plano = planejarAudio({
      tipo: 'texto',
      texto: 'Anna: Hi!\nBen: Hello!\nAnna: How are you?',
    });
    expect(plano.map((s) => [s.texto, s.voz])).toEqual([
      ['Hi!', 0],
      ['Hello!', 1],
      ['How are you?', 0],
    ]);
  });

  test('texto: agrupa frases do mesmo parágrafo; pausa maior entre parágrafos e após títulos', () => {
    const plano = planejarAudio({
      tipo: 'texto',
      texto: 'History\n\nFirst sentence. Second one.\n\nNew paragraph.',
    });
    expect(plano.map((s) => [s.texto, s.pausaDepoisMs])).toEqual([
      ['History', 900],
      ['First sentence. Second one.', 750],
      ['New paragraph.', 300],
    ]);
    expect(estimateDuration(plano)).toBeGreaterThan(2);
  });

  test('diálogos ignoram linhas sem falante e shadowing alonga pausa entre frases', () => {
    const dialogo = planejarAudio({
      tipo: 'texto',
      texto: 'Anna: Hi.\n(door closes)\nBen: Hello.',
    });
    expect(dialogo.map((trecho) => trecho.texto)).toEqual(['Hi.', 'Hello.']);

    const shadowing = planejarAudio(
      { tipo: 'texto', texto: 'Listen carefully. Repeat this.' },
      { pausaShadowing: true, pausaMs: 1200 }
    );
    expect(shadowing[0].pausaDepoisMs).toBe(1200);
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
    const vazio = new Float32Array();
    expect(normalizeLoudness(vazio)).toBe(vazio);

    const limitado = normalizeLoudness(new Float32Array(24000).fill(0.9), {
      alvoDb: 0,
      maxGanhoDb: 20,
      teto: 0.89,
    });
    expect(Math.max(...limitado)).toBeLessThan(0.89);
  });

  test('gera um arquivo MP3 válido com áudio e silêncio', async () => {
    const mp3 = new Mp3Builder(Mp3Encoder, { taxa: 24000 });
    const tom = new Float32Array(24000).map(
      (_, i) => Math.sin((2 * Math.PI * 440 * i) / 24000) * 0.3
    );
    mp3.adicionar(tom);
    mp3.silencio(500);
    const blob = mp3.finalizar();
    const bytes = new Uint8Array(await blob.arrayBuffer());
    expect(blob.type).toBe('audio/mpeg');
    expect(mp3.duracaoSegundos).toBeCloseTo(1.5, 2);
    expect(bytes.length).toBeGreaterThan(5000);
    // Todo quadro MP3 começa com 11 bits de sincronização (0xFFE).
    expect(bytes[0]).toBe(0xff);
    expect(bytes[1] & 0xe0).toBe(0xe0);
  });

  test('gera e encerra o Worker e informa tempos locais por etapa', async () => {
    const motor = {
      carregar: vi.fn(async () => {}),
      sintetizar: vi.fn(async () => ({ pcm: new Float32Array(2400).fill(0.1), taxa: 24000 })),
    };
    const resultado = await generateMp3(
      { tipo: 'palavras', titulo: 'Local', itens: ['word'] },
      { motor, vozes: ['af_heart'], pausaMs: 0 }
    );

    expect(resultado.tempos).toEqual(
      expect.objectContaining({
        estadoModelo: 'frio',
        carregamentoModeloMs: expect.any(Number),
        sinteseMs: expect.any(Number),
        posProcessamentoMs: expect.any(Number),
        codificacaoMs: expect.any(Number),
        totalMs: expect.any(Number),
      })
    );
    expect(workersDeTeste).toHaveLength(1);
    expect(workersDeTeste[0].terminado).toBe(true);
  });

  test('usa Date.now quando performance.now não está disponível', async () => {
    vi.stubGlobal('performance', undefined);
    try {
      const resultado = await generateMp3(
        { tipo: 'palavras', itens: ['clock'] },
        {
          motor: {
            carregar: async () => {},
            sintetizar: async () => ({ pcm: new Float32Array(2400).fill(0.1), taxa: 24000 }),
          },
          vozes: ['af_heart'],
          pausaMs: 0,
        }
      );

      expect(resultado.tempos.totalMs).toEqual(expect.any(Number));
    } finally {
      vi.unstubAllGlobals();
    }
  });

  test('marca modelo carregado e reutiliza a voz principal se faltar a voz secundária', async () => {
    const motor = {
      carregado: Promise.resolve(),
      carregar: async () => {},
      sintetizar: vi.fn(async () => ({ pcm: new Float32Array(2400).fill(0.1), taxa: 24000 })),
    };
    const resultado = await generateMp3(
      { tipo: 'texto', texto: 'Anna: Hi.\nBen: Hello.' },
      { motor, vozes: ['af_heart', ''], pausaMs: 0 }
    );

    expect(motor.sintetizar.mock.calls.map(([, opcoes]) => opcoes.voz)).toEqual([
      'af_heart',
      'af_heart',
    ]);
    expect(resultado.tempos.estadoModelo).toBe('quente');
  });

  test('avisa quando cada trecho fica pronto e respeita cancelamento entre trechos', async () => {
    const controle = new AbortController();
    const motor = {
      carregar: vi.fn(async () => {}),
      sintetizar: vi.fn(async () => ({ pcm: new Float32Array(2400).fill(0.1), taxa: 24000 })),
    };
    const aoTrecho = vi.fn(() => controle.abort());

    await expect(
      generateMp3(
        { tipo: 'palavras', itens: ['one', 'two'] },
        { motor, vozes: ['af_heart'], pausaMs: 0, signal: controle.signal, aoTrecho }
      )
    ).rejects.toMatchObject({ name: 'AbortError' });

    expect(aoTrecho).toHaveBeenCalledOnce();
    expect(motor.sintetizar).toHaveBeenCalledOnce();
    expect(workersDeTeste[0].terminado).toBe(true);
  });

  test('cancelar durante a síntese rejeita a exportação e encerra o Worker de codificação', async () => {
    const controle = new AbortController();
    const motor = {
      carregar: vi.fn(async () => {}),
      sintetizar: vi.fn(
        (_texto, { signal }) =>
          new Promise((_, reject) => {
            signal.addEventListener(
              'abort',
              () => reject(new DOMException('Exportação cancelada.', 'AbortError')),
              { once: true }
            );
          })
      ),
    };
    const resultado = generateMp3(
      { tipo: 'palavras', itens: ['word'] },
      { motor, vozes: ['af_heart'], signal: controle.signal }
    );
    await vi.waitFor(() => expect(motor.sintetizar).toHaveBeenCalledOnce());
    controle.abort();

    await expect(resultado).rejects.toMatchObject({ name: 'AbortError' });
    expect(workersDeTeste[0].terminado).toBe(true);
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
    const contemUtf16 = (texto) => {
      const esperado = new Uint8Array(2 + texto.length * 2);
      esperado.set([0xff, 0xfe]);
      for (let i = 0; i < texto.length; i++) {
        esperado[2 + i * 2] = texto.charCodeAt(i) & 0xff;
        esperado[3 + i * 2] = texto.charCodeAt(i) >> 8;
      }
      return Array.from({ length: bytes.length - esperado.length + 1 }, (_, inicio) =>
        esperado.every((byte, indice) => bytes[inicio + indice] === byte)
      ).some(Boolean);
    };

    expect(String.fromCharCode(...bytes.slice(0, 3))).toBe('ID3');
    expect(bytes[3]).toBe(3);
    expect(blob.type).toBe('audio/mpeg');
    expect(contemUtf16('Revisão — viagem')).toBe(true);
    expect(contemUtf16('Idioma: en-US · Revisar em: 2026-12-04')).toBe(true);
  });

  test('gerarMp3 sintetiza cada trecho, reaproveita repetições e informa o progresso', async () => {
    const motor = {
      carregar: vi.fn(async (aoProgresso) => aoProgresso?.(1)),
      sintetizar: vi.fn(async () => ({ pcm: new Float32Array(4800).fill(0.2), taxa: 24000 })),
    };
    const progresso = [];
    const r = await generateMp3(
      { tipo: 'palavras', titulo: 'Lição 1', itens: ['cat', 'dog'] },
      {
        motor,
        vozes: ['af_heart'],
        repeticoes: 3,
        pausaMs: 900,
        aoProgresso: (p) => progresso.push(p.fase),
      }
    );
    expect(motor.sintetizar).toHaveBeenCalledTimes(2); // 6 trechos, 2 textos diferentes
    expect(r.trechos).toBe(6);
    expect(r.nome).toMatch(/^palavras_licao-1_.*\.mp3$/);
    expect(r.duracao).toBeGreaterThan(5);
    expect(progresso).toContain('gerando');
    expect(progresso.at(-1)).toBe('finalizando');
  });

  test('gerarMp3 aplica a ordem aleatória sem perder os números de referência', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const motor = {
      carregar: async () => {},
      sintetizar: vi.fn(async () => ({ pcm: new Float32Array(2400).fill(0.1), taxa: 24000 })),
    };
    const resultado = await generateMp3(
      {
        tipo: 'palavras',
        titulo: 'Vocabulário',
        idioma: 'en-US',
        itens: ['cat', 'dog'],
        revisao: { revisarEm: '2026-12-04' },
      },
      { motor, vozes: ['af_heart'], numerar: true, aleatorio: true }
    );
    const bytes = new Uint8Array(await resultado.blob.arrayBuffer());

    expect(motor.sintetizar.mock.calls.map(([texto]) => texto)).toEqual([
      'Number 2. dog',
      'Number 1. cat',
    ]);
    expect(String.fromCharCode(...bytes.slice(0, 3))).toBe('ID3');
    expect(resultado.blob.type).toBe('audio/mpeg');
  });

  test('nivelar aproxima o volume das partes fortes e fracas, sem amplificar silêncio', () => {
    const taxa = 24000;
    const tom = (amp) =>
      Float32Array.from({ length: taxa }, (_, i) => Math.sin((2 * Math.PI * 220 * i) / taxa) * amp);
    const rmsDb = (a) => 10 * Math.log10(a.reduce((s, v) => s + v * v, 0) / a.length);
    // Começo forte, fim fraco e silêncio: como uma frase longa do Kokoro.
    const entrada = new Float32Array(taxa * 3);
    entrada.set(tom(0.5), 0);
    entrada.set(tom(0.03), taxa);
    const meio = (a, s) => a.subarray(taxa * (s + 0.3), taxa * (s + 0.7));
    const antes = rmsDb(meio(entrada, 0)) - rmsDb(meio(entrada, 1));
    const saida = normalizeLoudness(entrada, { taxa });
    const depois = rmsDb(meio(saida, 0)) - rmsDb(meio(saida, 1));
    expect(depois).toBeLessThan(antes - 12);
    expect(Math.max(...saida.map(Math.abs))).toBeLessThanOrEqual(0.89);
    expect(Math.max(...saida.subarray(taxa * 2.3).map(Math.abs))).toBe(0);
  });

  test('bordas suaves começam e terminam em zero', () => {
    const a = fadeEdges(new Float32Array(2400).fill(0.5));
    expect(a[0]).toBe(0);
    expect(Math.abs(a.at(-1))).toBeLessThan(0.01);
    expect(a[1200]).toBe(0.5);
  });

  test('gerar de novo na mesma sessão reaproveita o áudio já sintetizado', async () => {
    const motor = {
      carregar: async () => {},
      sintetizar: vi.fn(async () => ({ pcm: new Float32Array(2400).fill(0.1), taxa: 24000 })),
    };
    const conteudo = { tipo: 'palavras', itens: ['cat', 'dog'] };
    await generateMp3(conteudo, { motor, vozes: ['af_heart'], pausaMs: 900 });
    await generateMp3(conteudo, { motor, vozes: ['af_heart'], pausaMs: 2500 });
    expect(motor.sintetizar).toHaveBeenCalledTimes(2);
    await generateMp3(conteudo, { motor, vozes: ['af_heart'], velocidade: 0.8 });
    expect(motor.sintetizar).toHaveBeenCalledTimes(4); // outra velocidade, outro áudio
  });

  test('diálogo usa a segunda voz para a segunda pessoa', async () => {
    const motor = {
      carregar: async () => {},
      sintetizar: vi.fn(async () => ({ pcm: new Float32Array(100), taxa: 24000 })),
    };
    await generateMp3(
      { tipo: 'texto', texto: 'Anna: Hi.\nBen: Hello.' },
      { motor, vozes: ['af_heart', 'am_michael'] }
    );
    expect(motor.sintetizar.mock.calls.map((c) => c[1].voz)).toEqual(['af_heart', 'am_michael']);
  });

  test('pode ser cancelado e recusa conteúdo vazio', async () => {
    const motor = {
      carregar: async () => {},
      sintetizar: async () => ({ pcm: new Float32Array(10), taxa: 24000 }),
    };
    const controle = new AbortController();
    controle.abort();
    await expect(
      generateMp3(
        { tipo: 'palavras', itens: ['a'] },
        { motor, vozes: ['v'], signal: controle.signal }
      )
    ).rejects.toThrow('cancelada');
    await expect(
      generateMp3({ tipo: 'palavras', itens: [] }, { motor, vozes: ['v'] })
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
    const motor = new KokoroEngine({ criarWorker: () => worker });
    const controle = new AbortController();
    controle.abort();

    await expect(motor.sintetizar('Hello', { signal: controle.signal })).rejects.toMatchObject({
      name: 'AbortError',
    });
    expect(worker.postMessage).not.toHaveBeenCalled();
  });

  test('cancelar uma espera compartilhada rejeita o carregamento e encerra o Worker', async () => {
    const worker = { postMessage: vi.fn(), terminate: vi.fn() };
    const motor = new KokoroEngine({ criarWorker: () => worker });
    const carregamento = motor.carregar();
    await vi.waitFor(() => expect(worker.postMessage).toHaveBeenCalledOnce());
    const controle = new AbortController();
    const esperaCompartilhada = motor.carregar(undefined, controle.signal);
    controle.abort();

    await expect(esperaCompartilhada).rejects.toMatchObject({ name: 'AbortError' });
    await expect(carregamento).rejects.toMatchObject({ name: 'AbortError' });
    expect(worker.terminate).toHaveBeenCalledOnce();
  });

  test('descarta o motor compartilhado depois de destruído', () => {
    const primeiro = createEngine();
    expect(createEngine()).toBe(primeiro);
    primeiro.destruir();
    expect(createEngine()).not.toBe(primeiro);
  });

  test('Kokoro: conversa com o worker, informa o download e repassa erros', async () => {
    class WorkerFalso {
      postMessage(msg) {
        setTimeout(() => {
          if (msg.tipo === 'carregar') {
            this.onmessage({
              data: { tipo: 'progresso', arquivo: 'model.onnx', carregado: 50, total: 100 },
            });
            this.onmessage({
              data: { tipo: 'progresso', arquivo: 'empty', carregado: 0, total: 0 },
            });
            this.onmessage({ data: { tipo: 'audio', id: -1 } });
            this.onmessage({ data: { tipo: 'pronto', id: msg.id } });
          } else if (msg.texto === 'falha') {
            this.onmessage({ data: { tipo: 'erro', id: msg.id, mensagem: 'boom' } });
          } else {
            this.onmessage({
              data: { tipo: 'audio', id: msg.id, pcm: new Float32Array([0.1]), taxa: 24000 },
            });
          }
        }, 0);
      }
      terminate() {}
    }
    const motor = new KokoroEngine({ criarWorker: () => new WorkerFalso() });
    const progresso = [];
    await motor.carregar((p) => progresso.push(p));
    expect(progresso).toEqual([0.5, 0.5]);
    const r = await motor.sintetizar('Hello', { voz: 'af_heart' });
    expect(r.taxa).toBe(24000);
    await expect(motor.sintetizar('falha', { voz: 'af_heart' })).rejects.toThrow('boom');
    motor.destruir();
  });

  test('compartilha o carregamento e rejeita a promessa se o worker falhar', async () => {
    const worker = {
      postMessage: vi.fn(),
      terminate: vi.fn(),
    };
    const criarWorker = vi.fn(() => worker);
    const motor = new KokoroEngine({ criarWorker });
    const carregamento = motor.carregar();

    expect(motor.carregar()).toBe(carregamento);
    await vi.waitFor(() => expect(worker.postMessage).toHaveBeenCalledOnce());
    worker.onerror({ message: 'worker indisponível' });

    await expect(carregamento).rejects.toThrow('worker indisponível');
    expect(criarWorker).toHaveBeenCalledOnce();
    expect(worker.terminate).toHaveBeenCalledOnce();
    expect(motor.pendentes.size).toBe(0);
  });

  test('mantém o backend solicitado e identifica falha de carregamento WebGPU', async () => {
    const worker = {
      postMessage: vi.fn((mensagem) => {
        queueMicrotask(() =>
          worker.onmessage({
            data: { tipo: 'erro', id: mensagem.id, mensagem: 'inicialização falhou' },
          })
        );
      }),
      terminate: vi.fn(),
    };
    const motor = new KokoroEngine({ criarWorker: () => worker, dispositivo: 'webgpu' });

    await expect(motor.carregar()).rejects.toThrow('inicialização falhou');
    expect(worker.postMessage).toHaveBeenCalledWith(
      expect.objectContaining({ tipo: 'carregar', dispositivo: 'webgpu' })
    );
    expect(motor.falhaCarregamentoWebgpu).toBe(true);
    expect(worker.terminate).toHaveBeenCalledOnce();
  });

  test('abortar síntese termina o Worker de voz sem esperar a geração', async () => {
    class WorkerComSintesePendente {
      postMessage(mensagem) {
        this.mensagem = mensagem;
        if (mensagem.tipo === 'carregar') {
          queueMicrotask(() => this.onmessage({ data: { tipo: 'pronto', id: mensagem.id } }));
        }
      }

      terminate = vi.fn();
    }
    const worker = new WorkerComSintesePendente();
    const motor = new KokoroEngine({ criarWorker: () => worker });
    await motor.carregar();
    const controle = new AbortController();
    const sintese = motor.sintetizar('texto demorado', {
      voz: 'af_heart',
      signal: controle.signal,
    });
    controle.abort();

    await expect(sintese).rejects.toMatchObject({ name: 'AbortError' });
    expect(worker.terminate).toHaveBeenCalledOnce();
    expect(motor.destruido).toBe(true);
  });

  test('cria o worker padrão e rejeita com uma mensagem genérica quando ele falha', async () => {
    class WorkerFalso {
      postMessage(mensagem) {
        queueMicrotask(() => this.onmessage({ data: { tipo: 'pronto', id: mensagem.id } }));
      }

      terminate() {}
    }
    vi.stubGlobal('Worker', WorkerFalso);
    try {
      const motor = new KokoroEngine();
      await motor.carregar();
      expect(motor.dispositivo).toBe('wasm');
      motor.destruir();

      const worker = { postMessage: vi.fn(), terminate: vi.fn() };
      const motorComErro = new KokoroEngine({ criarWorker: () => worker });
      const carregamento = motorComErro.carregar();
      await vi.waitFor(() => expect(worker.postMessage).toHaveBeenCalledOnce());
      worker.onerror({});
      await expect(carregamento).rejects.toThrow('Falha no motor de voz Kokoro.');
    } finally {
      vi.unstubAllGlobals();
    }
  });

  test('aborta imediatamente o carregamento compartilhado com sinal já cancelado', async () => {
    const worker = { postMessage: vi.fn(), terminate: vi.fn() };
    const motor = new KokoroEngine({ criarWorker: () => worker });
    const carregamento = motor.carregar();
    await vi.waitFor(() => expect(worker.postMessage).toHaveBeenCalledOnce());
    const controle = new AbortController();
    controle.abort();

    await expect(motor.carregar(undefined, controle.signal)).rejects.toMatchObject({
      name: 'AbortError',
    });
    await expect(carregamento).rejects.toMatchObject({ name: 'AbortError' });
    expect(worker.terminate).toHaveBeenCalledOnce();
  });

  test('aceita progresso sem callback e reutiliza um modelo já carregado', async () => {
    const worker = {
      postMessage(mensagem) {
        queueMicrotask(() => {
          this.onmessage({
            data: { tipo: 'progresso', id: mensagem.id, arquivo: 'model', carregado: 1, total: 1 },
          });
          this.onmessage({ data: { tipo: 'pronto', id: mensagem.id } });
        });
      },
      terminate: vi.fn(),
    };
    const motor = new KokoroEngine({ criarWorker: () => worker });
    const carregamento = motor.carregar();
    await carregamento;
    expect(motor.carregar()).toBe(carregamento);
    const controle = new AbortController();
    expect(motor.carregar(undefined, controle.signal)).toBe(carregamento);
  });

  test('rejeita quando o Worker não aceita a mensagem de carregamento', async () => {
    const worker = {
      postMessage: () => {
        throw new Error('Worker indisponível');
      },
      terminate: vi.fn(),
    };
    const motor = new KokoroEngine({ criarWorker: () => worker });

    await expect(motor.carregar()).rejects.toThrow('Worker indisponível');
    expect(worker.terminate).toHaveBeenCalledOnce();
  });
});
