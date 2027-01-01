import {
  open,
  download,
  uploadFile,
  expect,
  test,
  checkAccessibility,
  readNotebook,
} from './support.js';
import { TYPES } from '../js/config.js';
import {
  appendLessonFromMaterial,
  createNotebookFromMaterial,
} from '../js/study/notebook-material.js';

const TITLE = 'Caderno para gerenciar';
const WORDS = Array.from({ length: 120 }, (_, i) => `word${String(i).padStart(3, '0')}`);

function notebookFile() {
  let notebook = createNotebookFromMaterial(
    { tipo: TYPES.WORDS, titulo: 'Muitas palavras', idioma: 'en-US', itens: WORDS },
    { titulo: TITLE, hoje: new Date(2026, 11, 1, 9, 0) }
  );
  notebook = appendLessonFromMaterial(
    notebook,
    { tipo: TYPES.SENTENCES, titulo: 'Frases', idioma: 'en-US', itens: ['Hi there.', 'Bye now.'] },
    { hoje: new Date(2026, 11, 2, 9, 0) }
  );
  return { notebook, file: { nome: 'caderno.json', bytes: Buffer.from(JSON.stringify(notebook)) } };
}

test('Gerenciar Caderno (PDF): visualizador, apagar página, desfazer, marcar e baixar', async ({
  page,
}) => {
  const { notebook, file } = notebookFile();
  await open(page, 'gerenciar-pdf');
  await checkAccessibility(page, 'Gerenciar Caderno (PDF), sem arquivo');
  await uploadFile(page, '#manageFiles', file);
  const status = page.locator('#managePreviewStatus');
  await expect(status).toHaveText(/Prévia atualizada em [\d.]+ s\./, { timeout: 30_000 });
  test.info().annotations.push({ type: 'tempo da prévia', description: await status.innerText() });

  // O canvas recebeu a página desenhada pelo pdf.js (não está em branco).
  const canvas = page.locator('#manageCanvas');
  await expect(canvas).toHaveAttribute('aria-label', /^Página 1 de \d+$/);
  const width = await canvas.evaluate((c) => c.width);
  expect(width).toBeGreaterThan(100);
  await checkAccessibility(page, 'Gerenciar Caderno (PDF), com o Caderno');

  const lessons = page.locator('.manage-lesson');
  await expect(lessons).toHaveCount(2);
  await page.getByRole('button', { name: 'Ver na prévia · Conteúdo 1' }).click();
  await expect(page.locator('[data-page-info]')).toHaveText('Conteúdo 1 · página 1');
  const onPage = await page.locator('.manage-items__item').count();
  expect(onPage).toBeGreaterThan(5);
  expect(onPage).toBeLessThan(WORDS.length);

  await page.getByRole('button', { name: 'Apagar página' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Apagar esta página?' })).toBeVisible();
  await expect(dialog.locator('[data-page-items] li')).toHaveCount(onPage);
  await checkAccessibility(page, 'Apagar página');
  await dialog.getByRole('button', { name: 'Apagar', exact: true }).click();
  await expect(page.locator('[data-changes] li')).toHaveText(['Conteúdo 1: página 1 apagada']);

  await page.getByRole('button', { name: '↶ Desfazer a última alteração' }).click();
  await expect(page.locator('[data-changes] li')).toHaveCount(0);

  await page.getByRole('button', { name: 'Ver na prévia · Conteúdo 2' }).click();
  await expect(page.locator('[data-page-info]')).toHaveText('Conteúdo 2 · página 1');
  await page.getByRole('checkbox', { name: 'Bye now.' }).check();
  await page.getByRole('button', { name: 'Revisar', exact: true }).click();
  await expect(page.locator('[data-changes] li')).toHaveText([
    'Conteúdo 2: 1 item marcado como "Revisar"',
  ]);
  await page.getByRole('button', { name: 'Mover o Conteúdo 2 para cima' }).click();
  // A prévia volta a valer sozinha depois da pausa.
  await expect(page.locator('[data-stale-preview]')).toBeHidden({ timeout: 30_000 });

  const saved = await download(page, () =>
    page.getByRole('button', { name: 'Salvar meu Caderno' }).click()
  );
  const json = await readNotebook(saved);
  expect(json.versaoConteudo).toBe(notebook.versaoConteudo + 1);
  expect(json.sessoes.map((l) => l.titulo)).toEqual(['Frases', 'Muitas palavras']);
  expect(json.sessoes[0].conteudo.progresso[1].nivel).toBe('fraca');
  await expect(page.locator('[data-pending]')).toHaveAttribute('data-pending', 'nao');
});

test('Gerenciar Caderno (PDF): sair com alterações não baixadas pede confirmação', async ({
  page,
}) => {
  const { notebook, file } = notebookFile();
  await open(page, 'gerenciar-pdf');
  await uploadFile(page, '#manageFiles', file);
  await expect(page.locator('.manage-lesson')).toHaveCount(2);
  const study = page.locator(`[data-study="${notebook.sessoes[1].id}"]`);
  await study.focus();
  await page.keyboard.press('Space');
  // O foco continua no mesmo controle depois do redesenho da lista.
  await expect(study).not.toBeChecked();
  await expect(study).toBeFocused();
  await page.locator('.brand').click();
  const dialog = page.getByRole('dialog');
  await expect(
    dialog.getByRole('heading', { name: 'Sair sem baixar o Caderno alterado?' })
  ).toBeVisible();
  await dialog.getByRole('button', { name: 'Continuar aqui' }).click();
  await expect(page.getByRole('heading', { name: 'Gerenciar Caderno' })).toBeVisible();
});

test('Gerenciar Caderno (EPUB): capítulos, sumário, seções, seleção, apagar, desfazer e baixar', async ({
  page,
}) => {
  const { notebook, file } = notebookFile();
  await open(page, 'gerenciar-epub');
  await checkAccessibility(page, 'Gerenciar Caderno (EPUB), sem arquivo');
  await uploadFile(page, '#manageFiles', file);
  const status = page.locator('#managePreviewStatus');
  await expect(status).toHaveText(/Prévia atualizada em [\d.]+ s\./, { timeout: 30_000 });
  test.info().annotations.push({ type: 'tempo da prévia', description: await status.innerText() });

  const viewer = page.locator('#manageEpubPage');
  await expect(page.locator('#manageEpubFrame')).toHaveAttribute('aria-label', 'Capítulo 1 de 5');
  await expect(viewer.locator('h1')).toHaveText(TITLE);
  // O capítulo é desenhado na página, sem scripts, quadros nem endereços.
  await expect(viewer.locator('script, iframe, [href], [onclick]')).toHaveCount(0);
  await checkAccessibility(page, 'Gerenciar Caderno (EPUB), com o Caderno');

  // Navegação pelo sumário: o link troca o capítulo, sem sair do app.
  await page.locator('#manageChapter').selectOption('nav.xhtml');
  await viewer.locator('[data-chapter="sessao-2.xhtml"]').click();
  await expect(page.locator('#manageChapter')).toHaveValue('sessao-2.xhtml');
  await expect(page).toHaveURL(/#\/gerenciar-epub$/);
  await expect(page.locator('[data-page-info]')).toHaveText('Conteúdo 2 · seção 1');

  // A seleção de texto do capítulo chega ao app (também no WebKit).
  await viewer.locator('[data-item="1"] .item').selectText();
  expect(await page.evaluate(() => getSelection().toString())).toBe('Bye now.');

  // Seções: as mesmas páginas do PDF, com a marca no capítulo.
  await page.getByRole('button', { name: 'Ver na prévia · Conteúdo 1' }).click();
  const sections = page.locator('[data-action="section"]');
  expect(await sections.count()).toBeGreaterThan(1);
  await expect(viewer.locator('[data-section]')).toHaveCount(await sections.count());
  // Sem diálogo aberto: o capítulo com as marcas das seções é conferido em todos os navegadores.
  await checkAccessibility(page, 'Gerenciar Caderno (EPUB), lição com seções');
  await page.getByRole('button', { name: 'Seção 2', exact: true }).click();
  await expect(page.locator('[data-page-info]')).toHaveText('Conteúdo 1 · seção 2');
  await expect(viewer.locator('[data-section="2"]')).toBeInViewport();
  const onSection = await page.locator('.manage-items__item').count();
  expect(onSection).toBeGreaterThan(5);

  await page.getByRole('button', { name: 'Apagar seção' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Apagar esta seção?' })).toBeVisible();
  await expect(dialog.locator('[data-page-items] li')).toHaveCount(onSection);
  await checkAccessibility(page, 'Apagar seção');
  await dialog.getByRole('button', { name: 'Apagar', exact: true }).click();
  await expect(page.locator('[data-changes] li')).toHaveText(['Conteúdo 1: seção 2 apagada']);
  await page.getByRole('button', { name: '↶ Desfazer a última alteração' }).click();
  await expect(page.locator('[data-changes] li')).toHaveCount(0);

  await page.getByRole('button', { name: 'Ver na prévia · Conteúdo 2' }).click();
  await page.getByRole('checkbox', { name: 'Bye now.' }).check();
  await page.getByRole('button', { name: 'Revisar', exact: true }).click();
  // A marcação entra nas alterações: uma prévia atrasada não pode apagar a seleção antes dela.
  await expect(page.locator('[data-changes] li')).toHaveText([
    'Conteúdo 2: 1 item marcado como "Revisar"',
  ]);
  await expect(page.locator('[data-stale-preview]')).toBeHidden({ timeout: 30_000 });
  await expect(viewer.locator('[data-item="1"]')).toHaveClass('revisar');

  const saved = await download(page, () =>
    page.getByRole('button', { name: 'Salvar meu Caderno' }).click()
  );
  const json = await readNotebook(saved);
  expect(json.versaoConteudo).toBe(notebook.versaoConteudo + 1);
  expect(json.sessoes[1].conteudo.progresso[1].nivel).toBe('fraca');
  await expect(page.locator('[data-pending]')).toHaveAttribute('data-pending', 'nao');
});

test('Gerenciar Caderno (PDF): renomear entra nas alterações e muda o nome do arquivo (E10)', async ({
  page,
}) => {
  const { notebook, file } = notebookFile();
  await open(page, 'gerenciar-pdf');
  await uploadFile(page, '#manageFiles', { ...file, nome: 'meu-ingles.json' });
  await expect(page.locator('#managePreviewStatus')).toHaveText(/Prévia atualizada em [\d.]+ s\./, {
    timeout: 30_000,
  });
  const rename = page.getByRole('button', { name: `Editar Caderno · ${TITLE}` });
  await rename.click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Título do Caderno').fill('Inglês — Músicas');
  await checkAccessibility(page, 'Gerenciar Caderno, Editar Caderno');
  await dialog.getByRole('button', { name: 'Salvar', exact: true }).click();
  await expect(page.locator('[data-changes] li')).toHaveText([
    'Caderno renomeado: Inglês — Músicas',
  ]);
  await expect(
    page.getByRole('button', { name: 'Editar Caderno · Inglês — Músicas' })
  ).toBeFocused();

  const renamed = await download(page, () =>
    page.getByRole('button', { name: 'Salvar meu Caderno' }).click()
  );
  expect(renamed.nome).toBe('caderno_ingles-musicas.shn');
  expect((await readNotebook(renamed)).versaoConteudo).toBe(notebook.versaoConteudo + 1);

  await page.getByRole('button', { name: '↶ Desfazer a última alteração' }).click();
  const undone = await download(page, () =>
    page.getByRole('button', { name: 'Salvar meu Caderno' }).click()
  );
  expect(undone.nome).toBe('meu-ingles.shn');
  expect((await readNotebook(undone)).titulo).toBe(TITLE);
});

test('Ver como PDF ou EPUB: a troca mantém as alterações, o lugar e o que é salvo', async ({
  page,
}) => {
  const { notebook, file } = notebookFile();
  await page.setViewportSize({ width: 390, height: 720 });
  await open(page, 'gerenciar-pdf');
  await uploadFile(page, '#manageFiles', file);
  await expect(page.locator('#manageTitle')).toBeFocused();
  const status = page.locator('#managePreviewStatus');
  await expect(status).toHaveText(/Prévia atualizada em/, { timeout: 30_000 });
  await page.getByRole('button', { name: 'Ver na prévia · Conteúdo 2' }).click();
  await page.getByRole('checkbox', { name: 'Bye now.' }).check();
  // Numa coluna só, a ação na prévia não leva a pessoa de volta ao topo.
  await page.getByRole('button', { name: 'Revisar', exact: true }).click();
  await expect(page.locator('#managePagePanel')).toBeFocused();
  await expect(page.locator('#managePagePanel')).toBeInViewport();
  await expect(page.locator('#manageTitle')).not.toBeInViewport();

  const epub = page.getByRole('radio', { name: 'EPUB' });
  await epub.check();
  await expect(epub).toBeFocused();
  await expect(page.locator('#manageChapter')).toHaveValue('sessao-2.xhtml', { timeout: 30_000 });
  await expect(page.locator('[data-changes] li')).toHaveCount(1);
  await expect(page.locator('#manageEpubPage [data-item="1"]')).toHaveClass('revisar');

  await page.getByRole('radio', { name: 'PDF' }).check();
  await expect(page.locator('[data-page-info]')).toHaveText('Conteúdo 2 · página 1', {
    timeout: 30_000,
  });
  const saved = await download(page, () =>
    page.getByRole('button', { name: 'Salvar meu Caderno' }).click()
  );
  const json = await readNotebook(saved);
  expect(json.versaoConteudo).toBe(notebook.versaoConteudo + 1);
  expect(json.sessoes[1].conteudo.progresso[1].nivel).toBe('fraca');
});

test('do card ao Gerenciar e de volta, pelo link e pelo navegador, com o foco no botão', async ({
  page,
}) => {
  await open(page, 'revisar');
  await uploadFile(page, '#filesInput', notebookFile().file);
  const edit = page.locator('[data-edit-notebook="0"]');
  const manage = async () => {
    await edit.click();
    await page.locator('dialog [data-manage-notebook]').click();
    await expect(page.locator('#manageTitle')).toHaveText(TITLE);
  };
  await manage();
  const back = page.locator('.back-link a');
  await expect(back).toHaveText('← Voltar aos Cadernos abertos');
  await back.click();
  await expect(edit).toBeFocused();
  await manage();
  await page.goBack();
  await expect(edit).toBeFocused();
});

for (const colorScheme of ['light', 'dark']) {
  test(`em 320 px, o Gerenciar cabe na tela nas duas vistas (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.setViewportSize({ width: 320, height: 720 });
    await open(page, 'gerenciar-epub');
    await uploadFile(page, '#manageFiles', notebookFile().file);
    const status = page.locator('#managePreviewStatus');
    const overflow = () =>
      page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      );
    await expect(status).toHaveText(/Prévia atualizada em/, { timeout: 30_000 });
    await page.getByRole('button', { name: 'Ver na prévia · Conteúdo 2' }).click();
    await page.locator('#manageChanges > summary').click();
    await page.locator('#manageDownload > summary').click();
    await page.locator('#manageOpenTitle').click();
    expect(await overflow()).toBeLessThanOrEqual(0);
    await checkAccessibility(page, `Gerenciar em 320 px, EPUB (${colorScheme})`);

    await page.getByRole('radio', { name: 'PDF' }).check();
    await expect(page.locator('#manageCanvas')).toBeVisible();
    await expect(status).toHaveText(/Prévia atualizada em/, { timeout: 30_000 });
    expect(await overflow()).toBeLessThanOrEqual(0);
    await checkAccessibility(page, `Gerenciar em 320 px, PDF (${colorScheme})`);
  });
}
