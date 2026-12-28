/**
 * A Nota de cada conteúdo nas telas (Prompt 3, parte 2b): o campo com a barra de formatação no
 * editor geral, embaixo do Texto, a prévia "Como aparece no livro" e o campo no diálogo "Editar
 * conteúdo" de Idiomas. Acima do limite, a recusa com o aviso, sem cortar o texto.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { TYPES, UI_LANGUAGES } from '../js/config.js';
import { ContentEditorScreen } from '../js/screens/ContentEditorScreen.js';
import { translate } from '../js/services/i18n.js';
import { settings } from '../js/services/settings.js';
import { createPackage } from '../js/contracts/package.js';
import { MAX_NOTE_SIZE, NOTEBOOK_MESSAGES } from '../js/study/notebook.js';
import { contentFromLesson } from '../js/study/content-edit.js';
import { createWrittenNotebook } from '../js/study/written-lesson.js';
import { CONTENT_NOTE_TEXTS } from '../js/ui/noteToolbar.js';
import { openEditLesson } from '../js/ui/notebookEdit.js';
import { toast } from '../js/ui/toast.js';
import { mountScreen } from './helpers/screens.js';
import { musicNotebook } from './helpers/music-notebook.js';

const TODAY = new Date(2026, 11, 27, 9, 0);
const LATER = new Date(2026, 11, 28, 9, 0);
const t = CONTENT_NOTE_TEXTS;
let root;
let screen;

const dialog = () => [...document.querySelectorAll('dialog')].at(-1);
const flat = (element) => element.textContent.replace(/\s+/g, ' ').trim();
const area = (scope = root) => scope.querySelector('[data-content-note]');
const write = (value, scope = root) => {
  area(scope).value = value;
  area(scope).dispatchEvent(new Event('input', { bubbles: true }));
};
const press = (format, scope = root) =>
  scope.querySelector(`[data-note-toolbar] [data-format="${format}"]`).click();
const mount = (type, params = {}, deps = {}) => {
  screen = new ContentEditorScreen(type, params, { hoje: () => TODAY, ...deps });
  mountScreen(screen, root);
};
const preview = () => root.querySelector('[data-content-preview]');

beforeEach(() => {
  settings.set('idiomaInterface', 'pt-BR');
  settings.set('idiomaOrigem', 'pt-BR');
  root = document.createElement('main');
  document.body.append(root);
  for (const type of ['info', 'sucesso', 'erro', 'aviso']) {
    vi.spyOn(toast, type).mockImplementation(() => {});
  }
});
afterEach(() => {
  screen?.unmount();
  screen = undefined;
  document.querySelectorAll('dialog').forEach((d) => d.remove());
  root.remove();
  vi.restoreAllMocks();
});

describe('editor geral', () => {
  test('o campo fica embaixo do Texto, com o rótulo, a ajuda e a barra sem o link', () => {
    mount('diario');
    const label = root.querySelector(`label[for="${area().id}"]`);
    expect(flat(label)).toBe('Nota (opcional)');
    expect(flat(root.querySelector(`#${area().getAttribute('aria-describedby')}`))).toBe(t.ajuda);
    const text = root.querySelector('[data-content-text]');
    expect(text.compareDocumentPosition(area())).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    const formats = [...root.querySelectorAll('[data-note-toolbar] [data-format]')];
    expect(formats.map((button) => flat(button.querySelector('.sr-only')))).toEqual([
      'Negrito',
      'Itálico',
      'Título 1',
      'Título 2',
      'Título 3',
      'Lista',
      'Lista numerada',
      'Checkbox',
    ]);
    // O navegador cortaria calado o texto colado: o limite é conferido ao salvar.
    expect(area().hasAttribute('maxlength')).toBe(false);
  });

  test('a prévia mostra a Nota formatada depois do corpo; vazia, nada aparece', () => {
    mount('diario');
    expect(preview().querySelector('[data-preview-note]')).toBeNull();
    write('**Levar avental** <b>x</b>\n\n- barro\n- [x] pagar\n\n[lá](#licao:x)');
    const note = preview().querySelector('[data-preview-note]');
    expect(note.previousElementSibling.className).toBe('content-book__body');
    expect(flat(note.querySelector('h3'))).toBe('Nota');
    expect(note.querySelector('strong').textContent).toBe('Levar avental');
    expect(note.querySelector('b')).toBeNull();
    expect([...note.querySelectorAll('li')].map(flat)).toEqual(['barro', '[x] pagar']);
    expect(note.querySelector('a')).toBeNull();
    expect(flat(note)).toContain('lá');
    write('  \n ');
    expect(preview().querySelector('[data-preview-note]')).toBeNull();
  });

  test('a barra formata a seleção, devolve o foco e atualiza a prévia', () => {
    mount('diario');
    write('avental');
    area().setSelectionRange(0, 7);
    press('negrito');
    expect(area().value).toBe('**avental**');
    expect(document.activeElement).toBe(area());
    expect(area().value.slice(area().selectionStart, area().selectionEnd)).toBe('avental');
    expect(preview().querySelector('[data-preview-note] strong').textContent).toBe('avental');
    expect(screen.dirty()).toBe(true);
    // Entre os botões, nada muda.
    root.querySelector('[data-note-toolbar]').click();
    expect(area().value).toBe('**avental**');
  });

  test('a barra não corta a Nota que passa do limite; ao salvar, a recusa com o aviso', async () => {
    const save = vi.fn();
    mount('diario', {}, { save });
    root.querySelector('[data-content-text]').value = 'Texto.';
    write('x'.repeat(MAX_NOTE_SIZE));
    area().setSelectionRange(0, 1);
    press('negrito');
    expect(area().value).toHaveLength(MAX_NOTE_SIZE + 4);
    await screen.save('json');
    expect(save).not.toHaveBeenCalled();
    expect(flat(root.querySelector('[data-content-status]'))).toBe(NOTEBOOK_MESSAGES.notaGrande);
  });

  test('só a Nota escrita já pede confirmação ao sair', async () => {
    const confirmLeave = vi.fn(async () => false);
    mount('livre', {}, { confirmLeave });
    write('lembrar');
    expect(await screen.canLeave()).toBe(false);
    expect(confirmLeave).toHaveBeenCalledOnce();
  });

  test('conteúdo de Idiomas reaberto: o texto só para leitura, a Nota editável', async () => {
    const save = vi.fn(async () => 'a.json');
    const conteudo = createPackage({
      tipo: TYPES.WORDS,
      idioma: 'en-US',
      titulo: 'Viagem',
      itens: ['ticket'],
      notaConteudo: 'Antes.',
    });
    mount(TYPES.WORDS, { conteudo }, { save });
    expect(root.querySelector('[data-content-text]').readOnly).toBe(true);
    expect(area().readOnly).toBe(false);
    expect(area().value).toBe('Antes.');
    write('Depois.');
    await screen.save('json');
    expect(save.mock.calls[0][1]).toMatchObject({ itens: ['ticket'], notaConteudo: 'Depois.' });
  });

  test('conteúdo do Caderno: a Nota volta ao campo, e a prévia resolve os links dele', () => {
    const base = createWrittenNotebook(
      {
        titulo: 'Receitas',
        idioma: 'pt-BR',
        tipo: 'culinaria',
        licao: { tipo: 'receita', titulo: 'Bolo', texto: 'Bater.' },
      },
      { hoje: TODAY }
    );
    const id = base.sessoes[0].id;
    const markdown = `[este](#licao:${id})`;
    const notebook = {
      ...base,
      sessoes: [{ ...base.sessoes[0], notaConteudo: markdown }],
    };
    expect(contentFromLesson(notebook, id).notaConteudo).toBe(markdown);
    mount(
      'receita',
      { edicao: { caderno: 'a', licao: id } },
      { notebooks: () => [{ id: 'a', caderno: notebook }] }
    );
    expect(area().value).toBe(markdown);
    const link = preview().querySelector('[data-preview-note] .content-book__link');
    expect(flat(link)).toBe('este');
    expect(link.title).toBe('Conteúdo 1 · Bolo');
  });
});

describe('diálogo "Editar conteúdo" de Idiomas', () => {
  const open = (notebook, index = 3) => {
    const lesson = notebook.sessoes[index];
    return openEditLesson(notebook, lesson.id, { hoje: () => LATER });
  };

  test('o campo com a barra; salvar guarda a Nota com versão nova, sem dia de estudo', async () => {
    const notebook = musicNotebook();
    const closed = open(notebook);
    const d = dialog();
    expect(flat(d.querySelector(`label[for="${area(d).id}"]`))).toBe('Nota do conteúdo (opcional)');
    expect(flat(d.querySelector(`#${area(d).getAttribute('aria-describedby')}`))).toBe(
      t.ajudaCurta
    );
    const items = d.querySelector('[data-lesson-items]');
    expect(items.compareDocumentPosition(area(d))).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    write('sexta', d);
    area(d).setSelectionRange(0, 5);
    press('italico', d);
    d.querySelector('[data-save-edit]').click();
    const edited = await closed;
    expect(edited.sessoes[3].notaConteudo).toBe('*sexta*');
    expect(edited.versaoConteudo).toBe(notebook.versaoConteudo + 1);
    expect(edited.diasEstudo).toEqual(notebook.diasEstudo);
  });

  test('apagar a Nota tira o campo; acima do limite, o aviso no diálogo, sem salvar', async () => {
    const base = musicNotebook();
    const notebook = {
      ...base,
      sessoes: base.sessoes.map((s, i) => (i === 3 ? { ...s, notaConteudo: 'Velha.' } : s)),
    };
    const closed = open(notebook);
    const d = dialog();
    expect(area(d).value).toBe('Velha.');
    write('x'.repeat(MAX_NOTE_SIZE + 1), d);
    d.querySelector('[data-save-edit]').click();
    await Promise.resolve();
    expect(flat(d.querySelector('[data-notebook-status]'))).toBe(NOTEBOOK_MESSAGES.notaGrande);
    write('', d);
    d.querySelector('[data-save-edit]').click();
    expect((await closed).sessoes[3]).not.toHaveProperty('notaConteudo');
  });
});

test('os textos do campo estão nos oito idiomas', () => {
  for (const language of Object.keys(UI_LANGUAGES).filter((l) => l !== 'pt-BR')) {
    for (const text of [...Object.values(t), 'Sem Nota']) {
      // Em espanhol, o rótulo curto é igual.
      if (language === 'es-ES' && text === t.rotulo) continue;
      expect(translate(text, language), `${language}: ${text}`).not.toBe(text);
    }
  }
});
