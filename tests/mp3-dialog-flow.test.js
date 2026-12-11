import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  createEngine: vi.fn(),
  generateMp3: vi.fn(),
  downloadFile: vi.fn(),
  toast: {
    sucesso: vi.fn(),
    erro: vi.fn(),
  },
  preview: {
    adicionar: vi.fn(),
    parar: vi.fn(),
  },
  PlayWhileGenerating: vi.fn(function () {
    return mocks.preview;
  }),
}));

vi.mock('../js/audio/export/index.js', () => ({
  createEngine: mocks.createEngine,
  generateMp3: mocks.generateMp3,
}));
vi.mock('../js/core/dom.js', async (importOriginal) => ({
  ...(await importOriginal()),
  downloadFile: mocks.downloadFile,
}));
vi.mock('../js/audio/export/preview.js', () => ({
  PlayWhileGenerating: mocks.PlayWhileGenerating,
}));
vi.mock('../js/ui/toast.js', () => ({ toast: mocks.toast }));

const { openMp3Export } = await import('../js/ui/mp3Dialog.js');
const { settings } = await import('../js/services/settings.js');

let closeDescriptor;
let urlDescriptorsList;

function currentDialog() {
  return document.querySelector('dialog');
}

beforeEach(() => {
  settings._reset();
  document.body.innerHTML = '';
  for (const mock of [
    mocks.createEngine,
    mocks.generateMp3,
    mocks.downloadFile,
    mocks.toast.sucesso,
    mocks.toast.erro,
    mocks.PlayWhileGenerating,
    mocks.preview.adicionar,
    mocks.preview.parar,
  ]) {
    mock.mockReset();
  }
  mocks.PlayWhileGenerating.mockImplementation(function () {
    return mocks.preview;
  });
  mocks.createEngine.mockReturnValue({ carregar: vi.fn().mockResolvedValue(undefined) });
  closeDescriptor = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, 'close');
  HTMLDialogElement.prototype.close = function () {
    this.dispatchEvent(new Event('close'));
  };
  urlDescriptorsList = {
    createObjectURL: Object.getOwnPropertyDescriptor(URL, 'createObjectURL'),
    revokeObjectURL: Object.getOwnPropertyDescriptor(URL, 'revokeObjectURL'),
  };
  URL.createObjectURL = vi.fn(() => 'blob:mp3');
  URL.revokeObjectURL = vi.fn();
});

afterEach(() => {
  document.querySelectorAll('dialog').forEach((dialog) => dialog.remove());
  settings._reset();
  if (closeDescriptor) {
    Object.defineProperty(HTMLDialogElement.prototype, 'close', closeDescriptor);
  } else {
    delete HTMLDialogElement.prototype.close;
  }
  for (const [name, descriptor] of Object.entries(urlDescriptorsList)) {
    if (descriptor) Object.defineProperty(URL, name, descriptor);
    else delete URL[name];
  }
  vi.restoreAllMocks();
});

