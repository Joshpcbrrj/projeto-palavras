/**
 * O arquivo `.shn` do Caderno (Prompt 4c, parte 2a): salvar, reabrir e continuar a revisão, o
 * resumo do que vai em cada arquivo, o ZIP e a recusa de um arquivo alterado.
 */
import * as fflate from 'fflate';
import { TYPES } from '../js/config.js';
import { createNotebookFromMaterial } from '../js/study/notebook-material.js';
import {
  checkAccessibility,
  download,
  expect,
  open,
  readNotebook,
  startStudy,
  test,
  uploadFile,
  WORDS,
} from './support.js';

const COVER =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

/** Caderno com capa, nota e um conteúdo atrasado em qualquer dia em que o teste rodar. */
function lateNotebook() {
  const notebook = createNotebookFromMaterial(
    { tipo: TYPES.WORDS, titulo: 'Casa', idioma: 'en-US', itens: WORDS },
    { titulo: 'Viagem de trem', hoje: new Date(2020, 0, 6, 9, 0) }
  );
  notebook.sessoes[0].notaConteudo = '**aula de sexta**';
  return { ...notebook, imagemCapa: COVER };
}

const jsonOf = (notebook) => ({
  nome: 'viagem.json',
  bytes: Buffer.from(JSON.stringify(notebook)),
});

async function review(page, entry) {
  await entry.getByRole('button', { name: 'Revisar atrasadas e de hoje (1)' }).click();
  await startStudy(page, WORDS[0]);
  await page.click('#btnEnd');
  await page
    .locator('[data-lesson-review]')
    .getByRole('button', { name: 'Concluir revisão' })
    .click();
  await page.getByRole('dialog').getByRole('button', { name: 'Lembrei', exact: true }).click();
}

const openPanel = async (entry) => {
  const panel = entry.locator('[data-notebook-download]');
  if ((await panel.getAttribute('open')) === null) {
    await entry.getByText('Baixar arquivos do Caderno').click();
  }
  await expect(panel.locator('[data-download="shn"]')).toBeVisible();
  return panel;
};

test('salva em .shn, reabre pela tela inicial e continua de onde parou', async ({ page }) => {
  const notebook = lateNotebook();
  await open(page, 'revisar');
  await uploadFile(page, '#filesInput', jsonOf(notebook));
  const entry = page.locator('li.material--notebook').first();
  await review(page, entry);

  const panel = await openPanel(entry);
  await panel.getByText('O que vai em cada arquivo').click();
  const summary = panel.locator('[data-export-summary-table]');
  await expect(summary.getByRole('row', { name: /^Notas \(1\)/ })).toBeVisible();
  await expect(summary.getByRole('row', { name: /^Imagens \(1\)/ })).toContainText('Só a capa');
  await checkAccessibility(page, 'Resumo do que vai em cada arquivo');

  const saved = await download(page, () =>
    panel.getByRole('button', { name: 'Salvar meu Caderno' }).click()
  );
  expect(saved.nome).toBe('viagem.shn');
  await expect(panel.locator('[data-download-status]')).toContainText('Caderno gerado');
  await checkAccessibility(page, 'Caderno salvo em .shn');
  const kept = await readNotebook(saved);
  expect(kept.imagemCapa).toBe(COVER);
  expect(kept.sessoes[0].notaConteudo).toBe('**aula de sexta**');
  expect(kept.sessoes[0].etapaRevisao).toBe(1);

  // Outra visita: só o arquivo baixado.
  await open(page);
  const [picker] = await Promise.all([
    page.waitForEvent('filechooser'),
    page.locator('[data-home-action="open"]').click(),
  ]);
  await picker.setFiles({ name: saved.nome, mimeType: '', buffer: saved.bytes });
  const reopened = page.locator('li.material--notebook').first();
  await expect(reopened).toContainText('viagem.shn');
  await expect(reopened).toContainText('1 conteúdo · Versão 2');
  const again = await download(page, async () => {
    const json = (await openPanel(reopened)).getByRole('button', { name: 'Salvar em JSON' });
    await json.click();
  });
  expect(again.nome).toBe('viagem.json');
  expect(await readNotebook(again)).toEqual(kept);
});

test('o ZIP leva o .shn, o PDF e o EPUB', async ({ page }) => {
  await open(page, 'revisar');
  await uploadFile(page, '#filesInput', jsonOf(lateNotebook()));
  const panel = await openPanel(page.locator('li.material--notebook').first());
  const zip = await download(page, () =>
    panel.getByRole('button', { name: 'Baixar tudo (ZIP)' }).click()
  );
  const files = fflate.unzipSync(new Uint8Array(zip.bytes));
  expect(Object.keys(files).sort()).toEqual(['viagem.epub', 'viagem.pdf', 'viagem.shn']);
  const inside = await readNotebook({ nome: 'viagem.shn', bytes: files['viagem.shn'] });
  expect(inside.titulo).toBe('Viagem de trem');
});

test('um .shn alterado é recusado e o Caderno aberto fica como estava', async ({ page }) => {
  await open(page, 'revisar');
  await uploadFile(page, '#filesInput', jsonOf(lateNotebook()));
  const entry = page.locator('li.material--notebook').first();
  const panel = await openPanel(entry);
  const saved = await download(page, () => panel.locator('[data-download="shn"]').click());

  const { mimetype, ...files } = fflate.unzipSync(new Uint8Array(saved.bytes));
  const text = fflate.strFromU8(files['caderno.json']).replace('Viagem de trem', 'Viagem de moto');
  files['caderno.json'] = fflate.strToU8(text);
  const changed = fflate.zipSync({ mimetype: [mimetype, { level: 0 }], ...files });
  await uploadFile(page, '#filesInput', { nome: 'alterado.shn', bytes: Buffer.from(changed) });
  await expect(
    page.getByText('O .shn foi alterado fora do app e não pode ser aberto.').first()
  ).toBeVisible();
  await expect(page.locator('li.material--notebook')).toHaveCount(1);
  await expect(entry).toContainText('Viagem de trem');
});

test('o painel e o resumo cabem em 320 px, no claro e no escuro', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await open(page, 'revisar');
  await uploadFile(page, '#filesInput', jsonOf(lateNotebook()));
  const panel = await openPanel(page.locator('li.material--notebook').first());
  await panel.getByText('O que vai em cada arquivo').click();
  await expect(panel.locator('[data-export-summary-table]')).toBeVisible();
  for (const colorScheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow, colorScheme).toBeLessThanOrEqual(0);
    await panel.screenshot({ path: test.info().outputPath(`painel-${colorScheme}.png`) });
    await checkAccessibility(page, `Painel em 320 px, ${colorScheme}`);
  }
});
