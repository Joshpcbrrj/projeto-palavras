/**
 * Tipos no card "Cadernos abertos" (E03 1/2): o tipo do Caderno e a marca "Misto" calculada,
 * e o tipo e as etiquetas de cada lição. Só leitura: as telas para escolher o tipo, os campos
 * e as etiquetas são da E03 (2/2).
 */
import { mountScreen } from './helpers/screens.js';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { TYPES } from '../js/config.js';
import { settings } from '../js/services/settings.js';
import { createNotebook } from '../js/study/notebook.js';
import { notebookLessons } from '../js/study/notebook-material.js';
import { openNotebookSummary } from '../js/study/open-notebooks.js';
import { lessonListHtml } from '../js/ui/notebookActions.js';
import { toast } from '../js/ui/toast.js';
import { ReviewScreen, _clearOpenMaterials } from '../js/screens/ReviewScreen.js';
import { MUSIC_TODAY as TODAY, musicNotebook } from './helpers/music-notebook.js';

const music = musicNotebook();
const english = createNotebook(
  { titulo: 'Inglês', idioma: 'en' },
  { conteudo: { tipo: TYPES.WORDS, idioma: 'en-US', itens: ['ticket'] } },
  { hoje: TODAY }
);
const mount = (template) => {
  const div = document.createElement('div');
  div.innerHTML = String(template);
  document.body.append(div);
  return div;
};

beforeEach(() => {
  settings.set('idiomaInterface', 'pt-BR');
  for (const type of ['info', 'sucesso', 'erro', 'aviso']) {
    vi.spyOn(toast, type).mockImplementation(() => {});
  }
  document.body.innerHTML = '';
});

describe('dados (módulos puros)', () => {
  test('resumo do card: o tipo do Caderno e a marca "Misto"', () => {
    expect(openNotebookSummary(music, { hoje: TODAY })).toMatchObject({
      tipo: 'musica',
      typeName: 'Música',
      mixed: true,
    });
    expect(openNotebookSummary(english, { hoje: TODAY })).toMatchObject({
      tipo: 'idiomas',
      typeName: 'Idiomas',
      mixed: false,
    });
  });

  test('lições: o tipo efetivo e as etiquetas', () => {
    expect(notebookLessons(music, 'pt-BR').map(({ tipo, etiquetas }) => [tipo, etiquetas])).toEqual(
      [
        ['letra', ['violão', 'anos 60']],
        ['letra', ['k-pop']],
        ['poema', []],
        ['palavras', []],
      ]
    );
  });
});

describe('lista de lições', () => {
  test('o nome do tipo no lugar do modo e as etiquetas em texto', () => {
    const list = mount(lessonListHtml(music, 'pt-BR'));
    const items = [...list.querySelectorAll('[data-lesson]')];
    expect(items.map((li) => li.querySelector('[data-lesson-type]').textContent.trim())).toEqual([
      'Letra',
      'Letra',
      'Poema',
      'Palavras',
    ]);
    expect(
      [...items[0].querySelectorAll('[data-lesson-tag]')].map((tag) => tag.textContent.trim())
    ).toEqual(['#violão', '#anos 60']);
    expect(items[0].querySelector('[data-lesson-tags]').getAttribute('aria-label')).toBe(
      'Etiquetas'
    );
    expect(items[3].querySelector('[data-lesson-tags]')).toBeNull();
  });

  test('traduzida; o Caderno de hoje mostra os nomes dos modos, sem etiquetas', () => {
    expect(
      mount(lessonListHtml(music, 'en-US')).querySelector('[data-lesson-type]').textContent.trim()
    ).toBe('Lyrics');
    const list = mount(lessonListHtml(english, 'pt-BR'));
    expect(list.querySelector('[data-lesson-type]').textContent.trim()).toBe('Palavras');
    expect(list.querySelector('[data-lesson-tags]')).toBeNull();
  });
});

describe('card aberto na tela Revisar', () => {
  test.each([
    ['Música (misto)', music, 'Música', true],
    ['de hoje', english, 'Idiomas', false],
  ])('Caderno %s', async (_, notebook, typeName, mixed) => {
    _clearOpenMaterials();
    const root = document.createElement('div');
    document.body.append(root);
    mountScreen(new ReviewScreen(), root);
    const input = root.querySelector('#filesInput');
    const file = new File([JSON.stringify(notebook)], 'caderno.json', {
      type: 'application/json',
    });
    Object.defineProperty(input, 'files', { configurable: true, value: [file] });
    input.dispatchEvent(new Event('change'));
    await vi.waitFor(() => expect(root.querySelector('[data-notebook-panel]')).not.toBeNull());
    const badges = root.querySelector('.material__badges');
    expect(badges.querySelector('[data-notebook-type]').textContent.trim()).toBe(
      `Tipo: ${typeName}`
    );
    expect(Boolean(badges.querySelector('[data-mixed-badge]'))).toBe(mixed);
    if (mixed) expect(badges.querySelector('[data-mixed-badge]').textContent.trim()).toBe('Misto');
  });
});
