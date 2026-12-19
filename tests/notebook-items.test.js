/**
 * Campos por item (Prompt 24, seção 2): a lista única `ITEM_FIELDS` e as funções que
 * removem, movem e acrescentam itens mantendo todas as listas alinhadas.
 */
import { describe, expect, test } from 'vitest';
import { ITEM_FIELDS, createPackage } from '../js/contracts/package.js';
import { TYPES } from '../js/config.js';
import {
  itemLists,
  itemRecords,
  moveRecord,
  newItemRecord,
  validIndices,
  withNewItems,
  withoutIndices,
} from '../js/study/notebook-items.js';
import { combinedMetadata } from '../js/study/open-materials.js';

const PROGRESS = { revisadoEm: '2026-12-01', revisarEm: '2026-12-08', nivel: 'fraca' };

const content = () =>
  createPackage({
    tipo: TYPES.WORDS,
    titulo: 'Viagem',
    idioma: 'en-US',
    itens: ['ticket', 'train', 'lorry'],
    traducao: ['bilhete', 'trem', 'caminhão'],
    contextos: ['Buy a ticket.', '', ''],
    significados: ['bilhete', '', 'caminhão'],
    notas: ['', 'nota do trem', ''],
    progresso: [PROGRESS, null, null],
    favoritos: [true, false, false],
    revisao: null,
  });

/** Cada lista por item tem o mesmo tamanho de `itens`. */
const aligned = (lists) =>
  ITEM_FIELDS.every(({ field }) => lists[field].length === lists.itens.length);

describe('ITEM_FIELDS', () => {
  test('lista os campos por item do pacote, com o valor vazio de cada um', () => {
    expect(ITEM_FIELDS.map((entry) => entry.field)).toEqual([
      'traducao',
      'contextos',
      'significados',
      'notas',
      'progresso',
      'favoritos',
    ]);
    expect(Object.isFrozen(ITEM_FIELDS)).toBe(true);
    expect(newItemRecord('bus')).toEqual({
      item: 'bus',
      traducao: '',
      contextos: '',
      significados: '',
      notas: '',
      progresso: null,
      favoritos: false,
    });
  });
});

describe('registros por item', () => {
  test('ida e volta: registros e listas dão o mesmo pacote', () => {
    const pkg = content();
    const back = createPackage({ ...pkg, ...itemLists(itemRecords(pkg)), revisao: null });
    expect(back).toEqual(pkg);
  });

  test('campos ausentes viram o valor vazio', () => {
    const pkg = createPackage({
      tipo: TYPES.SENTENCES,
      idioma: 'en-US',
      itens: ['Hi.', 'Bye.'],
      revisao: null,
    });
    expect(itemRecords(pkg)[1]).toEqual(newItemRecord('Bye.'));
  });

  test('remover mantém todas as listas alinhadas', () => {
    const lists = itemLists(withoutIndices(itemRecords(content()), [0, 2]));
    expect(aligned(lists)).toBe(true);
    expect(lists).toMatchObject({
      itens: ['train'],
      notas: ['nota do trem'],
      traducao: ['trem'],
      progresso: [null],
      favoritos: [false],
    });
  });

  test('mover leva todos os campos do item juntos', () => {
    const lists = itemLists(moveRecord(itemRecords(content()), 0, 2));
    expect(aligned(lists)).toBe(true);
    expect(lists.itens).toEqual(['train', 'lorry', 'ticket']);
    expect(lists.progresso).toEqual([null, null, PROGRESS]);
    expect(lists.favoritos).toEqual([false, false, true]);
    expect(lists.contextos).toEqual(['', '', 'Buy a ticket.']);
  });

  test('acrescentar entra sem progresso e alinhado', () => {
    const lists = itemLists(withNewItems(itemRecords(content()), ['bus']));
    expect(aligned(lists)).toBe(true);
    expect(lists.itens.at(-1)).toBe('bus');
    expect(lists.progresso.at(-1)).toBeNull();
  });

  test('validIndices recusa índices fora, não inteiros e o que não é lista', () => {
    const records = itemRecords(content());
    expect(validIndices(records, [0, 2])).toBe(true);
    expect(validIndices(records, [])).toBe(true);
    expect(validIndices(records, [3])).toBe(false);
    expect(validIndices(records, [-1])).toBe(false);
    expect(validIndices(records, [1.5])).toBe(false);
    expect(validIndices(records, '1')).toBe(false);
  });
});

describe('combinado da tela Revisar', () => {
  test('o item sem dado recebe o valor vazio da lista única', () => {
    const material = { tipo: TYPES.WORDS, idioma: 'en-US', itens: ['a'] };
    expect(combinedMetadata([material], TYPES.WORDS, 'en-US', ['a'])).toEqual({
      significados: [''],
      notas: [''],
      progresso: [null],
    });
  });
});
