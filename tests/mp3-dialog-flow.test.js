import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  createEngine: vi.fn(),
  generateMp3: vi.fn(),
  downloadFile: vi.fn(),
  toast: {
    sucesso: vi.fn(),
    erro: vi.fn(),
  },
  previa: {
    adicionar: vi.fn(),
    parar: vi.fn(),
  },
  PlayWhileGenerating: vi.fn(function () {
    return mocks.previa;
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

let descritorClose;
let descritoresUrl;

function dialogoAtual() {
  return document.querySelector('dialog');
}

beforeEach(() => {
  settings._resetar();
  document.body.innerHTML = '';
  for (const mock of [
    mocks.createEngine,
    mocks.generateMp3,
    mocks.downloadFile,
    mocks.toast.sucesso,
    mocks.toast.erro,
    mocks.PlayWhileGenerating,
    mocks.previa.adicionar,
    mocks.previa.parar,
  ]) {
    mock.mockReset();
  }
  mocks.PlayWhileGenerating.mockImplementation(function () {
    return mocks.previa;
  });
  mocks.createEngine.mockReturnValue({ carregar: vi.fn().mockResolvedValue(undefined) });
  descritorClose = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, 'close');
  HTMLDialogElement.prototype.close = function () {
    this.dispatchEvent(new Event('close'));
  };
  descritoresUrl = {
    createObjectURL: Object.getOwnPropertyDescriptor(URL, 'createObjectURL'),
    revokeObjectURL: Object.getOwnPropertyDescriptor(URL, 'revokeObjectURL'),
  };
  URL.createObjectURL = vi.fn(() => 'blob:mp3');
  URL.revokeObjectURL = vi.fn();
});

afterEach(() => {
  document.querySelectorAll('dialog').forEach((dialogo) => dialogo.remove());
  settings._resetar();
  if (descritorClose) {
    Object.defineProperty(HTMLDialogElement.prototype, 'close', descritorClose);
  } else {
    delete HTMLDialogElement.prototype.close;
  }
  for (const [nome, descritor] of Object.entries(descritoresUrl)) {
    if (descritor) Object.defineProperty(URL, nome, descritor);
    else delete URL[nome];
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

    const dialogo = dialogoAtual();
    const velocidade = dialogo.querySelector('#mp3Velocidade');
    velocidade.value = '0.8';
    velocidade.dispatchEvent(new Event('input'));
    expect(dialogo.querySelector('#mp3VelocidadeValor').textContent).toBe('0.8×');

    const voz = dialogo.querySelector('#mp3Voz');
    voz.value = 'af_bella';
    voz.dispatchEvent(new Event('change'));
    expect(settings.get('mp3').vozKokoro).toBe('af_bella');

    const repeticoes = dialogo.querySelector('#mp3Repeticoes');
    repeticoes.value = '2';
    repeticoes.dispatchEvent(new Event('change'));
    expect(dialogoAtual().querySelector('#mp3Repeticoes').value).toBe('2');
    expect(dialogoAtual().querySelector('#mp3Numerar')).not.toBeNull();

    const aleatorio = dialogoAtual().querySelector('#mp3Aleatorio');
    aleatorio.checked = false;
    aleatorio.dispatchEvent(new Event('change'));
    expect(settings.get('mp3').aleatorio).toBe(false);
    expect(dialogoAtual().querySelector('#mp3Aleatorio').checked).toBe(false);
  });

  test('guarda pausa, numeração, pausa de shadowing, prévia e presets, e fecha pelo botão', () => {
    openMp3Export({
      tipo: 'frases',
      titulo: 'Viagem',
      idioma: 'en-US',
      itens: ['Good morning.', 'See you.'],
    });
    const alterar = (seletor, aplicar) => {
      const campo = dialogoAtual().querySelector(seletor);
      aplicar(campo);
      campo.dispatchEvent(new Event('change'));
    };

    alterar('#mp3Pausa', (campo) => (campo.value = campo.options[campo.options.length - 1].value));
    expect(settings.get('mp3').pausaMs).toBe(
      Number(dialogoAtual().querySelector('#mp3Pausa').value)
    );
    expect(dialogoAtual().querySelector('#mp3Preset').value).toBe('personalizado');

    alterar('#mp3Numerar', (campo) => (campo.checked = false));
    expect(settings.get('mp3').numerar).toBe(false);
    alterar('#mp3PausaShadowing', (campo) => (campo.checked = true));
    expect(settings.get('mp3').pausaShadowing).toBe(true);
    alterar('#mp3Previa', (campo) => (campo.checked = false));
    expect(settings.get('mp3').ouvirAoGerar).toBe(false);
    alterar('#mp3Previa', (campo) => (campo.checked = true));
    expect(settings.get('mp3').ouvirAoGerar).toBe(true);

    alterar('#mp3Preset', (campo) => (campo.value = 'repeticao'));
    expect(settings.get('mp3').repeticoes).toBe(3);
    expect(dialogoAtual().querySelector('#mp3Preset').value).toBe('repeticao');
    alterar('#mp3Preset', (campo) => (campo.value = 'corrida'));
    expect(dialogoAtual().querySelector('#mp3Preset').value).toBe('corrida');
    alterar('#mp3Preset', (campo) => (campo.value = 'personalizado'));
    expect(dialogoAtual().querySelector('#mp3Preset').value).toBe('personalizado');

    const dialogo = dialogoAtual();
    const fechar = vi.spyOn(dialogo, 'close').mockImplementation(() => {});
    dialogo.querySelector('#mp3Fechar').click();
    expect(fechar).toHaveBeenCalledOnce();
  });

  test('aplica preset de shadowing e mostra a estimativa de tamanho do MP3', () => {
    openMp3Export({
      tipo: 'frases',
      titulo: 'Prática',
      idioma: 'en-US',
      itens: ['A sentence.', 'Another sentence.'],
    });

    const dialogo = dialogoAtual();
    expect(dialogo.querySelector('.dialogo__mensagem').textContent).toContain('MP3 ≈');
    const preset = dialogo.querySelector('#mp3Preset');
    preset.value = 'shadowing';
    preset.dispatchEvent(new Event('change'));

    expect(dialogo.querySelector('#mp3Velocidade').value).toBe('0.85');
    expect(dialogo.querySelector('#mp3Repeticoes').value).toBe('1');
    expect(dialogo.querySelector('#mp3Pausa').value).toBe('2500');
    expect(dialogo.querySelector('#mp3PausaShadowing').checked).toBe(true);
    expect(settings.get('mp3')).toMatchObject({
      velocidade: 0.85,
      repeticoes: 1,
      pausaMs: 2500,
      pausaShadowing: true,
    });
  });

  test('gera MP3 com progresso, prévia, download e limpeza ao fechar', async () => {
    const blob = new Blob(['mp3'], { type: 'audio/mpeg' });
    mocks.generateMp3.mockImplementation(async (_conteudo, opcoes) => {
      opcoes.aoProgresso({ fase: 'carregando', progresso: 0 });
      opcoes.aoProgresso({ fase: 'carregando', progresso: 0.5 });
      opcoes.aoProgresso({ fase: 'motor', dispositivo: 'webgpu' });
      opcoes.aoProgresso({ fase: 'gerando', atual: 1, total: 2 });
      opcoes.aoProgresso({ fase: 'finalizando' });
      dialogoAtual().querySelector('#mp3Barra').remove();
      opcoes.aoProgresso({ fase: 'carregando', progresso: 0.25 });
      opcoes.aoTrecho(new Float32Array([0.1]), 24000, 300);
      return {
        blob,
        nome: 'palavras_vocabulario_2026-11-22_00h00.mp3',
        duracao: 1,
        trechos: 2,
        tempos: {
          estadoModelo: 'quente',
          carregamentoModeloMs: 1000,
          sinteseMs: 2000,
          posProcessamentoMs: 3000,
          codificacaoMs: 4000,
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

    const dialogo = dialogoAtual();
    dialogo.querySelector('#mp3Gerar').click();
    await vi.waitFor(() => expect(mocks.downloadFile).toHaveBeenCalledOnce());

    // O clique não pode chegar ao motor como "dispositivo": o Worker não clona um evento.
    expect(mocks.createEngine).toHaveBeenLastCalledWith();
    expect(mocks.generateMp3.mock.calls[0][1]).toMatchObject({
      vozes: [settings.get('mp3').vozKokoro, settings.get('mp3').vozKokoro2],
      repeticoes: 1,
      aleatorio: true,
      signal: expect.any(AbortSignal),
    });
    expect(mocks.previa.adicionar).toHaveBeenCalledWith(expect.any(Float32Array), 24000, 300);
    expect(mocks.downloadFile).toHaveBeenCalledWith(blob, expect.stringMatching(/\.mp3$/));
    expect(dialogo.querySelector('#mp3Resultado audio')).not.toBeNull();
    expect(dialogo.querySelector('#mp3Motor').textContent).toContain('WebGPU');
    expect(dialogo.querySelector('#mp3Resultado details').textContent).toContain('síntese 2.0 s');
    expect(mocks.toast.sucesso).toHaveBeenCalledWith('Áudio MP3 gerado.');

    dialogo.querySelector('#mp3Resultado audio').dispatchEvent(new Event('play'));
    expect(mocks.previa.parar).toHaveBeenCalled();
    dialogo.close();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:mp3');
    expect(dialogo.isConnected).toBe(false);
  });

  test('gera o PDF uma vez no kit e usa o mesmo nome-base no MP3', async () => {
    const nomeBase = 'texto_reading_2026-11-22_00h00';
    const gerarArquivo = vi.fn().mockResolvedValue({});
    mocks.generateMp3.mockResolvedValue({
      blob: new Blob(['audio']),
      nome: 'nome-original.mp3',
      duracao: 2,
      trechos: 1,
    });
    openMp3Export(
      { tipo: 'texto', titulo: 'Reading', idioma: 'en-US', texto: 'Read this sentence.' },
      { kit: { nomeBase, gerarArquivo } }
    );

    const dialogo = dialogoAtual();
    dialogo.querySelector('#mp3Gerar').click();
    await vi.waitFor(() => expect(mocks.downloadFile).toHaveBeenCalledOnce());
    expect(gerarArquivo).toHaveBeenCalledOnce();
    expect(mocks.downloadFile.mock.calls[0][1]).toBe(`${nomeBase}.mp3`);
    expect(dialogo.querySelector('#mp3Gerar').textContent).toBe('🎵 Gerar MP3');

    dialogo.querySelector('#mp3Gerar').click();
    await vi.waitFor(() => expect(mocks.downloadFile).toHaveBeenCalledTimes(2));
    expect(gerarArquivo).toHaveBeenCalledOnce();
  });

  test('no kit EPUB, mostra as etapas do EPUB e o aviso de pronto', async () => {
    let liberar;
    const gerarArquivo = vi.fn(
      (aoEtapa) =>
        new Promise((resolver) => {
          aoEtapa('Traduzindo…');
          liberar = () => {
            aoEtapa('Gerando EPUB…');
            resolver({});
          };
        })
    );
    mocks.generateMp3.mockResolvedValue({
      blob: new Blob(['audio']),
      nome: 'x.mp3',
      duracao: 1,
      trechos: 1,
    });
    openMp3Export(
      { tipo: 'texto', titulo: 'Reading', idioma: 'en-US', texto: 'Read this.' },
      { kit: { nomeBase: 'texto_reading', formato: 'EPUB', gerarArquivo } }
    );
    const dialogo = dialogoAtual();
    dialogo.querySelector('#mp3Gerar').click();
    await vi.waitFor(() => expect(gerarArquivo).toHaveBeenCalledOnce());
    expect(dialogo.querySelector('#mp3Status').textContent).toBe(
      'Traduzindo para o EPUB e preparando a voz…'
    );
    liberar();
    await vi.waitFor(() => expect(mocks.downloadFile).toHaveBeenCalledOnce());
    expect(mocks.downloadFile.mock.calls[0][1]).toBe('texto_reading.mp3');
    expect(mocks.toast.sucesso).toHaveBeenCalledWith('Kit de estudo pronto: EPUB e MP3 baixados.');
  });

  test('reporta falha e permite cancelar sem mostrar erro de cancelamento', async () => {
    const erro = new Error('síntese indisponível');
    mocks.generateMp3.mockRejectedValueOnce(erro);
    const logErro = vi.spyOn(console, 'error').mockImplementation(() => {});
    openMp3Export({
      tipo: 'texto',
      titulo: 'Reading',
      idioma: 'en-US',
      texto: 'A sentence.',
    });
    dialogoAtual().querySelector('#mp3Gerar').click();
    await vi.waitFor(() => expect(mocks.toast.erro).toHaveBeenCalledWith(erro.message));
    expect(logErro).toHaveBeenCalledWith(erro);

    let sinal;
    mocks.generateMp3.mockImplementationOnce(
      (_conteudo, opcoes) =>
        new Promise((_resolve, reject) => {
          sinal = opcoes.signal;
          opcoes.signal.addEventListener('abort', () => {
            reject(new DOMException('cancelado', 'AbortError'));
          });
        })
    );
    dialogoAtual().querySelector('#mp3Gerar').click();
    await vi.waitFor(() => expect(sinal).toBeInstanceOf(AbortSignal));
    dialogoAtual().querySelector('#mp3Gerar').click();
    await vi.waitFor(() =>
      expect(dialogoAtual().querySelector('#mp3Gerar').textContent).toBe('🎵 Gerar MP3')
    );
    expect(sinal.aborted).toBe(true);
    expect(mocks.toast.erro).toHaveBeenCalledOnce();

    mocks.generateMp3.mockRejectedValueOnce({});
    dialogoAtual().querySelector('#mp3Gerar').click();
    await vi.waitFor(() =>
      expect(mocks.toast.erro).toHaveBeenCalledWith('Não foi possível gerar o áudio.')
    );
  });

  test('só tenta WASM após ação explícita e preserva as vozes escolhidas', async () => {
    const motorWebgpu = { falhaCarregamentoWebgpu: true };
    const motorWasm = { falhaCarregamentoWebgpu: false };
    mocks.createEngine.mockReturnValueOnce(motorWebgpu).mockReturnValueOnce(motorWasm);
    mocks.generateMp3
      .mockRejectedValueOnce(new Error('WebGPU falhou ao carregar'))
      .mockResolvedValueOnce({
        blob: new Blob(['audio']),
        nome: 'voz.mp3',
        duracao: 1,
        trechos: 1,
      });
    const logErro = vi.spyOn(console, 'error').mockImplementation(() => {});
    openMp3Export({
      tipo: 'texto',
      titulo: 'Vocabulário',
      idioma: 'en-US',
      texto: 'Anna: Hello.\nBen: Hi.\nAnna: Goodbye.',
    });

    const dialogo = dialogoAtual();
    const primeiraVoz = dialogo.querySelector('#mp3Voz');
    primeiraVoz.value = 'af_bella';
    primeiraVoz.dispatchEvent(new Event('change'));
    const segundaVoz = dialogo.querySelector('#mp3Voz2');
    segundaVoz.value = 'am_puck';
    segundaVoz.dispatchEvent(new Event('change'));
    dialogo.querySelector('#mp3Gerar').click();
    await vi.waitFor(() => expect(dialogo.querySelector('#mp3TentarWasm')).not.toBeNull());

    expect(mocks.generateMp3).toHaveBeenCalledOnce();
    expect(mocks.createEngine).toHaveBeenCalledTimes(1);

    dialogo.querySelector('#mp3TentarWasm').click();
    await vi.waitFor(() => expect(mocks.downloadFile).toHaveBeenCalledOnce());

    expect(mocks.createEngine).toHaveBeenLastCalledWith({ dispositivo: 'wasm' });
    expect(mocks.generateMp3.mock.calls[1][1].vozes).toEqual(['af_bella', 'am_puck']);
    expect(mocks.toast.sucesso).toHaveBeenCalledOnce();
    expect(logErro).toHaveBeenCalledOnce();
  });
});
