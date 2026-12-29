// @vitest-environment node
/** Conferência das entradas de um ZIP, comum à recuperação do EPUB e ao `.shn`. */
import { expect, test } from 'vitest';
import { entriesMatch, isSoundEntry } from '../js/files/zip-entries.js';

const entry = (changes = {}) => ({
  name: 'a.txt',
  size: 4,
  originalSize: 9,
  compression: 8,
  ...changes,
});

test('aceita uma entrada compactada e uma guardada com o tamanho certo', () => {
  expect(isSoundEntry(entry(), new Map())).toBe(true);
  expect(isSoundEntry(entry({ compression: 0, size: 9 }), new Map())).toBe(true);
});

test.each([
  ['guardada com tamanhos diferentes', entry({ compression: 0 })],
  ['tamanho negativo', entry({ originalSize: -1 })],
  ['tamanho que não é inteiro seguro', entry({ originalSize: 2 ** 60 })],
])('recusa: %s', (_name, value) => {
  expect(isSoundEntry(value, new Map())).toBe(false);
});

test('recusa um nome repetido', () => {
  expect(isSoundEntry(entry(), new Map([['a.txt', 9]]))).toBe(false);
});

test('confere o tamanho extraído com o declarado', () => {
  const sizes = new Map([['a.txt', 2]]);
  expect(entriesMatch({ 'a.txt': new Uint8Array(2) }, sizes)).toBe(true);
  expect(entriesMatch({ 'a.txt': new Uint8Array(1) }, sizes)).toBe(false);
  expect(entriesMatch({}, sizes)).toBe(false);
});
