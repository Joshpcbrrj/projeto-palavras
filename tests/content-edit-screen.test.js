/**
 * Editar um conteúdo do Caderno no editor geral e o "Novo conteúdo" (Prompt 3, parte 1c; Decisões
 * 83a e 85): a barra do modo de edição, "Salvar no Caderno" e a volta ao card (D1), a tradução de
 * cada trecho (D2), a escolha do tipo do "Novo conteúdo" (D3), as etiquetas quando o editor vem de
 * um Caderno (D4) e o Texto no seletor ao editar (D5). Nada é guardado no navegador.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { mountScreen } from './helpers/screens.js';

const { ContentEditorScreen } = await import('../js/screens/ContentEditorScreen.js');
const { ReviewScreen, _clearOpenMaterials } = await import('../js/screens/ReviewScreen.js');
const { openAddContent } = await import('../js/screens/content/add.js');
const { clearNotebooks, openCreatedNotebook, openNotebookEntries, saveOpenContentEdit } =
  await import('../js/ui/openNotebooks.js');
const { createWrittenNotebook } = await import('../js/study/written-lesson.js');
const { newContent } = await import('../js/study/content-editor.js');
const { validateNotebook } = await import('../js/study/notebook.js');
const { setNavigator } = await import('../js/core/nav.js');
const { settings } = await import('../js/services/settings.js');
const { toast } = await import('../js/ui/toast.js');
const { tagsEditor } = await import('../js/ui/lessonDetailsForm.js');
const { NEW_LESSON_TYPE_TEXTS } = await import('../js/ui/newLessonType.js');

const DAY = new Date(2026, 11, 12, 9, 0);
const LATER = new Date(2026, 11, 18, 9, 0);

let root;
let navigations;
let screen;
const dialogs = () => [...document.querySelectorAll('dialog')];
const dialog = () => dialogs().at(-1);
const text = (element) => element.textContent.replace(/\s+/g, ' ').trim();
const $ = (selector) => root.querySelector(selector);
/** Responde o diálogo de botões (o `method="dialog"` não fecha sozinho no jsdom). */
function answer(value) {
  const d = dialog();
  d.returnValue = value;
  d.dispatchEvent(new Event('close'));
}

function fill(selector, value, event = 'input') {
  const field = $(selector);
  field.value = value;
  field.dispatchEvent(new Event(event, { bubbles: true }));
}

const notebook = (titulo, tipo, licao, idioma = 'pt-BR') =>
  createWrittenNotebook({ titulo, idioma, tipo, licao }, { hoje: DAY });
const recipes = () =>
  notebook('Receitas da vó', 'culinaria', {
    tipo: 'receita',
    titulo: 'Bolo',
    texto: 'Bater tudo.',
    etiquetas: ['bolos'],
  });

/** Um Poema com tradução alinhada e o segundo trecho marcado "Revisar". */
function poem() {
  const nb = notebook(
    'Poemas',
    'poesia',
    { tipo: 'poema', titulo: 'Caminho', texto: 'Uno camina. Dos caminan. Tres caminan.' },
    'es-ES'
  );
  const [lesson] = nb.sessoes;
  return validateNotebook({
    ...nb,
    sessoes: [
      {
        ...lesson,
        conteudo: {
          ...lesson.conteudo,
          traducaoAlinhada: ['Um caminha.', 'Dois caminham.', 'Três caminham.'],
          marcacoesTexto: [1],
        },
      },
    ],
  });
}

/** Abre o Caderno no card e monta o editor para a primeira lição dele. */
function editFirst(nb, deps = {}) {
  openCreatedNotebook(nb);
  const { id, caderno } = openNotebookEntries().at(-1);
  const lessonId = caderno.sessoes[0].id;
  screen = new ContentEditorScreen(
    caderno.sessoes[0].tipo,
    { edicao: { caderno: id, licao: lessonId } },
    { hoje: () => LATER, ...deps }
  );
  mountScreen(screen, root);
  return { id, lessonId };
}
const firstLesson = () => openNotebookEntries()[0].caderno.sessoes[0];

