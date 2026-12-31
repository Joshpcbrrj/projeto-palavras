/**
 * Observação da interface: traduz os textos e os atributos acessíveis de um trecho do DOM
 * e acompanha o que as telas inserem ou mudam depois. Guarda o original de cada nó, para
 * trocar de idioma sem acumular traduções.
 */

import { settings } from '../settings.js';
import { findTranslation } from './translate.js';

export const TRANSLATABLE_ATTRIBUTES = ['aria-label', 'placeholder', 'title', 'alt', 'label'];
const originalTexts = new WeakMap();
const lastTranslations = new WeakMap();
const originalAttributes = new WeakMap();
const lastAttributes = new WeakMap();
let observer;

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
    const translation = findTranslation(original, language) || original.trim();
    const start = original.search(/\S|$/);
    // Num texto só com espaços, o fim não pode ficar antes do início: eles sairiam em dobro.
    const end = Math.max(start, original.search(/\s*$/));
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
      const translation = findTranslation(original, language) || original;
      if (value !== translation) element.setAttribute(attribute, translation);
      applied.set(attribute, translation);
    }
  }
}

/** Traduz, no idioma da interface, o que as telas inserem ou mudam no `document.body`. */
export function observeInterface() {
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
