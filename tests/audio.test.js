import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import {
  VoiceManager,
  baseLanguage,
  normalizeLanguage,
  scoreVoice,
  isHighQualityVoice,
} from '../js/audio/voices.js';
import { Speaker, estimateDurationMs } from '../js/audio/speaker.js';
import { shadowingPauseMs, READER_STATES, TextReader } from '../js/audio/reader.js';
import { FakeUtterance, createFakeSynth, voice } from './helpers/fakeSpeech.js';

describe('VoiceManager', () => {
  const voices = [
    voice('Microsoft David - English (United States)', 'en-US'),
    voice('Microsoft Aria Online (Natural) - English (United States)', 'en-US', {
      localService: false,
    }),
    voice('Google UK English Female', 'en-GB'),
    voice('Zarvox', 'en-US'),
    voice('Luciana', 'pt_BR'),
  ];

  test('prefere vozes naturais e do idioma exato', () => {
    const vm = new VoiceManager({ synth: createFakeSynth({ vozes: voices }) });
    const list = vm.list('en-US').map((v) => v.name);
    expect(list[0]).toContain('Aria Online (Natural)');
    expect(list.at(-1)).toBe('Zarvox'); // vozes "novidade" do macOS vão para o fim
    expect(list).toContain('Google UK English Female'); // mesmo idioma base serve como alternativa
  });

  test('entende códigos no formato do Android (pt_BR)', () => {
    const vm = new VoiceManager({ synth: createFakeSynth({ vozes: voices }) });
    expect(vm.choose('pt-BR').name).toBe('Luciana');
    expect(normalizeLanguage('pt_BR')).toBe('pt-br');
    expect(scoreVoice(voices[0], 'ja-JP')).toBe(-1);
    expect(normalizeLanguage(null)).toBe('');
    expect(baseLanguage('pt_BR')).toBe('pt');
  });

  test('ordena vozes equivalentes por nome e reconhece indicadores de qualidade', () => {
    const vm = new VoiceManager({
      synth: createFakeSynth({
        vozes: [voice('Equal Z', 'en-US'), voice('Equal A', 'en-US')],
      }),
    });
    expect(vm.list('en-US').map((v) => v.name)).toEqual(['Equal A', 'Equal Z']);
    expect(isHighQualityVoice(voice('Natural Voice', 'en-US'))).toBe(true);
    expect(isHighQualityVoice({})).toBe(false);
    expect(scoreVoice(voice('Compact Voice', 'en-US'), 'en-US')).toBe(91);
  });

  test('respeita a voz escolhida pelo usuário', () => {
    const prefs = {
      mapa: {},
      getVoice: (i) => prefs.mapa[i],
      setVoice: (i, uri) => (prefs.mapa[i] = uri),
    };
    const vm = new VoiceManager({ synth: createFakeSynth({ vozes: voices }), preferences: prefs });
    vm.setPreferred('en-US', voices[0].voiceURI);
    expect(vm.choose('en-US').name).toBe(voices[0].name);
  });

  test('aguarda as vozes carregarem de forma assíncrona', async () => {
    const synth = createFakeSynth({ vozes: [] });
    const vm = new VoiceManager({ synth });
    const promise = vm.carregar(1000);
    setTimeout(() => synth.setVoices(voices), 10);
    const loaded = await promise;
    expect(loaded).toHaveLength(voices.length);
    expect(vm.hasVoiceFor('en-US')).toBe(true);
    expect(vm.hasVoiceFor('ko-KR')).toBe(false);
  });

  test('funciona sem síntese de voz disponível', async () => {
    const vm = new VoiceManager({ synth: undefined });
    expect(vm.available).toBe(false);
    await expect(vm.carregar()).resolves.toEqual([]);
    expect(vm.choose('en-US')).toBeNull();
    const withoutGetVoices = new VoiceManager({ synth: {} });
    expect(withoutGetVoices.vozes).toEqual([]);
    withoutGetVoices.setPreferred('en-US', '');
  });

  test('usa o callback legado e tolera falhas ao consultar as vozes', () => {
    const synth = {
      getVoices: () => {
        throw new Error('indisponível');
      },
    };
    const vm = new VoiceManager({ synth });
    const changed = vi.fn();
    vm.onChange(changed);

    expect(vm.vozes).toEqual([]);
    synth.getVoices = () => voices;
    synth.onvoiceschanged();

    expect(changed).toHaveBeenCalledWith(voices);
    expect(vm.vozes).toEqual(voices);
  });
});

