/**
 * Prompt 19: aviso quando falta voz para o idioma do material, com instruções de instalação.
 * Regra pura (`voiceStatus`), espera das vozes (`settled`), sistema detectado, aviso nas telas
 * e textos nos oito idiomas.
 */
import { mountScreen } from './helpers/screens.js';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import {
  VOICE_STATUS,
  VoiceManager,
  pickVoice,
  rankVoices,
  voiceStatus,
} from '../js/audio/voices.js';
import { SYSTEMS, detectSystem, installHelp } from '../js/audio/voice-help.js';
import { bindVoiceStatus, voiceStatusBox, voiceStatusContent } from '../js/ui/components.js';
import { speaker, voices } from '../js/audio/index.js';
import { settings } from '../js/services/settings.js';
import { applyUiLanguage, catalogKeys, translate } from '../js/services/i18n.js';
import { UI_LANGUAGES } from '../js/config.js';
import { StudyScreen } from '../js/screens/StudyScreen.js';
import { TextScreen } from '../js/screens/TextScreen.js';
import { setNavigator } from '../js/core/nav.js';
import { createFakeSynth, voice } from './helpers/fakeSpeech.js';

const { NONE, BASE, VARIANT, ONLINE_ONLY } = VOICE_STATUS;

const david = voice('Microsoft David', 'en-US');
const aria = voice('Microsoft Aria Online (Natural)', 'en-US', { localService: false });
const googleUk = voice('Google UK English Female', 'en-GB', { localService: false });
const luciana = voice('Luciana', 'pt_BR');

describe('voiceStatus: a regra', () => {
  test('voz da variante pedida', () => {
    const status = voiceStatus([david, aria, luciana], 'en-US');
    expect(status.state).toBe(VARIANT);
    expect(status.voice).toBe(aria); // a natural online ganha, mas há voz local
    expect(status.lang).toBe('en-us');
  });

  test('só voz de outra variante: avisa qual é usada', () => {
    const status = voiceStatus([david, luciana], 'en-GB');
    expect(status).toMatchObject({ state: BASE, voice: david, lang: 'en-us' });
  });

  test('só voz online do idioma', () => {
    expect(voiceStatus([googleUk], 'en-GB').state).toBe(ONLINE_ONLY);
    // Online e de outra variante: o que pesa é precisar de internet.
    expect(voiceStatus([googleUk], 'en-US')).toMatchObject({ state: ONLINE_ONLY, lang: 'en-gb' });
    // Havendo voz local, a online escolhida não gera o aviso de internet.
    expect(voiceStatus([googleUk, voice('Daniel', 'en-GB')], 'en-GB').state).toBe(VARIANT);
  });

  test('nenhuma voz: nunca usa a voz de outro idioma', () => {
    expect(voiceStatus([david, luciana], 'fr-FR')).toEqual({
      state: NONE,
      voice: null,
      lang: null,
    });
    expect(voiceStatus([], 'en-US').state).toBe(NONE);
    expect(voiceStatus(undefined, 'en-US').state).toBe(NONE);
    // A preferência guardada para outro idioma não vale.
    expect(pickVoice([david, luciana], 'fr-FR', luciana.voiceURI)).toBeNull();
  });

  test('desempata vozes sem nome sem quebrar a ordenação', () => {
    const unnamed = (uri) => ({ lang: 'en-US', voiceURI: uri, localService: true });
    const named = voice('Alex', 'en-US');
    const ranked = rankVoices([unnamed('x'), named, unnamed('y')], 'en-US');
    expect(ranked).toHaveLength(3);
    expect(ranked.at(-1)).toBe(named);
  });

  test('respeita a voz escolhida pela pessoa', () => {
    expect(voiceStatus([david, aria], 'en-US', david.voiceURI).voice).toBe(david);
    expect(pickVoice([david, aria], 'en-US', 'apagada')).toBe(aria);
  });

  test('códigos do Android (pt_BR) e escritas não latinas', () => {
    expect(voiceStatus([luciana], 'pt-BR').state).toBe(VARIANT);
    expect(voiceStatus([luciana], 'pt-PT').state).toBe(BASE);
    const kyoko = voice('Kyoko', 'ja-JP');
    const yuna = voice('Yuna', 'ko_KR');
    const meiJia = voice('Mei-Jia', 'zh-TW');
    const milena = voice('Milena', 'ru-RU', { localService: false });
    const list = [kyoko, yuna, meiJia, milena, david];
    expect(voiceStatus(list, 'ja-JP')).toMatchObject({ state: VARIANT, voice: kyoko });
    expect(voiceStatus(list, 'ko-KR')).toMatchObject({ state: VARIANT, voice: yuna });
    expect(voiceStatus(list, 'zh-CN')).toMatchObject({ state: BASE, lang: 'zh-tw' });
    expect(voiceStatus(list, 'ru-RU').state).toBe(ONLINE_ONLY);
    expect(voiceStatus([david], 'ja-JP').state).toBe(NONE);
  });
});

