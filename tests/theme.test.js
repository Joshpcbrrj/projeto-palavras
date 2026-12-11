import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { applyChosenTheme, initTheme, currentTheme } from '../js/ui/theme.js';
import { settings } from '../js/services/settings.js';

let mediaQuery;

beforeEach(() => {
  settings._reset();
  document.body.innerHTML = '<meta name="theme-color" content=""><button id="btnTheme"></button>';
  mediaQuery = {
    matches: true,
    addEventListener: vi.fn(),
  };
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => mediaQuery)
  );
});

afterEach(() => {
  settings._reset();
  vi.unstubAllGlobals();
  document.body.innerHTML = '';
});

describe('tema visual', () => {
  test('segue o tema do sistema e atualiza controles e cor do navegador', () => {
    expect(currentTheme()).toBe('dark');
    initTheme();

    const button = document.getElementById('btnTheme');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(document.querySelector('meta[name="theme-color"]').content).toBe('#0f172a');
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(button.getAttribute('aria-label')).toBe('Ativar modo claro');

    mediaQuery.addEventListener.mock.calls[0][1]();
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  test('preferência manual persiste apenas na sessão e o botão alterna o tema', () => {
    mediaQuery.matches = false;
    initTheme();
    applyChosenTheme('dark');
    expect(settings.get('tema')).toBe('dark');

    mediaQuery.addEventListener.mock.calls[0][1]();
    expect(document.documentElement.dataset.theme).toBe('dark');

    document.getElementById('btnTheme').click();
    expect(currentTheme()).toBe('light');
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(document.getElementById('btnTheme').getAttribute('aria-pressed')).toBe('false');
  });

  test('valor inválido limpa a preferência e retoma o tema do sistema', () => {
    mediaQuery.matches = true;
    applyChosenTheme('automatico');
    expect(settings.get('tema')).toBeNull();
    expect(currentTheme()).toBe('dark');
  });
});
