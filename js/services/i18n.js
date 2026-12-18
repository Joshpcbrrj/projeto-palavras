/**
 * Tradução da interface. O código escreve os textos em português; os catálogos de
 * js/i18n/ (um por idioma de UI_LANGUAGES, menos o pt-BR, que é a origem) trazem a
 * tradução, com o texto em português como chave.
 */

import { DEFAULT_UI_LANGUAGE, UI_LANGUAGES } from '../config.js';
import { settings } from './settings.js';
import enUS from '../i18n/en-US.js';
import esES from '../i18n/es-ES.js';
import frFR from '../i18n/fr-FR.js';
import jaJP from '../i18n/ja-JP.js';
import zhCN from '../i18n/zh-CN.js';
import ruRU from '../i18n/ru-RU.js';
import itIT from '../i18n/it-IT.js';

const CATALOG = {
  'en-US': enUS,
  'es-ES': esES,
  'fr-FR': frFR,
  'ja-JP': jaJP,
  'zh-CN': zhCN,
  'ru-RU': ruRU,
  'it-IT': itIT,
};

const TRANSLATABLE_ATTRIBUTES = ['aria-label', 'placeholder', 'title', 'alt', 'label'];
const originalTexts = new WeakMap();
const lastTranslations = new WeakMap();
const originalAttributes = new WeakMap();
const lastAttributes = new WeakMap();
let observer;

function normalize(text) {
  return String(text).replace(/\s+/g, ' ').trim();
}

// Chaves com marcadores, como "Estudar palavras capturadas ({n})", reconhecem textos com
// números ou nomes. O formato do valor depende do nome do marcador; o valor capturado é
// mantido como está, exceto em {t}, que também é traduzido (idiomas, estados, erros).
const MARKER = /\{(\w+)\}/g;
const FORMATS = { n: '\\d+', atual: '\\d+', total: '\\d+', v: '[\\d.,]+' };
const fixedText = (key) => key.replace(MARKER, '').length;

function compileTemplate(key) {
  const parts = key.split(MARKER);
  const fallback = parts.map((part, i) =>
    i % 2 ? `(?<${part}>${FORMATS[part] || '.+?'})` : part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  );
  return { key, regex: new RegExp(`^${fallback.join('')}$`, 'u') };
}

// Os mais específicos (com mais texto fixo) são testados primeiro.
const MODELS = [...new Set(Object.values(CATALOG).flatMap(Object.keys))]
  .filter((key) => key.search(MARKER) !== -1)
  .sort((a, b) => fixedText(b) - fixedText(a))
  .map(compileTemplate);

function translateTemplate(original, language) {
  const catalog = CATALOG[language];
  for (const { key, regex } of MODELS) {
    const match = catalog[key] && regex.exec(original);
    if (!match) continue;
    return catalog[key].replace(MARKER, (_marker, name) => {
      // Os catálogos preservam os marcadores das chaves (teste em i18n-telas), então cada
      // marcador da tradução tem o seu valor.
      const value = match.groups[name];
      return name === 't' ? buscarTraducao(value, language) || value : value;
    });
  }
  return undefined;
}

function buscarTraducao(text, language) {
  const catalog = CATALOG[language];
  if (!catalog) return undefined;
  const original = normalize(text);
  if (catalog[original]) return catalog[original];
  // Textos com números ou nomes ("Frase 2 de 5", "Página 1 de 2"): pelos modelos.
  const model = translateTemplate(original, language);
  if (model) return model;
  const withIcon = original.match(/^((?:\p{Extended_Pictographic}|[←✕★])\uFE0F?\s+)(.+)$/u);
  const withoutIcon = withIcon && buscarTraducao(withIcon[2], language);
  if (withoutIcon) return `${withIcon[1]}${withoutIcon}`;
  const withFlag = original.match(/^(\p{Regional_Indicator}{2}\s+)(.+)$/u);
  const name = withFlag && catalog[withFlag[2]];
  return name ? `${withFlag[1]}${name}` : undefined;
}