describe('VoiceManager: espera das vozes', () => {
  afterEach(() => vi.useRealTimers());

  test('lista vazia: conclui depois do tempo de espera e avisa quem acompanha', async () => {
    vi.useFakeTimers();
    const vm = new VoiceManager({ synth: createFakeSynth({ vozes: [] }) });
    const heard = vi.fn();
    vm.onChange(heard);
    expect(vm.settled).toBe(false);
    const loading = vm.carregar(1000);
    await vi.advanceTimersByTimeAsync(999);
    expect(vm.settled).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    await expect(loading).resolves.toEqual([]);
    expect(vm.settled).toBe(true);
    expect(heard).toHaveBeenCalledWith([]);
    expect(vm.status('en-US').state).toBe(NONE);
  });

  test('as vozes que chegam depois pelo voiceschanged mudam a situação', async () => {
    vi.useFakeTimers();
    const synth = createFakeSynth({ vozes: [] });
    const vm = new VoiceManager({ synth });
    const loading = vm.carregar(2500);
    await vi.advanceTimersByTimeAsync(2500);
    await loading;
    expect(vm.status('en-GB').state).toBe(NONE);
    synth.setVoices([david]);
    expect(vm.status('en-GB').state).toBe(BASE);
    synth.setVoices([david, voice('Daniel', 'en-GB')]);
    expect(vm.status('en-GB').state).toBe(VARIANT);
  });

  test('as vozes que chegam antes do fim da espera não disparam o aviso', async () => {
    vi.useFakeTimers();
    const synth = createFakeSynth({ vozes: [] });
    const vm = new VoiceManager({ synth });
    const heard = vi.fn();
    vm.onChange(heard);
    const loading = vm.carregar(2500);
    synth.setVoices([david]);
    await expect(loading).resolves.toEqual([david]);
    expect(vm.settled).toBe(true);
    expect(heard).toHaveBeenCalledTimes(1);
  });

  test('sem síntese, já está concluído e usa a preferência da pessoa', () => {
    expect(new VoiceManager({ synth: undefined }).settled).toBe(true);
    const vm = new VoiceManager({
      synth: createFakeSynth({ vozes: [david, aria] }),
      preferences: { getVoice: () => david.voiceURI },
    });
    expect(vm.status('en-US').voice).toBe(david);
    expect(vm.choose('en-US')).toBe(david);
  });
});

const UA = {
  windows:
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
  macos:
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15',
  android:
    'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36',
  ios: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1',
  linux: 'Mozilla/5.0 (X11; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0',
  chromeos:
    'Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
};