beforeEach(() => {
  settings.set('idiomaInterface', 'pt-BR');
  _clearOpenMaterials();
  clearNotebooks();
  navigations = [];
  setNavigator((rota, params) => navigations.push({ rota, params }));
  root = document.createElement('div');
  document.body.append(root);
  for (const type of ['info', 'sucesso', 'erro', 'aviso']) {
    vi.spyOn(toast, type).mockImplementation(() => {});
  }
});
afterEach(() => {
  dialogs().forEach((d) => d.remove());
  screen?.unmount();
  root.remove();
  _clearOpenMaterials();
  clearNotebooks();
  setNavigator(() => {});
  vi.restoreAllMocks();
});

describe('editar um conteúdo do Caderno', () => {
  test('a barra, a volta ao card, "Salvar no Caderno", as etiquetas e o Texto no seletor', () => {
    editFirst(recipes());
    expect(text($('.content-bar__title'))).toBe('Editar conteúdo · Conteúdo 1 · Receitas da vó');
    expect($('.content-bar__back a').getAttribute('href')).toBe('#/revisar?area=cadernos');
    expect($('[data-content-save-notebook]')).not.toBeNull();
    expect($('[data-content-add]')).toBeNull();
    expect([...root.querySelectorAll('[data-tag]')].map(text)).toEqual(['#bolos']);
    expect([...$('[data-content-type]').options].map((o) => o.value)).toContain('texto');
    expect($('[data-content-title]').value).toBe('Bolo');
    expect($('[data-content-text]').value).toBe('Bater tudo.');
    expect($('[data-content-translations]')).toBeNull();
    expect(root.textContent).toContain('Editar não é revisar');
  });

  test('salvar: a versão nova no card, o aviso e a volta com o foco no conteúdo (D1)', async () => {
    const back = vi.fn();
    const { id, lessonId } = editFirst(recipes(), { back });
    fill('[data-content-text]', 'Bater tudo e assar.');
    fill('[data-new-tag]', 'café');
    $('[data-content-save-notebook]').click();
    await vi.waitFor(() => expect(back).toHaveBeenCalledWith({ caderno: id, licao: lessonId }));
    expect(firstLesson().conteudo.texto).toBe('Bater tudo e assar.');
    expect(firstLesson().etiquetas).toEqual(['bolos', 'café']);
    expect(openNotebookEntries()[0].edited).toBe(true);
    expect(toast.sucesso).toHaveBeenCalledWith('Conteúdo editado.');
    expect(screen.canLeave()).toBe(true);
  });

  test('sem a volta injetada, leva ao card da tela Revisar com a lição', async () => {
    const { id, lessonId } = editFirst(recipes());
    fill('[data-content-title]', 'Bolo de fubá');
    $('[data-content-save-notebook]').click();
    await vi.waitFor(() => expect(navigations).toHaveLength(1));
    expect(navigations[0]).toEqual({
      rota: 'revisar?area=cadernos',
      params: { licao: { caderno: id, licao: lessonId } },
    });
  });

  test('trocar o tipo: os campos do tipo novo; fora da regra, o aviso e "Tornar Misto"', async () => {
    const askMixed = vi.fn(async () => null);
    editFirst(recipes(), { askMixed, back: vi.fn() });
    fill('[data-content-type]', 'poema', 'change');
    expect($('[data-content-field="autor"]')).not.toBeNull();
    expect(text($('.content-bar__title'))).toContain('Conteúdo 1');
    $('[data-content-save-notebook]').click();
    await vi.waitFor(() => expect(askMixed).toHaveBeenCalledWith('culinaria', 'poema'));
    expect(firstLesson().tipo).toBe('receita');
    askMixed.mockResolvedValue({ turnMixed: true });
    $('[data-content-save-notebook]').click();
    await vi.waitFor(() => expect(openNotebookEntries()[0].caderno.tipo).toBe('misto'));
    expect(firstLesson().tipo).toBe('poema');
  });

  test('sem o aviso injetado, o diálogo do tipo restrito', async () => {
    editFirst(recipes(), { back: vi.fn() });
    fill('[data-content-type]', 'poema', 'change');
    $('[data-content-save-notebook]').click();
    await vi.waitFor(() => expect(dialog()?.querySelector('[data-turn-mixed]')).toBeTruthy());
    dialog().querySelector('[data-turn-mixed]').click();
    await vi.waitFor(() => expect(openNotebookEntries()[0].caderno.tipo).toBe('misto'));
  });

  test('nada alterado: a recusa na tela', async () => {
    const back = vi.fn();
    editFirst(recipes(), { back });
    $('[data-content-save-notebook]').click();
    await vi.waitFor(() =>
      expect($('[data-content-status]').textContent).toBe('Nada foi alterado neste conteúdo.')
    );
    expect(back).not.toHaveBeenCalled();
  });

  test('etiqueta recusada: o aviso, sem salvar', async () => {
    const back = vi.fn();
    editFirst(recipes(), { back });
    fill('[data-new-tag]', 'x'.repeat(41));
    $('[data-content-save-notebook]').click();
    await vi.waitFor(() => expect($('[data-content-status]').textContent).not.toBe(''));
    expect(back).not.toHaveBeenCalled();
  });

  test('o Caderno fechado depois de abrir o editor: o aviso, sem salvar', async () => {
    editFirst(recipes());
    fill('[data-content-title]', 'Outro');
    clearNotebooks();
    $('[data-content-save-notebook]').click();
    await vi.waitFor(() =>
      expect($('[data-content-status]').textContent).toContain('não está mais aberto')
    );
  });

  test('o Caderno ou a lição que não estão abertos: a tela leva ao card', () => {
    const redirect = vi.fn();
    screen = new ContentEditorScreen(
      'receita',
      { edicao: { caderno: 'nada', licao: 'nada' } },
      { redirect }
    );
    mountScreen(screen, root);
    expect(redirect).toHaveBeenCalledWith('revisar?area=cadernos');
    openCreatedNotebook(recipes());
    const other = new ContentEditorScreen(
      'receita',
      { edicao: { caderno: openNotebookEntries()[0].id, licao: 'nada' } },
      { redirect }
    );
    mountScreen(other, root);
    expect(redirect).toHaveBeenCalledTimes(2);
  });

  test('"Salvar avulso" ao editar: uma cópia; a edição continua pendente', async () => {
    const save = vi.fn(async () => 'conteudo_bolo.json');
    const confirmLeave = vi.fn(async () => false);
    editFirst(recipes(), { save, confirmLeave });
    fill('[data-content-text]', 'Outro corpo.');
    $('[data-content-save="json"]').click();
    await vi.waitFor(() => expect(save).toHaveBeenCalled());
    expect(save.mock.calls[0][1]).toMatchObject({ tipoConteudo: 'receita', texto: 'Outro corpo.' });
    await expect(screen.canLeave()).resolves.toBe(false);
  });
});

