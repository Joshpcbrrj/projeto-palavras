/**
 * Registro dos idiomas da interface: de onde vem o catálogo de cada um e quais já foram
 * preparados nesta visita. O português é a origem e não tem catálogo (usa os originais).
 */

import { DEFAULT_UI_LANGUAGE, UI_LANGUAGES } from '../../config.js';
import { compileModels } from './models.js';

/** Importadores dos catálogos: um módulo por idioma, carregado só quando é pedido. */
export const CATALOG_LOADERS = Object.freeze({
  'en-US': () => import('../../i18n/en-US.js'),
  'es-ES': () => import('../../i18n/es-ES.js'),
  'fr-FR': () => import('../../i18n/fr-FR.js'),
  'ja-JP': () => import('../../i18n/ja-JP.js'),
  'zh-CN': () => import('../../i18n/zh-CN.js'),
  'ru-RU': () => import('../../i18n/ru-RU.js'),
  'it-IT': () => import('../../i18n/it-IT.js'),
});

/** @type {Map<string, {catalog: Record<string, string>, models: object[]}>} */
const prepared = new Map();

/** O idioma é o português de origem ou não é um idioma da interface: nada a preparar. */
export const needsCatalog = (language) =>
  language !== DEFAULT_UI_LANGUAGE && Boolean(UI_LANGUAGES[language]);

/** Guarda o catálogo de um idioma para o resto da visita, com os modelos já compilados. */
export function registerCatalog(language, catalog) {
  prepared.set(language, { catalog, models: compileModels(catalog) });
}

/** Catálogo e modelos de um idioma preparado; senão, undefined. */
export const preparedLanguage = (language) => prepared.get(language);

/** Os textos do idioma já podem ser traduzidos de forma síncrona. */
export const isLanguageReady = (language) => !needsCatalog(language) || prepared.has(language);
