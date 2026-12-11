/**
 * Tema claro/escuro.
 * Sem escolha salva, segue a preferência do sistema operacional.
 */

import { settings } from '../services/settings.js';
import { translate } from '../services/i18n.js';

const CORES_BARRA = { light: '#6d28d9', dark: '#0f172a' };

function temaDoSistema() {
  return globalThis.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function currentTheme() {
  return settings.get('tema') || temaDoSistema();
}

function aplicar(tema) {
  document.documentElement.dataset.theme = tema;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', CORES_BARRA[tema]);
  const botao = document.getElementById('btnTema');
  if (botao) {
    const escuro = tema === 'dark';
    botao.setAttribute('aria-pressed', String(escuro));
    botao.setAttribute(
      'aria-label',
      translate(escuro ? 'Ativar modo claro' : 'Ativar modo escuro')
    );
    botao.title = escuro ? 'Modo claro' : 'Modo escuro';
  }
}

/** Define o tema ('light', 'dark' ou null para seguir o sistema). */
export function applyChosenTheme(tema) {
  settings.set('tema', tema === 'light' || tema === 'dark' ? tema : null);
  aplicar(currentTheme());
}

export function toggleTheme() {
  const novo = currentTheme() === 'dark' ? 'light' : 'dark';
  settings.set('tema', novo);
  aplicar(novo);
}

export function initTheme() {
  aplicar(currentTheme());
  globalThis.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change', () => {
    if (!settings.get('tema')) aplicar(temaDoSistema());
  });
  document.getElementById('btnTema')?.addEventListener('click', toggleTheme);
}
