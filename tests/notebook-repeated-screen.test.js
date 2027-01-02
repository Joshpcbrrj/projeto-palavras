/**
 * Palavras repetidas no app (Prompt 14, fases P5f e P5h): a marca e o link na lista de
 * lições (card "Cadernos abertos" e versão nova), o aviso ao incrementar e a marca no
 * diálogo "Editar".
 */
import { mountScreen } from './helpers/screens.js';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { TYPES } from '../js/config.js';
import {
  createNotebookFromMaterial,
  appendLessonFromMaterial,
  newVersionState,
} from '../js/study/notebook-material.js';
import { STUDY_EVENTS } from '../js/study/notebook-study.js';
import { settings } from '../js/services/settings.js';
import { toast } from '../js/ui/toast.js';
import { goToLesson, lessonListHtml, showNewVersion } from '../js/ui/notebookActions.js';
import { openAppendLesson } from '../js/ui/addToNotebook.js';
import { openEditLesson } from '../js/ui/notebookEdit.js';
import { ReviewScreen, _clearOpenMaterials } from '../js/screens/ReviewScreen.js';

const DAY_1 = new Date(2026, 11, 1, 9, 0);
const DAY_2 = new Date(2026, 11, 2, 9, 0);
const TODAY = new Date(2026, 11, 3, 9, 0);

const material = (itens, data = {}) => ({
  tipo: TYPES.WORDS,
  titulo: 'Lição',
  idioma: 'en-US',
  itens,
  ...data,
});

/** Caderno com Palavras (water, bread), Frases (Hi.) e Palavras (milk, Water, bread). */
function notebook() {
  let c = createNotebookFromMaterial(material(['water', 'bread'], { titulo: 'Cozinha' }), {
    titulo: 'Inglês',
    hoje: DAY_1,
  });
  c = appendLessonFromMaterial(c, material(['Hi.'], { tipo: TYPES.SENTENCES, titulo: 'Oi' }), {
    hoje: DAY_2,
  });
  return appendLessonFromMaterial(c, material(['milk', 'Water', 'bread'], { titulo: 'Mercado' }), {
    hoje: TODAY,
  });
}

const jsonFile = (c) => new File([JSON.stringify(c)], 'caderno.json', { type: 'application/json' });
const dialogs = () => [...document.querySelectorAll('dialog')];
const last = () => dialogs().at(-1);
const list = (c, language = 'pt-BR') => {
  const div = document.createElement('div');
  div.innerHTML = String(lessonListHtml(c, language));
  document.body.append(div);
  return div;
};

beforeEach(() => {
  settings.set('idiomaInterface', 'pt-BR');
  for (const type of ['info', 'sucesso', 'erro', 'aviso']) {
    vi.spyOn(toast, type).mockImplementation(() => {});
  }
});

