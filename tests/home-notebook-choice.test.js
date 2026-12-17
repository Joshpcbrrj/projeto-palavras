/**
 * Escolha do Caderno pela tela inicial (E13 2/2, Decisão 74g): "Editar Caderno", "Criar lição",
 * "Editar lição" e o atalho de um tipo que já tem Caderno aberto. Sem Caderno aberto, o seletor
 * de arquivo abre direto e a ação acontece no card depois de abrir o arquivo; com Caderno
 * aberto, "Escolha o Caderno" (mais "Abrir outro arquivo"), a ação por cima da tela inicial e,
 * ao salvar, o card "Cadernos abertos".
 */
import * as fflate from 'fflate';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { mountScreen } from './helpers/screens.js';

vi.mock('../js/epub/libs.js', async (importOriginal) => ({
  ...(await importOriginal()),
  getFflate: async () => fflate,
}));

const { MenuScreen } = await import('../js/screens/MenuScreen.js');
const { ReviewScreen, _clearOpenMaterials } = await import('../js/screens/ReviewScreen.js');
const { clearNotebooks, openCreatedNotebook, openNotebookEntries, runNotebookAction } =
  await import('../js/ui/openNotebooks.js');
const { createWrittenNotebook } = await import('../js/study/written-lesson.js');
const { setNavigator } = await import('../js/core/nav.js');
const { settings } = await import('../js/services/settings.js');
const { toast } = await import('../js/ui/toast.js');

const DAY = new Date(2026, 11, 12, 9, 0);
const notebook = (titulo, tipo, licao) =>
  createWrittenNotebook({ titulo, idioma: 'en-US', tipo, licao }, { hoje: DAY });
const music = () =>
  notebook('Minhas músicas', 'musica', { tipo: 'letra', texto: 'Yesterday, all my troubles' });
const recipes = () => notebook('Receitas', 'culinaria', { tipo: 'receita', texto: 'Bolo de fubá' });

let root;
let navigations;
const dialogs = () => [...document.querySelectorAll('dialog')];
const dialog = () => dialogs().at(-1);
const text = (element) => element.textContent.replace(/\s+/g, ' ').trim();
const choices = () => [...dialog().querySelectorAll('[data-choice]')].map(text);
const jsonFile = (nb, name) => new File([JSON.stringify(nb)], name, { type: 'application/json' });

function chooseFiles(input, files) {
  Object.defineProperty(input, 'files', { configurable: true, value: files });
  input.dispatchEvent(new Event('change'));
}
const waitDialog = (selector) =>
  vi.waitFor(() => expect(dialog()?.querySelector(selector)).toBeTruthy());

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
  root.remove();
  _clearOpenMaterials();
  clearNotebooks();
  vi.restoreAllMocks();
});

describe('ações do card pela tela inicial (openNotebooks.js)', () => {
  test('a lista dos Cadernos abertos com os dados', () => {
    expect(openNotebookEntries()).toEqual([]);
    openCreatedNotebook(music());
    expect(openNotebookEntries().map((e) => e.caderno.titulo)).toEqual(['Minhas músicas']);
  });

  test('"Editar Caderno": com o link do Gerenciar; salvar muda o Caderno aberto', async () => {
    openCreatedNotebook(music());
    const onChange = vi.fn();
    const done = runNotebookAction('edit', 0, { onChange });
    const link = dialog().querySelector('[data-manage-notebook]');
    expect(link.getAttribute('href')).toBe('#/gerenciar-pdf');
    dialog().querySelector('#notebookEditTitle').value = 'Canções';
    dialog().querySelector('[data-edit-notebook-save]').click();
    await expect(done).resolves.toBe(true);
    expect(onChange).toHaveBeenCalled();
    expect(openNotebookEntries()[0].caderno.titulo).toBe('Canções');
  });

  test('"Editar Caderno" cancelado: nada muda', async () => {
    openCreatedNotebook(music());
    const done = runNotebookAction('edit', 0);
    dialog().querySelector('[data-close]').click();
    await expect(done).resolves.toBe(false);
  });

  test('"Nova lição": a lição entra no fim do Caderno', async () => {
    openCreatedNotebook(music());
    const done = runNotebookAction('new-lesson', 0);
    dialog().querySelector('#writtenLessonText').value = 'Let it be';
    dialog().querySelector('[data-add-written-lesson]').click();
    await expect(done).resolves.toBe(true);
    expect(openNotebookEntries()[0].caderno.sessoes).toHaveLength(2);
  });

  test('"Editar lição": abre a lição pedida; cancelar não muda nada', async () => {
    openCreatedNotebook(music());
    const [lesson] = openNotebookEntries()[0].caderno.sessoes;
    const done = runNotebookAction('edit-lesson', 0, { lessonId: lesson.id });
    expect(text(dialog().querySelector('h2'))).toBe('Editar lição');
    dialog().querySelector('[data-close]').click();
    await expect(done).resolves.toBe(false);
  });
});

