/**
 * Diálogos "Escolha o Caderno" e "Escolha a lição" (E13 2/2): uma linha por Caderno (título,
 * tipo e formato) ou por lição (número, tipo e título), a opção extra ("Abrir outro arquivo" ou
 * "Criar outro Caderno"), o cancelar e os textos nos 8 idiomas.
 */
import { afterEach, describe, expect, test } from 'vitest';
import { MANAGE_TEXTS } from '../js/screens/ManageNotebookScreen.js';
import { UI_LANGUAGES } from '../js/config.js';
import { NOTEBOOK_CHOICE_TEXTS } from '../js/study/home-actions.js';
import { CHOICE_EXTRA, chooseLesson, chooseNotebook } from '../js/ui/chooseNotebook.js';

const dialogs = () => [...document.querySelectorAll('dialog')];
const last = () => dialogs().at(-1);
const text = (element) => element.textContent.replace(/\s+/g, ' ').trim();

const OPTIONS = [
  { index: 0, titulo: 'Minhas músicas', tipo: 'musica', formato: 'PDF' },
  { index: 2, titulo: '<b>Receitas</b>', tipo: 'culinaria', formato: 'Novo, ainda não baixado' },
];

afterEach(() => dialogs().forEach((d) => d.remove()));

describe('"Escolha o Caderno"', () => {
  test('título, mensagem da ação e uma linha por Caderno, com o título como texto', () => {
    chooseNotebook({ action: 'edit', options: OPTIONS, extra: CHOICE_EXTRA.OPEN });
    const d = last();
    expect(text(d.querySelector('h2'))).toBe('Escolha o Caderno');
    expect(text(d.querySelector('.dialog__message'))).toBe('Qual Caderno você quer editar?');
    const rows = [...d.querySelectorAll('[data-choice]')];
    expect(rows.map(text)).toEqual([
      'Minhas músicas · Música · PDF',
      '<b>Receitas</b> · Culinária · Novo, ainda não baixado',
      'Abrir outro arquivo',
    ]);
    expect(d.querySelector('b')).toBeNull();
  });

  test('escolher um Caderno devolve o índice dele no card', async () => {
    const chosen = chooseNotebook({ action: 'new-lesson', options: OPTIONS });
    last().querySelector('[data-choice="2"]').click();
    await expect(chosen).resolves.toBe(2);
  });

  test('"Abrir outro arquivo" devolve a opção extra', async () => {
    const chosen = chooseNotebook({
      action: 'edit-lesson',
      options: OPTIONS,
      extra: CHOICE_EXTRA.OPEN,
    });
    expect(text(last().querySelector('.dialog__message'))).toBe('Em qual Caderno está a lição?');
    last().querySelector(`[data-choice="${CHOICE_EXTRA.OPEN}"]`).click();
    await expect(chosen).resolves.toBe(CHOICE_EXTRA.OPEN);
  });

  test('o atalho: a pergunta do atalho e "Criar outro Caderno"', async () => {
    const chosen = chooseNotebook({
      action: 'atalho',
      options: OPTIONS.slice(0, 1),
      extra: CHOICE_EXTRA.CREATE,
    });
    const d = last();
    expect(text(d.querySelector('.dialog__message'))).toBe(NOTEBOOK_CHOICE_TEXTS.atalho);
    expect(text(d.querySelector(`[data-choice="${CHOICE_EXTRA.CREATE}"]`))).toBe(
      'Criar outro Caderno'
    );
    d.querySelector(`[data-choice="${CHOICE_EXTRA.CREATE}"]`).click();
    await expect(chosen).resolves.toBe(CHOICE_EXTRA.CREATE);
  });

  test('sem opção extra (os Cadernos de um arquivo aberto agora), só os Cadernos', () => {
    chooseNotebook({ action: 'edit', options: OPTIONS });
    expect(last().querySelectorAll('[data-choice]')).toHaveLength(2);
  });

  test('cancelar devolve null e o foco volta para quem abriu', async () => {
    const opener = document.createElement('button');
    document.body.appendChild(opener);
    opener.focus();
    const chosen = chooseNotebook({ action: 'edit', options: OPTIONS });
    last().querySelector('[data-close]').click();
    await expect(chosen).resolves.toBeNull();
    expect(document.activeElement).toBe(opener);
    opener.remove();
  });
});

describe('"Escolha a lição"', () => {
  const notebook = {
    titulo: 'Inglês',
    sessoes: [
      { id: 'l1', titulo: 'Verbos', modo: 'palavras' },
      { id: 'l2', titulo: 'Yesterday', tipo: 'letra', modo: 'texto' },
    ],
  };

  test('uma linha por lição, com o número, o tipo e o título', () => {
    chooseLesson(notebook);
    const d = last();
    expect(text(d.querySelector('h2'))).toBe('Escolha a lição');
    expect(text(d.querySelector('.dialog__message'))).toBe('Qual lição você quer editar?');
    expect([...d.querySelectorAll('[data-choice]')].map(text)).toEqual([
      'Lição 1 · Palavras · Verbos',
      'Lição 2 · Letra · Yesterday',
    ]);
  });

  test('escolher devolve o id da lição; cancelar, null', async () => {
    const chosen = chooseLesson(notebook);
    last().querySelector('[data-choice="l2"]').click();
    await expect(chosen).resolves.toBe('l2');
    const canceled = chooseLesson(notebook);
    last().querySelector('[data-close]').click();
    await expect(canceled).resolves.toBeNull();
  });
});

describe('textos nos 8 idiomas', () => {
  test.each(Object.keys(UI_LANGUAGES).filter((l) => l !== 'pt-BR'))('%s', async (language) => {
    const { default: catalog } = await import(`../js/i18n/${language}.js`);
    for (const text of [...Object.values(NOTEBOOK_CHOICE_TEXTS), MANAGE_TEXTS.jaAberto]) {
      expect(Object.hasOwn(catalog, text), `${language}: ${text}`).toBe(true);
    }
  });
});