describe('Speaker', () => {
  test('fala com idioma, velocidade e a melhor voz', async () => {
    const synth = createFakeSynth({ vozes: [voice('Aria Natural', 'en-US')] });
    const vm = new VoiceManager({ synth });
    const speaker = new Speaker({ synth, Utterance: FakeUtterance, vozes: vm });
    await expect(speaker.speak('hello', { idioma: 'en-US', velocidade: 0.8 })).resolves.toBe(true);
    const u = synth.speechParts[0];
    expect(u).toMatchObject({ text: 'hello', lang: 'en-US', rate: 0.8 });
    expect(u.voice.name).toBe('Aria Natural');
    expect(speaker.active.size).toBe(0); // referência liberada ao terminar
  });

  test('não deixa o navegador escolher silenciosamente uma voz de outro idioma', async () => {
    const synth = createFakeSynth({ vozes: [voice('Aria Natural', 'en-US')] });
    const vm = new VoiceManager({ synth });
    const speaker = new Speaker({ synth, Utterance: FakeUtterance, vozes: vm });
    await expect(speaker.speak('bonjour', { idioma: 'fr-FR' })).resolves.toBe(false);
    expect(synth.speechParts).toHaveLength(0);
  });

  test('cancelar via AbortSignal interrompe a fala', async () => {
    const synth = createFakeSynth({ durationMs: 5000 });
    const speaker = new Speaker({ synth, Utterance: FakeUtterance });
    const control = new AbortController();
    const promise = speaker.speak('texto longo', { signal: control.signal });
    await new Promise((r) => setTimeout(r, 5));
    control.abort();
    await expect(promise).resolves.toBe(false);
    expect(synth.speaking).toBe(false);
  });

  test('uma nova fala cancela a anterior', async () => {
    const synth = createFakeSynth({ durationMs: 30 });
    const speaker = new Speaker({ synth, Utterance: FakeUtterance });
    const first = speaker.speak('um');
    await new Promise((r) => setTimeout(r, 5));
    const second = speaker.speak('dois');
    await expect(first).resolves.toBe(false);
    await expect(second).resolves.toBe(true);
  });

  test('retorna false sem síntese ou sem texto', async () => {
    expect(await new Speaker({ synth: undefined, Utterance: undefined }).speak('oi')).toBe(false);
    expect(
      await new Speaker({ synth: createFakeSynth(), Utterance: FakeUtterance }).speak('  ')
    ).toBe(false);
  });

  test('desbloqueia a síntese uma única vez e expõe o estado de fala', () => {
    const synth = createFakeSynth();
    const speaker = new Speaker({ synth, Utterance: FakeUtterance });

    expect(speaker.speaking).toBe(false);
    speaker.unlock();
    speaker.unlock();
    expect(synth.speechParts).toHaveLength(1);
    expect(synth.speechParts[0].volume).toBe(0);

    synth.speaking = true;
    expect(speaker.speaking).toBe(true);
    speaker.cancel();
    expect(synth.speaking).toBe(false);
  });

  test('tolera falhas do navegador ao desbloquear, cancelar e iniciar a fala', async () => {
    const synth = {
      cancel: () => {
        throw new Error('falha ao cancelar');
      },
      speak: () => {
        throw new Error('falha ao falar');
      },
    };
    const speaker = new Speaker({ synth, Utterance: FakeUtterance });

    expect(() => speaker.unlock()).not.toThrow();
    expect(() => speaker.cancel()).not.toThrow();
    await expect(speaker.speak('texto')).resolves.toBe(false);
    expect(speaker.active.size).toBe(0);
  });

  test('tempo-limite de segurança cresce com o texto e diminui com a velocidade', () => {
    expect(estimateDurationMs('a'.repeat(140), 1)).toBeGreaterThan(
      estimateDurationMs('a'.repeat(14), 1)
    );
    expect(estimateDurationMs('a'.repeat(140), 2)).toBeLessThan(
      estimateDurationMs('a'.repeat(140), 1)
    );
    expect(estimateDurationMs('', 0)).toBe(4000);
  });

  test('retorna sem falar se o sinal já foi cancelado ou cancela durante o carregamento', async () => {
    const synth = createFakeSynth();
    const control = new AbortController();
    const vm = { carregar: vi.fn(async () => control.abort()) };
    const speaker = new Speaker({ synth, Utterance: FakeUtterance, vozes: vm });
    control.abort();
    await expect(speaker.speak('hello', { signal: control.signal })).resolves.toBe(false);
    expect(vm.carregar).not.toHaveBeenCalled();

    const otherControl = new AbortController();
    const cancelingVoices = {
      carregar: vi.fn(async () => otherControl.abort()),
    };
    const speakerWhileLoading = new Speaker({
      synth,
      Utterance: FakeUtterance,
      vozes: cancelingVoices,
    });
    await expect(speakerWhileLoading.speak('hello', { signal: otherControl.signal })).resolves.toBe(
      false
    );
    expect(synth.speechParts).toHaveLength(0);
  });

  test('cancela antes de falar se o sinal for abortado durante a espera do navegador', async () => {
    const synth = createFakeSynth();
    synth.speaking = true;
    const speaker = new Speaker({ synth, Utterance: FakeUtterance });
    const control = new AbortController();
    const speech = speaker.speak('hello', { signal: control.signal });
    await new Promise((resolve) => setTimeout(resolve, 5));
    control.abort();

    await expect(speech).resolves.toBe(false);
    expect(synth.speechParts).toHaveLength(0);
  });

  test('retoma a síntese quando o navegador está pausado', async () => {
    const synth = createFakeSynth();
    synth.paused = true;
    const resume = vi.spyOn(synth, 'resume');
    const speaker = new Speaker({ synth, Utterance: FakeUtterance });
    const speech = speaker.speak('hello');
    await vi.waitFor(() => expect(synth.speechParts).toHaveLength(1));
    synth.speechParts[0].onend();
    await expect(speech).resolves.toBe(true);
    expect(resume).toHaveBeenCalledOnce();
  });
});

