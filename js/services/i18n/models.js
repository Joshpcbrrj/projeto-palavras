/**
 * Modelos dinâmicos: chaves com marcadores, como "Estudar palavras capturadas ({n})", que
 * reconhecem textos com números ou nomes. São compilados por idioma, quando o catálogo dele
 * é preparado, e não na abertura do app.
 */

export const MARKER = /\{(\w+)\}/g;

// O formato do valor depende do nome do marcador; os sem formato aceitam qualquer texto.
const FORMATS = { n: '\\d+', atual: '\\d+', total: '\\d+', v: '[\\d.,]+' };
const fixedText = (key) => key.replace(MARKER, '').length;

function compileTemplate(key) {
  const parts = key.split(MARKER);
  const pattern = parts.map((part, i) =>
    i % 2 ? `(?<${part}>${FORMATS[part] || '.+?'})` : part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  );
  return { key, regex: new RegExp(`^${pattern.join('')}$`, 'u') };
}

/**
 * Modelos de um catálogo, dos mais específicos (com mais texto fixo) aos mais gerais.
 * @param {Record<string, string>} catalog
 * @returns {{key: string, regex: RegExp}[]}
 */
export function compileModels(catalog) {
  return Object.keys(catalog)
    .filter((key) => key.search(MARKER) !== -1)
    .sort((a, b) => fixedText(b) - fixedText(a))
    .map(compileTemplate);
}
