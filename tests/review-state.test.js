/**
 * Arquivos abertos na tela Revisar (Prompt 2, Q3): o módulo de estado, com uma função para cada
 * alteração.
 */
import { beforeEach, describe, expect, test } from 'vitest';
import { ORIGINS } from '../js/pdf/importer.js';
import {
  addMaterial,
  clearMaterials,
  hasStandaloneFromApp,
  openMaterialsList,
  removeMaterial,
} from '../js/screens/review/state.js';

describe('arquivos abertos da tela Revisar', () => {
  beforeEach(() => clearMaterials());

  test('acrescenta na ordem e troca o material de mesmo id no lugar dele', () => {
    addMaterial({ id: 'a', titulo: 'A' });
    addMaterial({ id: 'b', titulo: 'B' });
    addMaterial({ id: 'a', titulo: 'A2' });
    expect(openMaterialsList().map((m) => m.titulo)).toEqual(['A2', 'B']);
  });

  test('remove pelo índice e limpa a lista', () => {
    addMaterial({ id: 'a' });
    addMaterial({ id: 'b' });
    removeMaterial(0);
    expect(openMaterialsList().map((m) => m.id)).toEqual(['b']);
    clearMaterials();
    expect(openMaterialsList()).toEqual([]);
  });

  test('o aviso da versão 3 vale só para os arquivos avulsos do app', () => {
    addMaterial({ id: 'texto', origin: ORIGINS.FREE_TEXT });
    expect(hasStandaloneFromApp()).toBe(false);
    addMaterial({ id: 'pdf', origin: ORIGINS.PACKAGE });
    expect(hasStandaloneFromApp()).toBe(true);
    clearMaterials();
    addMaterial({ id: 'antigo', origin: ORIGINS.LEGACY });
    expect(hasStandaloneFromApp()).toBe(true);
  });
});
