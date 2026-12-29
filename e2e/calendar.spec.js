import { checkAccessibility, expect, open, test } from './support.js';
import { TYPES } from '../js/config.js';
import { addDays, isoDate } from '../js/core/utils.js';
import { createNotebookFromMaterial } from '../js/study/notebook-material.js';

/**
 * Calendário de revisões (Prompt 4): a faixa em "Continuar", as duas vistas, o filtro, a revisão
 * de um conteúdo de hoje com a data nova e o atalho do card "Cadernos abertos".
 */

// O relógio da página fica fixo: a data não vira no meio do teste, e o mês seguinte é conhecido.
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

/** Abre os Cadernos pela tela inicial e volta para ela. */
async function openNotebooks(page, notebooks) {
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
}

const chooseView = (page, name) =>
  page.locator('.segmented__option').filter({ hasText: name }).click();

test('da tela inicial ao calendário: vistas, mês, filtro, revisão e a data nova', async ({
  page,
}) => {
  await openNotebooks(page, [
    notebook('Viagem', [-2, 0, 5]),
    notebook('Cozinha', [1, 40]),
    { ...notebook('Recordação', [0]), revisao: { modo: 'nenhum' } },
  ]);
  await page.locator('a.brand').click();
  const strip = page.locator('[data-calendar-strip]');
  await expect(strip).toContainText(
    'Hoje: 2 conteúdos (1 atrasado) · Amanhã: 1 · Próximos 7 dias: 4'
  );
  await checkAccessibility(page, 'Tela inicial com a faixa do calendário');

  await strip.getByRole('button', { name: 'Abrir calendário' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Calendário de revisões');

  await chooseView(page, 'Próximos dias');
  await expect(page.locator('[data-day-card]')).toHaveCount(7);
  await expect(page.locator('[data-day-card="2026-12-30"]')).toContainText('Atrasado há 2 dias');
  await expect(page.locator('[data-calendar-review]')).toHaveCount(2);
  await checkAccessibility(page, 'Calendário, próximos dias');

  await chooseView(page, 'Mês');
  await expect(page.getByRole('table')).toBeVisible();
  await expect(page.locator('[data-grid-day="2026-12-30"]')).toHaveAttribute(
    'aria-current',
    'date'
  );
  await checkAccessibility(page, 'Calendário, mês');
  await page.locator('[data-grid-day="2026-12-30"]').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('[data-grid-day="2026-12-31"]')).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('[data-month-title]')).toHaveText('janeiro de 2027');
  await expect(page.locator('[data-grid-day="2027-01-01"]')).toBeFocused();
  await page.getByRole('button', { name: '4 de janeiro, 1 conteúdo' }).click();
  await expect(page.locator('[data-day-card="2027-01-04"]')).toContainText('Viagem 3');
  await expect(page.locator('[data-calendar-review]')).toHaveCount(0);

  // O Caderno de recordação, aberto junto, não entra no filtro.
  await expect(page.locator('[data-calendar-filter] option')).toHaveText([
    'Todos os Cadernos',
    'Viagem',
    'Cozinha',
  ]);
  await page.locator('[data-calendar-filter]').selectOption({ label: 'Cozinha' });
  await expect(page.locator('[data-grid-day="2027-01-04"]')).toHaveAccessibleName(
    '4 de janeiro, Sem revisões'
  );
  await page.locator('[data-calendar-filter]').selectOption({ label: 'Todos os Cadernos' });
  await page.locator('[data-month-today]').click();

  await page.getByRole('button', { name: 'Revisar · 1. Viagem 1 · Viagem' }).click();
  await expect(page.locator('[data-lesson-review]')).toContainText('Viagem');
  await page.locator('[data-finish-review]').click();
  await page.getByRole('dialog').getByRole('button', { name: 'Preciso rever' }).click();

  const card = page.locator('li.material--notebook').filter({ hasText: 'Viagem.json' });
  await card.getByRole('button', { name: 'Calendário de revisões' }).click();
  // Filtrado pelo Caderno: o conteúdo revisado saiu de hoje e está em amanhã.
  await expect(page.locator('[data-calendar-filter] option:checked')).toHaveText('Viagem');
  await expect(page.locator('[data-calendar-summary]')).toHaveText(
    'Hoje: 1 conteúdo · Amanhã: 1 · Próximos 7 dias: 3'
  );
  await chooseView(page, 'Próximos dias');
  await expect(page.locator('[data-day-card="2026-12-31"]')).toContainText('Viagem 1');
});

test('em 320 px, a faixa rola por dentro e a página não alarga', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await openNotebooks(page, [
    notebook('Um título de Caderno bem comprido', [-30, 0, 0, 0, 0, 0, 0]),
  ]);
  const overflow = () =>
    page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
  await page.locator('a.brand').click();
  const days = page.locator('.calendar-strip__days');
  await expect(days).toBeVisible();
  expect(await days.evaluate((list) => list.scrollWidth > list.clientWidth)).toBe(true);
  expect(await overflow()).toBeLessThanOrEqual(0);

  await page.locator('[data-calendar-day="2026-12-30"]').click();
  await expect(page.locator('[data-day-card="2026-12-30"] h2')).toBeFocused();
  await page.getByRole('button', { name: 'Mostrar mais 2' }).click();
  await expect(page.locator('[data-day-card="2026-12-30"] [data-calendar-lesson]')).toHaveCount(7);
  expect(await overflow()).toBeLessThanOrEqual(0);
  await chooseView(page, 'Mês');
  await expect(page.getByRole('table')).toBeVisible();
  expect(await overflow()).toBeLessThanOrEqual(0);
});
