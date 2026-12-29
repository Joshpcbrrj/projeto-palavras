/**
 * Conferência das entradas de um ZIP pelo tamanho declarado, antes de descompactar. Comum à
 * recuperação do Caderno em EPUB e ao `.shn` (Prompt 4c). O fflate usa `size` para as entradas
 * guardadas e `originalSize` para alocar as compactadas. Cada leitor decide os próprios limites
 * e mensagens.
 */

/**
 * A entrada tem um tamanho possível e um nome que ainda não apareceu.
 * @param {{name: string, size: number, originalSize: number, compression: number}} entry
 * @param {Map<string, number>} seen tamanhos das entradas já aceitas, por nome
 */
export function isSoundEntry({ name, size, originalSize, compression }, seen) {
  return (
    !seen.has(name) &&
    (Boolean(compression) || size === originalSize) &&
    Number.isSafeInteger(originalSize) &&
    originalSize >= 0
  );
}

/** Cada arquivo extraído tem o tamanho que o ZIP declarava. */
export const entriesMatch = (files, sizes) =>
  [...sizes].every(([name, size]) => files[name]?.length === size);
