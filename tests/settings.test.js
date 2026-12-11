import { beforeEach, describe, expect, test, vi } from 'vitest';
import { settings } from '../js/services/settings.js';

beforeEach(() => {
  localStorage.clear();
  settings._reset();
});

describe('preferências temporárias da sessão', () => {
  test('usa valores padrão', () => {
    const prefs = settings.carregar();
    expect(prefs).toMatchObject({
      tema: null,
      audioAutomatico: true,
      repeticoes: 1,
      idiomaInterface: 'pt-BR',
      idiomaOrigem: 'en-US',
      idiomaDestino: 'pt-BR',
    });
    expect(settings.getPause('palavras')).toBe(2);
    expect(settings.getPause('frases')).toBe(3);
    expect(settings.getPause('desconhecido')).toBe(settings.getPause('palavras'));
  });

  test('mantém alterações durante a página, mas começa de novo após recarregar', () => {
    settings.set('velocidadeFala', 1.2);
    settings.setVoice('en-US', 'voz-1');
    settings.setPause('frases', 4);
    expect(localStorage.length).toBe(0);

    settings._reset();
    expect(settings.get('velocidadeFala')).toBe(0.9);
    expect(settings.getVoice('en-US')).toBeNull();
    expect(settings.getPause('frases')).toBe(3);
  });

  test('define e remove a voz preferida em memória', () => {
    settings.setVoice('en-US', 'voz-1');
    expect(settings.getVoice('en-US')).toBe('voz-1');
    settings.setVoice('en-US', null);
    expect(settings.getVoice('en-US')).toBeNull();
  });

  test('notifica ouvintes', () => {
    const changes = [];
    settings.onChange((key, value) => changes.push([key, value]));
    settings.set('tema', 'light');
    expect(changes).toEqual([['tema', 'light']]);
  });

  test('permite remover um ouvinte sem notificar após a remoção', () => {
    const listener = vi.fn();
    const remove = settings.onChange(listener);
    remove();
    settings.set('tema', 'dark');
    expect(listener).not.toHaveBeenCalled();
  });
});
