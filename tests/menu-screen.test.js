import { mountScreen } from './helpers/screens.js';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { FORMAT_AREAS, MenuScreen } from '../js/screens/MenuScreen.js';

let root;

beforeEach(() => {
  document.body.innerHTML = '<main id="app"></main>';
  root = document.getElementById('app');
});

const entries = (area) =>
  [...root.querySelectorAll(`[aria-labelledby="${area}"] a`)].map((link) => [
    link.textContent.replace(/\s+/g, ' ').replace(' →', '').trim(),
    link.getAttribute('href'),
  ]);

describe('entrada do aplicativo', () => {
  test('apresenta os três modos de estudo, sem gerador de textos', () => {
    mountScreen(new MenuScreen(), root);
    expect(root.querySelector('h1').textContent).toBe('O que você quer estudar?');
    expect(root.querySelectorAll('.mode-grid .mode')).toHaveLength(3);
    expect(root.querySelector('a[href="#/texto"]').textContent).toContain('Textos');
    expect(root.querySelector('a[href="#/frases"]').textContent).toContain('Frases');
    expect(root.querySelector('a[href="#/palavras"]').textContent).toContain('Palavras');
    expect(root.querySelector('#criarTema')).toBeNull();
  });

  test('o menu é dividido em uma área PDF e uma área EPUB (Prompts 25 e 26)', () => {
    mountScreen(new MenuScreen(), root);
    const titles = [...root.querySelectorAll('.menu__format-title')].map((h) => h.textContent);
    expect(titles).toEqual(['PDF', 'EPUB']);
    expect(entries('menuPdf')).toEqual([
      ['📂 Abrir PDF ou arquivo para estudar/revisar', '#/revisar?area=pdf'],
      ['📓 Revisar Caderno (PDF)', '#/revisar?area=cadernos-pdf'],
      ['🗂️ Gerenciar Caderno (PDF)', '#/gerenciar-pdf'],
    ]);
    expect(entries('menuEpub')).toEqual([
      ['📚 Abrir EPUB para estudar/revisar', '#/revisar?area=epub'],
      ['📓 Revisar Caderno (EPUB)', '#/revisar?area=cadernos-epub'],
      ['🗂️ Gerenciar Caderno (EPUB)', '#/gerenciar-epub'],
    ]);
    expect(FORMAT_AREAS).toHaveLength(2);
  });

  test('"Criar Caderno" (E11): cria pela tela inicial e abre o Caderno no card', async () => {
    const created = { id: 'novo' };
    const create = vi.fn(async () => ({ notebook: created }));
    const open = vi.fn();
    const go = vi.fn();
    mountScreen(new MenuScreen({ create, open, navigate: go }), root);
    const button = root.querySelector('#btnCreateNotebookHome');
    expect(button.textContent).toContain('📓 Criar Caderno');
    expect(button.getAttribute('aria-describedby')).toBe('createNotebookHelp');
    expect(button.closest('.menu__formats')).toBeNull();
    button.click();
    await vi.waitFor(() => expect(go).toHaveBeenCalledWith('revisar?area=cadernos'));
    expect(open).toHaveBeenCalledWith(created, { previousType: undefined });
  });

  test('"Criar Caderno" cancelado: fica na tela inicial', async () => {
    const create = vi.fn(async () => null);
    const open = vi.fn();
    const go = vi.fn();
    mountScreen(new MenuScreen({ create, open, navigate: go }), root);
    root.querySelector('#btnCreateNotebookHome').click();
    await vi.waitFor(() => expect(create).toHaveBeenCalled());
    await Promise.resolve();
    expect(open).not.toHaveBeenCalled();
    expect(go).not.toHaveBeenCalled();
  });

  test('os modos de estudo e o progresso em JSON ficam fora das duas áreas', () => {
    mountScreen(new MenuScreen(), root);
    const areas = root.querySelector('.menu__formats');
    expect(areas.querySelector('.mode')).toBeNull();
    expect(areas.querySelector('#btnOpenProgress')).toBeNull();
    expect(root.querySelector('#btnOpenProgress').closest('.menu__formats')).toBeNull();
    expect(root.querySelector('.mode-grid').closest('.menu__formats')).toBeNull();
  });
});
