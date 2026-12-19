import { TextReader, READER_STATES } from '../js/audio/reader.js';
import { askVoiceConsent } from '../js/ui/voiceConsent.js';
import { speaker as shared } from '../js/audio/index.js';
import { pronounce } from '../js/screens/study/listening.js';
import { translate, catalogKeys } from '../js/services/i18n.js';
import { UI_LANGUAGES } from '../js/config.js';

import { expect, test, vi } from 'vitest';
import { Speaker } from '../js/audio/speaker.js';
import { VoiceManager } from '../js/audio/voices.js';
import { FakeUtterance, createFakeSynth, voice } from './helpers/fakeSpeech.js';

const local = voice('Ana', 'pt-BR');
const online = voice('Clara Natural', 'pt-BR', { localService: false });
const options = { idioma: 'pt-BR' };
function setup(list = [local, online], ask = vi.fn(async () => 'silent')) {
  const synth = createFakeSynth({ vozes: list, durationMs: 1 });
  const vozes = new VoiceManager({ synth });
  const speaker = new Speaker({ synth, Utterance: FakeUtterance, vozes, ask });
  return { speaker, synth, ask, vozes };
}

test('recusa impede a síntese automática e manual durante a visita', async () => {
  const { speaker, synth, ask } = setup();
  await speaker.speak('teste', options);
  await speaker.speak('outro', { ...options, voice: online });
  await speaker.speak('local', { ...options, voice: local });
  expect(synth.speechParts).toEqual([]);
  expect(ask).toHaveBeenCalledTimes(1);
});

test('só fala após o aceite, inclusive em troca automática e nova visita', async () => {
  const { speaker, synth } = setup([local], askVoiceConsent);
  speaker.unlock();
  expect(synth.speechParts[0].voice).toBe(local);
  await speaker.speak('primeira', options);
  synth.setVoices([local, online]);
  const speech = speaker.speak('segunda', options);
  await vi.waitFor(() => expect(document.querySelector('dialog')).toBeTruthy());
  const dialog = document.querySelector('dialog');
  expect(dialog.textContent).toContain('Clara Natural');
  expect(dialog.textContent).toContain('Usar voz local (Ana)');
  expect(synth.speechParts.map((u) => u.voice)).toEqual([local, local]);
  dialog.returnValue = 'online';
  dialog.dispatchEvent(new Event('close'));
  expect(await speech).toBe(true);
  await speaker.speak('terceira', { voice: online });
  expect(synth.speechParts.slice(-2).every((u) => u.voice === online)).toBe(true);
  const next = setup([online]);
  next.speaker.unlock();
  await next.speaker.speak('quarta', options);
  expect(next.ask).toHaveBeenCalledOnce();
  expect(next.synth.speechParts).toHaveLength(0);
});

test('troca manual oferece alternativa local, sem recorrer à rede se ela desaparecer', async () => {
  const { speaker, synth, ask } = setup(
    undefined,
    vi.fn(async () => 'local')
  );
  await speaker.speak('um', { voice: local });
  expect(ask).not.toHaveBeenCalled();
  await speaker.speak('dois', { voice: online });
  await speaker.speak('três', options);
  synth.setVoices([online]);
  expect(await speaker.speak('quatro', options)).toBeNull();
  expect(ask).toHaveBeenCalledOnce();
  expect(synth.speechParts.map((u) => u.voice)).toEqual([local, local, local]);
});

test('origem desconhecida, sem alternativa local, pode ser cancelada e abortada', async () => {
  const { speaker, synth } = setup(
    [voice('Teste', 'pt-BR', { localService: undefined })],
    askVoiceConsent
  );
  for (const action of ['cancel', 'submitWithoutButton', 'abort', 'stop']) {
    const control = new AbortController();
    const speech = speaker.speak('exemplo', { ...options, signal: control.signal });
    await vi.waitFor(() => expect(document.querySelector('dialog')).toBeTruthy());
    const dialog = document.querySelector('dialog');
    expect(dialog.textContent).toContain('não informou');
    expect(dialog.textContent).not.toContain('Usar voz local');
    if (action === 'cancel') dialog.dispatchEvent(new Event('cancel'));
    else if (action === 'submitWithoutButton') {
      const event = new SubmitEvent('submit', { bubbles: true, cancelable: true });
      dialog.querySelector('form').dispatchEvent(event);
      expect(event.defaultPrevented).toBe(true);
      expect(document.querySelector('dialog')).toBeNull();
    } else if (action === 'abort') control.abort();
    else speaker.cancel();
    expect(await speech).toBeNull();
    expect(speaker.choice).toBeNull();
    expect(document.querySelector('dialog')).toBeNull();
  }
  expect(synth.speechParts).toHaveLength(0);
});