describe('a tradução de cada trecho (D2)', () => {
  const rows = () =>
    [...root.querySelectorAll('[data-content-passage]')].map((li) => [
      text(li.querySelector('.content-passage__text')),
      li.querySelector('[data-content-translation]').value,
      li.classList.contains('content-passage--new'),
    ]);

  test('os trechos com a tradução e a marca; o trecho novo vem vazio', () => {
    editFirst(poem());
    expect(rows()).toEqual([
      ['Uno camina.', 'Um caminha.', false],
      ['Dos caminan. ● Revisar', 'Dois caminham.', false],
      ['Tres caminan.', 'Três caminham.', false],
    ]);
    fill('[data-content-text]', 'Dos caminan. Cuatro.');
    expect(rows()).toEqual([
      ['Dos caminan. ● Revisar', 'Dois caminham.', false],
      ['Cuatro.', '', true],
    ]);
    // Escrever a tradução não redesenha os trechos (o foco fica no campo).
    const input = root.querySelectorAll('[data-content-translation]')[1];
    input.value = 'Quatro.';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(root.querySelectorAll('[data-content-translation]')[1]).toBe(input);
  });

  test('falta tradução: "Completar" volta ao campo vazio; preenchida, salva alinhada', async () => {
    const confirmMissing = vi.fn(async () => false);
    const back = vi.fn();
    editFirst(poem(), { confirmMissing, back });
    fill('[data-content-text]', 'Uno camina. Cuatro.');
    $('[data-content-save-notebook]').click();
    await vi.waitFor(() => expect(confirmMissing).toHaveBeenCalledWith(1));
    expect(document.activeElement).toBe(root.querySelectorAll('[data-content-translation]')[1]);
    expect(back).not.toHaveBeenCalled();
    fill('[data-content-translation="Cuatro."]', 'Quatro.');
    $('[data-content-save-notebook]').click();
    await vi.waitFor(() => expect(back).toHaveBeenCalled());
    expect(firstLesson().conteudo.traducaoAlinhada).toEqual(['Um caminha.', 'Quatro.']);
  });

  test('salvar sem a tradução alinhada, pelo diálogo de sempre', async () => {
    const back = vi.fn();
    editFirst(poem(), { back });
    fill('[data-content-text]', 'Uno camina. Cuatro. Cinco.');
    $('[data-content-save-notebook]').click();
    await vi.waitFor(() => expect(dialog()?.querySelector('button[value="sim"]')).toBeTruthy());
    expect(text(dialog())).toContain('2 trechos estão sem tradução');
    answer('sim');
    await vi.waitFor(() => expect(back).toHaveBeenCalled());
    expect(firstLesson().conteudo.traducaoAlinhada).toBeUndefined();
  });

  test('um trecho só sem tradução: o texto no singular', async () => {
    editFirst(poem(), { back: vi.fn() });
    fill('[data-content-text]', 'Uno camina. Cuatro.');
    $('[data-content-save-notebook]').click();
    await vi.waitFor(() => expect(dialog()?.querySelector('button[value="nao"]')).toBeTruthy());
    expect(text(dialog())).toContain('1 trecho está sem tradução');
    answer('nao');
    await vi.waitFor(() => expect(dialogs()).toHaveLength(0));
  });
});