describe('tela inicial sem Caderno aberto: o seletor de arquivo abre direto', () => {
  test.each(['edit', 'new-lesson', 'edit-lesson'])(
    '%s: o seletor do Caderno e a ação levada ao card',
    (action) => {
      mountScreen(new MenuScreen(), root);
      const input = root.querySelector('#notebookFiles');
      const click = vi.spyOn(input, 'click');
      root
        .querySelector(`[data-home-action="${action}"], [data-lesson-action="${action}"]`)
        .click();
      expect(click).toHaveBeenCalled();
      expect(dialogs()).toHaveLength(0);
      const file = new File(['{}'], 'caderno.json');
      chooseFiles(input, [file]);
      expect(navigations).toEqual([
        {
          rota: 'revisar?area=cadernos',
          params: { groups: [{ format: 'PDF', files: [file] }], then: action },
        },
      ]);
    }
  );

  test('"Abrir Caderno" depois de uma ação: só abre, sem ação', () => {
    mountScreen(new MenuScreen(), root);
    root.querySelector('[data-home-action="edit"]').click();
    root.querySelector('[data-home-action="open"]').click();
    const file = new File(['{}'], 'caderno.json');
    chooseFiles(root.querySelector('#notebookFiles'), [file]);
    expect(navigations[0].params).toEqual({ groups: [{ format: 'PDF', files: [file] }] });
  });
});