describe('TextReader', () => {
  let synth;
  let speaker;
  beforeEach(() => {
    synth = createFakeSynth({ durationMs: 15 });
    speaker = new Speaker({ synth, Utterance: FakeUtterance });
  });
  afterEach(() => vi.useRealTimers());

  const waitForState = (reader, state) =>
    vi.waitFor(() => expect(reader.state).toBe(state), { timeout: 2000, interval: 5 });

  test('calcula uma pausa de shadowing proporcional à duração estimada da frase', () => {
    expect(shadowingPauseMs('Hi.')).toBe(800);
    expect(shadowingPauseMs('A long sentence '.repeat(5), 0.7)).toBeGreaterThan(8000);
    expect(shadowingPauseMs(null, 0)).toBe(800);
    const longText = 'A long sentence '.repeat(5);
    expect(shadowingPauseMs(longText, 'inválido')).toBe(shadowingPauseMs(longText));
  });

  test('lê todas as frases em ordem e conclui', async () => {
    const changes = [];
    const reader = new TextReader(speaker, { onChange: (i) => changes.push(i) });
    reader.carregar('Um. Dois! Três?');
    reader.tocar();
    await waitForState(reader, READER_STATES.FINISHED);
    expect(synth.speechParts.map((u) => u.text)).toEqual(['Um.', 'Dois!', 'Três?']);
    expect(changes.at(-1)).toMatchObject({ state: 'concluido', total: 3 });
  });

  test('repete o intervalo A–B sem sair do intervalo até cancelar', async () => {
    const calls = [];
    const manual = {
      speak(text, { signal }) {
        return new Promise((resolve) => {
          calls.push({ texto: text, resolve });
          signal.addEventListener('abort', () => resolve(false), { once: true });
        });
      },
    };
    const reader = new TextReader(manual);
    reader.pauseBetweenPassagesMs = 0;
    reader.carregar('Um. Dois. Três. Quatro.');
    expect(reader.setLoopAB(1, 2)).toBe(true);
    expect(reader.setLoopAB(2, 1)).toBe(false);

    const playing = reader.tocar(1);
    for (const expected of ['Dois.', 'Três.', 'Dois.']) {
      await vi.waitFor(() => expect(calls.at(-1)?.texto).toBe(expected));
      calls.at(-1).resolve(true);
    }
    reader.parar();
    await playing;
    expect(calls.map(({ texto: text }) => text)).toEqual(['Dois.', 'Três.', 'Dois.']);
  });

  test('repete continuamente um trecho arbitrário dividido em frases até cancelar', async () => {
    const calls = [];
    const manual = {
      speak(text, { signal }) {
        return new Promise((resolve) => {
          calls.push({ texto: text, resolve });
          signal.addEventListener('abort', () => resolve(false), { once: true });
        });
      },
    };
    const reader = new TextReader(manual);
    reader.pauseBetweenPassagesMs = 0;
    reader.carregar('Um. Dois. Três. Quatro.');
    expect(reader.setTextLoop('Dois. Três.', 1)).toBe(true);

    const playing = reader.tocar(1);
    for (const expected of ['Dois.', 'Três.', 'Dois.']) {
      await vi.waitFor(() => expect(calls.at(-1)?.texto).toBe(expected));
      calls.at(-1).resolve(true);
    }
    reader.clearLoopAB();
    reader.pause();
    await playing;

    expect(calls.map(({ texto: text }) => text)).toEqual(['Dois.', 'Três.', 'Dois.']);
  });

  test('escada toca uma frase em velocidades temporárias sem alterar a preferência', async () => {
    const speeds = [];
    const manual = {
      speak: vi.fn(async (_text, { velocidade: speed }) => {
        speeds.push(speed);
        return true;
      }),
    };
    const reader = new TextReader(manual);
    reader.velocidade = 0.9;
    reader.carregar('Practice this sentence.');

    await reader.playLadder(0, [0.7, 1, 1.3]);

    expect(speeds).toEqual([0.7, 1, 1.3]);
    expect(reader.velocidade).toBe(0.9);
    expect(reader.state).toBe(READER_STATES.PAUSED);
  });

  test('aguarda a pausa configurada e aceita lista de velocidades vazia', async () => {
    vi.useFakeTimers();
    const manual = { speak: vi.fn().mockResolvedValue(true) };
    const reader = new TextReader(manual);
    reader.pauseBetweenPassagesMs = 10;
    reader.carregar('One. Two.');
    const reading = reader.tocar();
    await vi.advanceTimersByTimeAsync(30);
    await reading;

    expect(manual.speak).toHaveBeenCalledTimes(2);
    expect(reader.state).toBe(READER_STATES.FINISHED);
    await reader.playLadder(0, []);
    expect(reader.state).toBe(READER_STATES.FINISHED);
  });

  test('aplica a pausa de shadowing entre frases', async () => {
    vi.useFakeTimers();
    const manual = { speak: vi.fn().mockResolvedValue(true) };
    const reader = new TextReader(manual);
    reader.shadowingPause = true;
    reader.carregar('One sentence.');

    const reading = reader.tocar();
    await vi.advanceTimersByTimeAsync(2000);
    await reading;

    expect(manual.speak).toHaveBeenCalledOnce();
    expect(reader.state).toBe(READER_STATES.FINISHED);
  });

  test('cancelar durante a pausa evita avançar para a próxima frase', async () => {
    vi.useFakeTimers();
    const manual = { speak: vi.fn().mockResolvedValue(true) };
    const reader = new TextReader(manual);
    reader.pauseBetweenPassagesMs = 1000;
    reader.carregar('One. Two.');

    const reading = reader.tocar();
    await vi.advanceTimersByTimeAsync(0);
    reader.parar();
    await reading;

    expect(manual.speak).toHaveBeenCalledOnce();
    expect(reader.state).toBe(READER_STATES.STOPPED);
  });

  test('para a escada antes de iniciar se não houver trechos', async () => {
    const manual = { speak: vi.fn() };
    const reader = new TextReader(manual);
    await reader.playLadder();
    expect(manual.speak).not.toHaveBeenCalled();
  });

  test('interrompe a escada ao cancelar e reporta falha de fala', async () => {
    const reader = new TextReader({
      speak: vi.fn(
        (_text, { signal }) =>
          new Promise((resolve) =>
            signal.addEventListener('abort', () => resolve(false), { once: true })
          )
      ),
    });
    reader.carregar('One sentence.');
    const ladder = reader.playLadder();
    reader.parar();
    await ladder;
    expect(reader.state).toBe(READER_STATES.STOPPED);

    reader.speaker.speak = vi.fn().mockResolvedValue(false);
    await reader.playLadder();
    expect(reader.state).toBe(READER_STATES.ERROR);
  });

  test('mantém a frase atual ao repetir e aceita navegação depois da conclusão', async () => {
    let calls = 0;
    const reader = new TextReader({
      speak: vi.fn(async (_text, { signal }) => {
        calls++;
        if (calls === 2) reader.parar();
        return !signal.aborted;
      }),
    });
    reader.repeatPassage = true;
    reader.carregar('One. Two.');
    await reader.tocar();
    expect(calls).toBe(2);

    reader.speaker.speak = vi.fn().mockResolvedValue(true);
    reader.repeatPassage = false;
    reader.carregar('Only one.');
    await reader.tocar();
    expect(reader.state).toBe(READER_STATES.FINISHED);
    reader.goTo(0);
    expect(reader.state).toBe(READER_STATES.PAUSED);
  });

  test('pausar fora de reprodução não altera o estado', () => {
    const reader = new TextReader(speaker);
    reader.pause();
    expect(reader.state).toBe(READER_STATES.STOPPED);
  });

  test('pausar e retomar continua da mesma frase', async () => {
    // Speaker controlado manualmente: cada fala só termina quando o teste manda.
    const pending = [];
    const spoken = [];
    const manual = {
      speak(text, { signal }) {
        spoken.push(text);
        return new Promise((resolve) => {
          pending.push(resolve);
          signal?.addEventListener('abort', () => resolve(false));
        });
      },
    };
    const finishSpeech = async () => {
      pending.shift()(true);
      await new Promise((r) => setTimeout(r, 0));
    };

    const reader = new TextReader(manual);
    reader.carregar('Um. Dois. Três.');
    reader.tocar();
    await finishSpeech();
    expect(reader.indice).toBe(1);
    expect(spoken).toEqual(['Um.', 'Dois.']);

    reader.pause();
    expect(reader.state).toBe(READER_STATES.PAUSED);
    pending.length = 0;
    reader.resume();
    expect(spoken).toEqual(['Um.', 'Dois.', 'Dois.']); // recomeça a frase interrompida
    await finishSpeech();
    await finishSpeech();
    expect(reader.state).toBe(READER_STATES.FINISHED);
    expect(spoken.at(-1)).toBe('Três.');
  });

  test('navegar entre frases quando pausado não fala', () => {
    const reader = new TextReader(speaker);
    reader.carregar('Um. Dois. Três.');
    reader.proximo();
    reader.proximo();
    reader.proximo();
    expect(reader.indice).toBe(2);
    reader.anterior();
    expect(reader.indice).toBe(1);
    expect(synth.speechParts).toHaveLength(0);
  });

  test('navegar durante a reprodução reinicia no trecho escolhido', async () => {
    const spoken = [];
    const reader = new TextReader({
      speak: vi.fn(async (text) => {
        spoken.push(text);
        return true;
      }),
    });
    reader.carregar('One. Two. Three.');
    reader.tocar();
    reader.goTo(2);

    await waitForState(reader, READER_STATES.FINISHED);
    expect(spoken).toContain('Three.');
    expect(reader.indice).toBe(2);
  });

  test('repetir a frase atual não avança', async () => {
    const reader = new TextReader(speaker);
    reader.carregar('Repete. Outra.');
    reader.repeatPassage = true;
    reader.tocar();
    await vi.waitFor(() => expect(synth.speechParts.length).toBeGreaterThanOrEqual(3));
    reader.parar();
    expect(new Set(synth.speechParts.map((u) => u.text))).toEqual(new Set(['Repete.']));
  });

  test('para com erro se a voz falhar repetidamente', async () => {
    const broken = { speak: async () => false };
    const reader = new TextReader(broken);
    reader.carregar('A. B. C. D.');
    await reader.tocar();
    expect(reader.state).toBe(READER_STATES.ERROR);
  });

  test('ignora comandos sem trechos e limita a navegação ao intervalo válido', () => {
    const reader = new TextReader(speaker);
    expect(reader.carregar('   ')).toEqual([]);
    reader.tocar();
    reader.proximo();
    reader.anterior();
    expect(reader.state).toBe(READER_STATES.STOPPED);

    reader.carregar('Um. Dois.');
    reader.goTo(-3);
    expect(reader.indice).toBe(0);
    reader.goTo(20);
    expect(reader.indice).toBe(1);
    reader.proximo();
    expect(reader.indice).toBe(1);
    reader.anterior();
    expect(reader.indice).toBe(0);
  });

  test('alterar velocidade e idioma reinicia o trecho atual; retomar após conclusão começa do início', async () => {
    const calls = [];
    const manual = {
      speak(text, options) {
        return new Promise((resolve) => {
          const call = { texto: text, options, resolve };
          calls.push(call);
          options.signal.addEventListener('abort', () => resolve(false), { once: true });
        });
      },
    };
    const reader = new TextReader(manual);
    reader.carregar('First. Second.');
    reader.tocar(1);
    expect(calls[0].texto).toBe('Second.');

    reader.setSpeed(0.8);
    expect(calls.at(-1).options.velocidade).toBe(0.8);
    reader.setLanguage('fr-FR');
    expect(calls.at(-1).options.idioma).toBe('fr-FR');
    reader.parar();
    expect(reader.state).toBe(READER_STATES.STOPPED);

    const fast = new TextReader(speaker);
    fast.carregar('Done.');
    fast.tocar();
    await waitForState(fast, READER_STATES.FINISHED);
    fast.resume();
    expect(fast.state).toBe(READER_STATES.PLAYING);
    await waitForState(fast, READER_STATES.FINISHED);
  });
});

