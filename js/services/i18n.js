/**
 * Tradução da interface. O código escreve os textos em português; os catálogos de
 * js/i18n/ (um por idioma de UI_LANGUAGES, menos o pt-BR, que é a origem) trazem a
 * tradução, com o texto em português como chave.
 *
 * Os catálogos carregam sob demanda (Decisão 92): cada fluxo prepara os idiomas de que
 * precisa (`prepareLanguages`), e depois a tradução é síncrona. As partes ficam em
 * `js/services/i18n/`: registro, carregador, tradução, modelos e observação. Este módulo
 * reúne a interface pública e a troca do idioma da interface.
 */

import { DEFAULT_UI_LANGUAGE, UI_LANGUAGES } from '../config.js';
import { settings } from './settings.js';
import { prepareLanguages } from './i18n/loader.js';
import { observeInterface, translateSubtree } from './i18n/observer.js';

export { translate, catalogKeys } from './i18n/translate.js';
export { translateSubtree } from './i18n/observer.js';
export { prepareLanguages } from './i18n/loader.js';
export { isLanguageReady } from './i18n/registry.js';

/** Textos da troca do idioma da interface. */
export const UI_LANGUAGE_TEXTS = Object.freeze({
  falha:
    'Não foi possível carregar o idioma escolhido. A interface continua no idioma anterior. Tente de novo.',
});

const validLocale = (language) => (UI_LANGUAGES[language] ? language : DEFAULT_UI_LANGUAGE);

/** Idioma em que a interface está agora. */
export const currentUiLanguage = () => validLocale(settings.get('idiomaInterface'));

/**
 * Aplica um idioma já preparado: o seletor, o `lang` da página e os textos e atributos.
 * @returns {string} o idioma aplicado (o português, se o código não for da interface)
 */
export function applyUiLanguage(language) {
  const locale = validLocale(language);
  const selector = document.getElementById('uiLanguage');
  if (selector) selector.value = locale;
  document.documentElement.lang = locale;
  translateSubtree(document.body, locale);
  document.dispatchEvent(
    new CustomEvent('idioma-interface-alterado', { detail: { idioma: locale } })
  );
  return locale;
}

let generation = 0;

/**
 * Troca o idioma da interface: prepara o catálogo e só então aplica. Vale a troca mais
 * recente; uma anterior que termine depois é descartada. Se o catálogo não carregar, a
 * interface continua no idioma anterior, e escolher de novo tenta outra vez.
 * @param {string} language
 * @param {object} [options]
 * @param {(message: string) => void} [options.onFailure] aviso da falha, já traduzido
 * @param {object} [options.loaders] injetável para testes
 * @returns {Promise<string|null>} o idioma aplicado; null se a troca falhou ou foi superada
 */
export async function changeUiLanguage(language, { onFailure = () => {}, loaders } = {}) {
  const locale = validLocale(language);
  const current = ++generation;
  const selector = document.getElementById('uiLanguage');
  selector?.setAttribute('aria-busy', 'true');
  let failed = false;
  try {
    await prepareLanguages([locale], loaders ? { loaders } : {});
  } catch (error) {
    console.warn('Catálogo do idioma não carregado:', error);
    failed = true;
  }
  if (current !== generation) return null;
  selector?.removeAttribute('aria-busy');
  if (failed) {
    if (selector) selector.value = currentUiLanguage();
    onFailure(UI_LANGUAGE_TEXTS.falha);
    return null;
  }
  settings.set('idiomaInterface', locale);
  return applyUiLanguage(locale);
}

/**
 * Liga o seletor de idioma e a tradução do que as telas inserem depois.
 * @param {{onFailure?: (message: string) => void}} [options]
 */
export function initUiLanguage({ onFailure } = {}) {
  const selector = document.getElementById('uiLanguage');
  if (!selector) return;
  // Sem idioma válido nas preferências, `applyUiLanguage` usa o padrão no seletor.
  applyUiLanguage(settings.get('idiomaInterface'));
  selector.addEventListener('change', () => changeUiLanguage(selector.value, { onFailure }));
  observeInterface();
}
