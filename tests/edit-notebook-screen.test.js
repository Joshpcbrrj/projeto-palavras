/**
 * Diálogo "Editar Caderno" (E12, Decisão 73): título, criador e tipo, o aviso das lições fora da
 * regra do tipo escolhido, o "Desfazer" do "Tornar Misto" e os textos nos 8 idiomas.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { UI_LANGUAGES } from '../js/config.js';
import { settings } from '../js/services/settings.js';
import { editNotebookInfo, turnMixed } from '../js/study/notebook-type-change.js';
import { appendWrittenLesson, createWrittenNotebook } from '../js/study/written-lesson.js';
import { EDIT_NOTEBOOK_TEXTS, openEditNotebook } from '../js/ui/editNotebook.js';
import { toast } from '../js/ui/toast.js';

const TODAY = new Date(2026, 11, 12, 10, 0);
const music = () =>
  createWrittenNotebook(
    {
      titulo: 'Minhas músicas',
      idioma: 'en-US',
      tipo: 'musica',
      criador: 'Ana',
      licao: { tipo: 'letra', texto: 'Yesterday, all my troubles' },
    },
    { hoje: TODAY }
  );
const withRecipe = () =>
  appendWrittenLesson(
    turnMixed(music()),
    { tipo: 'receita', idioma: 'pt-BR', texto: 'Bolo de fubá' },
    { hoje: TODAY }
  );

const dialogs = () => [...document.querySelectorAll('dialog')];
const last = () => dialogs().at(-1);
const select = (root, selector, value) => {
  const element = root.querySelector(selector);
  element.value = value;
  element.dispatchEvent(new Event('change', { bubbles: true }));
};
const notice = (d) => d.querySelector('[data-type-notice]');

beforeEach(() => {
  settings.set('idiomaInterface', 'pt-BR');
  for (const type of ['info', 'sucesso', 'erro', 'aviso']) {
    vi.spyOn(toast, type).mockImplementation(() => {});
  }
});

afterEach(() => {
  dialogs().forEach((d) => d.remove());
  vi.restoreAllMocks();
});

describe('"Editar Caderno"', () => {
  test('mostra o título, o criador e o tipo atuais; salvar devolve o que mudou', async () => {
    const save = vi.fn();
    const closed = openEditNotebook(music(), { save });
    const d = last();
    expect(d.querySelector('#notebookEditTitle').value).toBe('Minhas músicas');
    expect(d.querySelector('#notebookEditCreator').value).toBe('Ana');
    expect(d.querySelector('#notebookEditType').value).toBe('musica');
    expect(d.querySelectorAll('#notebookEditType option')).toHaveLength(11);
    expect(d.querySelector('[data-undo-mixed]')).toBeNull();
    d.querySelector('#notebookEditTitle').value = 'Canções';
    select(d, '#notebookEditType', 'misto');
    d.querySelector('[data-edit-notebook-save]').click();
    await expect(closed).resolves.toBe('saved');
    expect(save).toHaveBeenCalledWith({ titulo: 'Canções', criador: 'Ana', tipo: 'misto' });
    expect(toast.sucesso).toHaveBeenCalledWith(EDIT_NOTEBOOK_TEXTS.feito);
  });

  test('o erro da operação fica no diálogo, que continua aberto', () => {
    const notebook = music();
    openEditNotebook(notebook, { save: (info) => editNotebookInfo(notebook, info) });
    const d = last();
    d.querySelector('#notebookEditTitle').value = ' ';
    d.querySelector('[data-edit-notebook-save]').click();
    expect(d.querySelector('[data-edit-notebook-status]').textContent).toBe(
      'O Caderno precisa de um título.'
    );
    expect(d.querySelector('#notebookEditTitle').getAttribute('aria-invalid')).toBe('true');
    expect(d.open).toBe(true);
  });

  test('tipo com lições fora da regra: o aviso diz quantas ficam; sem nenhuma, sem aviso', () => {
    openEditNotebook(withRecipe(), { save: () => {} });
    const d = last();
    expect(notice(d).hidden).toBe(true);
    select(d, '#notebookEditType', 'musica');
    expect(notice(d).hidden).toBe(false);
    expect(notice(d).textContent).toContain('1');
    select(d, '#notebookEditType', 'misto');
    expect(notice(d).hidden).toBe(true);
  });

  test('"Desfazer": com o tipo anterior, o botão diz o tipo e chama `undo`', async () => {
    const undo = vi.fn();
    const closed = openEditNotebook(withRecipe(), { save: () => {}, undoType: 'musica', undo });
    const d = last();
    const button = d.querySelector('[data-undo-mixed]');
    expect(button.textContent).toContain('Música');
    button.click();
    await expect(closed).resolves.toBe('undone');
    expect(undo).toHaveBeenCalled();
    expect(toast.sucesso).toHaveBeenCalled();
  });

  test('"Gerenciar páginas e conteúdos": só com o endereço, e o link fecha o diálogo', async () => {
    openEditNotebook(music(), { save: () => {} });
    expect(last().querySelector('[data-manage-notebook]')).toBeNull();
    last().querySelector('[data-close]').click();

    const closed = openEditNotebook(music(), { save: () => {}, manageHref: '#/gerenciar-epub' });
    const link = last().querySelector('[data-manage-notebook]');
    expect(link.tagName).toBe('A');
    expect(link.getAttribute('href')).toBe('#/gerenciar-epub');
    expect(link.textContent.replace(/\s+/g, ' ').trim()).toBe('🗂️ Gerenciar páginas e conteúdos');
    link.addEventListener('click', (e) => e.preventDefault());
    link.click();
    await expect(closed).resolves.toBeNull();
  });

  test('cancelar: nada', async () => {
    const save = vi.fn();
    const closed = openEditNotebook(music(), { save });
    last().querySelector('[data-close]').click();
    await expect(closed).resolves.toBeNull();
    expect(save).not.toHaveBeenCalled();
  });
});

describe('textos nos 8 idiomas', () => {
  test.each(Object.keys(UI_LANGUAGES).filter((l) => l !== 'pt-BR'))('%s', async (language) => {
    const { default: catalog } = await import(`../js/i18n/${language}.js`);
    const key = (text) => text.replace(/^\p{Extended_Pictographic}️?\s+/u, '');
    for (const text of Object.values(EDIT_NOTEBOOK_TEXTS)) {
      expect(Object.hasOwn(catalog, key(text)), `${language}: ${text}`).toBe(true);
    }
  });
});