describe('tela inicial com Caderno aberto: "Escolha o Caderno"', () => {
  test('"Editar Caderno": a lista, o diálogo por cima da tela inicial e, ao salvar, o card', async () => {
    openCreatedNotebook(music());
    openCreatedNotebook(recipes());
    mountScreen(new MenuScreen(), root);
    root.querySelector('[data-home-action="edit"]').click();
    expect(choices()).toEqual([
      'Minhas músicas · Música · Novo, ainda não baixado',
      'Receitas · Culinária · Novo, ainda não baixado',
      'Abrir outro arquivo',
    ]);
    dialog().querySelector('[data-choice="1"]').click();
    await waitDialog('#notebookEditTitle');
    expect(dialog().querySelector('#notebookEditTitle').value).toBe('Receitas');
    dialog().querySelector('[data-edit-notebook-save]').click();
    await vi.waitFor(() => expect(navigations).toEqual([{ rota: 'revisar?area=cadernos' }]));
  });

  test('com um Caderno só, a lista aparece também (com "Abrir outro arquivo")', () => {
    openCreatedNotebook(music());
    mountScreen(new MenuScreen(), root);
    root.querySelector('[data-lesson-action="new-lesson"]').click();
    expect(text(dialog().querySelector('.dialog__message'))).toBe(
      'Em qual Caderno entra a lição nova?'
    );
    expect(choices()).toHaveLength(2);
  });

  test('"Abrir outro arquivo" abre o seletor, e a ação vai junto', async () => {
    openCreatedNotebook(music());
    mountScreen(new MenuScreen(), root);
    const input = root.querySelector('#notebookFiles');
    const click = vi.spyOn(input, 'click');
    root.querySelector('[data-home-action="edit"]').click();
    dialog().querySelector('[data-choice="abrir-outro"]').click();
    await vi.waitFor(() => expect(click).toHaveBeenCalled());
    const file = new File(['{}'], 'outro.json');
    chooseFiles(input, [file]);
    expect(navigations[0].params.then).toBe('edit');
  });

  test('cancelar a escolha: fica na tela inicial, com o foco no botão', async () => {
    openCreatedNotebook(music());
    mountScreen(new MenuScreen(), root);
    const button = root.querySelector('[data-home-action="edit"]');
    button.focus();
    button.click();
    dialog().querySelector('[data-close]').click();
    await vi.waitFor(() => expect(dialogs()).toHaveLength(0));
    expect(document.activeElement).toBe(button);
    expect(navigations).toEqual([]);
  });

  test('a ação cancelada: fica na tela inicial', async () => {
    openCreatedNotebook(music());
    mountScreen(new MenuScreen(), root);
    root.querySelector('[data-lesson-action="new-lesson"]').click();
    dialog().querySelector('[data-choice="0"]').click();
    await waitDialog('[data-add-written-lesson]');
    dialog().querySelector('[data-close]').click();
    await vi.waitFor(() => expect(dialogs()).toHaveLength(0));
    expect(navigations).toEqual([]);
  });

  test('"Editar lição": o Caderno, depois a lição, depois o "Editar lição"', async () => {
    openCreatedNotebook(music());
    mountScreen(new MenuScreen(), root);
    root.querySelector('[data-lesson-action="edit-lesson"]').click();
    dialog().querySelector('[data-choice="0"]').click();
    await waitDialog('[data-choice]');
    expect(text(dialog().querySelector('h2'))).toBe('Escolha a lição');
    expect(choices()).toEqual(['Lição 1 · Letra · Yesterday, all my troubles']);
    dialog().querySelector('[data-choice]').click();
    await waitDialog('[data-save-edit]');
    expect(text(dialog().querySelector('h2'))).toBe('Editar lição');
  });

  test('"Editar lição" sem escolher a lição: nada', async () => {
    openCreatedNotebook(music());
    mountScreen(new MenuScreen(), root);
    root.querySelector('[data-lesson-action="edit-lesson"]').click();
    dialog().querySelector('[data-choice="0"]').click();
    await waitDialog('[data-choice]');
    dialog().querySelector('[data-close]').click();
    await vi.waitFor(() => expect(dialogs()).toHaveLength(0));
    expect(navigations).toEqual([]);
  });
});

describe('atalho de um tipo que já tem Caderno aberto', () => {
  test('só os Cadernos do tipo e "Criar outro Caderno"', async () => {
    openCreatedNotebook(music());
    openCreatedNotebook(recipes());
    const create = vi.fn(async () => null);
    mountScreen(new MenuScreen({ create }), root);
    root.querySelector('[data-shortcut="musica"]').click();
    expect(text(dialog().querySelector('.dialog__message'))).toBe(
      'Acrescentar a um Caderno aberto ou criar outro?'
    );
    expect(choices()).toEqual([
      'Minhas músicas · Música · Novo, ainda não baixado',
      'Criar outro Caderno',
    ]);
    dialog().querySelector('[data-choice="criar-outro"]').click();
    await vi.waitFor(() => expect(create).toHaveBeenCalledWith({ tipo: 'musica' }));
  });

  test('escolher o Caderno abre a "Nova lição" nele, já com a Letra', async () => {
    openCreatedNotebook(music());
    mountScreen(new MenuScreen(), root);
    root.querySelector('[data-shortcut="musica"]').click();
    dialog().querySelector('[data-choice="0"]').click();
    await waitDialog('[data-add-written-lesson]');
    expect(dialog().querySelector('[data-lesson-type-select]').value).toBe('letra');
  });

  test('sem Caderno do tipo, o "Criar Caderno" abre direto', async () => {
    openCreatedNotebook(music());
    const create = vi.fn(async () => null);
    mountScreen(new MenuScreen({ create }), root);
    root.querySelector('[data-shortcut="culinaria"]').click();
    await vi.waitFor(() => expect(create).toHaveBeenCalledWith({ tipo: 'culinaria' }));
    expect(dialogs()).toHaveLength(0);
  });

  test('cancelar a escolha do atalho: nada', async () => {
    openCreatedNotebook(music());
    const create = vi.fn(async () => null);
    mountScreen(new MenuScreen({ create }), root);
    root.querySelector('[data-shortcut="musica"]').click();
    dialog().querySelector('[data-close]').click();
    await vi.waitFor(() => expect(dialogs()).toHaveLength(0));
    expect(create).not.toHaveBeenCalled();
  });
});

