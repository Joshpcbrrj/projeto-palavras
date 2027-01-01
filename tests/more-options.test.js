/**
 * "Mais opções" e a ordem dos diálogos do Caderno e do conteúdo (Prompt 6, Decisão 124c): o essencial
 * à vista, o resumo com os valores atuais e a abertura sozinha quando há um erro num campo dela.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { TYPES, UI_LANGUAGES } from '../js/config.js';
import { settings } from '../js/services/settings.js';
import { createNotebookFromMaterial } from '../js/study/notebook-material.js';
import { createWrittenNotebook } from '../js/study/written-lesson.js';
import { openEditNotebook } from '../js/ui/editNotebook.js';
import {
  MORE_OPTIONS_TEXTS,
  bindMoreOptions,
  moreOptionsHtml,
  moreOptionsSummary,
} from '../js/ui/moreOptions.js';
import { openCreateNotebook, showNewVersion } from '../js/ui/notebookActions.js';
import { openEditLesson } from '../js/ui/notebookEdit.js';
import { toast } from '../js/ui/toast.js';
import { openCreateWrittenNotebook, openNewLesson } from '../js/ui/writtenLesson.js';

const TODAY = new Date(2026, 11, 12, 10, 0);
const MATERIAL = { tipo: TYPES.WORDS, titulo: 'Cozinha', idioma: 'en-US', itens: ['kitchen'] };
const notebook = () => createNotebookFromMaterial(MATERIAL, { titulo: 'Viagem', hoje: TODAY });
const songs = () =>
  createWrittenNotebook(
    {
      titulo: 'Canções',
      idioma: 'en-US',
      tipo: 'musica',
      licao: { tipo: 'letra', texto: 'Yesterday' },
    },
    { hoje: TODAY }
  );

const last = () => [...document.querySelectorAll('dialog')].at(-1);
const $ = (selector) => last().querySelector(selector);
const more = () => $('[data-more-options]');
const summary = () => $('[data-more-summary]').textContent;
const set = (selector, value) => {
  $(selector).value = value;
  $(selector).dispatchEvent(new Event('change', { bubbles: true }));
};
const addTag = (tag) => {
  $('[data-new-tag]').value = tag;
  $('[data-add-tag]').click();
};
const before = (a, b) =>
  Boolean($(a).compareDocumentPosition($(b)) & Node.DOCUMENT_POSITION_FOLLOWING);

beforeEach(() => {
  settings.set('idiomaInterface', 'pt-BR');
  for (const kind of ['info', 'sucesso', 'erro', 'aviso'])
    vi.spyOn(toast, kind).mockImplementation(() => {});
});
afterEach(() => {
  document.querySelectorAll('dialog').forEach((d) => d.remove());
  vi.restoreAllMocks();
});

describe('resumo', () => {
  const parts = [
    { rotulo: MORE_OPTIONS_TEXTS.criador },
    { rotulo: MORE_OPTIONS_TEXTS.modoRevisao, valor: 'X' },
    { rotulo: MORE_OPTIONS_TEXTS.etiquetas, valor: '' },
  ];
  test('lista o que há, com os valores, e a primeira letra maiúscula', () => {
    expect(moreOptionsSummary(parts)).toBe('Criador, modo de revisão (X) e etiquetas');
    expect(moreOptionsSummary(parts, 'en-US')).toBe('Creator, review mode (X), and tags');
  });

  test('traduzido nos outros 7 idiomas', () => {
    for (const language of Object.keys(UI_LANGUAGES).filter((code) => code !== 'pt-BR'))
      expect(moreOptionsSummary(parts, language), language).not.toContain('modo de revisão');
  });
});

describe('"Criar Caderno"', () => {
  test('o essencial à vista; o criador, a revisão e as etiquetas recolhidos, com os valores', () => {
    openCreateWrittenNotebook();
    expect(more().open).toBe(false);
    for (const field of ['#notebookCreator', '#notebookReviewMode', '[data-new-tag]'])
      expect(more().contains($(field)), field).toBe(true);
    for (const field of [
      '#notebookTitle',
      '#notebookType',
      '#writtenLanguage',
      '[data-lesson-type-select]',
      '#writtenLessonText',
    ])
      expect(more().contains($(field)), field).toBe(false);
    expect(summary()).toBe('Criador, modo de revisão (Escada) e etiquetas');

    $('#notebookCreator').value = 'Ana';
    set('#notebookReviewMode', 'intervalo');
    addTag('verbos');
    expect(summary()).toBe('Criador (Ana), modo de revisão (A cada 7 dias) e etiquetas (#verbos)');
  });

  test('sem mudança, o texto do resumo não é trocado (no WebKit, a troca perderia o clique)', () => {
    openCreateWrittenNotebook();
    const node = $('[data-more-summary]').firstChild;
    set('#writtenLessonText', 'kitchen');
    expect($('[data-more-summary]').firstChild).toBe(node);
  });

  test('com um tipo que tem campos, o resumo diz quantos foram preenchidos', () => {
    openCreateWrittenNotebook({ tipo: 'musica' });
    expect(summary()).toContain('campos do conteúdo e etiquetas');
    set('[data-lesson-field="artista"]', 'Beatles');
    expect(summary()).toContain('campos do conteúdo (1)');
  });

  test('um erro nas opções abre "Mais opções" no campo; um erro fora delas, não', () => {
    openCreateWrittenNotebook({ tipo: 'musica' });
    $('#notebookTitle').value = 'Canções';
    $('[data-create-notebook]').click();
    expect($('[data-notebook-status]').textContent).not.toBe('');
    expect(more().open).toBe(false);

    $('#writtenLessonText').value = 'Yesterday';
    set('[data-lesson-field="ano"]', '20261');
    $('[data-create-notebook]').click();
    expect(more().open).toBe(true);
    expect(document.activeElement).toBe($('[data-lesson-field="ano"]'));

    more().open = false;
    set('[data-lesson-field="ano"]', '1965');
    $('[data-new-tag]').value = 'a · b';
    $('[data-create-notebook]').click();
    expect(more().open).toBe(true);
    expect(document.activeElement).toBe($('[data-new-tag]'));
  });

  test('dias da revisão inválidos: o campo; com outra recusa antes, as opções não abrem', () => {
    openCreateWrittenNotebook();
    set('#notebookReviewMode', 'intervalo');
    set('#notebookReviewDays', '0');
    const button = $('[data-create-notebook]');
    button.focus();
    button.click();
    expect($('[data-notebook-status]').textContent).toBe('Escreva o texto do conteúdo.');
    expect(more().open).toBe(false);
    expect(document.activeElement).toBe(button);

    $('#writtenLessonText').value = 'apple';
    button.click();
    expect(more().open).toBe(true);
    expect(document.activeElement).toBe($('#notebookReviewDays'));
  });

  test('a partir do material: a mesma ordem, com o idioma à vista e os erros das opções', () => {
    openCreateNotebook(MATERIAL);
    expect(before('#notebookTitle', '#notebookType')).toBe(true);
    expect(before('#notebookType', '[data-lesson-type-select]')).toBe(true);
    expect(more().contains($('[data-notebook-language]'))).toBe(false);
    expect(summary()).toBe('Criador, modo de revisão (Escada) e etiquetas');
    $('[data-new-tag]').value = 'a · b';
    $('[data-create-notebook]').click();
    expect(more().open).toBe(true);

    more().open = false;
    $('[data-new-tag]').value = '';
    set('#notebookReviewMode', 'intervalo');
    set('#notebookReviewDays', '0');
    $('[data-create-notebook]').click();
    expect(more().open).toBe(true);
  });
});

test('recusa de um campo que este diálogo não tem: as opções continuam fechadas', () => {
  const host = document.createElement('div');
  host.innerHTML = String(moreOptionsHtml(''));
  bindMoreOptions(host, () => []).reveal({ motivo: 'campo' });
  expect(host.querySelector('details').open).toBe(false);
});

test('"Novo conteúdo": só as etiquetas ficam em "Mais opções", que abre no erro delas', () => {
  const add = vi.fn();
  openNewLesson(notebook(), { add });
  expect(summary()).toBe('Etiquetas');
  expect(more().contains($('[data-lesson-type-select]'))).toBe(false);
  $('#writtenLessonText').value = 'spoon';
  $('[data-new-tag]').value = 'a · b';
  $('[data-add-written-lesson]').click();
  expect(add).not.toHaveBeenCalled();
  expect(more().open).toBe(true);
});

describe('"Editar conteúdo"', () => {
  test('os itens e a Nota antes; a variante, o tipo e as etiquetas em "Mais opções"', () => {
    const current = notebook();
    openEditLesson(current, current.sessoes[0].id);
    expect(before('[data-lesson-items]', '[data-content-note]')).toBe(true);
    expect(before('[data-content-note]', '[data-more-options]')).toBe(true);
    expect(more().contains($('#notebookVariant'))).toBe(true);
    expect(summary()).toBe('Variante (Inglês EUA), tipo (Palavras) e etiquetas');
    $('[data-new-tag]').value = 'a · b';
    $('[data-save-edit]').click();
    expect(more().open).toBe(true);
  });

  test('um campo recusado ao salvar abre as opções', () => {
    const current = songs();
    openEditLesson(current, current.sessoes[0].id);
    set('[data-lesson-field="ano"]', '20261');
    $('[data-save-edit]').click();
    expect(more().open).toBe(true);
    expect(document.activeElement).toBe($('[data-lesson-field="ano"]'));
  });
});

test('"Editar Caderno": os dados primeiro; os conteúdos à parte, só quando há o que abrir', () => {
  openEditNotebook(notebook(), { save: () => {}, lessons: true, manageHref: '#/gerenciar-pdf' });
  const part = $('[data-notebook-contents]');
  expect(part.textContent.replace(/\s+/g, ' ')).toContain('Conteúdos do Caderno (1)');
  expect(part.contains($('[data-edit-content]'))).toBe(true);
  expect(part.contains($('[data-manage-notebook]'))).toBe(true);
  expect(before('#notebookEditType', '[data-notebook-contents]')).toBe(true);
  last().remove();
  openEditNotebook(notebook(), { save: () => {}, lessons: true });
  expect($('[data-edit-content]')).not.toBeNull();
  expect($('[data-manage-notebook]')).toBeNull();
  last().remove();
  openEditNotebook(notebook(), { save: () => {} });
  expect($('[data-notebook-contents]')).toBeNull();
});

test('"Caderno pronto para baixar": o download antes da lista, que começa recolhida', () => {
  showNewVersion(notebook(), { hoje: TODAY });
  expect(before('[data-notebook-download]', '[data-version-contents]')).toBe(true);
  expect($('[data-version-contents]').open).toBe(false);
  expect($('[data-version-contents] summary').textContent.replace(/\s+/g, ' ').trim()).toBe(
    'Conteúdos (1)'
  );
  expect($('[data-version-contents]').contains($('[data-lesson-list]'))).toBe(true);
});
