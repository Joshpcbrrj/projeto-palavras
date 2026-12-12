import { open, download, uploadFile, expect, test, checkAccessibility } from './support.js';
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

test('menu dividido por formato: PDF e EPUB, com o Gerenciar Caderno de cada um', async ({
  page,
}) => {
  await open(page);
  const pdf = page.getByRole('navigation', { name: 'PDF' });
  const epub = page.getByRole('navigation', { name: 'EPUB' });
  await expect(pdf.getByRole('link')).toHaveText([
    /Abrir PDF ou arquivo para estudar\/revisar/,
    /Revisar Caderno \(PDF\)/,
    /Gerenciar Caderno \(PDF\)/,
  ]);
  await expect(epub.getByRole('link')).toHaveText([
    /Abrir EPUB para estudar\/revisar/,
    /Revisar Caderno \(EPUB\)/,
    /Gerenciar Caderno \(EPUB\)/,
  ]);
  await checkAccessibility(page, 'Menu dividido por formato');

  await epub.getByRole('link', { name: /Abrir EPUB/ }).click();
  await expect(page.locator('#epubArea')).toBeFocused();
  await open(page);
  await pdf.getByRole('link', { name: /Revisar Caderno/ }).click();
  await expect(page.locator('#fileArea')).toBeFocused();
  await expect(page.locator('#filesStatus')).toHaveText(
    'Abra o JSON ou o PDF do Caderno para revisar as lições.'
  );
  await open(page);
  await pdf.getByRole('link', { name: /Gerenciar Caderno/ }).click();
  await expect(page.getByRole('heading', { name: 'Gerenciar Caderno (PDF)' })).toBeVisible();
  await open(page);
  await epub.getByRole('link', { name: /Gerenciar Caderno/ }).click();
  await expect(page.getByRole('heading', { name: 'Gerenciar Caderno (EPUB)' })).toBeVisible();
});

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
  await page.getByRole('button', { name: 'Ver no PDF · Lição 1' }).click();
  await expect(page.locator('[data-page-info]')).toHaveText('Lição 1 · página 1');
  const onPage = await page.locator('.manage-items__item').count();
  expect(onPage).toBeGreaterThan(5);
  expect(onPage).toBeLessThan(WORDS.length);

  await page.getByRole('button', { name: 'Apagar página' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Apagar esta página?' })).toBeVisible();
  await expect(dialog.locator('[data-page-items] li')).toHaveCount(onPage);
  await checkAccessibility(page, 'Apagar página');
  await dialog.getByRole('button', { name: 'Apagar', exact: true }).click();
  await expect(page.locator('[data-changes] li')).toHaveText(['Lição 1: página 1 apagada']);

  await page.getByRole('button', { name: '↶ Desfazer a última alteração' }).click();
  await expect(page.locator('[data-changes] li')).toHaveCount(0);

  await page.getByRole('button', { name: 'Ver no PDF · Lição 2' }).click();
  await expect(page.locator('[data-page-info]')).toHaveText('Lição 2 · página 1');
  await page.getByRole('checkbox', { name: 'Bye now.' }).check();
  await page.getByRole('button', { name: 'Revisar', exact: true }).click();
  await expect(page.locator('[data-changes] li')).toHaveText([
    'Lição 2: 1 item marcado como "Revisar"',
  ]);
  await page.getByRole('button', { name: 'Mover a Lição 2 para cima' }).click();
  // A prévia volta a valer sozinha depois da pausa.
  await expect(page.locator('[data-stale-preview]')).toBeHidden({ timeout: 30_000 });

  const saved = await download(page, () =>
    page.getByRole('button', { name: 'Salvar meu Caderno' }).click()
  );
  const json = JSON.parse(saved.bytes.toString());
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
  await expect(page.getByRole('heading', { name: 'Gerenciar Caderno (PDF)' })).toBeVisible();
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
  await expect(page.locator('[data-page-info]')).toHaveText('Lição 2 · seção 1');

  // A seleção de texto do capítulo chega ao app (também no WebKit).
  await viewer.locator('[data-item="1"] .item').selectText();
  expect(await page.evaluate(() => getSelection().toString())).toBe('Bye now.');

  // Seções: as mesmas páginas do PDF, com a marca no capítulo.
  await page.getByRole('button', { name: 'Ver no EPUB · Lição 1' }).click();
  const sections = page.locator('[data-action="section"]');
  expect(await sections.count()).toBeGreaterThan(1);
  await expect(viewer.locator('[data-section]')).toHaveCount(await sections.count());
  // Sem diálogo aberto: o capítulo com as marcas das seções é conferido em todos os navegadores.
  await checkAccessibility(page, 'Gerenciar Caderno (EPUB), lição com seções');
  await page.getByRole('button', { name: 'Seção 2', exact: true }).click();
  await expect(page.locator('[data-page-info]')).toHaveText('Lição 1 · seção 2');
  await expect(viewer.locator('[data-section="2"]')).toBeInViewport();
  const onSection = await page.locator('.manage-items__item').count();
  expect(onSection).toBeGreaterThan(5);

  await page.getByRole('button', { name: 'Apagar seção' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: 'Apagar esta seção?' })).toBeVisible();
  await expect(dialog.locator('[data-page-items] li')).toHaveCount(onSection);
  await checkAccessibility(page, 'Apagar seção');
  await dialog.getByRole('button', { name: 'Apagar', exact: true }).click();
  await expect(page.locator('[data-changes] li')).toHaveText(['Lição 1: seção 2 apagada']);
  await page.getByRole('button', { name: '↶ Desfazer a última alteração' }).click();
  await expect(page.locator('[data-changes] li')).toHaveCount(0);

  await page.getByRole('button', { name: 'Ver no EPUB · Lição 2' }).click();
  await page.getByRole('checkbox', { name: 'Bye now.' }).check();
  await page.getByRole('button', { name: 'Revisar', exact: true }).click();
  // A marcação entra nas alterações: uma prévia atrasada não pode apagar a seleção antes dela.
  await expect(page.locator('[data-changes] li')).toHaveText([
    'Lição 2: 1 item marcado como "Revisar"',
  ]);
  await expect(page.locator('[data-stale-preview]')).toBeHidden({ timeout: 30_000 });
  await expect(viewer.locator('[data-item="1"]')).toHaveClass('revisar');

  const saved = await download(page, () =>
    page.getByRole('button', { name: 'Salvar meu Caderno' }).click()
  );
  const json = JSON.parse(saved.bytes.toString());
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
  expect(renamed.nome).toBe('caderno_ingles-musicas.json');
  expect(JSON.parse(renamed.bytes.toString()).versaoConteudo).toBe(notebook.versaoConteudo + 1);

  await page.getByRole('button', { name: '↶ Desfazer a última alteração' }).click();
  const undone = await download(page, () =>
    page.getByRole('button', { name: 'Salvar meu Caderno' }).click()
  );
  expect(undone.nome).toBe('meu-ingles.json');
  expect(JSON.parse(undone.bytes.toString()).titulo).toBe(TITLE);
});
