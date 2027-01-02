/**
 * Aviso de tipo restrito e "Tornar Misto" nos diálogos (E12, Decisão 73): o seletor com os
 * outros tipos num grupo à parte, o aviso em "Novo conteúdo", "Criar Caderno" (tela inicial e a
 * partir de um material), "Adicionar ao caderno" e "Editar conteúdo", e os textos nos 8 idiomas.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { TYPES, UI_LANGUAGES } from '../js/config.js';
import { settings } from '../js/services/settings.js';
import { serializeNotebook } from '../js/study/notebook.js';
import { createWrittenNotebook } from '../js/study/written-lesson.js';
import { openAppendLesson } from '../js/ui/addToNotebook.js';
import { openCreateNotebook } from '../js/ui/notebookActions.js';
import { openEditLesson } from '../js/ui/notebookEdit.js';
import { RESTRICTED_TYPE_TEXTS, askTurnMixed } from '../js/ui/restrictedType.js';
import { openCreateWrittenNotebook, openNewLesson } from '../js/ui/writtenLesson.js';
import { toast } from '../js/ui/toast.js';
import { clearNotebooks } from '../js/ui/openNotebooks.js';

const TODAY = new Date(2026, 11, 12, 10, 0);
const LATER = new Date(2026, 11, 14, 9, 0);

const music = () =>
  createWrittenNotebook(
    {
      titulo: 'Minhas músicas',
      idioma: 'en-US',
      tipo: 'musica',
      licao: { tipo: 'letra', texto: 'Yesterday, all my troubles' },
    },
    { hoje: TODAY }
  );
const song = () => ({ tipo: TYPES.TEXT, titulo: 'Bolo', idioma: 'pt-BR', texto: 'Bolo de fubá' });

const dialogs = () => [...document.querySelectorAll('dialog')];
const last = () => dialogs().at(-1);
const select = (root, selector, value) => {
  const element = root.querySelector(selector);
  element.value = value;
  element.dispatchEvent(new Event('change', { bubbles: true }));
};
const accepted = (root) =>
  [...root.querySelectorAll('[data-lesson-type-select] > option')].map((o) => o.value);
const others = (root) =>
  [...root.querySelectorAll('[data-lesson-type-select] [data-other-types] option')].map(
    (o) => o.value
  );
const write = (root, text) => {
  root.querySelector('#writtenLessonText').value = text;
};
/** Espera o aviso de tipo restrito abrir (o segundo diálogo). */
const warning = async () => {
  await vi.waitFor(() => expect(last().querySelector('[data-turn-mixed]')).not.toBeNull());
  return last();
};

beforeEach(() => {
  settings.set('idiomaInterface', 'pt-BR');
  settings.set('idiomaOrigem', 'en-US');
  for (const type of ['info', 'sucesso', 'erro', 'aviso']) {
    vi.spyOn(toast, type).mockImplementation(() => {});
  }
});

afterEach(() => {
  clearNotebooks();
  dialogs().forEach((d) => d.remove());
  vi.restoreAllMocks();
});

describe('aviso de tipo restrito', () => {
  test('tipo aceito: sem aviso, sem "Tornar Misto"', async () => {
    await expect(askTurnMixed('musica', 'letra')).resolves.toEqual({ turnMixed: false });
    expect(dialogs()).toHaveLength(0);
  });

  test('tipo fora da regra: o aviso diz o tipo do Caderno e o da lição; "Tornar Misto"', async () => {
    const answer = askTurnMixed('musica', 'receita');
    const d = await warning();
    expect(d.textContent).toContain(RESTRICTED_TYPE_TEXTS.titulo);
    expect(d.textContent).toContain('Música');
    expect(d.textContent).toContain('Receita');
    d.querySelector('[data-turn-mixed]').click();
    await expect(answer).resolves.toEqual({ turnMixed: true });
  });

  test('cancelar: nada', async () => {
    const answer = askTurnMixed('musica', 'receita');
    (await warning()).querySelector('[data-close]').click();
    await expect(answer).resolves.toBeNull();
  });
});

describe('seletor do tipo da lição', () => {
  test('os aceitos primeiro e os outros num grupo à parte, com o aviso no rótulo', () => {
    openNewLesson(music(), { add: () => {} });
    const d = last();
    expect(accepted(d)).toEqual(['letra', 'anotacao', 'palavras', 'frases', 'texto', 'traduzido']);
    expect(others(d)).toEqual([
      'poema',
      'roteiro',
      'trecho',
      'receita',
      'documentacao',
      'diario',
      'livre',
    ]);
    expect(d.querySelector('[data-other-types]').getAttribute('label')).toBe(
      RESTRICTED_TYPE_TEXTS.outrosTipos
    );
  });

  test('no Misto, sem o grupo', () => {
    openCreateWrittenNotebook();
    const d = last();
    select(d, '#notebookType', 'misto');
    expect(d.querySelector('[data-other-types]')).toBeNull();
  });
});