test('recusa vale no próximo gesto mesmo com o evento close atrasado', async () => {
  const ask = vi.fn(askVoiceConsent);
  const { speaker, synth } = setup([voice('Teste', 'pt-BR', { localService: undefined })], ask);
  const first = speaker.speak('exemplo', options);
  await vi.waitFor(() => expect(ask).toHaveBeenCalledOnce());
  const dialog = document.querySelector('dialog');
  const submitter = dialog.querySelector('[value="silent"]');
  dialog
    .querySelector('form')
    .dispatchEvent(new SubmitEvent('submit', { submitter, bubbles: true, cancelable: true }));
  await new Promise((resolve) => setTimeout(resolve, 0));
  const second = speaker.speak('outro', options);
  dialog.dispatchEvent(new Event('close'));
  await first;
  speaker.cancel();
  await second;
  expect(ask).toHaveBeenCalledOnce();
  expect(speaker.choice).toBe('silent');
  expect(synth.speechParts).toEqual([]);
});

test('voz sem nome e alternativa sem nome usam idioma e texto seguro', async () => {
  const control = new AbortController();
  const result = askVoiceConsent({ ...online, name: '' }, { ...local, name: '' }, control.signal);
  expect(document.querySelector('dialog').textContent).toContain('Usar voz local (pt-BR)');
  control.abort();
  expect(await result).toBeNull();
});

test('não envia a voz removida durante a pergunta nem aceita resposta obsoleta', async () => {
  const { speaker, synth } = setup([online], async () => {
    synth.setVoices([local]);
    return 'online';
  });
  expect(await speaker.speak('teste', options)).toBeNull();
  expect(synth.speechParts).toHaveLength(0);
  const other = setup([online], async () => {
    other.speaker.cancel();
    return 'online';
  });
  expect(await other.speaker.speak('teste', options)).toBeNull();
  expect(other.speaker.choice).toBeNull();
  const raw = new Speaker({ synth, Utterance: FakeUtterance });
  expect(await raw.speak('teste', { voice: online })).toBeNull();
});

test('recusa pausa as duas leituras sem erro nem avanço', async () => {
  const { speaker } = setup([online]);
  const reader = new TextReader(speaker);
  reader.carregar('Olá. Bom dia.', options);
  await reader.tocar();
  expect(reader.state).toBe(READER_STATES.PAUSED);
  await reader.playLadder();
  expect(reader.state).toBe(READER_STATES.PAUSED);
  expect(reader.indice).toBe(0);
});

test('cancelar pausa o avanço automático sem aviso de voz ausente', async () => {
  const spy = vi.spyOn(shared, 'speak').mockResolvedValue(null);
  const screen = { config: { repeticoes: 1 }, sessao: { pause: vi.fn() } };
  try {
    await pronounce(screen, 'teste', new AbortController().signal);
    await pronounce(screen, 'teste');
    expect(screen.sessao.pause).toHaveBeenCalledOnce();
    expect(screen.voiceNoticeShown).toBeUndefined();
  } finally {
    spy.mockRestore();
  }
});

test('ajuda e opções de voz em todos os idiomas da interface', () => {
  for (const lang of Object.keys(UI_LANGUAGES).filter((k) => k !== 'pt-BR')) {
    for (const key of [
      'Permitir o uso de vozes online?',
      'A voz selecionada, {voice}, é online.',
      'O navegador não informou se a voz selecionada é local.',
      'Para gerar o áudio, o navegador pode enviar o texto ao fornecedor da voz. Sua escolha vale só para esta visita.',
      'Permitir vozes online',
      'Usar voz local ({voice})',
      'Estudar sem áudio',
      'Antes de usar vozes online, o app pede sua autorização. Você pode escolher uma voz local disponível ou estudar sem áudio.',
    ])
      expect(catalogKeys(lang)).toContain(key);
    expect(translate('Permitir o uso de vozes online?', lang)).not.toBe(
      'Permitir o uso de vozes online?'
    );
  }
});