export function translate(text, language = settings.get('idiomaInterface')) {
  return buscarTraducao(text, language) || text;
}

/** O nó de texto está num conteúdo do usuário ou num bloco que não se traduz. */
function ignoreText(node) {
  return Boolean(
    node.parentElement.closest(
      '[contenteditable="true"], [data-i18n-ignore], #readerText, #flashcardText, textarea, .material__title, .material__text, .item-list__text, .flashcard__context'
    )
  );
}

export function translateSubtree(root, language = settings.get('idiomaInterface')) {
  if (!root) return;
  const text = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (text.nextNode()) {
    const node = text.currentNode;
    if (ignoreText(node)) continue;
    const current = node.nodeValue;
    if (!originalTexts.has(node) || current !== lastTranslations.get(node)) {
      originalTexts.set(node, current);
    }
    const original = originalTexts.get(node);
    const translation = buscarTraducao(original, language) || original.trim();
    const start = original.search(/\S|$/);
    const end = original.search(/\s*$/);
    const formatted = `${original.slice(0, start)}${translation}${original.slice(end)}`;
    if (current !== formatted) node.nodeValue = formatted;
    lastTranslations.set(node, formatted);
  }

  const elements = [root, ...root.querySelectorAll('*')];
  for (const element of elements) {
    if (element.closest?.('[contenteditable="true"], [data-i18n-ignore]')) continue;
    for (const attribute of TRANSLATABLE_ATTRIBUTES) {
      const value = element.getAttribute?.(attribute);
      if (!value) continue;
      let originals = originalAttributes.get(element);
      if (!originals) {
        originals = new Map();
        originalAttributes.set(element, originals);
      }
      let applied = lastAttributes.get(element);
      if (!applied) {
        applied = new Map();
        lastAttributes.set(element, applied);
      }
      if (!originals.has(attribute) || value !== applied.get(attribute)) {
        originals.set(attribute, value);
      }
      const original = originals.get(attribute);
      const translation = buscarTraducao(original, language) || original;
      if (value !== translation) element.setAttribute(attribute, translation);
      applied.set(attribute, translation);
    }
  }
}

export function applyUiLanguage(language) {
  const locale = UI_LANGUAGES[language] ? language : DEFAULT_UI_LANGUAGE;
  const selector = document.getElementById('uiLanguage');
  if (selector) selector.value = locale;
  document.documentElement.lang = locale;
  translateSubtree(document.body, locale);
  document.dispatchEvent(
    new CustomEvent('idioma-interface-alterado', { detail: { idioma: locale } })
  );
  return locale;
}

export function initUiLanguage() {
  const selector = document.getElementById('uiLanguage');
  if (!selector) return;
  // Sem idioma válido nas preferências, `applyUiLanguage` usa o padrão no seletor.
  applyUiLanguage(settings.get('idiomaInterface'));
  selector.addEventListener('change', () => {
    settings.set('idiomaInterface', selector.value);
    applyUiLanguage(selector.value);
  });

  observer?.disconnect();
  observer = new MutationObserver((mutations) => {
    const language = settings.get('idiomaInterface');
    for (const mutation of mutations) {
      if (mutation.type === 'characterData') {
        translateSubtree(mutation.target.parentElement, language);
      } else if (mutation.type === 'attributes') {
        translateSubtree(mutation.target, language);
      } else {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) translateSubtree(node, language);
          else if (node.nodeType === Node.TEXT_NODE) translateSubtree(node.parentElement, language);
        });
      }
    }
  });
  observer.observe(document.body, {
    attributes: true,
    attributeFilter: TRANSLATABLE_ATTRIBUTES,
    childList: true,
    subtree: true,
    characterData: true,
  });
}

/** Chaves (textos de origem em português) presentes no catálogo de um idioma. */
export function catalogKeys(language) {
  return Object.keys(CATALOG[language] || {});
}