describe('"Novo conteúdo"', () => {
  test('Receita num Caderno de Música: o aviso e, com "Tornar Misto", a lição entra', async () => {
    const add = vi.fn();
    const closed = openNewLesson(music(), { add });
    const d = last();
    select(d, '[data-lesson-type-select]', 'receita');
    write(d, 'Bolo de fubá');
    d.querySelector('[data-add-written-lesson]').click();
    (await warning()).querySelector('[data-turn-mixed]').click();
    expect(await closed).toBe(true);
    expect(add).toHaveBeenCalledWith(expect.objectContaining({ tipo: 'receita' }), {
      turnMixed: true,
    });
  });

  test('sem "Tornar Misto": nada muda e o diálogo continua aberto', async () => {
    const add = vi.fn();
    openNewLesson(music(), { add });
    const d = last();
    select(d, '[data-lesson-type-select]', 'receita');
    write(d, 'Bolo de fubá');
    d.querySelector('[data-add-written-lesson]').click();
    (await warning()).querySelector('[data-close]').click();
    await vi.waitFor(() => expect(dialogs()).toHaveLength(1));
    expect(add).not.toHaveBeenCalled();
    expect(d.open).toBe(true);
  });

  test('tipo aceito: sem aviso', async () => {
    const add = vi.fn();
    const closed = openNewLesson(music(), { add });
    const d = last();
    write(d, 'Hey Jude');
    d.querySelector('[data-add-written-lesson]').click();
    expect(await closed).toBe(true);
    expect(add).toHaveBeenCalledWith(expect.objectContaining({ tipo: 'letra' }), {
      turnMixed: false,
    });
  });
});

describe('"Criar Caderno"', () => {
  test('na tela inicial: Música com uma Receita vira Misto, com o tipo anterior', async () => {
    const closed = openCreateWrittenNotebook({ hoje: () => TODAY });
    const d = last();
    select(d, '#notebookType', 'musica');
    select(d, '[data-lesson-type-select]', 'receita');
    write(d, 'Bolo de fubá');
    d.querySelector('[data-create-notebook]').click();
    (await warning()).querySelector('[data-turn-mixed]').click();
    const { notebook, previousType } = await closed;
    expect(notebook.tipo).toBe('misto');
    expect(notebook.sessoes[0].tipo).toBe('receita');
    expect(previousType).toBe('musica');
  });

  test('na tela inicial, sem "Tornar Misto": nada é criado e o diálogo continua', async () => {
    openCreateWrittenNotebook({ hoje: () => TODAY });
    const d = last();
    select(d, '#notebookType', 'musica');
    select(d, '[data-lesson-type-select]', 'receita');
    write(d, 'Bolo de fubá');
    d.querySelector('[data-create-notebook]').click();
    (await warning()).querySelector('[data-close]').click();
    await vi.waitFor(() => expect(dialogs()).toHaveLength(1));
    expect(d.open).toBe(true);
  });

  test('na tela inicial, tipo aceito: sem tipo anterior', async () => {
    const closed = openCreateWrittenNotebook({ hoje: () => TODAY });
    const d = last();
    write(d, 'apple');
    d.querySelector('[data-create-notebook]').click();
    const { notebook, previousType } = await closed;
    expect(notebook.sessoes[0].modo).toBe('palavras');
    expect(previousType).toBeUndefined();
  });

  test('a partir de um material: Música com uma Receita vira Misto', async () => {
    const closed = openCreateNotebook(song(), { hoje: () => TODAY });
    const d = last();
    select(d, '#notebookType', 'musica');
    select(d, '[data-lesson-type-select]', 'receita');
    d.querySelector('[data-create-notebook]').click();
    (await warning()).querySelector('[data-turn-mixed]').click();
    const notebook = await closed;
    expect(notebook.tipo).toBe('misto');
    expect(notebook.sessoes[0].tipo).toBe('receita');
  });
});