describe('o conteúdo novo do "Novo conteúdo" (destino)', () => {
  test('a volta ao card, as etiquetas com as sugestões e o Caderno já escolhido', async () => {
    openCreatedNotebook(recipes());
    const { id } = openNotebookEntries()[0];
    const add = vi.fn(async () => true);
    const go = vi.fn();
    screen = new ContentEditorScreen('receita', { destino: id }, { add, go, hoje: () => LATER });
    mountScreen(screen, root);
    expect($('.content-bar__back a').getAttribute('href')).toBe('#/revisar?area=cadernos');
    expect(text($('.content-bar__title'))).toBe('Novo conteúdo · Receita');
    root.querySelector('[data-suggest-tag="bolos"]').click();
    fill('[data-content-text]', 'Pão de queijo.');
    $('[data-content-add]').click();
    await vi.waitFor(() => expect(go).toHaveBeenCalled());
    expect(add.mock.calls[0][0]).toMatchObject({ etiquetas: ['bolos'], texto: 'Pão de queijo.' });
    expect(add.mock.calls[0][1].destino).toBe(id);
  });

  test('etiqueta recusada: o aviso, sem abrir o diálogo', async () => {
    openCreatedNotebook(recipes());
    const add = vi.fn();
    screen = new ContentEditorScreen('receita', { destino: openNotebookEntries()[0].id }, { add });
    mountScreen(screen, root);
    fill('[data-content-text]', 'Pão.');
    fill('[data-new-tag]', 'x'.repeat(41));
    $('[data-content-add]').click();
    await vi.waitFor(() => expect($('[data-content-status]').textContent).not.toBe(''));
    expect(add).not.toHaveBeenCalled();
  });

  test('"Adicionar ao caderno" abre com o Caderno do destino escolhido', async () => {
    openCreatedNotebook(notebook('Primeiro', 'misto', { tipo: 'livre', texto: 'a' }));
    openCreatedNotebook(recipes());
    const target = openNotebookEntries()[1];
    const content = {
      ...newContent('receita', { idioma: 'pt-BR', hoje: DAY }),
      texto: 'x',
      etiquetas: ['nova'],
    };
    const done = openAddContent(content, { destino: target.id });
    const checked = dialog().querySelector('input[name="contentNotebook"]:checked');
    expect(checked.value).toBe('1');
    dialog().querySelector('[data-confirm-add]').click();
    await expect(done).resolves.toBe(true);
    expect(openNotebookEntries()[1].caderno.sessoes.at(-1).etiquetas).toEqual(['nova']);
  });
});

