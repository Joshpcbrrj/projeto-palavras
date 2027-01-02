/**
 * Diálogos da lição escrita no app (E11, Decisão 71): "Criar Caderno" na tela inicial, sem
 * material, "Novo conteúdo" e "Trocar o tipo" no card, e os textos nos 8 idiomas.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { UI_LANGUAGES } from '../js/config.js';
import { settings } from '../js/services/settings.js';
import { NOTEBOOK_MESSAGES } from '../js/study/notebook.js';
import {
  WRITTEN_MESSAGES,
  appendWrittenLesson,
  createWrittenNotebook,
} from '../js/study/written-lesson.js';
import {
  WRITTEN_LESSON_TEXTS,
  openCreateWrittenNotebook,
  openNewLesson,
} from '../js/ui/writtenLesson.js';
import { toast } from '../js/ui/toast.js';
import { MUSIC_TODAY, musicNotebook } from './helpers/music-notebook.js';

const TODAY = new Date(2026, 11, 12, 10, 0);

const dialogs = () => [...document.querySelectorAll('dialog')];
const last = () => dialogs().at(-1);
const select = (root, selector, value) => {
  const element = root.querySelector(selector);
  element.value = value;
  element.dispatchEvent(new Event('change', { bubbles: true }));
};
const options = (root, selector) =>
  [...root.querySelectorAll(`${selector} > option`)].map((o) => o.value);
const typeOptions = (root) => options(root, '[data-lesson-type-select]');
const write = (root, text) => {
  root.querySelector('#writtenLessonText').value = text;
};
const status = (root) => root.querySelector('[data-notebook-status]').textContent;

beforeEach(() => {
  settings.set('idiomaInterface', 'pt-BR');
  settings.set('idiomaOrigem', 'en-US');
  for (const type of ['info', 'sucesso', 'erro', 'aviso']) {
    vi.spyOn(toast, type).mockImplementation(() => {});
  }
});

afterEach(() => {
  dialogs().forEach((d) => d.remove());
  vi.restoreAllMocks();
});

describe('"Criar Caderno" com o tipo do atalho (E13)', () => {
  test('Diário: a data é um seletor de data, gravada em AAAA-MM-DD (Prompt 3)', async () => {
    const created = openCreateWrittenNotebook({ hoje: () => TODAY, tipo: 'diario' });
    const d = last();
    expect(d.querySelector('[data-lesson-type-select]').value).toBe('diario');
    const date = d.querySelector('[data-lesson-field="data"]');
    expect(date.type).toBe('date');
    date.value = '2026-12-12';
    write(d, 'Hoje choveu.');
    d.querySelector('[data-create-notebook]').click();
    const { notebook } = await created;
    expect(notebook.tipo).toBe('diario');
    expect(notebook.sessoes[0].campos).toEqual({ data: '2026-12-12' });
  });

  test('o atalho de música abre com o tipo Música e a lição Letra', async () => {
    const created = openCreateWrittenNotebook({ hoje: () => TODAY, tipo: 'musica' });
    const d = last();
    expect(d.querySelector('#notebookType').value).toBe('musica');
    expect(d.querySelector('[data-lesson-type-select]').value).toBe('letra');
    // Fora de Idiomas, o idioma é o padrão das lições, e não o idioma-base fixo.
    expect(d.querySelector('[data-language-base]').hidden).toBe(true);
    expect(d.querySelector('[data-language-default]').hidden).toBe(false);
    expect(d.querySelector('[data-fixed-language]').hidden).toBe(true);
    d.querySelector('#notebookTitle').value = 'Minhas músicas';
    write(d, 'zzqletra');
    d.querySelector('[data-create-notebook]').click();
    const { notebook } = await created;
    expect(notebook.tipo).toBe('musica');
    expect(notebook.sessoes[0].tipo).toBe('letra');
  });

  test('sem tipo, Idiomas, com o idioma-base fixo, como antes', () => {
    openCreateWrittenNotebook({ tipo: undefined });
    const d = last();
    expect(d.querySelector('#notebookType').value).toBe('idiomas');
    expect(d.querySelector('[data-language-base]').hidden).toBe(false);
    expect(d.querySelector('[data-fixed-language]').hidden).toBe(false);
  });
});

describe('"Criar Caderno" na tela inicial', () => {
  test('primeiro o título e o tipo do Caderno; Idiomas oferece os quatro tipos dele', () => {
    openCreateWrittenNotebook();
    const d = last();
    const fields = [...d.querySelectorAll('select, input, textarea')].map((e) => e.id || e.dataset);
    expect(fields.slice(0, 3)).toEqual(['notebookTitle', 'notebookType', 'writtenLanguage']);
    expect(d.querySelector('#notebookType').value).toBe('idiomas');
    expect(typeOptions(d)).toEqual(['palavras', 'frases', 'texto', 'traduzido']);
    expect(d.querySelector('#writtenLanguage').value).toBe('en-US');
    expect(d.querySelector('[data-language-base]').hidden).toBe(false);
    expect(d.querySelector('[data-language-default]').hidden).toBe(true);
    expect(d.querySelector('[data-items-help]').hidden).toBe(false);
    expect(d.querySelector('[data-text-help]').hidden).toBe(true);
  });

  test('sem mexer nas opções: o Caderno de Idiomas com a escada, uma palavra por linha', async () => {
    const closed = openCreateWrittenNotebook({ hoje: () => TODAY });
    const d = last();
    d.querySelector('#notebookTitle').value = 'Inglês';
    write(d, 'apple\nbanana\n');
    d.querySelector('[data-create-notebook]').click();
    const { notebook } = await closed;
    expect(notebook).not.toHaveProperty('tipo');
    expect(notebook).not.toHaveProperty('revisao');
    expect(notebook).toMatchObject({ titulo: 'Inglês', idioma: 'en', versaoConteudo: 1 });
    expect(notebook.sessoes[0]).toMatchObject({ modo: 'palavras', titulo: 'apple' });
    expect(notebook.sessoes[0].conteudo.itens).toEqual(['apple', 'banana']);
    expect(toast.sucesso).toHaveBeenCalled();
  });

  test('Misto com uma anotação: todos os tipos, o idioma padrão e o texto livre', async () => {
    const closed = openCreateWrittenNotebook({ hoje: () => TODAY });
    const d = last();
    select(d, '#notebookType', 'misto');
    expect(typeOptions(d)).toHaveLength(13);
    expect(d.querySelector('[data-language-default]').hidden).toBe(false);
    select(d, '[data-lesson-type-select]', 'anotacao');
    expect(d.querySelector('[data-text-help]').hidden).toBe(false);
    select(d, '#writtenLanguage', 'pt-BR');
    d.querySelector('#notebookTitle').value = 'Meu misto';
    d.querySelector('#writtenLessonTitle').value = 'Ideias';
    write(d, 'Primeira linha\n\nSegunda linha');
    d.querySelector('[data-create-notebook]').click();
    const { notebook } = await closed;
    expect(notebook).toMatchObject({ tipo: 'misto', idioma: 'pt' });
    expect(notebook.sessoes[0]).toMatchObject({
      tipo: 'anotacao',
      titulo: 'Ideias',
      estudar: false,
      conteudo: { texto: 'Primeira linha\n\nSegunda linha', idioma: 'pt-BR' },
    });
  });

  test('Música: a letra primeiro, com os campos do tipo', async () => {
    const closed = openCreateWrittenNotebook({ hoje: () => TODAY });
    const d = last();
    select(d, '#notebookType', 'musica');
    expect(typeOptions(d)).toEqual([
      'letra',
      'anotacao',
      'palavras',
      'frases',
      'texto',
      'traduzido',
    ]);
    d.querySelector('[data-lesson-field="artista"]').value = 'Manu Chao';
    write(d, 'Solo voy con mi pena');
    d.querySelector('[data-create-notebook]').click();
    const { notebook } = await closed;
    expect(notebook.sessoes[0]).toMatchObject({ tipo: 'letra', campos: { artista: 'Manu Chao' } });
  });

  test('sem conteúdo: a mensagem, e o diálogo continua', () => {
    openCreateWrittenNotebook();
    const d = last();
    d.querySelector('[data-create-notebook]').click();
    expect(status(d)).toBe('Escreva o texto do conteúdo.');
    expect(d.open).toBe(true);
    expect(toast.erro).toHaveBeenCalled();
  });

  test('cancelar: nada é criado', async () => {
    const closed = openCreateWrittenNotebook();
    last().querySelector('[data-close]').click();
    expect(await closed).toBeNull();
  });
});

describe('"Novo conteúdo" no card', () => {
  test('Idiomas: os quatro tipos dele e só as variantes do idioma do Caderno', async () => {
    const notebook = createWrittenNotebook(
      { titulo: 'Inglês', idioma: 'en-US', licao: { tipo: 'palavras', texto: 'apple' } },
      { hoje: TODAY }
    );
    let received = null;
    const closed = openNewLesson(notebook, {
      add: (lesson) => {
        received = lesson;
      },
    });
    const d = last();
    expect(typeOptions(d)).toEqual(['palavras', 'frases', 'texto', 'traduzido']);
    expect(options(d, '#writtenLanguage').every((code) => code.startsWith('en-'))).toBe(true);
    expect(d.querySelector('#writtenLanguage').value).toBe('en-US');
    write(d, 'far away');
    d.querySelector('[data-add-written-lesson]').click();
    expect(await closed).toBe(true);
    expect(received).toMatchObject({ tipo: 'palavras', idioma: 'en-US', texto: 'far away' });
  });

  test('Música: os aceitos e todos os idiomas, com o da última lição', () => {
    openNewLesson(musicNotebook(), { add: () => {} });
    const d = last();
    expect(typeOptions(d)).toEqual([
      'letra',
      'anotacao',
      'palavras',
      'frases',
      'texto',
      'traduzido',
    ]);
    expect(options(d, '#writtenLanguage').length).toBeGreaterThan(10);
    expect(d.querySelector('#writtenLanguage').value).toBe('en-US');
  });

  test('recusada pela operação: a mensagem no diálogo, que continua aberto', () => {
    const notebook = musicNotebook();
    openNewLesson(notebook, {
      add: (lesson) => appendWrittenLesson(notebook, lesson, { hoje: MUSIC_TODAY }),
    });
    const d = last();
    d.querySelector('[data-add-written-lesson]').click();
    expect(status(d)).toBe('Escreva o texto do conteúdo.');
    expect(d.open).toBe(true);
  });
});

describe('textos nos 8 idiomas', () => {
  test.each(Object.keys(UI_LANGUAGES).filter((l) => l !== 'pt-BR'))('%s', async (language) => {
    const { default: catalog } = await import(`../js/i18n/${language}.js`);
    // O ícone do começo fica fora da chave (o tradutor o mantém).
    const key = (text) => text.replace(/^\p{Extended_Pictographic}️?\s+/u, '');
    for (const text of [
      ...Object.values(WRITTEN_LESSON_TEXTS),
      ...Object.values(WRITTEN_MESSAGES),
    ]) {
      expect(Object.hasOwn(catalog, key(text)), `${language}: ${text}`).toBe(true);
    }
    expect(Object.hasOwn(catalog, NOTEBOOK_MESSAGES.tipoRecusado), language).toBe(true);
  });
});
