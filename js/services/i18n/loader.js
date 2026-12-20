/**
 * Carregador dos catálogos: prepara os idiomas na entrada de cada fluxo. Um preparo em
 * andamento é compartilhado; o que já foi preparado é reutilizado durante a visita; uma
 * falha não fica guardada, e a próxima chamada tenta de novo.
 */

import { CATALOG_LOADERS, isLanguageReady, needsCatalog, registerCatalog } from './registry.js';

/** @type {Map<string, Promise<void>>} */
const pending = new Map();

function prepareOne(language, loaders) {
  if (!pending.has(language)) {
    const promise = Promise.resolve()
      .then(() => loaders[language]())
      .then((module) => registerCatalog(language, module.default))
      .finally(() => pending.delete(language));
    pending.set(language, promise);
  }
  return pending.get(language);
}

/**
 * Prepara os catálogos dos idiomas pedidos. O português e os códigos desconhecidos são
 * ignorados. Depois dela, `translate` responde de forma síncrona nesses idiomas.
 * @param {Iterable<string|undefined>} languages
 * @param {{loaders?: Record<string, () => Promise<{default: object}>>}} [options] injetável
 *   para testes
 * @returns {Promise<void>} rejeita se algum catálogo não carregar
 */
export async function prepareLanguages(languages, { loaders = CATALOG_LOADERS } = {}) {
  const missing = [...new Set(languages)].filter(
    (language) => needsCatalog(language) && !isLanguageReady(language)
  );
  await Promise.all(missing.map((language) => prepareOne(language, loaders)));
}
