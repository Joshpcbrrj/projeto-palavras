/**
 * Tema claro/escuro.
 * Sem escolha salva, segue a preferência do sistema operacional.
 */

import { settings } from '../services/settings.js';
import { translateSubtree } from '../services/i18n.js';

const BAR_COLORS = { light: '#6d28d9', dark: '#0f172a' };

function systemTheme() {
  return globalThis.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function currentTheme() {
  return settings.get('tema') || systemTheme();
}

function apply(theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BAR_COLORS[theme]);
  const button = document.getElementById('btnTheme');
  if (button) {
    const dark = theme === 'dark';
    button.setAttribute('aria-pressed', String(dark));
    button.setAttribute('aria-label', dark ? 'Ativar modo claro' : 'Ativar modo escuro');
    button.title = dark ? 'Modo claro' : 'Modo escuro';
    translateSubtree(button);
  }
}

/** Define o tema ('light', 'dark' ou null para seguir o sistema). */
export function applyChosenTheme(theme) {
  settings.set('tema', theme === 'light' || theme === 'dark' ? theme : null);
  apply(currentTheme());
}

export function toggleTheme() {
  const newOne = currentTheme() === 'dark' ? 'light' : 'dark';
  settings.set('tema', newOne);
  apply(newOne);
}

export function initTheme() {
  apply(currentTheme());
  globalThis.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change', () => {
    if (!settings.get('tema')) apply(systemTheme());
  });
  document.getElementById('btnTheme')?.addEventListener('click', toggleTheme);
}