describe('instruções por sistema', () => {
  test.each(['windows', 'macos', 'android', 'ios', 'linux'])('reconhece %s', (system) => {
    expect(detectSystem({ userAgent: UA[system] })).toBe(system);
  });

  test('iPadOS se apresenta como Mac com toque; plataformas sem user agent', () => {
    expect(detectSystem({ userAgent: UA.macos, maxTouchPoints: 5 })).toBe('ios');
    expect(detectSystem({ platform: 'iPad' })).toBe('ios');
    expect(detectSystem({ platform: 'MacIntel' })).toBe('macos');
    expect(detectSystem({ platform: 'Win32' })).toBe('windows');
    expect(detectSystem({ platform: 'Linux x86_64' })).toBe('linux');
    expect(detectSystem({ userAgent: UA.chromeos })).toBeNull();
    expect(detectSystem()).toBeNull();
  });

  test('passos curtos do sistema detectado e os outros sistemas', () => {
    const { current, others } = installHelp('linux');
    expect(current.nome).toBe('Linux');
    expect(current.comando).toContain('speech-dispatcher espeak-ng');
    expect(others.map((s) => s.id)).toEqual(['windows', 'macos', 'android', 'ios']);
    expect(installHelp(null)).toMatchObject({ current: null });
    expect(installHelp(null).others).toHaveLength(5);
    for (const system of Object.values(SYSTEMS)) {
      expect(system.passos.length).toBeGreaterThanOrEqual(2);
      expect(system.passos.length).toBeLessThanOrEqual(4);
    }
  });
});