describe('leitor de texto: comandos avulsos', () => {
  test('alterna, reinicia, recusa trechos vazios e para de avisar depois de destruído', async () => {
    const calls = [];
    const manual = {
      speak(text, { signal }) {
        return new Promise((resolve) => {
          calls.push(text);
          signal.addEventListener('abort', () => resolve(false), { once: true });
        });
      },
    };
    const changes = [];
    const reader = new TextReader(manual, { onChange: (info) => changes.push(info.state) });
    reader.pauseBetweenPassagesMs = 0;
    reader.carregar('Um. Dois. Três.');

    expect(reader.setTextLoop('   ')).toBe(false);
    expect(reader.setTextLoop('Dois.', 'atual')).toBe(true);
    reader.clearLoopAB();

    reader.goTo(2);
    reader.alternar();
    await vi.waitFor(() => expect(calls.at(-1)).toBe('Três.'));
    reader.reiniciar();
    await vi.waitFor(() => expect(calls.at(-1)).toBe('Um.'));
    reader.alternar();
    expect(reader.state).toBe(READER_STATES.PAUSED);
    reader.reiniciar();
    expect(reader.indice).toBe(0);

    reader.destroy();
    const total = changes.length;
    reader.goTo(1);
    expect(changes).toHaveLength(total);
  });
});

describe('vozes: desempates e preferências', () => {
  test('prefere a voz padrão do sistema, aceita vozes sem nome e ignora preferências apagadas', () => {
    const withoutName = { lang: 'en-US', voiceURI: 'sem-nome' };
    const fallback = { lang: 'en-US', name: 'Sistema', voiceURI: 'padrao', default: true };
    expect(scoreVoice(fallback, 'en-US')).toBeGreaterThan(scoreVoice(withoutName, 'en-US'));

    const saved = {};
    const vm = new VoiceManager({
      synth: createFakeSynth({ vozes: [withoutName, fallback] }),
      preferences: {
        getVoice: (language) => saved[language],
        setVoice: (language, uri) => (saved[language] = uri),
      },
    });
    vm.vozes = [withoutName, fallback];

    vm.setPreferred('en-US', 'removida');
    expect(vm.choose('en-US')).toBe(fallback);
    vm.setPreferred('en-US', '');
    expect(saved['en-US']).toBeNull();
    expect(new VoiceManager({ synth: null }).choose('en-US')).toBeNull();
  });
});
