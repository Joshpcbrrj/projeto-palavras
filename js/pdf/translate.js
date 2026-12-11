/**
 * Tradução opcional para o português nos PDFs, usando o tradutor nativo do navegador.
 * O recurso não exige conta, API key ou envio do texto a um serviço remoto.
 */

import { DEFAULT_TARGET_LANGUAGE } from '../config.js';

export const TRANSLATION_LANGUAGE = DEFAULT_TARGET_LANGUAGE;
export const SETUP_TIMEOUT_MS = 45000;

function base(language) {
  return String(language || 'en')
    .split('-')[0]
    .toLowerCase();
}

/**
 * Tradutor embutido do navegador, se disponível para o par de idiomas.
 * Retorna null quando não há suporte e lança erro se a preparação exceder o limite.
 */
export async function browserTranslator(
  sourceLanguage,
  {
    idiomaDestino: targetLanguage = TRANSLATION_LANGUAGE,
    api = globalThis.Translator,
    limitMs = SETUP_TIMEOUT_MS,
  } = {}
) {
  if (!api?.create) return null;
  const pair = { sourceLanguage: base(sourceLanguage), targetLanguage: base(targetLanguage) };
  let availability;
  try {
    availability = await api.availability?.(pair);
  } catch {
    return null;
  }
  if (availability === 'unavailable') return null;

  let limit;
  const translator = await Promise.race([
    api.create(pair),
    new Promise((_, rejectFile) => {
      limit = setTimeout(
        () =>
          rejectFile(
            new Error(
              'o tradutor do navegador ainda está baixando o pacote do idioma; tente de novo em alguns minutos'
            )
          ),
        limitMs
      );
    }),
  ]).finally(() => clearTimeout(limit));
  return {
    nome: 'Tradutor do navegador',
    async translateParts(parts, { signal } = {}) {
      const result = [];
      for (const part of parts) {
        if (signal?.aborted) throw new DOMException('Tradução cancelada.', 'AbortError');
        result.push(String(await translator.translate(part)).trim());
      }
      return result;
    },
  };
}

/** Obtém o tradutor do navegador, se disponível para o idioma de origem. */
export async function getTranslator({
  idioma: language,
  idiomaDestino: targetLanguage = TRANSLATION_LANGUAGE,
  api,
} = {}) {
  if (base(language) === base(targetLanguage)) return null;
  return browserTranslator(language, { idiomaDestino: targetLanguage, api });
}

/** Traduz parágrafos individualmente e preserva linhas em branco. */
export async function translateText(text, translator, { signal } = {}) {
  const lines = String(text).replace(/\r/g, '').split('\n');
  const indices = lines.flatMap((line, i) => (line.trim() ? [i] : []));
  const translations = await translator.translateParts(
    indices.map((i) => lines[i].trim()),
    { modo: 'texto', signal }
  );
  const output = [...lines];
  indices.forEach((i, k) => (output[i] = translations[k] || ''));
  return output.join('\n');
}

/** Traduz uma lista mantendo um resultado para cada item e a mesma ordem. */
export function translateItems(items, translator, { signal } = {}) {
  return translator.translateParts(items, { modo: 'itens', signal });
}
