/**
 * Entradas do menu dividido (Prompt 25): `#/revisar?area=…` leva à área de arquivos PDF ou
 * EPUB ou ao card "Cadernos abertos" da tela Revisar.
 */
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { mountScreen } from './helpers/screens.js';
import { REVIEW_AREAS, routeQuery } from '../js/core/nav.js';
import {
  OPEN_NOTEBOOK_EPUB,
  OPEN_NOTEBOOK_PDF,
  ReviewScreen,
  _clearOpenMaterials,
} from '../js/screens/ReviewScreen.js';
import { registerNotebookFile } from '../js/ui/openNotebooks.js';
import { notebookEntry } from '../js/pdf/importer.js';
import { createNotebookFromMaterial } from '../js/study/notebook-material.js';

let root;

function show(area) {
  location.hash = area ? `#/revisar?area=${area}` : '#/revisar';
  document.body.innerHTML = '<main id="app"></main>';
  root = document.getElementById('app');
  mountScreen(new ReviewScreen(), root);
}

beforeEach(() => _clearOpenMaterials());
afterEach(() => {
  _clearOpenMaterials();
  location.hash = '';
});

describe('áreas da tela Revisar', () => {
  test('os parâmetros depois do "?" do endereço', () => {
    location.hash = '#/revisar?area=epub&x=1';
    expect(routeQuery().get('area')).toBe('epub');
    location.hash = '#/revisar';
    expect(routeQuery().get('area')).toBeNull();
  });

  test('sem área, nada recebe o foco', () => {
    show();
    expect(document.activeElement).toBe(document.body);
    show('outra');
    expect(document.activeElement).toBe(document.body);
  });

  test.each([
    [REVIEW_AREAS.PDF, '#fileArea'],
    [REVIEW_AREAS.EPUB, '#epubArea'],
  ])('%s: o foco vai para a área de arquivos', (area, selector) => {
    show(area);
    expect(document.activeElement).toBe(root.querySelector(selector));
    expect(root.querySelector('#filesStatus').textContent).toBe('');
  });

  test.each([
    [REVIEW_AREAS.NOTEBOOKS_PDF, '#fileArea', OPEN_NOTEBOOK_PDF],
    [REVIEW_AREAS.NOTEBOOKS_EPUB, '#epubArea', OPEN_NOTEBOOK_EPUB],
  ])(
    '%s sem Caderno aberto: a área do formato, com o pedido do Caderno',
    (area, selector, message) => {
      show(area);
      expect(document.activeElement).toBe(root.querySelector(selector));
      expect(root.querySelector('#filesStatus').textContent).toBe(message);
    }
  );

  test('com um Caderno aberto, "Revisar Caderno" leva ao card "Cadernos abertos"', () => {
    const notebook = createNotebookFromMaterial(
      { tipo: 'palavras', titulo: 'Lição', idioma: 'en-US', itens: ['cat'] },
      { titulo: 'Caderno', hoje: new Date(2026, 11, 1) }
    );
    registerNotebookFile(notebookEntry(notebook, 'caderno.json'), new File([''], 'caderno.json'));
    show(REVIEW_AREAS.NOTEBOOKS_EPUB);
    const card = root.querySelector('#openNotebooksCard');
    expect(document.activeElement).toBe(card);
    expect(card.getAttribute('aria-labelledby')).toBe('openNotebooksTitle');
  });
});
