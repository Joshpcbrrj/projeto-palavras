/**
 * Entradas do menu dividido (Prompt 25): `#/revisar?area=…` leva à área de arquivos PDF ou
 * EPUB ou ao card "Cadernos abertos" da tela Revisar.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { mountScreen } from './helpers/screens.js';
import { TYPES } from '../js/config.js';
import { REVIEW_AREAS, routeQuery, setNavigator } from '../js/core/nav.js';
import { createPackage, encodePackage } from '../js/contracts/package.js';
import { finishReturn } from '../js/ui/fileViewerLink.js';
import { chapter, epubFile } from './helpers/external-files.js';
import {
  OPEN_NOTEBOOK_EPUB,
  OPEN_NOTEBOOK_PDF,
  ReviewScreen,
  _clearOpenMaterials,
} from '../js/screens/ReviewScreen.js';
import { registerNotebookFile } from '../js/ui/openNotebooks.js';
import { notebookEntry } from '../js/pdf/importer.js';
import { createNotebookFromMaterial } from '../js/study/notebook-material.js';

vi.mock('../js/files/compression.js', async (original) => ({
  ...(await original()),
  getFflate: () => import('fflate'),
}));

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

describe('arquivos escolhidos na tela inicial (E13)', () => {
  function showWith(area, groups, extra) {
    location.hash = `#/revisar?area=${area}`;
    document.body.innerHTML = '<main id="app"></main>';
    root = document.getElementById('app');
    const screen = new ReviewScreen({ groups, ...extra });
    mountScreen(screen, root);
    return screen;
  }

  test('"Abrir Caderno": o JSON do Caderno abre no card "Cadernos abertos"', async () => {
    const notebook = createNotebookFromMaterial(
      { tipo: 'palavras', titulo: 'Lição', idioma: 'en-US', itens: ['cat'] },
      { titulo: 'Caderno da tela inicial', hoje: new Date(2026, 11, 1) }
    );
    const file = new File([JSON.stringify(notebook)], 'caderno.json', {
      type: 'application/json',
    });
    const screen = showWith(REVIEW_AREAS.NOTEBOOKS, [{ format: 'PDF', files: [file] }]);
    await screen.opening;
    const card = root.querySelector('#openNotebooksCard');
    expect(card.textContent).toContain('Caderno da tela inicial');
    expect(document.activeElement).toBe(card);
  });

  test('"Abrir arquivo" TXT: o material avulso vai para a lista, como hoje', async () => {
    const file = new File(['zzqalpha zzqbeta.'], 'nota.txt', { type: 'text/plain' });
    const screen = showWith(REVIEW_AREAS.PDF, [{ format: 'PDF', files: [file] }]);
    await screen.opening;
    expect(root.querySelector('#materialsArea').textContent).toContain('nota');
    expect(root.querySelector('#openNotebooksCard')).toBeNull();
    expect(document.activeElement).toBe(root.querySelector('#fileArea'));
  });

  test('um arquivo de fora escolhido sozinho vai para o visualizador; dois, para a lista', async () => {
    const navigations = [];
    setNavigator((route, params) => navigations.push({ route, params }));
    const screen = new ReviewScreen();
    mountScreen(screen, root);
    const open = vi.spyOn(screen, 'open').mockResolvedValue();
    const input = root.querySelector('#filesInput');
    const pick = (files) => {
      Object.defineProperty(input, 'files', { configurable: true, value: files });
      input.dispatchEvent(new Event('change'));
    };
    const [a, b] = ['a.txt', 'b.txt'].map((name) => new File(['Oi.'], name));
    pick([a]);
    expect(navigations).toEqual([{ route: 'arquivo', params: { file: a, from: 'revisar' } }]);
    expect(open).not.toHaveBeenCalled();
    pick([a, b]);
    expect(open).toHaveBeenCalledOnce();
    finishReturn('', root);
  });

  test('um EPUB: o do app abre aqui mesmo; o de fora, no visualizador; a escolha nova vale', async () => {
    const navigations = [];
    setNavigator((route, params) => navigations.push({ route, params }));
    const screen = new ReviewScreen();
    mountScreen(screen, root);
    const open = vi.spyOn(screen, 'open').mockResolvedValue();
    const input = root.querySelector('#epubInput');
    const pick = (file) => {
      Object.defineProperty(input, 'files', { configurable: true, value: [file] });
      input.dispatchEvent(new Event('change'));
    };
    const pkg = createPackage({ tipo: 'palavras', titulo: 'A', idioma: 'en-US', itens: ['sun'] });
    const chapters = { 'a.xhtml': chapter('<p>Hello.</p>') };
    const own = new File(
      [epubFile(chapters, { meta: `<meta>${encodePackage(pkg)}</meta>` })],
      'a.epub'
    );
    const other = new File([epubFile(chapters)], 'b.epub');
    pick(own);
    expect(root.querySelector('#filesStatus').textContent).toContain('a.epub');
    await vi.waitFor(() => expect(open).toHaveBeenCalledWith([own], 'EPUB'));
    expect(root.querySelector('#filesStatus').textContent).toBe('');
    expect(navigations).toEqual([]);
    pick(own);
    pick(other);
    await vi.waitFor(() => expect(navigations).toHaveLength(1));
    expect(navigations[0]).toEqual({ route: 'arquivo', params: { file: other, from: 'revisar' } });
    expect(open).toHaveBeenCalledOnce();
    finishReturn('', root);
  });

  test('um Caderno que veio do visualizador leva o foco aos Cadernos abertos', async () => {
    const notebook = createNotebookFromMaterial(
      { tipo: TYPES.WORDS, titulo: 'A', idioma: 'en-US', itens: ['sun'] },
      { titulo: 'Veio do Ler', hoje: new Date(2026, 11, 1) }
    );
    const file = new File([JSON.stringify(notebook)], 'c.json');
    const screen = showWith(REVIEW_AREAS.PDF, [{ format: 'PDF', files: [file] }], {
      ownFile: true,
    });
    await screen.opening;
    expect(document.activeElement).toBe(root.querySelector('#openNotebooksCard'));
  });

  test('cada grupo vai para o leitor do seu formato, na ordem', async () => {
    const open = vi.spyOn(ReviewScreen.prototype, 'open').mockResolvedValue();
    const json = new File(['{}'], 'c.json');
    const epub = new File(['x'], 'c.epub');
    const screen = showWith(REVIEW_AREAS.NOTEBOOKS, [
      { format: 'PDF', files: [json] },
      { format: 'EPUB', files: [epub] },
    ]);
    await screen.opening;
    expect(open.mock.calls).toEqual([
      [[json], 'PDF'],
      [[epub], 'EPUB'],
    ]);
    open.mockRestore();
  });

  test('sem arquivos (endereço direto), a tela não abre nada', () => {
    const open = vi.spyOn(ReviewScreen.prototype, 'open');
    const screen = showWith(REVIEW_AREAS.PDF);
    expect(screen.opening).toBeUndefined();
    expect(open).not.toHaveBeenCalled();
    open.mockRestore();
  });
});