describe('o card: "Novo conteúdo" e "Editar" (D3 e Decisão 83a)', () => {
  const mountReview = (params) => mountScreen(new ReviewScreen(params), root);

  test('"Novo conteúdo": a escolha do tipo; um tipo do editor leva ao editor com o destino', async () => {
    openCreatedNotebook(notebook('Minhas músicas', 'musica', { tipo: 'letra', texto: 'Lá' }));
    const { id } = openNotebookEntries()[0];
    mountReview();
    $('[data-new-lesson]').click();
    await vi.waitFor(() => expect(dialog()?.querySelector('[data-new-lesson-types]')).toBeTruthy());
    const legends = [...dialog().querySelectorAll('legend')].map(text);
    expect(legends).toEqual(['No editor', 'Idiomas', 'Outros tipos (tornam o Caderno Misto)']);
    expect(dialog().querySelector('input:checked').value).toBe('letra');
    expect(text(dialog().querySelector('[data-suggested-type]'))).toBe(
      NEW_LESSON_TYPE_TEXTS.sugerido
    );
    dialog().querySelector('[data-choose-type]').click();
    await vi.waitFor(() => expect(navigations).toHaveLength(1));
    expect(navigations[0]).toEqual({ rota: 'conteudo/letra', params: { destino: id } });
  });

  test('"Novo conteúdo": um tipo de Idiomas abre o diálogo só com Palavras, Frases e Texto', async () => {
    openCreatedNotebook(notebook('Minhas músicas', 'musica', { tipo: 'letra', texto: 'Lá' }));
    mountReview();
    $('[data-new-lesson]').click();
    await vi.waitFor(() => expect(dialog()?.querySelector('[data-new-lesson-types]')).toBeTruthy());
    dialog().querySelector('input[value="frases"]').checked = true;
    dialog().querySelector('[data-choose-type]').click();
    await vi.waitFor(() =>
      expect(dialog()?.querySelector('[data-lesson-type-select]')).toBeTruthy()
    );
    const select = dialog().querySelector('[data-lesson-type-select]');
    expect([...select.options].map((o) => o.value)).toEqual(['palavras', 'frases', 'texto']);
    expect(select.value).toBe('frases');
  });

  test('"Novo conteúdo" cancelada na escolha: nada muda', async () => {
    openCreatedNotebook(notebook('Minhas músicas', 'musica', { tipo: 'letra', texto: 'Lá' }));
    mountReview();
    $('[data-new-lesson]').click();
    await vi.waitFor(() => expect(dialog()?.querySelector('[data-new-lesson-types]')).toBeTruthy());
    dialog().querySelector('[data-close]').click();
    await vi.waitFor(() => expect(dialogs()).toHaveLength(0));
    await vi.waitFor(() => expect(document.activeElement).toBe($('[data-new-lesson]')));
    expect(navigations).toEqual([]);
  });

  test('Caderno de Idiomas: os quatro tipos num grupo só; Palavras vai ao diálogo e entra só nele', async () => {
    openCreatedNotebook(notebook('Outro', 'misto', { tipo: 'livre', texto: 'a' }));
    openCreatedNotebook(
      notebook('Vocabulário', 'idiomas', { tipo: 'palavras', texto: 'a' }, 'en-US')
    );
    mountReview();
    root.querySelector('[data-new-lesson="1"]').click();
    const groups = [...dialog().querySelectorAll('fieldset')];
    expect(text(groups[0].querySelector('legend'))).toBe('Idiomas');
    expect([...groups[0].querySelectorAll('input')].map((i) => i.value)).toEqual([
      'palavras',
      'frases',
      'texto',
      'traduzido',
    ]);
    expect(groups[0].querySelector('input').checked).toBe(true);
    dialog().querySelector('[data-choose-type]').click();
    await vi.waitFor(() => expect(dialog().querySelector('#writtenLessonText')).not.toBeNull());
    dialog().querySelector('#writtenLessonText').value = 'apple';
    dialog().querySelector('[data-add-written-lesson]').click();
    await vi.waitFor(() => expect(openNotebookEntries()[1].caderno.sessoes).toHaveLength(2));
    expect(openNotebookEntries()[0].caderno.sessoes).toHaveLength(1);
  });

  test('"✏️ Editar" de um conteúdo fora de Idiomas leva ao editor geral', () => {
    openCreatedNotebook(recipes());
    const { id, caderno } = openNotebookEntries()[0];
    mountReview();
    $('[data-edit-lesson]').click();
    expect(dialogs()).toHaveLength(0);
    expect(navigations).toEqual([
      {
        rota: 'conteudo/receita',
        params: { edicao: { caderno: id, licao: caderno.sessoes[0].id } },
      },
    ]);
  });

  test('a volta do editor abre a lista com o foco no conteúdo editado', () => {
    openCreatedNotebook(notebook('Outro', 'misto', { tipo: 'livre', texto: 'a' }));
    openCreatedNotebook(recipes());
    const { id, caderno } = openNotebookEntries()[1];
    saveOpenContentEdit(id, { ...caderno, titulo: caderno.titulo });
    mountReview({ licao: { caderno: id, licao: caderno.sessoes[0].id } });
    const item = root.querySelector('[data-notebook-list="1"] [data-lesson]');
    expect(document.activeElement).toBe(item);
    expect(item.closest('details').open).toBe(true);
    expect(root.querySelector('[data-notebook-download="1"]').open).toBe(true);
    expect(openNotebookEntries()[1].pendingDownload).toBe(true);
  });

  test('a volta para um Caderno que fechou: nada a focar', () => {
    mountReview({ licao: { caderno: 'nada', licao: 'nada' } });
    expect(document.activeElement).toBe(document.body);
    expect(saveOpenContentEdit('nada', {})).toBe(false);
  });
});

