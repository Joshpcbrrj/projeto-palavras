import { CDN } from '../js/config.js';
import { download, open, expect, test, checkAccessibility } from './support.js';

/**
 * Tela inicial organizada pelo Caderno (E13, Decisão 74, com o layout do Prompt 3): as ações do
 * Caderno, "Criar conteúdo" (os cartões, o menu do Ler e "Mais tipos"), "Continuar", a
 * subpágina Idiomas e a página "Apoie o projeto".
 */

/** Clica num botão que abre o seletor de arquivo e escolhe o arquivo (conteúdo, não caminho). */
async function chooseFile(page, trigger, { name, mimeType, text }) {
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), trigger.click()]);
  await chooser.setFiles({ name, mimeType, buffer: Buffer.from(text) });
}

/** Baixa o JSON do Caderno: sem isso, sair da tela Revisar pede confirmação (Prompt 22). */
const saveNotebook = (page, card) =>
  download(page, () => card.getByRole('button', { name: 'Salvar meu Caderno' }).click());

/** Cria um Caderno de Música pelo "Criar Caderno", com uma lição de Letra. */
async function createMusicNotebook(page) {
  await page.locator('[data-home-action="create"]').click();
  const dialog = page.getByRole('dialog');
  await dialog.locator('#notebookType').selectOption('musica');
  await expect(dialog.locator('[data-lesson-type-select]')).toHaveValue('letra');
  await dialog.locator('#notebookTitle').fill('Minhas músicas');
  await dialog.locator('#writtenLessonText').fill('Solo voy con mi pena');
  await dialog.getByRole('button', { name: 'Criar Caderno' }).click();
  return page.locator('li.material--notebook').filter({ hasText: 'Minhas músicas' });
}

test('a tela inicial segue a demo: Caderno no alto, "Criar conteúdo", "Continuar" e o rodapé', async ({
  page,
}) => {
  await open(page);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('O que você quer fazer hoje?');
  const actions = page.getByRole('navigation', { name: 'Cadernos' });
  await expect(actions.locator('.home-card__title')).toHaveText([
    'Criar Caderno',
    'Abrir Caderno',
    'Editar Caderno',
  ]);
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(['Criar conteúdo', 'Continuar']);
  await expect(page.locator('.content-card__title')).toHaveText([
    'Idiomas',
    'Documentação',
    'Ler',
    'Diário',
    'Música',
    'Conteúdo livre',
  ]);
  await expect(page.locator('[data-more-type]')).toHaveCount(6);
  await expect(page.getByRole('button', { name: /Abrir marcador/ })).toBeVisible();
  await expect(page.locator('.mode')).toHaveCount(0);
  // Sem o guia (Prompt 52), a faixa do manual não aparece.
  await expect(page.locator('[data-manual-strip]')).toHaveCount(0);
  await checkAccessibility(page, 'Tela inicial pelo Caderno');

  const read = page.locator('[data-content-card="ler"]');
  await read.click();
  await expect(read).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#homeReadFormats .home-file__label')).toHaveText([
    'PDF',
    'EPUB',
    'SRT',
    'TXT',
  ]);
  await checkAccessibility(page, 'Tela inicial com o menu do Ler');
});

