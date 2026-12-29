import { checkAccessibility, expect, open, test } from './support.js';
import { TYPES } from '../js/config.js';
import { addDays, isoDate } from '../js/core/utils.js';
import { createNotebookFromMaterial } from '../js/study/notebook-material.js';

/**
 * Fila do dia (Prompt 4b): três Cadernos abertos, o limite de dois conteúdos, a revisão dos dois
 * em sequência, o terceiro em "Para depois" e o download do Caderno revisado.
 */

// O relógio da página fica fixo: a data não vira no meio do teste.
const TODAY = new Date('2026-12-30T12:00:00-03:00');

/** Caderno de palavras com um conteúdo por deslocamento de dias a partir de hoje. */
function notebook(titulo, offsets) {
  const base = createNotebookFromMaterial(
    { tipo: TYPES.WORDS, titulo: 'Base', idioma: 'en-US', itens: ['water'] },
    { titulo, hoje: new Date(2026, 11, 1, 9) }
  );
  const [lesson] = base.sessoes;
  return {
    ...base,
    sessoes: offsets.map((offset, i) => ({
      ...lesson,
      id: crypto.randomUUID(),
      titulo: `${titulo} ${i + 1}`,
      dataRevisao: isoDate(addDays(new Date(2026, 11, 30), offset)),
    })),
  };
}

/** Abre os Cadernos, volta à tela inicial e entra na fila pela faixa. */
async function openQueue(page, notebooks) {
  await page.clock.setFixedTime(TODAY);
  await open(page);
  await page.setInputFiles(
    '#notebookFiles',
    notebooks.map((content) => ({
      name: `${content.titulo}.json`,
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(content)),
    }))
  );
  await expect(page.locator('li.material--notebook')).toHaveCount(notebooks.length);
  await page.locator('a.brand').click();
  await page.getByRole('button', { name: 'Revisar a fila do dia' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fila do dia');
}

/** Conclui a revisão aberta na tela de estudo. */
async function finish(page, answer) {
  await page.locator('[data-finish-review]').click();
  await page.getByRole('dialog').getByRole('button', { name: answer }).click();
}

test('três Cadernos, limite de dois: revisar os dois, ver o terceiro para depois e baixar', async ({
  page,
}) => {
  await openQueue(page, [
    notebook('Viagem', [-1, 3]),
    notebook('Cozinha', [-6]),
    notebook('Trabalho', [0]),
  ]);
  await expect(page.locator('[data-queue-summary]')).toHaveText(
    '3 conteúdos, 2 atrasados · Cadernos: 3'
  );
  await page.locator('[data-queue-limit]').selectOption('2');
  await expect(page.locator('[data-queue-now] li strong')).toHaveText([
    '1. Cozinha 1',
    '1. Viagem 1',
  ]);
  await expect(page.locator('[data-queue-later] li strong')).toHaveText(['1. Trabalho 1']);
  await checkAccessibility(page, 'Fila do dia, lista');

  await page.getByRole('button', { name: 'Revisar · 1. Cozinha 1 · Cozinha' }).click();
  await expect(page.locator('[data-lesson-review]')).toContainText('Cozinha');
  await finish(page, 'Lembrei');
  const next = page.locator('[data-queue-next]');
  await expect(next.getByRole('heading')).toHaveText('Próximo: 1. Viagem 1');
  await expect(next.getByRole('heading')).toBeFocused();
  await expect(next).toContainText('Concluídos: 1 de 2');
  await checkAccessibility(page, 'Fila do dia, próximo conteúdo');

  // Abandonar no meio não registra nada: o conteúdo continua sendo o próximo.
  await next.getByRole('button', { name: /^Revisar o próximo/ }).click();
  await expect(page.locator('[data-lesson-review]')).toContainText('Viagem');
  await page.goBack();
  await expect(next.getByRole('heading')).toHaveText('Próximo: 1. Viagem 1');

  await next.getByRole('button', { name: /^Revisar o próximo/ }).click();
  await expect(page.locator('[data-lesson-review]')).toContainText('Viagem');
  await finish(page, 'Preciso rever');
  const end = page.locator('[data-queue-end]');
  await expect(end.getByRole('heading')).toHaveText('Você concluiu os 2 conteúdos que escolheu.');
  await expect(end).toContainText('Viagem, Cozinha');
  await expect(page.locator('[data-queue-later] li strong')).toHaveText(['1. Trabalho 1']);
  await checkAccessibility(page, 'Fila do dia, limite concluído');

  await end.getByRole('button', { name: 'Ir para os Cadernos abertos' }).click();
  const card = page.locator('li.material--notebook').filter({ hasText: 'Cozinha.json' });
  await expect(card.locator('[data-reviewed-badge]')).toBeVisible();
  const panel = card.locator('[data-notebook-download]');
  const button = panel.locator('[data-download="json"]');
  if (!(await button.isVisible())) await panel.locator('summary').first().click();
  const [download] = await Promise.all([page.waitForEvent('download'), button.click()]);
  expect(download.suggestedFilename()).toMatch(/\.json$/);
  await expect(card.locator('[data-reviewed-badge]')).toHaveCount(0);
});

test('em 320 px, a fila não alarga a página', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await openQueue(page, [notebook('Um título de Caderno bem comprido', [-30, -2, 0])]);
  const overflow = () =>
    page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
  await page.locator('[data-queue-limit]').selectOption('2');
  expect(await overflow()).toBeLessThanOrEqual(0);
  await page.locator('[data-queue-review]').first().click();
  await finish(page, 'Lembrei');
  await expect(page.locator('[data-queue-next]')).toBeVisible();
  expect(await overflow()).toBeLessThanOrEqual(0);
});
