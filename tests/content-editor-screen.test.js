/**
 * Tela do editor geral (Prompt 3, 1/2) e o diálogo "Adicionar ao caderno": o formulário com a
 * prévia ao vivo, a troca de tipo, as abas do celular, o "Sair sem salvar?" e a escolha do
 * Caderno (aberto, outro arquivo ou novo), com "Onde entra" e "Tornar Misto".
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { mountScreen } from './helpers/screens.js';

// O EPUB do Caderno é lido pelo importador real em outros testes; aqui basta o resultado.
vi.mock('../js/epub/importer.js', async (original) => ({
  ...(await original()),
  readEpubFile: vi.fn(),
}));

const { ContentEditorScreen } = await import('../js/screens/ContentEditorScreen.js');
const { ADD_CONTENT_TEXTS, openAddContent } = await import('../js/screens/content/add.js');
const { fieldsHtml } = await import('../js/screens/content/form.js');
const { readEpubFile } = await import('../js/epub/importer.js');
const { NOTEBOOK_FILES, readFile } = await import('../js/pdf/importer.js');
const { NOTEBOOK_MESSAGES } = await import('../js/study/notebook.js');
const { render } = await import('../js/core/dom.js');
const { setNavigator } = await import('../js/core/nav.js');
const { newContent } = await import('../js/study/content-editor.js');
const { clearNotebooks, openCreatedNotebook, openNotebookEntries } =
  await import('../js/ui/openNotebooks.js');
const { createWrittenNotebook } = await import('../js/study/written-lesson.js');
const { settings } = await import('../js/services/settings.js');
const { toast } = await import('../js/ui/toast.js');
const { UI_LANGUAGES } = await import('../js/config.js');

const TODAY = new Date(2026, 11, 17, 9, 0);
let root;
let screen;

const dialogs = () => [...document.querySelectorAll('dialog')];
const dialog = () => dialogs().at(-1);
const text = (element) => element.textContent.replace(/\s+/g, ' ').trim();
const $ = (selector) => root.querySelector(selector);

function fill(selector, value, event = 'input') {
  const field = $(selector);
  field.value = value;
  field.dispatchEvent(new Event(event, { bubbles: true }));
}
function select(scope, selector, value) {
  const field = scope.querySelector(selector);
  field.value = value;
  field.dispatchEvent(new Event('change', { bubbles: true }));
}
function chooseFiles(input, files) {
  Object.defineProperty(input, 'files', { configurable: true, value: files });
  input.dispatchEvent(new Event('change'));
}
const mount = (type = 'diario', deps = {}) => {
  screen = new ContentEditorScreen(type, {}, { hoje: () => TODAY, ...deps });
  mountScreen(screen, root);
  return screen;
};
const previewLines = () => [...root.querySelectorAll('.content-book__line')].map(text);

const notebook = (titulo, tipo, texto = 'Primeira') =>
  createWrittenNotebook(
    { titulo, idioma: 'pt-BR', tipo, licao: { tipo: 'anotacao', texto } },
    { hoje: TODAY }
  );
const jsonFile = (nb, name) => new File([JSON.stringify(nb)], name, { type: 'application/json' });

beforeEach(() => {
  settings.set('idiomaInterface', 'pt-BR');
  settings.set('idiomaOrigem', 'pt-BR');
  clearNotebooks();
  root = document.createElement('main');
  document.body.append(root);
  for (const type of ['info', 'sucesso', 'erro', 'aviso']) {
    vi.spyOn(toast, type).mockImplementation(() => {});
  }
});
afterEach(() => {
  screen?.unmount?.();
  dialogs().forEach((d) => d.remove());
  root.remove();
  clearNotebooks();
  vi.restoreAllMocks();
});

describe('editor geral: formulário e prévia', () => {
  test('o Diário abre com o tipo, o idioma, a data de hoje e a prévia do livro', () => {
    mount();
    expect(text($('h1'))).toBe('Novo conteúdo · Diário');
    expect($('[data-content-type]').value).toBe('diario');
    expect($('[data-content-language]').value).toBe('pt-BR');
    const date = $('[data-content-field="data"]');
    expect(date.type).toBe('date');
    expect(date.value).toBe('2026-12-17');
    expect(previewLines()).toEqual(['Título:', 'Tipo: Diário', 'Data: 2026-12-17']);
    expect($('a[href="#/"]')).not.toBeNull();
  });

  test('escrever atualiza a prévia; o texto da pessoa não vira HTML', () => {
    mount();
    fill('[data-content-title]', '<b>Um dia</b>');
    fill('[data-content-text]', 'Hoje choveu.\nLinha 2');
    expect(previewLines()[0]).toBe('Título: <b>Um dia</b>');
    expect($('.content-book__page b')).toBeNull();
    expect($('.content-book__body').textContent).toBe('Hoje choveu.\nLinha 2');
    fill('[data-content-field="data"]', '2026-12-01', 'change');
    expect(previewLines()[2]).toBe('Data: 2026-12-01');
    select(root, '[data-content-language]', 'en-US');
    expect(screen.content.idioma).toBe('en-US');
  });

  test('trocar o tipo troca os campos, o título da barra e a prévia; os escritos ficam', () => {
    mount('letra');
    expect(text($('h1'))).toBe('Novo conteúdo · Letra');
    fill('[data-content-field="artista"]', 'The Beatles');
    select(root, '[data-content-type]', 'diario');
    expect($('[data-content-field="artista"]')).toBeNull();
    expect($('[data-content-field="data"]').value).toBe('2026-12-17');
    expect(text($('[data-content-type-title]'))).toBe('Diário');
    expect(previewLines()[1]).toBe('Tipo: Diário');
    select(root, '[data-content-type]', 'letra');
    expect($('[data-content-field="artista"]').value).toBe('The Beatles');
    expect($('[data-content-field="ano"]').type).toBe('number');
  });

  test('sem campos (Conteúdo livre), a área dos campos fica vazia', () => {
    mount('livre');
    expect($('[data-content-fields]').children).toHaveLength(0);
  });

  test('as abas do celular trocam entre "Editar" e "Ver no livro"', () => {
    mount();
    const [edit, preview] = root.querySelectorAll('[data-content-view-button]');
    preview.click();
    expect($('[data-content-view]').dataset.contentView).toBe('preview');
    expect(preview.getAttribute('aria-pressed')).toBe('true');
    expect(edit.getAttribute('aria-pressed')).toBe('false');
    edit.click();
    expect($('[data-content-view]').dataset.contentView).toBe('edit');
  });

  test('o formulário não é enviado; idioma de estudo inválido usa o padrão', () => {
    settings.set('idiomaOrigem', 'xx');
    mount();
    const event = new Event('submit', { cancelable: true });
    $('[data-content-form]').dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect($('[data-content-language]').value).toBe('en-US');
  });
});

describe('editor geral: sair e adicionar', () => {
  test('sem nada escrito, sai sem perguntar; com algo escrito, pergunta', async () => {
    const confirmLeave = vi.fn(async () => false);
    mount('diario', { confirmLeave });
    expect(screen.canLeave()).toBe(true);
    fill('[data-content-text]', 'Hoje');
    await expect(screen.canLeave()).resolves.toBe(false);
    expect(confirmLeave).toHaveBeenCalledOnce();
  });

  test('a pergunta padrão é "Sair sem salvar?"', async () => {
    mount();
    fill('[data-content-text]', 'Hoje');
    const answer = screen.canLeave();
    expect(text(dialog().querySelector('h2'))).toBe('Sair sem salvar?');
    const leave = dialog();
    leave.returnValue = 'sim';
    leave.dispatchEvent(new Event('close'));
    await expect(answer).resolves.toBe(true);
  });

  test('recarregar a página com algo escrito pede confirmação do navegador', () => {
    mount();
    const clean = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(clean);
    expect(clean.defaultPrevented).toBe(false);
    fill('[data-content-text]', 'Hoje');
    const dirty = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(dirty);
    expect(dirty.defaultPrevented).toBe(true);
    screen.unmount();
    const after = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(after);
    expect(after.defaultPrevented).toBe(false);
  });

  test('conteúdo vazio: o aviso, sem abrir o diálogo', async () => {
    const add = vi.fn();
    mount('diario', { add });
    $('[data-content-add]').click();
    await vi.waitFor(() => expect($('[data-content-status]').textContent).not.toBe(''));
    expect(toast.erro).toHaveBeenCalled();
    expect(add).not.toHaveBeenCalled();
  });

  test('adicionado: vai ao card "Cadernos abertos" e sai sem perguntar', async () => {
    const add = vi.fn(async () => true);
    const go = vi.fn();
    mount('diario', { add, go });
    fill('[data-content-text]', 'Hoje');
    $('[data-content-add]').click();
    await vi.waitFor(() => expect(go).toHaveBeenCalled());
    expect(add.mock.calls[0][0]).toMatchObject({ tipo: 'diario', texto: 'Hoje' });
    expect(add.mock.calls[0][1].hoje()).toBe(TODAY);
    expect(screen.canLeave()).toBe(true);
  });

  test('sem o destino injetado, vai ao card "Cadernos abertos" da tela Revisar', async () => {
    const routes = [];
    setNavigator((route) => routes.push(route));
    mount('diario', { add: async () => true });
    fill('[data-content-text]', 'Hoje');
    $('[data-content-add]').click();
    await vi.waitFor(() => expect(routes).toEqual(['revisar?area=cadernos']));
    setNavigator(() => {});
  });

  test('sem a data injetada, o Diário abre com a data de hoje', () => {
    screen = new ContentEditorScreen('diario', {}, {});
    mountScreen(screen, root);
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    expect($('[data-content-field="data"]').value).toBe(today);
  });

  test('o campo de data sem valor fica vazio', () => {
    const box = document.createElement('div');
    render(box, fieldsHtml({ tipo: 'diario', campos: {} }));
    expect(box.querySelector('input[type="date"]').value).toBe('');
  });

  test('diálogo cancelado: fica no editor, com o conteúdo', async () => {
    const add = vi.fn(async () => false);
    const go = vi.fn();
    mount('diario', { add, go, confirmLeave: async () => false });
    fill('[data-content-text]', 'Hoje');
    $('[data-content-add]').click();
    await vi.waitFor(() => expect(add).toHaveBeenCalled());
    await Promise.resolve();
    expect(go).not.toHaveBeenCalled();
    await expect(screen.canLeave()).resolves.toBe(false);
  });
});

describe('"Adicionar ao caderno"', () => {
  const content = (type = 'diario', texto = 'Hoje choveu.') => ({
    ...newContent(type, { idioma: 'pt-BR', hoje: TODAY }),
    titulo: 'Um dia',
    texto,
  });
  const open = (c = content()) => openAddContent(c, { hoje: () => TODAY });
  const choices = () => [...dialog().querySelectorAll('.content-add__choice')].map(text);
  const confirm = () => dialog().querySelector('[data-confirm-add]').click();

  test('sem Caderno aberto: o Caderno novo, com o tipo sugerido, entra no card', async () => {
    const done = open();
    expect(text(dialog().querySelector('h2'))).toBe('Adicionar ao caderno');
    expect(text(dialog().querySelector('.content-add__choices'))).toContain(
      ADD_CONTENT_TEXTS.nenhum
    );
    expect(dialog().querySelector('input[value="novo"]').checked).toBe(true);
    expect(dialog().querySelector('#notebookType').value).toBe('diario');
    dialog().querySelector('#notebookTitle').value = 'Meu diário';
    confirm();
    await expect(done).resolves.toBe(true);
    const [entry] = openNotebookEntries();
    expect(entry.caderno).toMatchObject({ titulo: 'Meu diário', tipo: 'diario' });
    expect(entry.caderno.sessoes[0]).toMatchObject({
      tipo: 'diario',
      campos: { data: '2026-12-17' },
    });
    expect(toast.sucesso).toHaveBeenCalledWith('Caderno criado.');
  });

  test('Caderno novo de um tipo que não aceita: "Tornar Misto", com o "Desfazer"', async () => {
    const done = open(content('livre'));
    expect(dialog().querySelector('#notebookType').value).toBe('misto');
    select(dialog(), '#notebookType', 'anotacoes');
    dialog().querySelector('#notebookTitle').value = 'Ideias';
    confirm();
    await vi.waitFor(() => expect(dialogs()).toHaveLength(2));
    dialog().querySelector('[data-turn-mixed]').click();
    await expect(done).resolves.toBe(true);
    expect(openNotebookEntries()[0]).toMatchObject({
      previousType: 'anotacoes',
      caderno: { tipo: 'misto' },
    });
  });

  test('cancelar o "Tornar Misto": o diálogo continua, sem Caderno novo', async () => {
    open(content('livre'));
    select(dialog(), '#notebookType', 'anotacoes');
    dialog().querySelector('#notebookTitle').value = 'Ideias';
    confirm();
    await vi.waitFor(() => expect(dialogs()).toHaveLength(2));
    dialog().querySelector('[data-close]').click();
    await vi.waitFor(() => expect(dialogs()).toHaveLength(1));
    expect(openNotebookEntries()).toEqual([]);
  });

  test('erro ao criar (intervalo de revisão inválido): o aviso no diálogo', async () => {
    open();
    select(dialog(), '#notebookReviewMode', 'intervalo');
    dialog().querySelector('#notebookReviewDays').value = '0';
    confirm();
    await vi.waitFor(() =>
      expect(dialog().querySelector('[data-add-status]').textContent).not.toBe('')
    );
    expect(toast.erro).toHaveBeenCalled();
    expect(dialogs()).toHaveLength(1);
  });

  test('com Cadernos abertos: o primeiro escolhido e "Onde entra"', async () => {
    openCreatedNotebook(notebook('Meu misto', 'misto'));
    const done = open();
    expect(choices()).toEqual(['Meu misto', ADD_CONTENT_TEXTS.criarNovo]);
    const position = dialog().querySelector('[data-content-position]');
    expect([...position.options].map((o) => [o.value, text(o)])).toEqual([
      ['fim', 'No fim do Caderno'],
      ['0', 'No início do Caderno'],
    ]);
    position.value = '0';
    confirm();
    await expect(done).resolves.toBe(true);
    const lessons = openNotebookEntries()[0].caderno.sessoes;
    expect(lessons.map((l) => l.tipo)).toEqual(['diario', 'anotacao']);
    expect(toast.sucesso).toHaveBeenCalledWith(
      'Conteúdo acrescentado. Salve o Caderno para guardar.'
    );
  });

  test('trocar a escolha redesenha o destino; "Depois do conteúdo {n}" traduzido', () => {
    openCreatedNotebook(notebook('A', 'misto'));
    const two = notebook('B', 'misto');
    openCreatedNotebook({
      ...two,
      sessoes: [...two.sessoes, { ...two.sessoes[0], id: 'outra' }],
    });
    settings.set('idiomaInterface', 'en-US');
    open();
    select(dialog(), '.content-add__choices', '1');
    const choice = dialog().querySelector('input[value="1"]');
    choice.checked = true;
    choice.dispatchEvent(new Event('change', { bubbles: true }));
    const options = [...dialog().querySelectorAll('[data-content-position] option')].map(text);
    expect(options.at(-1)).toBe('After entry 1');
    const fresh = dialog().querySelector('input[value="novo"]');
    fresh.checked = true;
    fresh.dispatchEvent(new Event('change', { bubbles: true }));
    expect(dialog().querySelector('#notebookTitle')).not.toBeNull();
    expect(dialog().querySelector('[data-content-position]')).toBeNull();
  });

  test('Caderno aberto que não aceita o tipo: "Tornar Misto" antes de acrescentar', async () => {
    openCreatedNotebook(notebook('Notas', 'anotacoes'));
    const done = open(content('livre'));
    confirm();
    await vi.waitFor(() => expect(dialogs()).toHaveLength(2));
    dialog().querySelector('[data-turn-mixed]').click();
    await expect(done).resolves.toBe(true);
    expect(openNotebookEntries()[0].caderno.tipo).toBe('misto');
  });

  test('cancelar o "Tornar Misto" no Caderno aberto: nada muda', async () => {
    openCreatedNotebook(notebook('Notas', 'anotacoes'));
    open(content('livre'));
    confirm();
    await vi.waitFor(() => expect(dialogs()).toHaveLength(2));
    dialog().querySelector('[data-close]').click();
    await vi.waitFor(() => expect(dialogs()).toHaveLength(1));
    expect(openNotebookEntries()[0].caderno.sessoes).toHaveLength(1);
  });

  test('"Abrir outro caderno…": abre o arquivo ali mesmo e o escolhe', async () => {
    openCreatedNotebook(notebook('A', 'misto'));
    open();
    const input = dialog().querySelector('[data-notebook-file]');
    const click = vi.spyOn(input, 'click');
    dialog().querySelector('[data-open-notebook]').click();
    expect(click).toHaveBeenCalled();
    chooseFiles(input, [jsonFile(notebook('Outro', 'diario'), 'outro.json')]);
    await vi.waitFor(() => expect(choices()).toHaveLength(3));
    expect(dialog().querySelector('input[value="1"]').checked).toBe(true);
    expect(openNotebookEntries()[1].caderno.titulo).toBe('Outro');
  });

  test('"Abrir outro caderno…" com um arquivo que não é Caderno: o aviso', async () => {
    open();
    const input = dialog().querySelector('[data-notebook-file]');
    chooseFiles(input, [new File(['Olá.'], 'nota.txt', { type: 'text/plain' })]);
    await vi.waitFor(() =>
      expect(dialog().querySelector('[data-add-status]').textContent).toBe(
        ADD_CONTENT_TEXTS.naoCaderno
      )
    );
    vi.spyOn(console, 'error').mockImplementation(() => {});
    chooseFiles(input, []);
    expect(openNotebookEntries()).toEqual([]);
  });

  const positionField = () => dialog().querySelector('[data-content-position]');
  const reopen = async (a) => {
    const previous = dialog().querySelector('.content-add__choices');
    chooseFiles(dialog().querySelector('[data-notebook-file]'), [jsonFile(a, 'a.json')]);
    await vi.waitFor(() => expect(previous.isConnected).toBe(false));
  };

  test('reabrir A entre homônimos mantém o ID e a posição', async () => {
    const a = notebook('Notas', 'misto');
    const b = notebook('Notas', 'misto');
    openCreatedNotebook(a);
    openCreatedNotebook(b);
    const original = structuredClone(b);
    const done = open();
    positionField().value = '0';
    await reopen(a);
    expect(openNotebookEntries().map((e) => e.id)).toEqual([b.id, a.id]);
    confirm();
    await expect(done).resolves.toBe(true);
    const byId = (id) => openNotebookEntries().find((e) => e.id === id).caderno;
    expect(byId(b.id)).toEqual(original);
    expect(byId(a.id).sessoes.map((l) => l.tipo)).toEqual(['diario', 'anotacao']);
  });

  test('reabrir preserva título, criador e opções até cancelar', async () => {
    const a = notebook('A', 'misto');
    openCreatedNotebook(a);
    const done = open();
    dialog().querySelector('input[value="novo"]').click();
    dialog().querySelector('#notebookTitle').value = 'Ideias';
    dialog().querySelector('#notebookCreator').value = 'Ana';
    select(dialog(), '#notebookReviewMode', 'intervalo');
    dialog().querySelector('#notebookReviewDays').value = '23';
    await reopen(a);
    expect(dialog().querySelector('#notebookTitle').value).toBe('Ideias');
    expect(dialog().querySelector('#notebookCreator').value).toBe('Ana');
    expect(dialog().querySelector('#notebookReviewDays').value).toBe('23');
    dialog().querySelector('[data-close]').click();
    await expect(done).resolves.toBe(false);
    expect(openNotebookEntries().map((e) => e.caderno)).toEqual([a]);
  });

  test('destino removido não transfere o conteúdo ao substituto', async () => {
    openCreatedNotebook(notebook('A', 'misto'));
    open();
    clearNotebooks();
    const b = notebook('B', 'misto');
    openCreatedNotebook(b);
    confirm();
    await vi.waitFor(() =>
      expect(dialog().querySelector('[data-add-status]').textContent).toBe('Escolha o Caderno')
    );
    expect(openNotebookEntries()[0].caderno.sessoes).toHaveLength(1);
    expect(dialog().querySelector('input:checked')).toBeNull();
  });

  test('posição inválida exige nova escolha', async () => {
    const a = notebook('A', 'misto');
    openCreatedNotebook({ ...a, sessoes: [...a.sessoes, { ...a.sessoes[0], id: 'outra' }] });
    const done = open();
    positionField().value = '1';
    clearNotebooks();
    openCreatedNotebook(a);
    confirm();
    await vi.waitFor(() => expect(positionField().value).toBe(''));
    expect(openNotebookEntries()[0].caderno.sessoes).toHaveLength(1);
    positionField().value = '0';
    confirm();
    await expect(done).resolves.toBe(true);
  });

  test('cancelar durante a leitura de um EPUB descarta o resultado tardio', async () => {
    const [material] = await readFile(jsonFile(notebook('A', 'misto'), 'a.json'));
    let finish;
    const reading = new Promise((resolve) => {
      finish = resolve;
    });
    readEpubFile.mockReturnValueOnce(reading);
    const done = open();
    chooseFiles(dialog().querySelector('[data-notebook-file]'), [
      new File(['epub'], 'a.epub', { type: 'application/epub+zip' }),
    ]);
    expect(dialog().querySelector('[data-confirm-add]').disabled).toBe(true);
    dialog().querySelector('[data-close]').click();
    await expect(done).resolves.toBe(false);
    finish([material]);
    await reading;
    expect(openNotebookEntries()).toEqual([]);
  });

  test('abrir outro arquivo e voltar ao novo recupera o rascunho', async () => {
    open();
    dialog().querySelector('#notebookTitle').value = 'Ideias';
    await reopen(notebook('A', 'misto'));
    expect(positionField().value).toBe('fim');
    dialog().querySelector('input[value="novo"]').click();
    expect(dialog().querySelector('#notebookTitle').value).toBe('Ideias');
  });

  test('remover o destino durante Tornar Misto exige outra escolha', async () => {
    openCreatedNotebook(notebook('Notas', 'anotacoes'));
    open(content('livre'));
    confirm();
    await vi.waitFor(() => expect(dialogs()).toHaveLength(2));
    clearNotebooks();
    dialog().querySelector('[data-turn-mixed]').click();
    await vi.waitFor(() =>
      expect(dialog().querySelector('[data-add-status]').textContent).toBe('Escolha o Caderno')
    );
    expect(openNotebookEntries()).toEqual([]);
    confirm();
    expect(positionField()).toBeNull();
  });

  test('o mesmo Caderno aberto de novo não muda a escolha', async () => {
    const same = notebook('A', 'misto');
    openCreatedNotebook(same);
    open();
    chooseFiles(dialog().querySelector('[data-notebook-file]'), [jsonFile(same, 'a.json')]);
    // A leitura do arquivo termina antes do próximo ciclo de tarefas.
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(openNotebookEntries()).toHaveLength(1);
    expect(dialog().querySelector('input[value="0"]').checked).toBe(true);
  });

  test('dois Cadernos abertos: só o escolhido recebe o conteúdo', async () => {
    openCreatedNotebook(notebook('A', 'misto'));
    openCreatedNotebook(notebook('B', 'misto'));
    const done = open();
    const second = dialog().querySelector('input[value="1"]');
    second.checked = true;
    second.dispatchEvent(new Event('change', { bubbles: true }));
    confirm();
    await expect(done).resolves.toBe(true);
    const [a, b] = openNotebookEntries();
    expect(a.caderno.sessoes).toHaveLength(1);
    expect(b.caderno.sessoes).toHaveLength(2);
  });

  test('sem idioma da interface salvo, "Onde entra" sai em português; a data é a de agora', async () => {
    openCreatedNotebook(notebook('A', 'misto'));
    settings.set('idiomaInterface', '');
    const done = openAddContent(content());
    const options = [...dialog().querySelectorAll('[data-content-position] option')].map(text);
    expect(options[0]).toBe('No fim do Caderno');
    confirm();
    await expect(done).resolves.toBe(true);
    expect(openNotebookEntries()[0].caderno.sessoes).toHaveLength(2);
  });

  test('"Abrir outro caderno…" com o EPUB leve: fica aguardando o JSON, sem escolha nova', async () => {
    const light = notebook('Leve', 'diario');
    const [material] = await readFile(jsonFile(light, 'leve.json'));
    readEpubFile.mockResolvedValueOnce([
      { ...material, arquivo: NOTEBOOK_FILES.LIGHT, caderno: undefined },
    ]);
    open();
    const epub = new File(['epub'], 'leve.epub', { type: 'application/epub+zip' });
    chooseFiles(dialog().querySelector('[data-notebook-file]'), [epub]);
    await vi.waitFor(() =>
      expect(toast.aviso).toHaveBeenCalledWith(NOTEBOOK_MESSAGES.dependsOnJson)
    );
    expect(readEpubFile).toHaveBeenCalledWith(epub);
    expect(openNotebookEntries()).toEqual([]);
    expect(dialog().querySelector('input[value="novo"]').checked).toBe(true);
  });

  test('cancelar: nada muda', async () => {
    const done = open();
    dialog().querySelector('[data-close]').click();
    await expect(done).resolves.toBe(false);
  });

  test.each(Object.keys(UI_LANGUAGES).filter((l) => l !== 'pt-BR'))(
    'textos do diálogo em %s',
    async (language) => {
      const { default: catalog } = await import(`../js/i18n/${language}.js`);
      for (const value of Object.values(ADD_CONTENT_TEXTS)) {
        expect(Object.hasOwn(catalog, value), `${language}: ${value}`).toBe(true);
      }
    }
  );
});
describe.each(['pdf', 'epub'])('integridade do avulso %s', (format) => {
  function start() {
    const pending = Promise.withResolvers();
    const save = vi.fn().mockReturnValueOnce(pending.promise).mockResolvedValue('novo');
    mount('diario', { save, confirmLeave: () => false });
    fill('[data-content-text]', 'A');
    const done = screen.save(format);
    return { pending, save, done };
  }
  test('F01 salva A e protege as duas edições posteriores', async () => {
    const { pending, save, done } = start();
    fill('[data-content-text]', 'B');
    fill('[data-content-text]', 'BB');
    pending.resolve('arquivo');
    await done;
    const { id, criadoEm, texto } = save.mock.calls[0][1];
    expect(texto).toBe('A');
    expect(screen.canLeave()).toBe(false);
    expect(toast.info).toHaveBeenCalledTimes(1);
    await screen.save('json');
    expect(save.mock.calls[1][1]).toMatchObject({ id, criadoEm, texto: 'BB' });
    expect(screen.dirty()).toBe(false);
  });
  test.each([true, false])('saída durante a geração com erro %s', async (fail) => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { pending, done } = start();
    select(root, '[data-content-language]', 'en-US');
    expect(toast.info).toHaveBeenCalledTimes(1);
    screen.unmount();
    if (fail) pending.reject(new Error('falha'));
    else pending.resolve('arquivo');
    await done;
    expect(toast.erro).not.toHaveBeenCalled();
    expect(toast.sucesso).not.toHaveBeenCalled();
    expect(screen.dirty()).toBe(true);
  });
  test('F02 impede cliques e chamadas concorrentes até a conclusão', async () => {
    const { pending, save, done } = start();
    for (const button of root.querySelectorAll('[data-content-save]')) {
      button.click();
      button.click();
    }
    void screen.save(format);
    expect(save).toHaveBeenCalledTimes(1);
    expect($('[data-content-save]:enabled')).toBeNull();
    expect(screen.canLeave()).toBe(false);
    pending.resolve('arquivo');
    await done;
    expect($('[data-content-save]:disabled')).toBeNull();
  });
  test('F01 e F02 liberam nova tentativa após erro sem perder alterações', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { pending, done, save } = start();
    fill('[data-content-text]', 'B');
    fill('[data-content-text]', 'BB');
    pending.reject(new Error('falha'));
    await done;
    expect(screen.dirty()).toBe(true);
    expect(toast.info).toHaveBeenCalledTimes(1);
    expect($('[data-content-save]:disabled')).toBeNull();
    const retry = screen.save(format);
    fill('[data-content-text]', 'C');
    await retry;
    expect(save).toHaveBeenCalledTimes(2);
    expect(toast.info).toHaveBeenCalledTimes(2);
    expect(screen.dirty()).toBe(true);
  });
  test.each([true, false])('F03 protege etiqueta com confirmação %s', async (confirmed) => {
    const save = vi.fn().mockResolvedValue('arquivo');
    screen = new ContentEditorScreen(
      'diario',
      { destino: 'caderno' },
      { save, confirmLeave: () => false }
    );
    mountScreen(screen, root);
    fill('[data-new-tag]', 'viagem');
    if (confirmed) $('[data-add-tag]').click();
    expect(screen.canLeave()).toBe(false);
    fill('[data-content-text]', 'A');
    await screen.save(format);
    expect(save.mock.calls[0][1]).not.toHaveProperty('etiquetas');
    expect(screen.canLeave()).toBe(false);
    if (confirmed) $('[data-remove-tag]').click();
    else fill('[data-new-tag]', '');
    expect(screen.dirty()).toBe(false);
  });
});

describe('conteúdo aberto com o trecho de um arquivo (Prompt 5, parte 2)', () => {
  test('entra preenchido, e sair sem salvar pergunta', () => {
    const confirmLeave = vi.fn(() => false);
    const trecho = {
      titulo: 'Livro — Um',
      texto: 'Era uma vez.',
      idioma: 'pt-BR',
      campos: { autor: 'Ana', capitulo: 'Um' },
    };
    screen = new ContentEditorScreen('trecho', { trecho }, { hoje: () => TODAY, confirmLeave });
    mountScreen(screen, root);
    expect($('[data-content-title]').value).toBe('Livro — Um');
    expect($('[data-content-text]').value).toBe('Era uma vez.');
    expect($('[data-content-field="autor"]').value).toBe('Ana');
    expect($('[data-content-field="livro"]').value).toBe('');
    expect(screen.canLeave()).toBe(false);
    expect(confirmLeave).toHaveBeenCalledOnce();
  });

  test('sem o idioma do arquivo, vale o de estudo', () => {
    settings.set('idiomaOrigem', 'fr-FR');
    const trecho = { titulo: 'x', texto: 'y', idioma: '' };
    screen = new ContentEditorScreen('letra', { trecho }, { hoje: () => TODAY });
    mountScreen(screen, root);
    expect($('[data-content-language]').value).toBe('fr-FR');
  });

  test('num texto muito grande, a prévia espera a pausa na digitação; num comum, não', () => {
    vi.useFakeTimers();
    try {
      mount('anotacao');
      const body = () => $('.content-book__body').textContent;
      fill('[data-content-text]', 'curto');
      expect(body()).toBe('curto');
      const long = 'a'.repeat(100_001);
      fill('[data-content-text]', long);
      vi.advanceTimersByTime(200);
      fill('[data-content-text]', `${long}b`);
      vi.advanceTimersByTime(200);
      expect(body()).toBe('curto');
      vi.advanceTimersByTime(100);
      expect(body()).toBe(`${long}b`);
      fill('[data-content-text]', long);
      screen.unmount();
      expect(vi.getTimerCount()).toBe(0);
    } finally {
      vi.useRealTimers();
    }
  });
});