test('"Editar Caderno", "Editar um conteúdo" e o Gerenciar pela tela inicial', async ({ page }) => {
  await open(page);
  const card = await createMusicNotebook(page);
  await expect(card).toContainText('1 conteúdo · Versão 1');
  const original = await saveNotebook(page, card);

  await page.goto('./#/');
  const edit = page.locator('[data-home-action="edit"]');
  await page.setViewportSize({ width: 320, height: 720 });
  await edit.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  expect(
    await page.getByRole('dialog').evaluate((el) => el.scrollWidth - el.clientWidth)
  ).toBeLessThanOrEqual(0);
  const option = page.locator('[data-choice="0"]');
  await expect(option).toBeFocused();
  await expect(option).toHaveCSS('display', 'block');
  await page.keyboard.press('Escape');
  await expect(edit).toBeFocused();
  await edit.press('Enter');
  await option.press('Enter');
  const dialog = page.getByRole('dialog');
  await dialog.locator('[data-edit-content]').click();
  await expect(page.getByRole('heading', { name: 'Escolha o conteúdo' })).toBeVisible();
  await page.locator('dialog [data-choice]').first().click();
  // A Letra não é de Idiomas: abre no editor geral (Decisão 83a).
  await expect(page).toHaveURL(/#\/conteudo\/letra$/);
  await expect(page.getByLabel('Texto', { exact: true })).toHaveValue('Solo voy con mi pena');
  await expect(page.locator('dialog')).toHaveCount(0);
  await page.getByRole('link', { name: 'Caderno' }).click();
  await expect(page).toHaveURL(/#\/revisar\?area=cadernos$/);
  await page.goto('./#/');

  await page.locator('[data-home-action="edit"]').click();
  await checkAccessibility(page, 'Escolha o Caderno');
  await option.click();
  await expect(page.getByRole('dialog').locator('#notebookEditTitle')).toHaveValue(
    'Minhas músicas'
  );
  await checkAccessibility(page, 'Editar Caderno pela tela inicial');
  await dialog.locator('#notebookEditTitle').fill('Minhas músicas novas');
  await dialog.locator('[data-manage-notebook]').click();
  await expect(page.locator('#manageWorkspace')).toContainText('Minhas músicas novas');
  await expect(page.locator('[data-pending]')).toHaveAttribute('data-pending', 'sim');
  await expect(page.locator('#manageWorkspace')).toContainText('Caderno já aberto');
  await expect(page.locator('#manageLessons .manage-lesson')).toHaveCount(1);
  const saved = await saveNotebook(page, page.locator('#manageWorkspace'));
  const book = JSON.parse(saved.bytes.toString());
  expect(book.id).toBe(JSON.parse(original.bytes.toString()).id);
  expect(book.titulo).toBe('Minhas músicas novas');
  await page.goto('./#/');
  await page.locator('[data-home-action="edit"]').click();
  await expect(option).toContainText(book.titulo);
});
test('"Abrir Caderno" e o Ler: o Caderno vai ao card; o SRT, para estudar', async ({ page }) => {
  await open(page);
  const card = await createMusicNotebook(page);
  const saved = await saveNotebook(page, card);
  await page.getByRole('button', { name: '✕ Limpar cadernos' }).click();

  await page.goto('./#/');
  await chooseFile(page, page.locator('[data-home-action="open"]'), {
    name: saved.nome,
    mimeType: 'application/json',
    text: saved.bytes.toString(),
  });
  await expect(page.locator('#openNotebooksCard')).toBeFocused();
  await expect(page.locator('li.material--notebook')).toContainText('Minhas músicas');

  await page.goto('./#/');
  await page.locator('[data-content-card="ler"]').click();
  await chooseFile(page, page.locator('[data-open-file="srt"]'), {
    name: 'filme.srt',
    mimeType: 'text/plain',
    text: '1\n00:00:01,000 --> 00:00:02,000\nHello there.\n\n2\n00:00:03,000 --> 00:00:04,000\nGood morning.\n',
  });
  await expect(page.locator('#materialsArea')).toContainText('filme');
  await checkAccessibility(page, 'SRT aberto pela tela inicial');
});

test('Idiomas: os três modos, ir a Palavras e voltar', async ({ page }) => {
  await open(page);
  await page.locator('[data-content-card="idiomas"]').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Idiomas');
  await expect(page.locator('.mode__title')).toHaveText(['Textos', 'Frases', 'Palavras']);
  await expect(page.getByRole('button', { name: '📓 Criar Caderno de Idiomas' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Abrir marcador/ })).toBeVisible();
  await checkAccessibility(page, 'Subpágina Idiomas');

  await page.locator('.mode', { hasText: 'Palavras' }).click();
  await expect(page.getByRole('heading', { name: 'Estudar palavras' })).toBeVisible();
  await page.getByRole('link', { name: 'Idiomas', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Idiomas');
  await page.getByRole('link', { name: 'Voltar ao início' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('O que você quer fazer hoje?');
});

test('"Apoie o projeto": a linha do rodapé abre a página com os QR codes', async ({ page }) => {
  await open(page);
  await page.getByRole('link', { name: /Apoie o projeto/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('💜 Apoie o projeto');
  await expect(page.getByRole('button', { name: 'Copiar endereço' })).toBeVisible();
  await expect(page.locator('.support__option')).toHaveCount(3);
  await checkAccessibility(page, 'Página Apoie o projeto');
});

test('os endereços antigos continuam abrindo as mesmas telas', async ({ page }) => {
  for (const [route, check] of [
    ['texto', () => page.getByRole('heading', { name: 'Cole seu texto aqui' })],
    ['frases', () => page.getByRole('heading', { name: 'Estudar frases' })],
    ['palavras', () => page.getByRole('heading', { name: 'Estudar palavras' })],
    ['gerenciar-pdf', () => page.getByRole('heading', { name: 'Gerenciar Caderno (PDF)' })],
    ['gerenciar-epub', () => page.getByRole('heading', { name: 'Gerenciar Caderno (EPUB)' })],
  ]) {
    await open(page, route);
    await expect(check()).toBeVisible();
  }
  for (const [area, focused] of [
    ['pdf', '#fileArea'],
    ['epub', '#epubArea'],
    ['cadernos-pdf', '#fileArea'],
    ['cadernos-epub', '#epubArea'],
  ]) {
    await open(page, `revisar?area=${area}`);
    await expect(page.locator(focused)).toBeFocused();
  }
});

test('em 320 px de largura, nada passa da tela (início, Idiomas, Apoie e o editor)', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  for (const route of ['', 'idiomas', 'apoie', 'conteudo/diario']) {
    await open(page, route);
    if (!route) await page.locator('[data-content-card="ler"]').click();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow, `largura em #/${route}`).toBeLessThanOrEqual(0);
  }
});

for (const format of ['pdf', 'epub']) {
  test('Editar Caderno abre diretamente o arquivo completo ' + format, async ({ page }) => {
    await open(page);
    const card = await createMusicNotebook(page);
    const json = await saveNotebook(page, card);
    await card.locator('[data-download-more] summary').click();
    const file = await download(page, () =>
      card.locator('[data-download-full] [data-download="' + format + '"]').click()
    );
    await page.getByRole('button', { name: '✕ Limpar cadernos' }).click();
    await page.goto('./#/');
    const [picker] = await Promise.all([
      page.waitForEvent('filechooser'),
      page.locator('[data-home-action="edit"]').click(),
    ]);
    await picker.setFiles({
      name: file.nome,
      mimeType: format === 'pdf' ? 'application/pdf' : 'application/epub+zip',
      buffer: file.bytes,
    });
    await page.locator('dialog [data-manage-notebook]').click();
    await expect(page).toHaveURL(new RegExp('gerenciar-' + format + '$'));
    await expect(page.locator('#manageInfo')).toContainText('Caderno já aberto');
    const saved = await saveNotebook(page, page.locator('#manageWorkspace'));
    expect(JSON.parse(saved.bytes.toString()).id).toBe(JSON.parse(json.bytes.toString()).id);
  });
}

test('entre arquivos de mesmo título, só o Caderno escolhido vai ao Gerenciar', async ({
  page,
}) => {
  await open(page);
  const card = await createMusicNotebook(page);
  const saved = await saveNotebook(page, card);
  await page.getByRole('button', { name: '✕ Limpar cadernos' }).click();
  await page.goto('./#/');
  const [picker] = await Promise.all([
    page.waitForEvent('filechooser'),
    page.locator('[data-home-action="edit"]').click(),
  ]);
  const book = JSON.parse(saved.bytes.toString());
  const files = [book, { ...book, id: crypto.randomUUID() }];
  await picker.setFiles(
    files.map((value, i) => ({
      name: 'livro' + i + '.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(value)),
    }))
  );
  const rows = page.locator('dialog [data-choice]');
  await expect(rows).toHaveCount(2);
  await rows.nth(1).click();
  await page.locator('dialog [data-manage-notebook]').click();
  const result = await saveNotebook(page, page.locator('#manageWorkspace'));
  expect(JSON.parse(result.bytes.toString()).id).toBe(files[1].id);
});

test('a prévia PDF lenta mantém Salvar meu Caderno no lugar em 320 px', async ({ page }) => {
  await open(page);
  const card = await createMusicNotebook(page);
  const json = await saveNotebook(page, card);
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('./#/');
  const gate = Promise.withResolvers();
  await page.route(CDN.jsPDF, async (route) => {
    await gate.promise;
    await route.continue();
  });
  await page.locator('[data-home-action="edit"]').click();
  await page.locator('[data-choice="0"]').click();
  await page.locator('dialog [data-manage-notebook]').click();
  const save = page.locator('#manageWorkspace [data-download="json"]');
  await save.scrollIntoViewIfNeeded();
  await save.evaluate((el) => {
    el.scrollIntoView({ block: 'center', behavior: 'instant' });
  });
  const height = () => page.locator('.manage__viewer').evaluate((el) => el.offsetHeight);
  const initialHeight = await height();
  const box = await save.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  // O próprio botão tem transform em :active. Medir o contêiner.
  const top = await save.evaluate((el) => el.parentElement.getBoundingClientRect().top);
  gate.resolve();
  await expect(page.locator('#manageCanvas[width]')).toBeAttached();
  await expect
    .poll(async () =>
      Math.abs((await save.evaluate((el) => el.parentElement.getBoundingClientRect().top)) - top)
    )
    .toBeLessThanOrEqual(1);
  expect(Math.abs((await height()) - initialHeight)).toBeLessThanOrEqual(1);
  const saved = await download(page, () => page.mouse.up());
  expect(JSON.parse(saved.bytes.toString()).id).toBe(JSON.parse(json.bytes.toString()).id);
});