afterEach(() => {
  dialogs().forEach((d) => d.remove());
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

describe('lista de lições', () => {
  test('o item repetido, o aviso escrito e o link para a lição de origem', () => {
    const c = notebook();
    const div = list(c);
    const lessons = [...div.querySelectorAll('[data-lesson]')];
    expect(lessons.map((li) => li.dataset.lesson)).toEqual(c.sessoes.map((s) => s.id));
    expect(lessons.every((li) => li.getAttribute('tabindex') === '-1')).toBe(true);
    expect(lessons[0].querySelector('[data-repeated-items]')).toBeNull();
    expect(lessons[1].querySelector('[data-repeated-items]')).toBeNull();
    const entries = [...lessons[2].querySelectorAll('[data-repeated-items] li')];
    expect(entries.map((li) => li.querySelector('.notebook-repeated__item').textContent)).toEqual([
      'Water',
      'bread',
    ]);
    const links = [...lessons[2].querySelectorAll('[data-goto-lesson]')];
    expect(links.map((b) => b.dataset.gotoLesson)).toEqual([c.sessoes[0].id, c.sessoes[0].id]);
    expect(links[0].tagName).toBe('BUTTON');
    expect(links[0].textContent.replace(/\s+/g, ' ').trim()).toBe(
      '↺ Palavra já estudada no Conteúdo 1'
    );
    // O ícone é enfeite: o aviso está sempre escrito.
    expect(links[0].querySelector('[aria-hidden="true"]').textContent).toBe('↺');
  });

  test('no idioma da interface', () => {
    const div = list(notebook(), 'en-US');
    expect(div.querySelector('[data-goto-lesson]').textContent).toContain(
      'Word already studied in Entry 1'
    );
  });

  test('o link põe o foco na lição de origem da mesma lista, com o Caderno em duas listas', () => {
    const c = notebook();
    const first = list(c);
    const second = list(c);
    const link = second.querySelector('[data-goto-lesson]');
    goToLesson(link);
    expect(document.activeElement).toBe(second.querySelector('[data-lesson]'));
    expect(first.contains(document.activeElement)).toBe(false);
  });
});

describe('versão nova', () => {
  test('ao incrementar: o aviso com cada item e a lição dele; a lição entra inteira', async () => {
    let c = createNotebookFromMaterial(material(['water', 'bread'], { titulo: 'Cozinha' }), {
      titulo: 'Inglês',
      hoje: DAY_1,
    });
    c = appendLessonFromMaterial(c, material(['tea'], { titulo: 'Chá' }), { hoje: DAY_2 });
    const closed = openAppendLesson(material(['milk', 'Water', 'tea'], { titulo: 'Mercado' }), {
      hoje: () => TODAY,
    });
    const d = last();
    const input = d.querySelector('#uploadedNotebook');
    Object.defineProperty(input, 'files', { configurable: true, value: [jsonFile(c)] });
    input.dispatchEvent(new Event('change'));
    const button = d.querySelector('[data-append-lesson]');
    await vi.waitFor(() => expect(button.disabled).toBe(false));
    button.click();
    const result = await closed;
    expect(result.sessoes[2].conteudo.itens).toEqual(['milk', 'Water', 'tea']);

    const notice = last().querySelector('[data-repeated-notice]');
    expect(notice.getAttribute('role')).toBe('note');
    expect(notice.querySelector('p').textContent).toContain(
      '2 palavras deste conteúdo já foram estudadas em outros conteúdos.'
    );
    expect(
      [...notice.querySelectorAll('li')].map((li) => li.textContent.replace(/\s+/g, ' ').trim())
    ).toEqual(['Water · Conteúdo 1', 'tea · Conteúdo 2']);

    // O link da lista da versão nova leva à lição de origem.
    const link = last().querySelector('[data-goto-lesson]');
    link.click();
    expect(document.activeElement).toBe(last().querySelector('[data-lesson]'));
    // Um clique fora dos links não muda o foco.
    last().querySelector('[data-lesson-list] strong').click();
    expect(document.activeElement).toBe(last().querySelector('[data-lesson]'));
  });

  test('sem repetidas, sem aviso; na lição editada, também sem aviso', () => {
    const fresh = createNotebookFromMaterial(material(['water']), { hoje: DAY_1 });
    showNewVersion(fresh, { hoje: DAY_1 });
    expect(last().querySelector('[data-repeated-notice]')).toBeNull();
    const c = notebook();
    expect(newVersionState(c, { hoje: TODAY }).repetidas.itens).toHaveLength(2);
    expect(
      newVersionState(c, { hoje: TODAY, evento: STUDY_EVENTS.licaoEditada }).repetidas
    ).toBeNull();
    showNewVersion(c, { hoje: TODAY, evento: STUDY_EVENTS.licaoEditada });
    expect(last().querySelector('[data-repeated-notice]')).toBeNull();
    expect(last().querySelector('[data-goto-lesson]')).not.toBeNull();
  });
});

describe('diálogo "Editar"', () => {
  test('o item repetido com outra cor e o aviso; acrescentar um item de outra lição', async () => {
    const c = notebook();
    const closed = openEditLesson(c, c.sessoes[2].id, { hoje: () => TODAY });
    const d = last();
    const lines = [...d.querySelectorAll('[data-lesson-item]')];
    expect(lines.map((li) => li.classList.contains('lesson-item--repeated'))).toEqual([
      false,
      true,
      true,
    ]);
    expect(lines[0].querySelector('[data-repeated-notice]')).toBeNull();
    expect(lines[1].querySelector('[data-repeated-notice]').textContent).toContain(
      'Palavra já estudada no Conteúdo 1'
    );

    // "Hi." está numa lição de Frases: numa lição de Palavras, não é repetida.
    d.querySelector('[data-new-items]').value = 'Hi.\nbread';
    d.querySelector('[data-save-edit]').click();
    await vi.waitFor(() =>
      expect(d.querySelector('[data-notebook-status]').textContent).toBe(
        'Essa palavra já está neste conteúdo.'
      )
    );
    d.querySelector('[data-new-items]').value = 'Hi.';
    d.querySelector('[data-save-edit]').click();
    const edited = await closed;
    expect(edited.sessoes[2].conteudo.itens).toEqual(['milk', 'Water', 'bread', 'Hi.']);
    const version = last();
    expect([
      ...version.querySelectorAll('[data-lesson]')[2].querySelectorAll('[data-goto-lesson]'),
    ]).toHaveLength(2);
  });

  test('um item que já está noutra lição entra e já aparece com a marca', async () => {
    const c = notebook();
    const closed = openEditLesson(c, c.sessoes[0].id, { hoje: () => TODAY });
    last().querySelector('[data-new-items]').value = 'milk';
    last().querySelector('[data-save-edit]').click();
    const edited = await closed;
    expect(edited.sessoes[0].conteudo.itens).toEqual(['water', 'bread', 'milk']);
    // A lição 1 é a mais antiga: "milk" nela passa a ser a origem, e a lição 3 é que leva a marca.
    const lessons = last().querySelectorAll('[data-lesson]');
    expect(lessons[0].querySelector('[data-repeated-items]')).toBeNull();
    expect(
      [...lessons[2].querySelectorAll('.notebook-repeated__item')].map((s) => s.textContent)
    ).toEqual(['milk', 'Water', 'bread']);
  });

  test('lição de Texto não mostra marca', () => {
    let c = createNotebookFromMaterial(
      { tipo: TYPES.TEXT, titulo: 'Texto', idioma: 'en-US', texto: 'water' },
      { hoje: DAY_1 }
    );
    c = appendLessonFromMaterial(c, material(['water']), { hoje: DAY_2 });
    openEditLesson(c, c.sessoes[0].id);
    expect(last().querySelector('[data-repeated-notice]')).toBeNull();
    openEditLesson(c, c.sessoes[1].id);
    expect(last().querySelector('[data-repeated-notice]')).toBeNull();
  });
});

describe('tela Revisar: card "Cadernos abertos"', () => {
  test('a marca e o link na lista; o clique leva à lição de origem', async () => {
    _clearOpenMaterials();
    const root = document.createElement('div');
    document.body.append(root);
    mountScreen(new ReviewScreen(), root);
    const input = root.querySelector('#filesInput');
    Object.defineProperty(input, 'files', { configurable: true, value: [jsonFile(notebook())] });
    input.dispatchEvent(new Event('change'));
    await vi.waitFor(() => expect(root.querySelector('[data-goto-lesson]')).not.toBeNull());
    root.querySelector('[data-goto-lesson]').click();
    expect(document.activeElement).toBe(root.querySelector('[data-lesson]'));
    expect(dialogs()).toHaveLength(0);
  });
});