describe('tela Revisar: a ação depois de abrir o arquivo vindo da tela inicial', () => {
  const open = (files, then) =>
    mountScreen(new ReviewScreen({ groups: [{ format: 'PDF', files }], then }), root);

  test('um Caderno: a ação abre direto nele', async () => {
    open([jsonFile(music(), 'musicas.json')], 'edit');
    await waitDialog('#notebookEditTitle');
    expect(dialog().querySelector('#notebookEditTitle').value).toBe('Minhas músicas');
    expect(dialog().querySelector('[data-manage-notebook]').getAttribute('href')).toBe(
      '#/gerenciar-pdf'
    );
    dialog().querySelector('#notebookEditTitle').value = 'Canções';
    dialog().querySelector('[data-edit-notebook-save]').click();
    await vi.waitFor(() =>
      expect(text(root.querySelector('li.material--notebook .material__title'))).toBe('Canções')
    );
  });

  test('"Editar lição": a escolha da lição no Caderno aberto', async () => {
    open([jsonFile(music(), 'musicas.json')], 'edit-lesson');
    await waitDialog('[data-choice]');
    expect(text(dialog().querySelector('h2'))).toBe('Escolha a lição');
  });

  test('dois Cadernos no mesmo pedido: a escolha só entre eles, sem opção extra', async () => {
    openCreatedNotebook(notebook('Outro', 'poesia', { tipo: 'poema', texto: 'Verso' }));
    open([jsonFile(music(), 'musicas.json'), jsonFile(recipes(), 'receitas.json')], 'new-lesson');
    await waitDialog('[data-choice]');
    expect(choices()).toEqual(['Minhas músicas · Música · JSON', 'Receitas · Culinária · JSON']);
    dialog().querySelector('[data-close]').click();
    await vi.waitFor(() => expect(dialogs()).toHaveLength(0));
  });

  test('um arquivo que não é Caderno: nenhuma ação', async () => {
    const screen = open([new File(['Hello world.'], 'nota.txt', { type: 'text/plain' })], 'edit');
    await screen.opening;
    expect(dialogs()).toHaveLength(0);
  });
});

test('Gerenciar mantém a identidade, as pendências e a versão baixada na visita', async () => {
  const first = music();
  const second = recipes();
  openCreatedNotebook(first);
  openCreatedNotebook(second);
  const done = runNotebookAction('edit', 1);
  const title = dialog().querySelector('#notebookEditTitle');
  title.value = 'Receitas da família';
  dialog().querySelector('[data-manage-notebook]').click();
  await expect(done).resolves.toBe(false);
  const { rota, params } = navigations.at(-1);
  expect(rota).toBe('gerenciar-pdf');
  expect(params.entry).toBe(openNotebookEntries()[1]);
  expect(params.entry).toMatchObject({
    id: second.id,
    pendingDownload: true,
    created: true,
    caderno: { titulo: title.value },
  });
  const version = { ...params.entry.caderno, titulo: 'Receitas novas' };
  params.onSaved(version);
  expect(openNotebookEntries()[0]).toMatchObject({ id: first.id, pendingDownload: true });
  expect(openNotebookEntries()[1]).toMatchObject({
    id: second.id,
    pendingDownload: false,
    caderno: version,
  });
  const newer = runNotebookAction('edit', 1);
  dialog().querySelector('#notebookEditTitle').value = 'Mais novas';
  dialog().querySelector('[data-edit-notebook-save]').click();
  await newer;
  params.onSaved(version);
  expect(openNotebookEntries()[1]).toMatchObject({
    pendingDownload: true,
    caderno: { titulo: 'Mais novas' },
  });
});

test('título inválido impede a passagem ao Gerenciar', async () => {
  openCreatedNotebook(music());
  const done = runNotebookAction('edit', 0);
  const title = dialog().querySelector('#notebookEditTitle');
  title.value = ' ';
  dialog().querySelector('[data-manage-notebook]').click();
  expect(title.getAttribute('aria-invalid')).toBe('true');
  expect(dialog()).toBeTruthy();
  dialog().querySelector('[data-close]').click();
  await done;
});
