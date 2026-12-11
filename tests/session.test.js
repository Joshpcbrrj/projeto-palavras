import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { SESSION_STATES, StudySession } from '../js/study/session.js';

describe('StudySession', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  function create(options = {}) {
    const shown = [];
    const spoken = [];
    const session = new StudySession({
      itens: ['um', 'dois', 'três'],
      intervalMs: 1000,
      speak: async (item) => spoken.push(item),
      onShow: (item) => shown.push(item),
      ...options,
    });
    return { sessao: session, shown, spoken };
  }

  test('percorre todos os itens no intervalo configurado e conclui', async () => {
    const onFinish = vi.fn();
    const { sessao: session, shown, spoken } = create({ onFinish });
    session.iniciar();
    await vi.advanceTimersByTimeAsync(0);
    expect(shown).toEqual(['um']);
    await vi.advanceTimersByTimeAsync(1000);
    expect(shown).toEqual(['um', 'dois']);
    await vi.advanceTimersByTimeAsync(2000);
    expect(shown).toEqual(['um', 'dois', 'três']);
    expect(spoken).toEqual(['um', 'dois', 'três']);
    expect(session.state).toBe(SESSION_STATES.FINISHED);
    expect(onFinish).toHaveBeenCalledTimes(1);
  });

  test('pausar realmente para o temporizador (bug antigo: o timer continuava)', async () => {
    const { sessao: session, shown } = create();
    session.iniciar();
    await vi.advanceTimersByTimeAsync(0);
    session.pause();
    await vi.advanceTimersByTimeAsync(10_000);
    expect(shown).toEqual(['um']);
    expect(session.state).toBe(SESSION_STATES.PAUSED);
  });

  test('retomar várias vezes não cria laços paralelos', async () => {
    const { sessao: session, shown } = create({ itens: ['a', 'b', 'c', 'd', 'e'] });
    session.iniciar();
    await vi.advanceTimersByTimeAsync(0);
    for (let i = 0; i < 5; i++) {
      session.pause();
      session.resume();
    }
    await vi.advanceTimersByTimeAsync(0);
    await vi.advanceTimersByTimeAsync(1000);
    // Um único laço: após 1 intervalo, apenas um avanço.
    expect(session.indice).toBe(1);
    expect(shown.at(-1)).toBe('b');
  });

  test('próximo/anterior funcionam pausado e rodando', async () => {
    const { sessao: session, shown } = create();
    session.iniciar();
    await vi.advanceTimersByTimeAsync(0);
    session.pause();
    session.proximo();
    expect(session.indice).toBe(1);
    expect(session.state).toBe(SESSION_STATES.PAUSED);
    session.anterior();
    expect(shown.at(-1)).toBe('um');
    session.resume();
    session.proximo();
    await vi.advanceTimersByTimeAsync(0);
    expect(session.currentItem).toBe('dois');
    expect(session.state).toBe(SESSION_STATES.RUNNING);
  });

  test('avançar no último item conclui a sessão', async () => {
    const onFinish = vi.fn();
    const { sessao: session } = create({ onFinish });
    session.iniciar(2);
    await vi.advanceTimersByTimeAsync(0);
    session.proximo();
    expect(session.state).toBe(SESSION_STATES.FINISHED);
    expect(onFinish).toHaveBeenCalled();
  });

  test('aguarda avanço manual após cada item e conclui só após a última confirmação', async () => {
    const onFinish = vi.fn();
    const { sessao: session, shown } = create({
      itens: ['primeira frase', 'segunda frase'],
      intervalMs: 100,
      waitForManualAdvance: true,
      onFinish,
    });

    session.iniciar();
    await vi.advanceTimersByTimeAsync(0);
    await vi.advanceTimersByTimeAsync(1000);
    expect(shown).toEqual(['primeira frase']);
    expect(session.state).toBe(SESSION_STATES.RUNNING);

    session.proximo();
    await vi.advanceTimersByTimeAsync(0);
    expect(shown).toEqual(['primeira frase', 'segunda frase']);
    expect(session.state).toBe(SESSION_STATES.RUNNING);

    session.proximo();
    await vi.advanceTimersByTimeAsync(0);
    expect(session.state).toBe(SESSION_STATES.FINISHED);
    expect(onFinish).toHaveBeenCalledOnce();
  });

  test('pausar enquanto aguarda avanço manual permite retomar a mesma frase', async () => {
    const { sessao: session, shown } = create({
      itens: ['primeira frase', 'segunda frase'],
      intervalMs: 100,
      waitForManualAdvance: true,
    });

    session.iniciar();
    await vi.advanceTimersByTimeAsync(0);
    session.pause();
    await vi.advanceTimersByTimeAsync(0);
    expect(session.state).toBe(SESSION_STATES.PAUSED);
    expect(shown).toEqual(['primeira frase']);

    session.resume();
    await vi.advanceTimersByTimeAsync(0);
    expect(shown).toEqual(['primeira frase', 'primeira frase']);
    session.proximo();
    await vi.advanceTimersByTimeAsync(0);
    expect(shown.at(-1)).toBe('segunda frase');
  });

  test('respeita estados finais e permite ouvir o item atual sob demanda', async () => {
    const speak = vi.fn(async () => 'ouvido');
    const { sessao: session } = create({ itens: ['primeiro', 'último'], intervalMs: 250, speak });
    expect(session.total).toBe(2);
    expect(session.progresso).toBe(0);
    expect(session.currentItem).toBe('primeiro');
    expect(await session.listenCurrent()).toBe('ouvido');
    expect(speak).toHaveBeenCalledWith('primeiro', expect.any(AbortSignal));

    session.setIntervalValue(500);
    expect(session.intervalMs).toBe(500);
    session.iniciar(1);
    await vi.advanceTimersByTimeAsync(0);
    session.proximo();
    expect(session.state).toBe(SESSION_STATES.FINISHED);
    expect(session.progresso).toBe(0.5);
    session.proximo();
    session.anterior();
    session.end();
    expect(session.state).toBe(SESSION_STATES.FINISHED);

    session.end();
    session.resume();
    expect(session.state).toBe(SESSION_STATES.FINISHED);

    const ended = create().sessao;
    ended.end();
    ended.resume();
    expect(ended.state).toBe(SESSION_STATES.ENDED);
  });

  test('a fala termina antes de começar a pausa do intervalo', async () => {
    const { sessao: session, shown } = create({
      speak: (_item, signal) =>
        new Promise((r) => {
          const t = setTimeout(r, 3000);
          signal.addEventListener('abort', () => {
            clearTimeout(t);
            r();
          });
        }),
    });
    session.iniciar();
    await vi.advanceTimersByTimeAsync(3500);
    expect(shown).toEqual(['um']); // ainda na pausa após a fala
    await vi.advanceTimersByTimeAsync(600);
    expect(shown).toEqual(['um', 'dois']);
  });

  test('registra itens vistos e tempo ativo', async () => {
    const { sessao: session } = create();
    session.iniciar();
    await vi.advanceTimersByTimeAsync(1500);
    session.end();
    expect(session.seenItems).toEqual(['um', 'dois']);
    expect(session.segundosAtivos).toBeCloseTo(1.5, 1);
    expect(session.state).toBe(SESSION_STATES.ENDED);
  });

  test('exige ao menos um item', () => {
    expect(() => new StudySession({ itens: [], intervalMs: 1000 })).toThrow();
  });
});

describe('StudySession: casos-limite', () => {
  test('sem falar nem onShow, a sessão roda; pausar parada não faz nada', async () => {
    const onStateChange = vi.fn();
    const session = new StudySession({ itens: ['a'], intervalMs: 0, onStateChange });
    session.pause();
    expect(onStateChange).not.toHaveBeenCalled();
    session.iniciar();
    await vi.waitFor(() => expect(session.progresso).toBe(1));
    session.end();
  });
});