describe('fluxo de exportação MP3', () => {
  test('salva as opções escolhidas e atualiza controles dependentes', () => {
    openMp3Export({
      tipo: 'palavras',
      titulo: 'Vocabulário',
      idioma: 'en-US',
      itens: ['apple', 'window'],
    });

    const dialog = currentDialog();
    const speed = dialog.querySelector('#mp3Speed');
    speed.value = '0.8';
    speed.dispatchEvent(new Event('input'));
    expect(dialog.querySelector('#mp3SpeedValue').textContent).toBe('0.8×');

    const voice = dialog.querySelector('#mp3Voice');
    voice.value = 'af_bella';
    voice.dispatchEvent(new Event('change'));
    expect(settings.get('mp3').kokoroVoice).toBe('af_bella');

    const repetitions = dialog.querySelector('#mp3Repetitions');
    repetitions.value = '2';
    repetitions.dispatchEvent(new Event('change'));
    expect(currentDialog().querySelector('#mp3Repetitions').value).toBe('2');
    expect(currentDialog().querySelector('#mp3Numbered')).not.toBeNull();

    const random = currentDialog().querySelector('#mp3Random');
    random.checked = false;
    random.dispatchEvent(new Event('change'));
    expect(settings.get('mp3').random).toBe(false);
    expect(currentDialog().querySelector('#mp3Random').checked).toBe(false);
  });

  test('guarda pausa, numeração, pausa de shadowing, prévia e presets, e fecha pelo botão', () => {
    openMp3Export({
      tipo: 'frases',
      titulo: 'Viagem',
      idioma: 'en-US',
      itens: ['Good morning.', 'See you.'],
    });
    const change = (selector, apply) => {
      const field = currentDialog().querySelector(selector);
      apply(field);
      field.dispatchEvent(new Event('change'));
    };

    change('#mp3Pause', (field) => (field.value = field.options[field.options.length - 1].value));
    expect(settings.get('mp3').pauseMs).toBe(
      Number(currentDialog().querySelector('#mp3Pause').value)
    );
    expect(currentDialog().querySelector('#mp3Preset').value).toBe('personalizado');

    change('#mp3Numbered', (field) => (field.checked = false));
    expect(settings.get('mp3').numbered).toBe(false);
    change('#mp3ShadowingPause', (field) => (field.checked = true));
    expect(settings.get('mp3').shadowingPause).toBe(true);
    change('#mp3Preview', (field) => (field.checked = false));
    expect(settings.get('mp3').playWhileGenerating).toBe(false);
    change('#mp3Preview', (field) => (field.checked = true));
    expect(settings.get('mp3').playWhileGenerating).toBe(true);

    change('#mp3Preset', (field) => (field.value = 'repeticao'));
    expect(settings.get('mp3').repeticoes).toBe(3);
    expect(currentDialog().querySelector('#mp3Preset').value).toBe('repeticao');
    change('#mp3Preset', (field) => (field.value = 'corrida'));
    expect(currentDialog().querySelector('#mp3Preset').value).toBe('corrida');
    change('#mp3Preset', (field) => (field.value = 'personalizado'));
    expect(currentDialog().querySelector('#mp3Preset').value).toBe('personalizado');

    const dialog = currentDialog();
    const close = vi.spyOn(dialog, 'close').mockImplementation(() => {});
    dialog.querySelector('#mp3Close').click();
    expect(close).toHaveBeenCalledOnce();
  });

  test('aplica preset de shadowing e mostra a estimativa de tamanho do MP3', () => {
    openMp3Export({
      tipo: 'frases',
      titulo: 'Prática',
      idioma: 'en-US',
      itens: ['A sentence.', 'Another sentence.'],
    });

    const dialog = currentDialog();
    expect(dialog.querySelector('.dialog__message').textContent).toContain('MP3 ≈');
    const preset = dialog.querySelector('#mp3Preset');
    preset.value = 'shadowing';
    preset.dispatchEvent(new Event('change'));

    expect(dialog.querySelector('#mp3Speed').value).toBe('0.85');
    expect(dialog.querySelector('#mp3Repetitions').value).toBe('1');
    expect(dialog.querySelector('#mp3Pause').value).toBe('2500');
    expect(dialog.querySelector('#mp3ShadowingPause').checked).toBe(true);
    expect(settings.get('mp3')).toMatchObject({
      velocidade: 0.85,
      repeticoes: 1,
      pauseMs: 2500,
      shadowingPause: true,
    });
  });

  test('gera MP3 com progresso, prévia, download e limpeza ao fechar', async () => {
    const blob = new Blob(['mp3'], { type: 'audio/mpeg' });
    mocks.generateMp3.mockImplementation(async (_content, options) => {
      options.onProgress({ phase: 'carregando', progresso: 0 });
      options.onProgress({ phase: 'carregando', progresso: 0.5 });
      options.onProgress({ phase: 'motor', device: 'webgpu' });
      options.onProgress({ phase: 'gerando', atual: 1, total: 2 });
      options.onProgress({ phase: 'finalizando' });
      currentDialog().querySelector('#mp3Bar').remove();
      options.onProgress({ phase: 'carregando', progresso: 0.25 });
      options.onPassage(new Float32Array([0.1]), 24000, 300);
      return {
        blob,
        nome: 'palavras_vocabulario_2026-11-22_00h00.mp3',
        duration: 1,
        passages: 2,
        pauses: {
          modelState: 'quente',
          modelLoadMs: 1000,
          synthesisMs: 2000,
          postProcessingMs: 3000,
          encodingMs: 4000,
          totalMs: 10000,
        },
      };
    });
    openMp3Export({
      tipo: 'texto',
      titulo: 'Vocabulário',
      idioma: 'en-US',
      texto: 'Anna: Hello.\nBen: Hi.\nAnna: Goodbye.',
    });

    const dialog = currentDialog();
    dialog.querySelector('#mp3Generate').click();
    await vi.waitFor(() => expect(mocks.downloadFile).toHaveBeenCalledOnce());

    // O clique não pode chegar ao motor como "dispositivo": o Worker não clona um evento.
    expect(mocks.createEngine).toHaveBeenLastCalledWith();
    expect(mocks.generateMp3.mock.calls[0][1]).toMatchObject({
      vozes: [settings.get('mp3').kokoroVoice, settings.get('mp3').kokoroVoice2],
      repeticoes: 1,
      random: true,
      signal: expect.any(AbortSignal),
    });
    expect(mocks.preview.adicionar).toHaveBeenCalledWith(expect.any(Float32Array), 24000, 300);
    expect(mocks.downloadFile).toHaveBeenCalledWith(blob, expect.stringMatching(/\.mp3$/));
    expect(dialog.querySelector('#mp3Result audio')).not.toBeNull();
    expect(dialog.querySelector('#mp3Engine').textContent).toContain('WebGPU');
    expect(dialog.querySelector('#mp3Result details').textContent).toContain('síntese 2.0 s');
    expect(mocks.toast.sucesso).toHaveBeenCalledWith('Áudio MP3 gerado.');

    dialog.querySelector('#mp3Result audio').dispatchEvent(new Event('play'));
    expect(mocks.preview.parar).toHaveBeenCalled();
    dialog.close();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:mp3');
    expect(dialog.isConnected).toBe(false);
  });

  test('gera o PDF uma vez no kit e usa o mesmo nome-base no MP3', async () => {
    const baseName = 'texto_reading_2026-11-22_00h00';
    const generateFile = vi.fn().mockResolvedValue({});
    mocks.generateMp3.mockResolvedValue({
      blob: new Blob(['audio']),
      nome: 'nome-original.mp3',
      duration: 2,
      passages: 1,
    });
    openMp3Export(
      { tipo: 'texto', titulo: 'Reading', idioma: 'en-US', texto: 'Read this sentence.' },
      { kit: { baseName, generateFile } }
    );

    const dialog = currentDialog();
    dialog.querySelector('#mp3Generate').click();
    await vi.waitFor(() => expect(mocks.downloadFile).toHaveBeenCalledOnce());
    expect(generateFile).toHaveBeenCalledOnce();
    expect(mocks.downloadFile.mock.calls[0][1]).toBe(`${baseName}.mp3`);
    expect(dialog.querySelector('#mp3Generate').textContent).toBe('🎵 Gerar MP3');

    dialog.querySelector('#mp3Generate').click();
    await vi.waitFor(() => expect(mocks.downloadFile).toHaveBeenCalledTimes(2));
    expect(generateFile).toHaveBeenCalledOnce();
  });

  test('no kit EPUB, mostra as etapas do EPUB e o aviso de pronto', async () => {
    let release;
    const generateFile = vi.fn(
      (onStep) =>
        new Promise((resolveFn) => {
          onStep('Traduzindo…');
          release = () => {
            onStep('Gerando EPUB…');
            resolveFn({});
          };
        })
    );
    mocks.generateMp3.mockResolvedValue({
      blob: new Blob(['audio']),
      nome: 'x.mp3',
      duration: 1,
      passages: 1,
    });
    openMp3Export(
      { tipo: 'texto', titulo: 'Reading', idioma: 'en-US', texto: 'Read this.' },
      { kit: { baseName: 'texto_reading', formato: 'EPUB', generateFile } }
    );
    const dialog = currentDialog();
    dialog.querySelector('#mp3Generate').click();
    await vi.waitFor(() => expect(generateFile).toHaveBeenCalledOnce());
    expect(dialog.querySelector('#mp3Status').textContent).toBe(
      'Traduzindo para o EPUB e preparando a voz…'
    );
    release();
    await vi.waitFor(() => expect(mocks.downloadFile).toHaveBeenCalledOnce());
    expect(mocks.downloadFile.mock.calls[0][1]).toBe('texto_reading.mp3');
    expect(mocks.toast.sucesso).toHaveBeenCalledWith('Kit de estudo pronto: EPUB e MP3 baixados.');
  });

  test('reporta falha e permite cancelar sem mostrar erro de cancelamento', async () => {
    const error = new Error('síntese indisponível');
    mocks.generateMp3.mockRejectedValueOnce(error);
    const logError = vi.spyOn(console, 'error').mockImplementation(() => {});
    openMp3Export({
      tipo: 'texto',
      titulo: 'Reading',
      idioma: 'en-US',
      texto: 'A sentence.',
    });
    currentDialog().querySelector('#mp3Generate').click();
    await vi.waitFor(() => expect(mocks.toast.erro).toHaveBeenCalledWith(error.message));
    expect(logError).toHaveBeenCalledWith(error);

    let signalValue;
    mocks.generateMp3.mockImplementationOnce(
      (_content, options) =>
        new Promise((_resolve, reject) => {
          signalValue = options.signal;
          options.signal.addEventListener('abort', () => {
            reject(new DOMException('cancelado', 'AbortError'));
          });
        })
    );
    currentDialog().querySelector('#mp3Generate').click();
    await vi.waitFor(() => expect(signalValue).toBeInstanceOf(AbortSignal));
    currentDialog().querySelector('#mp3Generate').click();
    await vi.waitFor(() =>
      expect(currentDialog().querySelector('#mp3Generate').textContent).toBe('🎵 Gerar MP3')
    );
    expect(signalValue.aborted).toBe(true);
    expect(mocks.toast.erro).toHaveBeenCalledOnce();

    mocks.generateMp3.mockRejectedValueOnce({});
    currentDialog().querySelector('#mp3Generate').click();
    await vi.waitFor(() =>
      expect(mocks.toast.erro).toHaveBeenCalledWith('Não foi possível gerar o áudio.')
    );
  });

  test('só tenta WASM após ação explícita e preserva as vozes escolhidas', async () => {
    const webgpuEngine = { webgpuLoadFailure: true };
    const wasmEngine = { webgpuLoadFailure: false };
    mocks.createEngine.mockReturnValueOnce(webgpuEngine).mockReturnValueOnce(wasmEngine);
    mocks.generateMp3
      .mockRejectedValueOnce(new Error('WebGPU falhou ao carregar'))
      .mockResolvedValueOnce({
        blob: new Blob(['audio']),
        nome: 'voz.mp3',
        duration: 1,
        passages: 1,
      });
    const logError = vi.spyOn(console, 'error').mockImplementation(() => {});
    openMp3Export({
      tipo: 'texto',
      titulo: 'Vocabulário',
      idioma: 'en-US',
      texto: 'Anna: Hello.\nBen: Hi.\nAnna: Goodbye.',
    });

    const dialog = currentDialog();
    const firstVoice = dialog.querySelector('#mp3Voice');
    firstVoice.value = 'af_bella';
    firstVoice.dispatchEvent(new Event('change'));
    const secondVoice = dialog.querySelector('#mp3Voice2');
    secondVoice.value = 'am_puck';
    secondVoice.dispatchEvent(new Event('change'));
    dialog.querySelector('#mp3Generate').click();
    await vi.waitFor(() => expect(dialog.querySelector('#mp3TryWasm')).not.toBeNull());

    expect(mocks.generateMp3).toHaveBeenCalledOnce();
    expect(mocks.createEngine).toHaveBeenCalledTimes(1);

    dialog.querySelector('#mp3TryWasm').click();
    await vi.waitFor(() => expect(mocks.downloadFile).toHaveBeenCalledOnce());

    expect(mocks.createEngine).toHaveBeenLastCalledWith({ device: 'wasm' });
    expect(mocks.generateMp3.mock.calls[1][1].vozes).toEqual(['af_bella', 'am_puck']);
    expect(mocks.toast.sucesso).toHaveBeenCalledOnce();
    expect(logError).toHaveBeenCalledOnce();
  });
});