describe('aviso de voz na tela', () => {
  let root;
  const render = (status, language, system) => {
    const content = voiceStatusContent(status, language, system);
    root.innerHTML = String(content);
    return String(content);
  };

  beforeEach(() => {
    settings._reset();
    document.body.innerHTML = '<main id="app"></main>';
    root = document.getElementById('app');
  });

  afterEach(() => {
    vi.restoreAllMocks();
    voices.vozes = [];
    applyUiLanguage('pt-BR');
    document.body.innerHTML = '';
  });

  test('sem voz: passos do sistema detectado, outros sistemas e o lembrete do Kokoro', () => {
    render({ state: NONE, lang: null }, 'en-GB', 'windows');
    expect(root.textContent).toContain('Nenhuma voz de Inglês (Reino Unido) neste dispositivo.');
    expect(root.textContent).toContain('Kokoro');
    const help = root.querySelector('.voice-status__help');
    expect(help.querySelector('summary').textContent).toBe('Como instalar uma voz');
    expect(help.querySelector('.voice-status__system').textContent).toBe('Windows');
    expect(help.querySelector('li').textContent).toBe('Abra Configurações › Hora e idioma › Fala.');
    expect(help.textContent).toContain('instale uma voz de Inglês (Reino Unido).');
    const others = root.querySelector('.voice-status__others');
    expect(others.open).toBe(false);
    expect(others.textContent).toContain('iPhone e iPad');
    expect(others.textContent).toContain('sudo apt install speech-dispatcher espeak-ng');
    expect(others.textContent).not.toContain('Hora e idioma');
  });

  test('sem voz e sistema desconhecido: abre a lista de todos os sistemas', () => {
    render({ state: NONE, lang: null }, 'ja-JP', null);
    expect(root.textContent).not.toContain('Kokoro');
    expect(root.querySelector('.voice-status__others').open).toBe(true);
    expect(root.querySelectorAll('.voice-status__system')).toHaveLength(5);
    expect(root.textContent).toContain('Escolha Japonês e baixe uma voz.');
  });

  test('outra variante e só online: avisos discretos; voz da variante: nada', () => {
    render({ state: BASE, lang: 'en-us' }, 'en-GB', 'windows');
    expect(root.textContent).toContain('Sem voz de Inglês (Reino Unido) neste dispositivo.');
    expect(root.textContent).toContain('Usando uma voz de Inglês (EUA).');
    render({ state: BASE, lang: 'en-au' }, 'en-GB', 'windows');
    expect(root.textContent).toContain('Usando uma voz de en-au.');
    render({ state: ONLINE_ONLY, lang: 'ru-ru' }, 'ru-RU', 'windows');
    expect(root.textContent).toBe('A voz de Russo deste dispositivo precisa de internet.');
    expect(render({ state: VARIANT, lang: 'en-us' }, 'en-US', 'windows')).toBe('');
  });

  test('acompanha as vozes: aparece, some quando a voz chega e volta ao trocar o idioma', async () => {
    vi.spyOn(speaker, 'available', 'get').mockReturnValue(true);
    const settled = vi.spyOn(voices, 'settled', 'get').mockReturnValue(false);
    let resolveLoading;
    vi.spyOn(voices, 'carregar').mockReturnValue(new Promise((r) => (resolveLoading = r)));
    let changed;
    const off = vi.fn();
    vi.spyOn(voices, 'onChange').mockImplementation((fn) => ((changed = fn), off));
    voices.vozes = [];
    root.innerHTML = String(voiceStatusBox());
    const box = root.querySelector('[data-voice-status]');
    expect(box.getAttribute('role')).toBe('status');
    let language = 'en-GB';
    const binding = bindVoiceStatus(root, () => language, { userAgent: UA.android });

    // Enquanto as vozes carregam, não há alarme.
    expect(box.hidden).toBe(true);
    settled.mockReturnValue(true);
    resolveLoading([]);
    await Promise.resolve();
    await Promise.resolve();
    expect(box.hidden).toBe(false);
    expect(box.classList.contains('voice-status--none')).toBe(true);
    expect(box.querySelector('.voice-status__system').textContent).toBe('Android');

    // Sem mudança, não redesenha: o "Como instalar" aberto continua aberto.
    box.querySelector('.voice-status__help').open = true;
    changed([]);
    expect(box.querySelector('.voice-status__help').open).toBe(true);

    voices.vozes = [david];
    changed(voices.vozes);
    expect(box.hidden).toBe(false);
    expect(box.classList.contains('voice-status--none')).toBe(false);
    expect(box.textContent).toContain('Usando uma voz de Inglês (EUA).');

    language = 'en-US';
    binding.update();
    expect(box.hidden).toBe(true);
    expect(box.textContent).toBe('');

    language = 'fr-FR';
    binding.update();
    expect(box.hidden).toBe(false);
    binding.destroy();
    expect(off).toHaveBeenCalled();
  });

  test('sem síntese no navegador, o aviso fica com o seletor de voz', () => {
    vi.spyOn(speaker, 'available', 'get').mockReturnValue(false);
    root.innerHTML = String(voiceStatusBox());
    bindVoiceStatus(root, () => 'en-US', undefined).destroy();
    expect(root.querySelector('[data-voice-status]').hidden).toBe(true);
  });

  test.each(Object.keys(UI_LANGUAGES).filter((l) => l !== 'pt-BR'))(
    'textos traduzidos em %s',
    (language) => {
      const texts = [
        'Nenhuma voz de {t} neste dispositivo.',
        'O app não usa a voz de outro idioma: instale uma voz de {t} para ouvir o material.',
        'O MP3 com o Kokoro funciona em inglês mesmo sem voz instalada.',
        'Como instalar uma voz',
        'Outros sistemas',
        'Sem voz de {t} neste dispositivo.',
        'Usando uma voz de {t}.',
        'A voz de {t} deste dispositivo precisa de internet.',
        'iPhone e iPad',
        ...Object.values(SYSTEMS).flatMap((s) => s.passos),
      ];
      const keys = new Set(catalogKeys(language));
      expect(texts.filter((text) => !keys.has(text))).toEqual([]);
      for (const text of texts.filter((t) => t.includes('{t}'))) {
        // O nome do idioma também é traduzido.
        const translated = translate(text.replace('{t}', 'Japonês'), language);
        expect(translated, text).not.toContain('Japonês');
      }
      expect(translate('Como instalar uma voz', language)).not.toBe('Como instalar uma voz');
    }
  );

  test('em russo, nada do aviso fica em português', () => {
    const latin = (text) =>
      /\p{Script=Latin}{2,}/u.test(
        text.replace(
          /\b(?:Windows|macOS|Android|iPhone|iPad|Linux|Google|Kokoro|MP3|sudo|apt|install|speech-dispatcher|espeak-ng)\b/g,
          ''
        )
      );
    const leftovers = new Set();
    for (const [status, language] of [
      [{ state: NONE }, 'en-US'],
      [{ state: NONE }, 'ko-KR'],
      [{ state: BASE, lang: 'pt-br' }, 'pt-PT'],
      [{ state: ONLINE_ONLY, lang: 'zh-cn' }, 'zh-CN'],
    ]) {
      render(status, language, 'windows');
      applyUiLanguage('ru-RU');
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const text = walker.currentNode.nodeValue.trim();
        if (latin(text)) leftovers.add(text);
      }
      applyUiLanguage('pt-BR');
    }
    expect([...leftovers]).toEqual([]);
  });
});