describe('o campo de etiquetas sozinho (tagsEditor)', () => {
  test('acrescentar pelo botão e pelo Enter, tirar, sugestão, recusa e a digitada no read', () => {
    const host = document.createElement('div');
    root.append(host);
    const onChange = vi.fn();
    const nb = recipes();
    const editor = tagsEditor(host, { etiquetas: [], notebook: nb, onChange });
    const input = () => host.querySelector('[data-new-tag]');
    input().value = 'doces';
    host.querySelector('[data-add-tag]').click();
    expect(onChange).toHaveBeenLastCalledWith(['doces']);
    input().value = 'salgados';
    input().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    input().dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true }));
    host.querySelector('[data-suggest-tag="bolos"]').click();
    expect(onChange).toHaveBeenLastCalledWith(['doces', 'salgados', 'bolos']);
    host.querySelector('[data-remove-tag="doces"]').click();
    expect(onChange).toHaveBeenLastCalledWith(['salgados', 'bolos']);
    input().value = 'x'.repeat(41);
    host.querySelector('[data-add-tag]').click();
    expect(host.querySelector('[data-tags-status]').textContent).not.toBe('');
    expect(input().value).toBe('x'.repeat(41));
    input().value = 'nova';
    expect(editor.read()).toEqual(['salgados', 'bolos', 'nova']);
    input().value = '';
    expect(editor.read()).toEqual(['salgados', 'bolos']);
    host.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });

  test('sem Caderno nem opções: sem sugestões', () => {
    const host = document.createElement('div');
    const editor = tagsEditor(host);
    expect(host.querySelector('[data-suggest-tag]')).toBeNull();
    host.querySelector('[data-new-tag]').value = 'a';
    host.querySelector('[data-add-tag]').click();
    expect(editor.read()).toEqual(['a']);
  });
});

describe('nada guardado no navegador', () => {
  test('o armazenamento fica como estava depois de editar e salvar no Caderno', async () => {
    const before = { local: localStorage.length, session: sessionStorage.length };
    editFirst(recipes(), { back: vi.fn() });
    fill('[data-content-text]', 'Outro.');
    $('[data-content-save-notebook]').click();
    await vi.waitFor(() => expect(firstLesson().conteudo.texto).toBe('Outro.'));
    expect({ local: localStorage.length, session: sessionStorage.length }).toEqual(before);
  });
});
