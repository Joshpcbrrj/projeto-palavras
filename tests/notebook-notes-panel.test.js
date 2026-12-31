/**
 * Painel de notas no app (E02): lista, nova nota, editar, apagar com confirmação, ligar e
 * desligar a seção, a barra de formatação, a visualização com os links e o botão do card.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { mountScreen } from './helpers/screens.js';
import { ReviewScreen, _clearOpenMaterials } from '../js/screens/ReviewScreen.js';
import { EDIT_LESSON_TEXTS } from '../js/ui/notebookEdit.js';
import { TYPES } from '../js/config.js';
import { BROKEN_LINK_NOTICE } from '../js/study/internal-links.js';
import { UI_LANGUAGES } from '../js/config.js';
import { translate } from '../js/services/i18n.js';
import { NOTE_MESSAGES } from '../js/study/notebook-notes.js';
import { NOTES_TEXTS } from '../js/study/notebook-content.js';
import { createNotebook } from '../js/study/notebook.js';
import { createNote, setNotesEnabled } from '../js/study/notebook-notes.js';
import { settings } from '../js/services/settings.js';
import { toast } from '../js/ui/toast.js';
import {
  NOTES_UI_TEXTS,
  notePreviewHtml,
  notesButtonHtml,
  openNotesPanel,
} from '../js/ui/notebookNotes.js';

const TODAY = new Date(2026, 11, 5, 10, 0);

const notebook = () =>
  createNotebook(
    { titulo: 'Inglês', idioma: 'en-US' },
    { conteudo: { tipo: TYPES.WORDS, titulo: 'Viagem', idioma: 'en-US', itens: ['ticket'] } },
    { hoje: TODAY }
  );
const withNote = (markdown = 'Texto') =>
  createNote(notebook(), { titulo: 'Diário', markdown }, { hoje: TODAY }).caderno;

const dialogs = () => [...document.querySelectorAll('dialog')];
const last = () => dialogs().at(-1);
const answer = (value) => {
  const d = last();
  d.returnValue = value;
  d.dispatchEvent(new Event('close'));
};
const typeIn = (element, value) => {
  element.value = value;
  element.dispatchEvent(new Event('input'));
};
const open = (nb, options = {}) => {
  const onChange = vi.fn();
  const panel = openNotesPanel(nb, { onChange, hoje: () => TODAY, ...options });
  return { onChange, panel, d: last() };
};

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

describe('botão do card', () => {
  test('mostra o total; com a seção desligada, quantas estão guardadas', () => {
    const div = document.createElement('div');
    div.innerHTML = String(notesButtonHtml(withNote(), 3));
    expect(div.querySelector('[data-notebook-notes="3"]').textContent).toContain('(1)');
    expect(div.querySelector('[data-notes-off]')).toBeNull();
    div.innerHTML = String(notesButtonHtml(setNotesEnabled(withNote(), false), 0));
    expect(div.querySelector('[data-notes-off]').textContent).toBe(
      'Notas desligadas · 1 guardadas'
    );
  });
});

describe('painel de notas', () => {
  test('sem notas: o aviso; nova nota com título, texto e visualização ao vivo', async () => {
    const { onChange, d } = open(notebook());
    expect(d.querySelector('.dialog__title').textContent).toBe('Notas');
    expect(d.querySelector('[data-notes-empty]').textContent).toBe(NOTES_UI_TEXTS.vazio);
    d.querySelector('[data-new-note]').click();
    expect(d.querySelector('.dialog__title').textContent).toBe('Nova nota');
    d.querySelector('[data-note-title]').value = 'Diário';
    typeIn(d.querySelector('[data-note-markdown]'), '# Hoje\n\n**forte**');
    expect(d.querySelector('[data-note-preview] h3').textContent).toBe('Hoje');
    expect(d.querySelector('[data-note-preview] strong').textContent).toBe('forte');
    d.querySelector('[data-save-note]').click();
    expect(onChange).toHaveBeenCalledTimes(1);
    const saved = onChange.mock.calls[0][0];
    expect(saved.notas).toEqual([
      expect.objectContaining({ titulo: 'Diário', markdown: '# Hoje\n\n**forte**', edicoes: 0 }),
    ]);
    expect(toast.sucesso).toHaveBeenCalledWith(NOTES_UI_TEXTS.salva);
    expect(d.querySelectorAll('[data-note]')).toHaveLength(1);
  });

  test('título vazio: o erro aparece e nada muda', () => {
    const { onChange, d } = open(notebook());
    d.querySelector('[data-new-note]').click();
    d.querySelector('[data-save-note]').click();
    expect(d.querySelector('[data-notes-status]').textContent).not.toBe('');
    expect(onChange).not.toHaveBeenCalled();
  });

  test('editar soma uma edição; salvar sem mudança não muda o Caderno', () => {
    const nb = withNote();
    const { onChange, d } = open(nb);
    d.querySelector('[data-edit-note]').click();
    expect(d.querySelector('[data-note-title]').value).toBe('Diário');
    d.querySelector('[data-save-note]').click();
    expect(onChange).not.toHaveBeenCalled();
    d.querySelector('[data-edit-note]').click();
    d.querySelector('[data-note-markdown]').value = 'Novo';
    d.querySelector('[data-save-note]').click();
    expect(onChange.mock.calls[0][0].notas[0]).toMatchObject({ markdown: 'Novo', edicoes: 1 });
  });

  test('apagar pede confirmação; cancelar mantém', async () => {
    const { onChange, d } = open(withNote());
    d.querySelector('[data-delete-note]').click();
    await vi.waitFor(() => expect(dialogs()).toHaveLength(2));
    expect(last().textContent).toContain('A nota "Diário" sai do Caderno na versão nova.');
    answer('nao');
    await vi.waitFor(() => expect(dialogs()).toHaveLength(1));
    expect(onChange).not.toHaveBeenCalled();
    d.querySelector('[data-delete-note]').click();
    await vi.waitFor(() => expect(dialogs()).toHaveLength(2));
    answer('sim');
    await vi.waitFor(() => expect(onChange).toHaveBeenCalled());
    expect(onChange.mock.calls[0][0].notas).toEqual([]);
    expect(d.querySelector('[data-notes-empty]')).not.toBeNull();
  });

  test('a caixa liga e desliga a seção, sem apagar as notas', () => {
    const { onChange, d } = open(withNote());
    const box = d.querySelector('[data-notes-enabled]');
    expect(box.checked).toBe(true);
    box.checked = false;
    box.dispatchEvent(new Event('change'));
    expect(onChange.mock.calls[0][0]).toMatchObject({ notasAtivas: false });
    expect(onChange.mock.calls[0][0].notas).toHaveLength(1);
  });

  test('barra: formata a seleção e insere o link para a lição escolhida', () => {
    const nb = notebook();
    const { d } = open(nb);
    d.querySelector('[data-new-note]').click();
    const area = d.querySelector('[data-note-markdown]');
    area.value = 'ver isto';
    area.setSelectionRange(4, 8);
    d.querySelector('[data-format="negrito"]').click();
    expect(area.value).toBe('ver **isto**');
    area.setSelectionRange(0, 0);
    d.querySelector('[data-format="h2"]').click();
    expect(area.value).toBe('## ver **isto**');
    area.value = 'a';
    area.setSelectionRange(1, 1);
    d.querySelector('[data-format="link"]').click();
    expect(area.value).toBe(
      `a[Conteúdo 1 · Viagem](#licao:${nb.sessoes[0].id} "Conteúdo 1 · Viagem")`
    );
    expect(d.querySelector('[data-note-preview] a').dataset.previewLink).toBe('licao');
    // Clique na barra fora de um botão: nada muda.
    d.querySelector('[data-notes-toolbar]').click();
    expect(area.value).toContain('[Conteúdo 1');
  });

  test('Editar e Ver alternam a visualização (tela estreita)', () => {
    const { d } = open(notebook());
    d.querySelector('[data-new-note]').click();
    const [edit, view] = d.querySelectorAll('[data-editor-mode]');
    view.click();
    expect(d.querySelector('[data-notes-editor]').classList).toContain('notes-editor--view');
    expect(view.getAttribute('aria-pressed')).toBe('true');
    edit.click();
    expect(d.querySelector('[data-notes-editor]').classList).not.toContain('notes-editor--view');
  });

  test('link para lição fecha o painel e leva à lição; link para nota abre a nota', async () => {
    const base = withNote('Primeira');
    const first = base.notas[0];
    const nb = createNote(
      base,
      { titulo: 'B', markdown: `[l](#licao:${base.sessoes[0].id}) e [n](#nota:${first.id})` },
      { hoje: TODAY }
    ).caderno;
    const onLesson = vi.fn();
    const { d, panel } = open(nb, { onLesson });
    d.querySelectorAll('[data-edit-note]')[1].click();
    d.querySelector('[data-preview-link="nota"]').click();
    await vi.waitFor(() => expect(d.querySelector('[data-note-title]').value).toBe('Diário'));
    d.querySelector('[data-notes-back]').click();
    await vi.waitFor(() => expect(d.querySelector('[data-notes-list]')).not.toBeNull());
    d.querySelectorAll('[data-edit-note]')[1].click();
    d.querySelector('[data-preview-link="licao"]').click();
    await vi.waitFor(() => expect(onLesson).toHaveBeenCalledWith(base.sessoes[0].id));
    expect(await panel.closed).toBeNull();
  });

  test('voltar com mudanças pede para descartar', async () => {
    const { d } = open(withNote());
    d.querySelector('[data-edit-note]').click();
    d.querySelector('[data-note-markdown]').value = 'mudou';
    d.querySelector('[data-notes-back]').click();
    await vi.waitFor(() => expect(dialogs()).toHaveLength(2));
    expect(last().textContent).toContain(NOTES_UI_TEXTS.descartarMensagem);
    answer('nao');
    await vi.waitFor(() => expect(dialogs()).toHaveLength(1));
    expect(d.querySelector('[data-note-markdown]').value).toBe('mudou');
    d.querySelector('[data-notes-back]').click();
    await vi.waitFor(() => expect(dialogs()).toHaveLength(2));
    answer('sim');
    await vi.waitFor(() => expect(d.querySelector('[data-notes-list]')).not.toBeNull());
  });
});

describe('painel: cliques fora dos botões e mudanças pendentes', () => {
  test('seção desligada: a caixa vem desmarcada; clique fora dos botões não faz nada', () => {
    const { onChange, d } = open(setNotesEnabled(withNote(), false));
    expect(d.querySelector('[data-notes-enabled]').checked).toBe(false);
    d.querySelector('[data-notes-list]').click();
    expect(onChange).not.toHaveBeenCalled();
    expect(dialogs()).toHaveLength(1);
  });

  test('link da visualização com mudanças: cancelar o descarte fica no editor', async () => {
    const nb = withNote();
    const onLesson = vi.fn();
    const { d } = open(nb, { onLesson });
    d.querySelector('[data-edit-note]').click();
    typeIn(d.querySelector('[data-note-markdown]'), `[l](#licao:${nb.sessoes[0].id})`);
    d.querySelector('[data-note-preview]').click();
    expect(dialogs()).toHaveLength(1);
    d.querySelector('[data-preview-link="licao"]').click();
    await vi.waitFor(() => expect(dialogs()).toHaveLength(2));
    answer('nao');
    await vi.waitFor(() => expect(dialogs()).toHaveLength(1));
    expect(onLesson).not.toHaveBeenCalled();
    expect(d.querySelector('[data-note-markdown]')).not.toBeNull();
  });
});
describe('visualização', () => {
  test('link quebrado vira texto com o aviso; checkbox marcado', () => {
    const div = document.createElement('div');
    div.innerHTML = String(
      notePreviewHtml(notebook(), '[x](#licao:zz)\n\n- [x] feito\n- [ ] falta', 'pt-BR')
    );
    const broken = div.querySelector('[data-broken-link]');
    expect(broken.getAttribute('title')).toBe(BROKEN_LINK_NOTICE);
    const boxes = div.querySelectorAll('input[type="checkbox"]');
    expect([...boxes].map((box) => box.getAttribute('aria-label'))).toEqual(
      [...boxes].map(() => 'Checkbox')
    );
    expect([...boxes].map((box) => box.checked)).toEqual([true, false]);
    expect(div.querySelector('a')).toBeNull();
  });
});

describe('card "Cadernos abertos"', () => {
  test('o botão abre o painel; a nota nova troca o Caderno da lista e mostra o selo', async () => {
    _clearOpenMaterials();
    const root = document.createElement('div');
    document.body.append(root);
    try {
      mountScreen(new ReviewScreen(), root);
      const input = root.querySelector('#filesInput');
      const file = new File([JSON.stringify(notebook())], 'caderno.json', {
        type: 'application/json',
      });
      Object.defineProperty(input, 'files', { configurable: true, value: [file] });
      input.dispatchEvent(new Event('change'));
      await vi.waitFor(() => expect(root.querySelector('[data-notebook-notes]')).not.toBeNull());
      expect(root.querySelector('[data-notebook-notes]').textContent).toContain('(0)');

      root.querySelector('[data-notebook-notes]').focus();
      root.querySelector('[data-notebook-notes]').click();
      let d = last();
      d.querySelector('[data-new-note]').click();
      d.querySelector('[data-note-title]').value = 'Diário';
      const area = d.querySelector('[data-note-markdown]');
      area.setSelectionRange(0, 0);
      d.querySelector('[data-format="link"]').click();
      d.querySelector('[data-save-note]').click();
      await vi.waitFor(() =>
        expect(root.querySelector('[data-notebook-notes]').textContent).toContain('(1)')
      );
      expect(root.querySelector('[data-edited-badge]').textContent).toBe(
        EDIT_LESSON_TEXTS.seloEditado
      );
      expect(root.querySelector('[data-reviewed-badge]')).toBeNull();

      // O card foi redesenhado com o painel aberto: fechar leva ao botão novo.
      d.dispatchEvent(new Event('cancel', { cancelable: true }));
      expect(document.activeElement).toBe(root.querySelector('[data-notebook-notes]'));

      // O link da visualização leva à lição na lista do Caderno.
      root.querySelector('[data-notebook-notes]').click();
      d = last();
      d.querySelector('[data-edit-note]').click();
      d.querySelector('[data-preview-link="licao"]').click();
      await vi.waitFor(() => expect(dialogs()).toHaveLength(0));
      expect(root.querySelector('[data-notebook-lessons]').open).toBe(true);
      expect(document.activeElement.dataset.lesson).toBeDefined();
    } finally {
      root.remove();
      _clearOpenMaterials();
    }
  });
});

describe('textos nos 8 idiomas', () => {
  const texts = [
    ...Object.values(NOTES_UI_TEXTS),
    ...Object.values(NOTE_MESSAGES),
    ...Object.values(NOTES_TEXTS),
    BROKEN_LINK_NOTICE,
    'Nota {n}',
  ];
  const languages = Object.keys(UI_LANGUAGES).filter((language) => language !== 'pt-BR');
  // Iguais em espanhol ou italiano.
  const same = new Set([
    'Notas',
    'Editar',
    'Título',
    'Texto',
    'Lista',
    'Ver',
    'Nova nota',
    'Lista numerada',
    'Título 1',
    'Título 2',
    'Título 3',
    'Descartar',
    'Nota {n}',
    'Checkbox',
  ]);

  test.each(languages)('%s: traduzidos, com os marcadores preservados', (language) => {
    const missing = texts.filter((text) => translate(text, language) === text && !same.has(text));
    expect(missing).toEqual([]);
    for (const text of texts) {
      const marks = (value) => value.match(/\{\w+\}/g) ?? [];
      expect(marks(translate(text, language)), text).toEqual(marks(text));
    }
  });
});
