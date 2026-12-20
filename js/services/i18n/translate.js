/**
 * Tradução síncrona dos textos de origem (em português) pelo catálogo preparado do idioma.
 * Num idioma ainda não preparado, o texto fica no original: cada fluxo prepara antes os
 * idiomas de que precisa (`prepareLanguages`).
 */

import { settings } from '../settings.js';
import { MARKER } from './models.js';
import { preparedLanguage } from './registry.js';

function normalize(text) {
  return String(text).replace(/\s+/g, ' ').trim();
}

function translateTemplate(original, language, { catalog, models }) {
  for (const { key, regex } of models) {
    const match = regex.exec(original);
    if (!match) continue;
    return catalog[key].replace(MARKER, (_marker, name) => {
      // Os catálogos preservam os marcadores das chaves (teste em i18n-telas), então cada
      // marcador da tradução tem o seu valor. O valor de {t} também é traduzido.
      const value = match.groups[name];
      return name === 't' ? findTranslation(value, language) || value : value;
    });
  }
  return undefined;
}

/** Tradução do texto no idioma, ou undefined quando não há (ou o idioma não foi preparado). */
export function findTranslation(text, language) {
  const entry = preparedLanguage(language);
  if (!entry) return undefined;
  const { catalog } = entry;
  const original = normalize(text);
  if (catalog[original]) return catalog[original];
  // Textos com números ou nomes ("Frase 2 de 5", "Página 1 de 2"): pelos modelos.
  const model = translateTemplate(original, language, entry);
  if (model) return model;
  const withIcon = original.match(/^((?:\p{Extended_Pictographic}|[←✕★])\uFE0F?\s+)(.+)$/u);
  const withoutIcon = withIcon && findTranslation(withIcon[2], language);
  if (withoutIcon) return `${withIcon[1]}${withoutIcon}`;
  const withFlag = original.match(/^(\p{Regional_Indicator}{2}\s+)(.+)$/u);
  const name = withFlag && catalog[withFlag[2]];
  return name ? `${withFlag[1]}${name}` : undefined;
}

export function translate(text, language = settings.get('idiomaInterface')) {
  return findTranslation(text, language) || text;
}

/** Chaves (textos de origem em português) presentes no catálogo preparado de um idioma. */
export function catalogKeys(language) {
  return Object.keys(preparedLanguage(language)?.catalog || {});
}