describe('"Adicionar ao caderno"', () => {
  test('Receita num Caderno de Música enviado: "Tornar Misto" e a lição entra', async () => {
    const closed = openAppendLesson(song(), { hoje: () => LATER });
    const d = last();
    const input = d.querySelector('#uploadedNotebook');
    const file = new File([serializeNotebook(music())], 'musicas.json', {
      type: 'application/json',
    });
    Object.defineProperty(input, 'files', { configurable: true, value: [file] });
    input.dispatchEvent(new Event('change'));
    await vi.waitFor(() => expect(d.querySelector('[data-lesson-details]')).not.toBeNull());
    select(d, '[data-lesson-type-select]', 'receita');
    d.querySelector('[data-append-lesson]').click();
    (await warning()).querySelector('[data-turn-mixed]').click();
    const result = await closed;
    expect(result.tipo).toBe('misto');
    expect(result.sessoes.at(-1).tipo).toBe('receita');
    expect(last().querySelector('[data-new-version]').textContent).toMatch(
      /Versão do conteúdo:\s*2/
    );
  });
});

describe('"Editar conteúdo"', () => {
  test('trocar a Letra por Poema num Caderno de Música: "Tornar Misto"', async () => {
    const notebook = music();
    const closed = openEditLesson(notebook, notebook.sessoes[0].id, { hoje: () => LATER });
    const d = last();
    select(d, '[data-lesson-type-select]', 'poema');
    d.querySelector('[data-save-edit]').click();
    (await warning()).querySelector('[data-turn-mixed]').click();
    const edited = await closed;
    expect(edited.tipo).toBe('misto');
    expect(edited.sessoes[0].tipo).toBe('poema');
    expect(edited.versaoConteudo).toBe(2);
    expect(edited.diasEstudo).toEqual(notebook.diasEstudo);
  });

  test('sem "Tornar Misto": nada muda', async () => {
    const notebook = music();
    openEditLesson(notebook, notebook.sessoes[0].id, { hoje: () => LATER });
    const d = last();
    select(d, '[data-lesson-type-select]', 'poema');
    d.querySelector('[data-save-edit]').click();
    (await warning()).querySelector('[data-close]').click();
    await vi.waitFor(() => expect(dialogs()).toHaveLength(1));
    expect(d.open).toBe(true);
  });
});

describe('etiqueta recusada: a mensagem antes do aviso, e o diálogo continua', () => {
  const badTag = (d) => {
    d.querySelector('[data-new-tag]').value = 'x'.repeat(41);
  };
  const tagMessage =
    'Cada etiqueta precisa ter de 1 a 40 caracteres, sem quebra de linha e sem " · ".';
  const status = (d) => d.querySelector('[data-notebook-status]').textContent;

  test('"Novo conteúdo"', () => {
    const add = vi.fn();
    openNewLesson(music(), { add });
    const d = last();
    write(d, 'Hey Jude');
    badTag(d);
    d.querySelector('[data-add-written-lesson]').click();
    expect(status(d)).toBe(tagMessage);
    expect(add).not.toHaveBeenCalled();
    expect(dialogs()).toHaveLength(1);
  });

  test('"Criar Caderno" na tela inicial', () => {
    openCreateWrittenNotebook();
    const d = last();
    write(d, 'apple');
    badTag(d);
    d.querySelector('[data-create-notebook]').click();
    expect(status(d)).toBe(tagMessage);
  });

  test('"Criar Caderno" a partir de um material', () => {
    openCreateNotebook(song());
    const d = last();
    badTag(d);
    d.querySelector('[data-create-notebook]').click();
    expect(status(d)).toBe(tagMessage);
  });

  test('"Adicionar ao caderno"', async () => {
    openAppendLesson(song(), { hoje: () => LATER });
    const d = last();
    const input = d.querySelector('#uploadedNotebook');
    const file = new File([serializeNotebook(music())], 'musicas.json', {
      type: 'application/json',
    });
    Object.defineProperty(input, 'files', { configurable: true, value: [file] });
    input.dispatchEvent(new Event('change'));
    await vi.waitFor(() => expect(d.querySelector('[data-lesson-details]')).not.toBeNull());
    badTag(d);
    d.querySelector('[data-append-lesson]').click();
    expect(status(d)).toBe(tagMessage);
  });

  test('"Editar conteúdo"', () => {
    const notebook = music();
    openEditLesson(notebook, notebook.sessoes[0].id, { hoje: () => LATER });
    const d = last();
    badTag(d);
    d.querySelector('[data-save-edit]').click();
    expect(status(d)).toBe(tagMessage);
  });
});

describe('textos nos 8 idiomas', () => {
  test.each(Object.keys(UI_LANGUAGES).filter((l) => l !== 'pt-BR'))('%s', async (language) => {
    const { default: catalog } = await import(`../js/i18n/${language}.js`);
    for (const text of Object.values(RESTRICTED_TYPE_TEXTS)) {
      expect(Object.hasOwn(catalog, text), `${language}: ${text}`).toBe(true);
    }
  });
});