describe('aviso de voz nas telas de estudo e de texto', () => {
  beforeEach(() => {
    settings._reset();
    localStorage.clear();
    setNavigator(vi.fn());
    HTMLElement.prototype.scrollTo ||= () => {};
    document.body.innerHTML = '<main id="app"></main>';
    vi.spyOn(speaker, 'available', 'get').mockReturnValue(true);
    vi.spyOn(speaker, 'speak').mockResolvedValue(false);
    voices.vozes = [];
  });

  afterEach(() => {
    vi.restoreAllMocks();
    voices.vozes = [];
  });

  const boxes = () => [...document.querySelectorAll('[data-voice-status]')];

  test('estudo: ao escolher o idioma e durante a sessão', () => {
    const screen = mountScreen(
      new StudyScreen('palavras', { itens: ['apple', 'house'] }),
      document.getElementById('app')
    );
    const [box] = boxes();
    expect(box.hidden).toBe(false);
    expect(box.textContent).toContain('Nenhuma voz de Inglês (EUA)');
    // Depois do botão, para crescer sem o empurrar enquanto as vozes chegam.
    const start = document.getElementById('btnStart');
    expect(start.compareDocumentPosition(box)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);

    voices.vozes = [voice('Daniel', 'en-GB')];
    const select = document.getElementById('cfgLanguage');
    select.value = 'en-GB';
    select.dispatchEvent(new Event('change'));
    expect(box.hidden).toBe(true);

    select.value = 'it-IT';
    select.dispatchEvent(new Event('change'));
    expect(box.textContent).toContain('Nenhuma voz de Italiano');

    document.getElementById('btnStart').click();
    expect(boxes()).toHaveLength(1);
    expect(boxes()[0].textContent).toContain('Nenhuma voz de Italiano');
    screen.unmount();
  });

  test('texto: no editor e na leitura', () => {
    const screen = mountScreen(new TextScreen(), document.getElementById('app'));
    const select = document.getElementById('textLanguage');
    select.value = 'ko-KR';
    select.dispatchEvent(new Event('change'));
    expect(boxes()[0].textContent).toContain('Nenhuma voz de Coreano');

    document.getElementById('textContent').value = 'One. Two.';
    document.getElementById('textContent').dispatchEvent(new Event('input'));
    document.getElementById('btnGoListen').click();
    expect(boxes()[0].textContent).toContain('Nenhuma voz de Coreano');

    voices.vozes = [voice('Yuna', 'ko-KR')];
    const reader = document.getElementById('readerLanguage');
    reader.value = 'ko-KR';
    reader.dispatchEvent(new Event('change'));
    expect(boxes()[0].hidden).toBe(true);
    screen.unmount();
  });
});
