/**
 * Tipo, campos e etiquetas nos diálogos (E03 2/2): criar Caderno com o tipo e o modo de
 * revisão, acrescentar e editar lição com o tipo, os campos e as etiquetas, a troca de tipo
 * que guarda os campos e os textos nos 8 idiomas.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { TYPES, UI_LANGUAGES } from '../js/config.js';
import { translate } from '../js/services/i18n.js';
import { settings } from '../js/services/settings.js';
import { NOTEBOOK_MESSAGES, serializeNotebook } from '../js/study/notebook.js';
import { createNotebookFromMaterial } from '../js/study/notebook-material.js';
import { openAppendLesson } from '../js/ui/addToNotebook.js';
import { openCreateNotebook } from '../js/ui/notebookActions.js';
import { openEditLesson } from '../js/ui/notebookEdit.js';
import { LESSON_DETAILS_TEXTS } from '../js/ui/lessonDetailsForm.js';
import { toast } from '../js/ui/toast.js';
import { MUSIC_TODAY, musicNotebook } from './helpers/music-notebook.js';
import { clearNotebooks, openCreatedNotebook } from '../js/ui/openNotebooks.js';

const LATER = new Date(2026, 11, 9, 9, 0);
const song = (data = {}) => ({
  tipo: TYPES.TEXT,
  titulo: 'Canción',
  idioma: 'es-ES',
  texto: 'Hola, amigo. ¿Cómo estás?',
  ...data,
});
const words = () => ({ tipo: TYPES.WORDS, titulo: 'Viagem', idioma: 'en-US', itens: ['ticket'] });

const dialogs = () => [...document.querySelectorAll('dialog')];
const last = () => dialogs().at(-1);
const select = (root, selector, value) => {
  const element = root.querySelector(selector);
  element.value = value;
  element.dispatchEvent(new Event('change', { bubbles: true }));
};
const typeTag = (root, tag) => {
  root.querySelector('[data-new-tag]').value = tag;
  root.querySelector('[data-add-tag]').click();
};
const tags = (root) => [...root.querySelectorAll('[data-tag]')].map((t) => t.textContent.trim());
const typeOptions = (root) =>
  [...root.querySelectorAll('[data-lesson-type-select] > option')].map((o) => o.value);
const field = (root, key) => root.querySelector(`[data-lesson-field="${key}"]`);
const jsonFile = (notebook) =>
  new File([serializeNotebook(notebook)], 'musicas.json', { type: 'application/json' });

beforeEach(() => {
  settings.set('idiomaInterface', 'pt-BR');
  for (const type of ['info', 'sucesso', 'erro', 'aviso']) {
    vi.spyOn(toast, type).mockImplementation(() => {});
  }
});

afterEach(() => {
  clearNotebooks();
  dialogs().forEach((d) => d.remove());
  vi.restoreAllMocks();
});

describe('criar Caderno', () => {
  test('sem mexer nas opções: Idiomas, escada e o Caderno de antes', async () => {
    const closed = openCreateNotebook(words(), { hoje: () => MUSIC_TODAY });
    const d = last();
    expect(d.querySelector('#notebookType').value).toBe('idiomas');
    expect(d.querySelector('#notebookReviewMode').value).toBe('escada');
    expect(d.querySelector('[data-review-days]').hidden).toBe(true);
    expect(d.querySelector('[data-type-language]').hidden).toBe(true);
    expect(d.querySelector('[data-type-study]').hidden).toBe(true);
    expect(typeOptions(d)).toEqual(['palavras']);
    d.querySelector('[data-create-notebook]').click();
    const notebook = await closed;
    expect(notebook).not.toHaveProperty('tipo');
    expect(notebook).not.toHaveProperty('revisao');
    for (const key of ['tipo', 'campos', 'etiquetas', 'estudar']) {
      expect(notebook.sessoes[0]).not.toHaveProperty(key);
    }
  });

  test('os 11 tipos do catálogo, sem a discografia', () => {
    openCreateNotebook(words());
    const options = [...last().querySelectorAll('#notebookType option')].map((o) => o.value);
    expect(options).toEqual([
      'idiomas',
      'musica',
      'poesia',
      'roteiro',
      'livro',
      'frases',
      'anotacoes',
      'culinaria',
      'documentacao',
      'diario',
      'misto',
    ]);
  });

  test('Música: letra, campos, etiquetas, intervalo fixo e lição fora do estudo', async () => {
    const closed = openCreateNotebook(song(), { hoje: () => MUSIC_TODAY });
    const d = last();
    expect(typeOptions(d)[0]).toBe('texto');
    select(d, '#notebookType', 'musica');
    expect(d.querySelector('[data-type-language]').hidden).toBe(false);
    expect(d.querySelector('[data-type-study]').hidden).toBe(false);
    expect(d.querySelector('[data-lesson-type-select]').value).toBe('letra');
    expect(typeOptions(d)[0]).toBe('letra');
    field(d, 'artista').value = ' Manu Chao ';
    field(d, 'ano').value = '1998';
    typeTag(d, 'latina');
    d.querySelector('[data-new-tag]').value = 'anos 90';
    d.querySelector('[data-new-tag]').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })
    );
    expect(tags(d)).toEqual(['#latina', '#anos 90']);
    // Os campos digitados continuam depois de redesenhar as etiquetas.
    expect(field(d, 'artista').value).toBe('Manu Chao');
    select(d, '#notebookReviewMode', 'intervalo');
    expect(d.querySelector('[data-review-days]').hidden).toBe(false);
    d.querySelector('#notebookReviewDays').value = '10';
    d.querySelector('[data-create-notebook]').click();
    expect(d.querySelector('[data-notebook-status]').textContent).toBe('');
    const notebook = await closed;
    expect(notebook.tipo).toBe('musica');
    expect(notebook.revisao).toEqual({ modo: 'intervalo', dias: 10 });
    expect(notebook.sessoes[0]).toMatchObject({
      tipo: 'letra',
      estudar: false,
      campos: { artista: 'Manu Chao', ano: 1998 },
      etiquetas: ['latina', 'anos 90'],
    });
  });

  test('voltar para Idiomas devolve o tipo do modo', () => {
    openCreateNotebook(song());
    const d = last();
    select(d, '#notebookType', 'musica');
    select(d, '#notebookType', 'idiomas');
    expect(d.querySelector('[data-lesson-type-select]').value).toBe('texto');
    expect(d.querySelector('[data-type-language]').hidden).toBe(true);
  });

  test('trocar o tipo guarda os campos e mostra só os do tipo novo', () => {
    openCreateNotebook(song());
    const d = last();
    select(d, '#notebookType', 'musica');
    field(d, 'artista').value = 'Manu Chao';
    select(d, '[data-lesson-type-select]', 'anotacao');
    expect(field(d, 'artista')).toBeNull();
    select(d, '[data-lesson-type-select]', 'letra');
    expect(field(d, 'artista').value).toBe('Manu Chao');
  });

  test('etiqueta repetida recusada, com a mensagem; tirar uma etiqueta', () => {
    openCreateNotebook(song());
    const d = last();
    typeTag(d, 'Rock');
    typeTag(d, 'rock');
    expect(d.querySelector('[data-tags-status]').textContent).toBe(
      NOTEBOOK_MESSAGES.etiquetaRepetida
    );
    expect(d.querySelector('[data-new-tag]').value).toBe('rock');
    expect(tags(d)).toEqual(['#Rock']);
    const remove = d.querySelector('[data-remove-tag]');
    expect(remove.getAttribute('aria-label')).toBe('Tirar a etiqueta · Rock');
    remove.click();
    expect(tags(d)).toEqual([]);
    expect(d.querySelector('[data-tag-list]').textContent).toContain(
      LESSON_DETAILS_TEXTS.semEtiquetas
    );
  });

  test('a etiqueta digitada e não acrescentada entra ao criar; inválida, a mensagem', async () => {
    const closed = openCreateNotebook(song());
    const d = last();
    d.querySelector('[data-new-tag]').value = 'a · b';
    d.querySelector('[data-create-notebook]').click();
    expect(d.querySelector('[data-notebook-status]').textContent).toBe(NOTEBOOK_MESSAGES.etiqueta);
    d.querySelector('[data-new-tag]').value = 'salsa';
    d.querySelector('[data-create-notebook]').click();
    expect((await closed).sessoes[0].etiquetas).toEqual(['salsa']);
  });

  test('outros eventos da seção não mudam nada', () => {
    openCreateNotebook(song());
    const d = last();
    select(d, '#notebookType', 'musica');
    field(d, 'artista').value = 'Manu Chao';
    field(d, 'artista').dispatchEvent(new Event('change', { bubbles: true }));
    d.querySelector('[data-lesson-details]').click();
    const input = d.querySelector('[data-new-tag]');
    input.value = 'rock';
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true }));
    field(d, 'artista').dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })
    );
    expect(tags(d)).toEqual([]);
    expect(field(d, 'artista').value).toBe('Manu Chao');
    expect(d.querySelector('[data-lesson-type-select]').value).toBe('letra');
  });

  test('ano inválido: a mensagem do validador', () => {
    openCreateNotebook(song());
    const d = last();
    select(d, '#notebookType', 'musica');
    field(d, 'ano').value = '0';
    d.querySelector('[data-create-notebook]').click();
    expect(d.querySelector('[data-notebook-status]').textContent).toBe(NOTEBOOK_MESSAGES.ano);
  });
});

describe('acrescentar lição', () => {
  test('a seção aparece com o Caderno enviado: o tipo dele e as sugestões', async () => {
    const closed = openAppendLesson(song(), { hoje: () => LATER });
    const d = last();
    expect(d.querySelector('[data-lesson-details]')).toBeNull();
    const input = d.querySelector('#uploadedNotebook');
    Object.defineProperty(input, 'files', {
      configurable: true,
      value: [jsonFile(musicNotebook())],
    });
    input.dispatchEvent(new Event('change'));
    await vi.waitFor(() => expect(d.querySelector('[data-lesson-details]')).not.toBeNull());
    expect(d.querySelector('[data-lesson-type-select]').value).toBe('letra');
    const suggestions = [...d.querySelectorAll('[data-suggest-tag]')].map(
      (b) => b.dataset.suggestTag
    );
    expect(suggestions).toEqual(['violão', 'anos 60', 'k-pop']);
    d.querySelector('[data-suggest-tag="violão"]').click();
    expect(d.querySelector('[data-suggest-tag="violão"]')).toBeNull();
    field(d, 'musica').value = 'Clandestino';
    d.querySelector('[data-append-lesson]').click();
    const result = await closed;
    expect(result.sessoes.at(-1)).toMatchObject({
      tipo: 'letra',
      estudar: false,
      etiquetas: ['violão'],
      campos: { musica: 'Clandestino' },
    });
    expect(result.sessoes.at(-1).conteudo.idioma).toBe('es-ES');
  });
});

describe('acrescentar lição: outro Caderno aberto', () => {
  test('a seção acompanha o tipo do Caderno escolhido', async () => {
    openCreatedNotebook(musicNotebook());
    openCreatedNotebook(createNotebookFromMaterial(words(), { titulo: 'Inglês', hoje: LATER }));
    openAppendLesson(song());
    const d = last();
    const choices = [...d.querySelectorAll('input[name="targetNotebook"]')];
    expect(d.querySelector('[data-lesson-type-select]').value).toBe('letra');
    choices[1].checked = true;
    choices[1].dispatchEvent(new Event('change', { bubbles: true }));
    expect(d.querySelector('[data-lesson-type-select]').value).not.toBe('letra');
    expect(d.querySelector('[data-append-lesson]').disabled).toBe(false);
  });
});

describe('editar lição', () => {
  test('trocar o tipo: campos guardados, versão + 1 e sem dia de estudo', async () => {
    const notebook = musicNotebook();
    const [lesson] = notebook.sessoes;
    const closed = openEditLesson(notebook, lesson.id, { hoje: () => LATER });
    const d = last();
    expect(d.querySelector('[data-lesson-type-select]').value).toBe('letra');
    expect(field(d, 'artista').value).toBe('The Beatles');
    expect(tags(d)).toEqual(['#violão', '#anos 60']);
    expect(d.textContent).toContain(LESSON_DETAILS_TEXTS.detailsHelp);
    select(d, '[data-lesson-type-select]', 'anotacao');
    d.querySelector('[data-save-edit]').click();
    const edited = await closed;
    expect(edited.sessoes[0].tipo).toBe('anotacao');
    expect(edited.sessoes[0].campos).toEqual(lesson.campos);
    expect(edited.versaoConteudo).toBe(notebook.versaoConteudo + 1);
    expect(edited.diasEstudo).toEqual(notebook.diasEstudo);
    expect(last().querySelector('[data-new-version]')).not.toBeNull();
  });

  test('lição de arquivo antigo fora da regra: o tipo dela aparece e fica (E11)', async () => {
    const notebook = musicNotebook();
    const poem = notebook.sessoes[2];
    const closed = openEditLesson(notebook, poem.id, { hoje: () => LATER });
    const d = last();
    expect(d.querySelector('[data-lesson-type-select]').value).toBe('poema');
    expect(typeOptions(d)).toEqual(['letra', 'anotacao', 'texto', 'traduzido', 'poema']);
    typeTag(d, 'drummond');
    d.querySelector('[data-save-edit]').click();
    const edited = await closed;
    expect(edited.sessoes[2]).toMatchObject({ tipo: 'poema', etiquetas: ['drummond'] });
  });

  test('Palavras: só o tipo Palavras; sem mudança, a mensagem', () => {
    const notebook = musicNotebook();
    openEditLesson(notebook, notebook.sessoes[3].id);
    const d = last();
    expect(typeOptions(d)).toEqual(['palavras']);
    d.querySelector('[data-save-edit]').click();
    expect(d.querySelector('[data-notebook-status]').textContent).toBe(
      'Nada foi alterado neste conteúdo.'
    );
  });
});

describe('textos nos 8 idiomas', () => {
  const languages = Object.keys(UI_LANGUAGES).filter((language) => language !== 'pt-BR');
  test.each(languages)('%s: todos traduzidos', (language) => {
    const missing = Object.values(LESSON_DETAILS_TEXTS).filter(
      (text) => translate(text, language) === text
    );
    expect(missing).toEqual([]);
  });
});
