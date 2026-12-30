import {
  buildNotebook,
  notebookFile,
  download,
  epubPackage,
  open,
  expect,
  test,
  checkAccessibility,
  uploadFile,
  readNotebook,
} from './support.js';

/**
 * Editor geral do conteúdo (Prompt 3, 1/2): o cartão Diário da tela inicial abre o editor com
 * a data de hoje e a prévia do livro; "Adicionar ao caderno" cria o Caderno novo ou acrescenta
 * a um aberto, na posição escolhida; sair com algo escrito pergunta antes. Nada fica guardado
 * no navegador.
 */

/** Data de hoje no fuso do navegador, em AAAA-MM-DD (como o app preenche o Diário). */
const browserToday = (page) =>
  page.evaluate(() => {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  });

/** Baixa o JSON do Caderno do card: sem isso, sair da tela Revisar pede confirmação. */
const saveNotebook = (page, card) =>
  download(page, () => card.getByRole('button', { name: 'Salvar meu Caderno' }).click());

test('Diário pelo cartão: a data de hoje, a prévia, o Caderno novo e o JSON baixado', async ({
  page,
}) => {
  await open(page);
  await page.locator('[data-content-card="diario"]').click();
  await expect(page).toHaveURL(/#\/conteudo\/diario$/);
  await expect(page).toHaveTitle('Novo conteúdo · Aprendendo Palavras');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Novo conteúdo · Diário');
  const today = await browserToday(page);
  await expect(page.getByLabel('Data')).toHaveValue(today);
  await checkAccessibility(page, 'Editor geral (Diário)');

  await page.getByLabel('Título').fill('Um dia de chuva');
  await page.getByLabel('Texto', { exact: true }).fill('Hoje choveu.\nFiquei lendo.');
  const book = page.locator('[data-content-preview]');
  await expect(book).toContainText('Título: Um dia de chuva');
  await expect(book).toContainText(`Data: ${today}`);

  await page.getByRole('button', { name: 'Adicionar ao caderno' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('Nenhum Caderno aberto.');
  await expect(dialog.locator('#notebookType')).toHaveValue('diario');
  await checkAccessibility(page, 'Adicionar ao caderno (Caderno novo)');
  await dialog.locator('#notebookTitle').fill('Meu diário');
  await dialog.getByRole('button', { name: 'Adicionar', exact: true }).click();

  const card = page.locator('li.material--notebook').filter({ hasText: 'Meu diário' });
  await expect(card).toContainText('1 conteúdo');
  // Incorporado na visita, ainda sem arquivo (Estabilização 11).
  const status = card.locator('[data-notebook-download] [role="status"]');
  await expect(status).toContainText('As mudanças estão só neste Caderno aberto.');
  await checkAccessibility(page, 'Cadernos abertos (mudanças só na visita)');
  const saved = await saveNotebook(page, card);
  await expect(status).toContainText(`Caderno gerado: ${saved.nome}.`);
  const notebook = await readNotebook(saved);
  expect(notebook.tipo).toBe('diario');
  expect(notebook.sessoes[0]).toMatchObject({
    titulo: 'Um dia de chuva',
    tipo: 'diario',
    campos: { data: today },
  });
  expect(notebook.sessoes[0].conteudo.texto).toBe('Hoje choveu.\nFiquei lendo.');

  // O conteúdo não fica guardado no navegador: só no arquivo baixado.
  const stored = await page.evaluate(() =>
    [localStorage, sessionStorage].flatMap((storage) =>
      Object.keys(storage).map((key) => `${key}=${storage.getItem(key)}`)
    )
  );
  expect(stored.filter((entry) => /chuva|Meu diário/.test(entry))).toEqual([]);
});

test('Conteúdo livre num Caderno aberto: "Onde entra" e "Tornar Misto"', async ({ page }) => {
  await open(page);
  await page.locator('[data-content-card="documentacao"]').click();
  await page.getByLabel('Título').fill('Primeira página');
  await page.getByLabel('Texto', { exact: true }).fill('Como instalar.');
  await page.getByRole('button', { name: 'Adicionar ao caderno' }).click();
  let dialog = page.getByRole('dialog');
  await dialog.locator('#notebookTitle').fill('Manual');
  await dialog.getByRole('button', { name: 'Adicionar', exact: true }).click();
  const card = page.locator('li.material--notebook').filter({ hasText: 'Manual' });
  await expect(card).toContainText('1 conteúdo');
  const manual = await saveNotebook(page, card);

  await page.goto('./#/');
  await page.locator('[data-content-card="livre"]').click();
  await page.getByLabel('Texto', { exact: true }).fill('Uma ideia solta.');
  await page.getByRole('button', { name: 'Adicionar ao caderno' }).click();
  dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('radio', { name: 'Manual' })).toBeChecked();
  await dialog.getByLabel('Onde entra').selectOption({ label: 'No início do Caderno' });
  const previous = await dialog.locator('.content-add__choices').elementHandle();
  await dialog.locator('[data-notebook-file]').setInputFiles({
    name: 'manual.shn',
    mimeType: '',
    buffer: manual.bytes,
  });
  await previous.waitForElementState('hidden');
  await expect(dialog.getByLabel('Onde entra')).toHaveValue('0');
  await checkAccessibility(page, 'Adicionar ao caderno (Caderno aberto)');
  await dialog.getByRole('button', { name: 'Adicionar', exact: true }).click();
  // A Documentação não aceita o Conteúdo livre (D4): "Tornar Misto".
  await page.getByRole('button', { name: 'Tornar Misto' }).click();
  await expect(card).toContainText('2 conteúdos');
  const saved = await saveNotebook(page, card);
  const notebook = await readNotebook(saved);
  expect(notebook.tipo).toBe('misto');
  expect(notebook.sessoes.map((lesson) => lesson.tipo)).toEqual(['livre', 'documentacao']);
});

test('sair com algo escrito pergunta antes; "Continuar editando" fica no editor', async ({
  page,
}) => {
  await open(page);
  await page.locator('[data-content-card="livre"]').click();
  await page.getByLabel('Texto', { exact: true }).fill('Rascunho');
  await page.getByRole('link', { name: 'Início' }).first().click();
  const leave = page.getByRole('dialog');
  await expect(leave).toContainText('Sair sem salvar?');
  await leave.getByRole('button', { name: 'Continuar editando' }).click();
  await expect(page).toHaveURL(/#\/conteudo\/livre$/);
  await expect(page.getByLabel('Texto', { exact: true })).toHaveValue('Rascunho');
  await page.getByRole('link', { name: 'Início' }).first().click();
  await page.getByRole('dialog').getByRole('button', { name: 'Sair sem salvar' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('O que você quer fazer hoje?');
});

test('no celular, as abas "Editar" e "Ver no livro"', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await open(page, 'conteudo/letra');
  await page.getByLabel('Artista').fill('Manu Chao');
  await page.getByLabel('Texto', { exact: true }).fill('Me llaman calle');
  const book = page.locator('.content-book');
  await expect(book).toBeHidden();
  await page.getByRole('button', { name: 'Ver no livro' }).click();
  await expect(book).toBeVisible();
  await expect(book).toContainText('Artista: Manu Chao');
  await expect(page.locator('[data-content-form]')).toBeHidden();
  await checkAccessibility(page, 'Editor geral no celular (Ver no livro)');
  await page.getByRole('button', { name: 'Editar', exact: true }).click();
  await expect(page.locator('[data-content-form]')).toBeVisible();
});

test('Diário salvo avulso, reaberto em "Abrir conteúdo salvo" e adicionado a um Caderno novo', async ({
  page,
}) => {
  await open(page);
  await page.locator('[data-content-card="diario"]').click();
  const today = await browserToday(page);
  // A linha de estado (Estabilização 11): sem alterações, depois pendente.
  const status = page.locator('.content-bar__status [role="status"]');
  await expect(status).toHaveText(/Sem alterações para salvar\./);
  await page.getByLabel('Título').fill('Dia de praia');
  await page.getByLabel('Texto', { exact: true }).fill('Fui à praia.');
  await expect(status).toContainText('Alterações ainda não guardadas.');
  await expect(status).toHaveAttribute('data-save-state', 'pending');

  await page.getByRole('button', { name: 'Salvar avulso' }).click();
  await checkAccessibility(page, 'Editor geral (Salvar avulso)');
  const json = await download(page, () => page.getByRole('button', { name: 'JSON' }).click());
  // Arquivo gerado, sem afirmar que o aparelho gravou.
  await expect(status).toContainText(`Arquivo gerado: ${json.nome}.`);
  await expect(status).toContainText('Confira se o download terminou.');
  await checkAccessibility(page, 'Editor geral (arquivo gerado)');
  expect(json.nome).toMatch(/^conteudo_dia-de-praia_\d{4}-\d{2}-\d{2}_\d{2}h\d{2}\.json$/);
  const pkg = JSON.parse(json.bytes.toString());
  expect(pkg).toMatchObject({
    tipo: 'texto',
    titulo: 'Dia de praia',
    texto: 'Fui à praia.',
    tipoConteudo: 'diario',
    campos: { data: today },
  });
  const epub = await download(page, () => page.getByRole('button', { name: 'EPUB' }).click());
  expect(epub.nome).toMatch(/^conteudo_dia-de-praia_.+\.epub$/);
  expect(epubPackage(epub.bytes)).toEqual(pkg);

  // Salvo, sair não pergunta.
  await page.getByRole('link', { name: 'Início' }).first().click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('O que você quer fazer hoje?');

  await expect(page.getByRole('button', { name: /Abrir conteúdo salvo/ })).toBeVisible();
  await uploadFile(page, '#savedContentFile', epub);
  await expect(page).toHaveURL(/#\/conteudo\/diario$/);
  await expect(page).toHaveTitle('Conteúdo salvo · Aprendendo Palavras');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Conteúdo salvo · Diário');
  await expect(page.getByLabel('Título')).toHaveValue('Dia de praia');
  await expect(page.getByLabel('Data')).toHaveValue(today);
  await checkAccessibility(page, 'Editor geral (conteúdo salvo)');

  await page.getByRole('button', { name: 'Adicionar ao caderno' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.locator('#notebookTitle').fill('Diário de viagem');
  await dialog.getByRole('button', { name: 'Adicionar', exact: true }).click();
  const card = page.locator('li.material--notebook').filter({ hasText: 'Diário de viagem' });
  await expect(card).toContainText('1 conteúdo');
  const notebook = await readNotebook(await saveNotebook(page, card));
  expect(notebook.sessoes[0]).toMatchObject({
    titulo: 'Dia de praia',
    tipo: 'diario',
    campos: { data: today },
  });

  // Um Marcador escolhido em "Abrir conteúdo salvo" é recusado com o caminho certo.
  await page.goto('./#/');
  await uploadFile(page, '#savedContentFile', {
    nome: 'marcador_x.json',
    bytes: Buffer.from(JSON.stringify({ formato: 'progresso' })),
  });
  await expect(page.getByText('Este arquivo é um Marcador: use Abrir marcador.')).toBeVisible();
});

test('Diário salvo avulso em .shn e reaberto em "Abrir conteúdo salvo", também em 320 px', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await open(page, 'conteudo/diario');
  await page.getByLabel('Título').fill('Dia de praia');
  await page.getByLabel('Texto', { exact: true }).fill('Fui à praia.');
  await page.getByRole('button', { name: 'Salvar avulso' }).click();
  const formats = page.getByRole('group', { name: 'Formato do arquivo' });
  await expect(formats.getByRole('button')).toHaveText(['.shn', 'JSON', 'PDF', 'EPUB']);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await checkAccessibility(page, 'Salvar avulso com o .shn em 320 px');
  const shn = await download(page, () => formats.getByRole('button', { name: '.shn' }).click());
  expect(shn.nome).toMatch(/^conteudo_dia-de-praia_.+\.shn$/);

  await page.goto('./#/');
  await uploadFile(page, '#savedContentFile', shn);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Conteúdo salvo · Diário');
  await expect(page.getByLabel('Título')).toHaveValue('Dia de praia');
  await expect(page.getByLabel('Texto', { exact: true })).toHaveValue(/Fui à praia\./);
});

test('editar um Diário do Caderno no editor geral e o "Novo conteúdo" pela escolha do tipo', async ({
  page,
}) => {
  await open(page);
  await page.locator('[data-content-card="diario"]').click();
  await page.getByLabel('Título').fill('Primeiro dia');
  await page.getByLabel('Texto', { exact: true }).fill('Comecei o curso.');
  await page.getByRole('button', { name: 'Adicionar ao caderno' }).click();
  let dialog = page.getByRole('dialog');
  await dialog.locator('#notebookTitle').fill('Meu diário');
  await dialog.getByRole('button', { name: 'Adicionar', exact: true }).click();
  const card = page.locator('li.material--notebook').filter({ hasText: 'Meu diário' });
  await expect(card).toContainText('1 conteúdo');

  // Fora de Idiomas, o "Editar" de cada conteúdo abre o editor geral (Decisão 83a).
  await card.locator('[data-notebook-lessons] summary').click();
  await card.getByRole('button', { name: 'Editar · Conteúdo 1' }).click();
  await expect(page).toHaveURL(/#\/conteudo\/diario$/);
  await expect(page).toHaveTitle('Editar conteúdo · Aprendendo Palavras');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Editar conteúdo · Conteúdo 1 · Meu diário'
  );
  await page.selectOption('#uiLanguage', 'en-US');
  await expect(page).toHaveTitle('Edit entry · Aprendendo Palavras');
  await page.selectOption('#uiLanguage', 'pt-BR');
  await expect(page.getByLabel('Título')).toHaveValue('Primeiro dia');
  await checkAccessibility(page, 'Editor geral (editar conteúdo do Caderno)');
  await page.getByLabel('Texto', { exact: true }).fill('Comecei o curso de cerâmica.');
  await page.getByLabel('Nova etiqueta').fill('cerâmica');
  await page.getByRole('button', { name: 'Acrescentar etiqueta' }).click();
  await page.getByRole('button', { name: 'Salvar no Caderno' }).click();

  // A volta ao card, com a lista aberta e o foco no conteúdo editado (D1).
  await expect(page).toHaveURL(/#\/revisar\?area=cadernos$/);
  await expect(card.locator('[data-edited-badge]')).toBeVisible();
  await expect(card.locator('[data-lesson]').first()).toBeFocused();
  await expect(card.locator('[data-lesson-tag]')).toHaveText('#cerâmica');

  // "Novo conteúdo": primeiro o tipo; o Diário vai ao editor, com este Caderno já escolhido.
  await card.getByRole('button', { name: 'Novo conteúdo · Meu diário' }).click();
  dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('Que tipo de conteúdo?');
  await expect(dialog.getByRole('radio', { name: /Diário/ })).toBeChecked();
  await checkAccessibility(page, 'Novo conteúdo (escolha do tipo)');
  await dialog.getByRole('button', { name: 'Continuar' }).click();
  await expect(page).toHaveTitle('Novo conteúdo · Aprendendo Palavras');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Novo conteúdo · Diário');
  await page.getByLabel('Texto', { exact: true }).fill('Segundo dia.');
  await page.getByRole('button', { name: 'Adicionar ao caderno' }).click();
  dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('radio', { name: 'Meu diário' })).toBeChecked();
  await dialog.getByRole('button', { name: 'Adicionar', exact: true }).click();
  await expect(card).toContainText('2 conteúdos');

  const notebook = await readNotebook(await saveNotebook(page, card));
  expect(notebook.sessoes.map((s) => s.conteudo.texto)).toEqual([
    'Comecei o curso de cerâmica.',
    'Segundo dia.',
  ]);
  expect(notebook.sessoes[0].etiquetas).toEqual(['cerâmica']);
});

test('Nota do conteúdo: a barra, a prévia, o arquivo avulso, o Caderno e a volta ao campo', async ({
  page,
}) => {
  await open(page);
  await page.locator('[data-content-card="diario"]').click();
  await page.getByLabel('Título', { exact: true }).fill('Primeiro dia');
  await page.getByLabel('Texto', { exact: true }).fill('Comecei o curso.');
  const note = page.getByLabel('Nota (opcional)');
  const book = page.locator('.content-book');
  await expect(book.getByRole('heading', { name: 'Nota' })).toHaveCount(0);
  await note.fill('Levar avental');
  await note.selectText();
  await page.getByRole('button', { name: 'Negrito' }).click();
  await expect(note).toHaveValue('**Levar avental**');
  await expect(note).toBeFocused();
  await note.press('End');
  await note.pressSequentially('\n\n- [x] barro');
  const markdown = '**Levar avental**\n\n- [x] barro';
  await expect(note).toHaveValue(markdown);

  // Em 320 px, a barra quebra em linhas e nada passa da tela; a prévia fica na outra aba.
  const size = page.viewportSize();
  await page.setViewportSize({ width: 320, height: 700 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await checkAccessibility(page, 'Editor geral em 320 px (Nota)');
  await page.getByRole('button', { name: 'Ver no livro' }).click();
  await expect(book.getByRole('heading', { name: 'Nota' })).toBeVisible();
  await expect(book.locator('strong', { hasText: 'Levar avental' })).toBeVisible();
  await expect(book.getByRole('listitem')).toHaveText('[x] barro');
  await page.click('#btnTheme');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await checkAccessibility(page, 'Prévia com a Nota no tema escuro');
  await page.click('#btnTheme');
  await page.getByRole('button', { name: 'Editar', exact: true }).click();
  await page.setViewportSize(size);

  // Avulso: a Nota vai no arquivo e volta ao campo.
  await page.getByRole('button', { name: 'Salvar avulso' }).click();
  const pdf = await download(page, () => page.getByRole('button', { name: 'PDF' }).click());
  await page.getByRole('link', { name: 'Início' }).first().click();
  await uploadFile(page, '#savedContentFile', pdf);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Conteúdo salvo · Diário');
  await expect(note).toHaveValue(markdown);

  await page.getByRole('button', { name: 'Adicionar ao caderno' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.locator('#notebookTitle').fill('Meu diário');
  await dialog.getByRole('button', { name: 'Adicionar', exact: true }).click();
  const card = page.locator('li.material--notebook').filter({ hasText: 'Meu diário' });
  await expect(card).toContainText('1 conteúdo');
  const notebook = await readNotebook(await saveNotebook(page, card));
  expect(notebook.sessoes[0].notaConteudo).toBe(markdown);
  expect(notebook.sessoes[0].conteudo).not.toHaveProperty('notaConteudo');
});

/**
 * O aviso de erro sem texto (Prompt 3a): não ocupa espaço nem mostra fundo, mas continua na
 * árvore de acessibilidade como `alert` (`getByRole` ignora o que está com `display: none`),
 * para o leitor de tela anunciar a mensagem quando ela chegar.
 */
async function expectEmptyNotice(area, selector) {
  const notice = area.locator(selector);
  await expect(notice).toHaveText('');
  await expect(area.getByRole('alert').and(notice)).toHaveCount(1);
  const space = await notice.evaluate((element) => {
    const height = () => element.parentElement.getBoundingClientRect().height;
    const withNotice = height();
    element.style.display = 'none';
    const without = height();
    element.style.display = '';
    return { notice: element.getBoundingClientRect().height, extra: withNotice - without };
  });
  expect(space.notice, `altura do aviso vazio em ${selector}`).toBe(0);
  // O WebKit da CI às vezes devolve 0,00003 px na subtração: é arredondamento, não espaço.
  expect(Math.abs(space.extra), `espaço do aviso vazio em ${selector}`).toBeLessThan(0.01);
}

/** O aviso com a mensagem: visível e exposto como `alert`. */
async function expectNotice(area, selector, message) {
  const notice = area.getByRole('alert').and(area.locator(selector));
  await expect(notice).toBeVisible();
  await expect(notice).toHaveText(message);
}

/** Abre um Caderno Diário com um conteúdo e devolve o card. */
async function openDiary(page) {
  const file = await notebookFile(
    buildNotebook({ titulo: 'Meu diário', tipo: 'diario' }, [
      { tipo: 'diario', idioma: 'pt-BR', texto: 'Primeiro dia.' },
    ])
  );
  await open(page, 'revisar');
  await uploadFile(page, '#filesInput', file);
  const card = page.locator('li.material--notebook').filter({ hasText: 'Meu diário' });
  await expect(card).toContainText('1 conteúdo');
  return card;
}

// Os avisos: sem texto não aparecem; com erro, sim; corrigido, somem de novo.
test('avisos de erro: o conteúdo vazio no editor geral', async ({ page }) => {
  await open(page, 'conteudo/diario');
  const editor = page.locator('.content-editor__form');
  const add = page.getByRole('button', { name: 'Adicionar ao caderno' });
  const dialog = page.getByRole('dialog');

  // Editor geral: o conteúdo vazio é recusado.
  await expectEmptyNotice(editor, '[data-content-status]');
  await add.click();
  await expectNotice(editor, '[data-content-status]', /\S/);
  await checkAccessibility(page, 'Editor geral (aviso de erro)');
  await page.getByLabel('Texto', { exact: true }).fill('Primeiro dia.');
  await add.click();
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Cancelar' }).click();
  await expect(dialog).toHaveCount(0);
  await expectEmptyNotice(editor, '[data-content-status]');
});

test('avisos de erro: a etiqueta repetida', async ({ page }) => {
  const card = await openDiary(page);
  // Etiquetas: a repetida é recusada; outra entra e o aviso some.
  await card.locator('[data-notebook-lessons] summary').click();
  await card.getByRole('button', { name: 'Editar · Conteúdo 1' }).click();
  const tags = page.locator('[data-content-tags]');
  const newTag = tags.getByLabel('Nova etiqueta');
  await expectEmptyNotice(tags, '[data-tags-status]');
  await newTag.fill('curso');
  await newTag.press('Enter');
  await expect(tags.locator('.lesson-tags__tag')).toHaveCount(1);
  await newTag.fill('curso');
  await newTag.press('Enter');
  await expectNotice(tags, '[data-tags-status]', 'Este conteúdo já tem essa etiqueta.');
  await checkAccessibility(page, 'Editor geral (etiqueta recusada)');
  await newTag.fill('barro');
  await newTag.press('Enter');
  await expect(tags.locator('.lesson-tags__tag')).toHaveCount(2);
  await expectEmptyNotice(tags, '[data-tags-status]');
  await page.getByRole('button', { name: 'Salvar no Caderno' }).click();
  await expect(card.locator('[data-edited-badge]')).toBeVisible();
});

test('avisos de erro: o intervalo de revisão em "Adicionar ao caderno"', async ({ page }) => {
  await openDiary(page);
  const add = page.getByRole('button', { name: 'Adicionar ao caderno' });
  const dialog = page.getByRole('dialog');
  // "Adicionar ao caderno": o intervalo de revisão inválido é recusado; outra escolha limpa.
  await page.goto('./#/conteudo/diario');
  await page.getByLabel('Texto', { exact: true }).fill('Segundo dia.');
  await add.click();
  await expectEmptyNotice(dialog, '[data-add-status]');
  await dialog.locator('input[name="contentNotebook"][value="novo"]').check();
  await dialog.locator('#notebookReviewMode').selectOption('intervalo');
  await dialog.locator('#notebookReviewDays').fill('0');
  await dialog.getByRole('button', { name: 'Adicionar', exact: true }).click();
  await expectNotice(dialog, '[data-add-status]', /\S/);
  await checkAccessibility(page, 'Adicionar ao caderno (aviso de erro)');
  await dialog.getByRole('radio', { name: 'Meu diário' }).check();
  await expectEmptyNotice(dialog, '[data-add-status]');
});
