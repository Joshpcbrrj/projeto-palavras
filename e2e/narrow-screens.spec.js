/**
 * Telas estreitas (Prompt 4e, parte 4): em 320, 360 e 400 px, nos 8 idiomas e nos dois temas, o
 * mês do calendário e o seletor de idioma do topo cabem na tela, sem sobreposição nem corte.
 */
import { TYPES, UI_LANGUAGES } from '../js/config.js';
import { createNotebookFromMaterial } from '../js/study/notebook-material.js';
import { checkAccessibility, expect, open, test } from './support.js';

const TODAY = '2026-12-30';
const TOTAL = 40;
const OVERDUE = 28;

/** Caderno com dois dígitos no total de hoje e nos atrasados. */
function busyNotebook() {
  const base = createNotebookFromMaterial(
    { tipo: TYPES.WORDS, titulo: 'Base', idioma: 'en-US', itens: ['water'] },
    { titulo: 'Viagem', hoje: new Date(2026, 11, 1, 9) }
  );
  const [lesson] = base.sessoes;
  return {
    ...base,
    sessoes: Array.from({ length: TOTAL }, (_, i) => ({
      ...lesson,
      id: crypto.randomUUID(),
      titulo: `Viagem ${i + 1}`,
      dataRevisao: i < OVERDUE ? '2026-12-20' : TODAY,
    })),
  };
}

async function openMonth(page) {
  await page.clock.setFixedTime(new Date(`${TODAY}T12:00:00-03:00`));
  await open(page);
  await page.setInputFiles('#notebookFiles', {
    name: 'viagem.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(busyNotebook())),
  });
  await expect(page.locator('li.material--notebook')).toHaveCount(1);
  await page.evaluate(() => (location.hash = '#/calendario'));
  await page.locator('.segmented__option').filter({ hasText: 'Mês' }).click();
  await expect(page.locator('.calendar-grid')).toBeVisible();
}

/** Problemas de posição na tela: a página, o dia de hoje, o topo e os 12 meses seguintes. */
function findProblems(today) {
  const problems = [];
  const textBox = (element) => {
    const range = document.createRange();
    range.selectNodeContents(element);
    return range.getBoundingClientRect();
  };
  const width = document.documentElement.clientWidth;
  const checkPage = (where) => {
    const extra = document.documentElement.scrollWidth - width;
    if (extra > 0) problems.push(`${where}: rolagem horizontal de ${extra} px`);
    for (const element of document.querySelectorAll('.top *, .calendar__month *')) {
      if (element.closest('.sr-only, svg, select')) continue;
      const box = element.getBoundingClientRect();
      if (box.width && (box.left < -0.5 || box.right > width + 0.5)) {
        problems.push(`${where}: ${element.className || element.tagName} fora da tela`);
      }
    }
    for (const text of document.querySelectorAll('.calendar__month-title, .calendar-grid th')) {
      if (textBox(text).width > text.getBoundingClientRect().width + 0.5) {
        problems.push(`${where}: "${text.textContent.trim()}" não cabe no próprio espaço`);
      }
    }
  };

  const day = document.querySelector(`[data-grid-day="${today}"]`);
  const cell = day.getBoundingClientRect();
  const texts = ['[aria-hidden]', '[data-count]', '.calendar-grid__overdue'].map((selector) =>
    textBox(day.querySelector(selector))
  );
  for (const [i, a] of texts.entries()) {
    if (a.left < cell.left || a.right > cell.right || a.bottom > cell.bottom) {
      problems.push(`dia: texto ${i + 1} sai da célula`);
    }
    for (const b of texts.slice(i + 1)) {
      const x = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      const y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (x > 0 && y > 0) problems.push(`dia: textos sobrepostos em ${y.toFixed(1)} px`);
    }
  }

  // Sem a seta do navegador, que ocupa um espaço diferente em cada um, o espaço do código é o
  // que sobra das margens internas.
  const select = document.querySelector('#uiLanguage');
  const style = getComputedStyle(select);
  if (style.appearance !== 'none') problems.push('idioma: a seta do navegador ocupa o campo');
  const canvas = document.createElement('canvas').getContext('2d');
  canvas.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  const code = canvas.measureText(select.selectedOptions[0].text.split(' ')[0]).width;
  const room = select.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  if (code > room) problems.push(`idioma: o código tem ${code} px e o espaço, ${room} px`);

  checkPage('mês atual');
  for (let i = 0; i < 12; i++) {
    document.querySelector('[data-month-step="1"]').click();
    checkPage(document.querySelector('[data-month-title]').textContent.trim());
  }
  document.querySelector('[data-month-today]').click();
  return problems;
}

for (const width of [320, 360, 400]) {
  for (const theme of ['light', 'dark']) {
    test(`em ${width} px, o mês e o topo cabem nos 8 idiomas (${theme})`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await openMonth(page);
      if (theme === 'dark') await page.click('#btnTheme');
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      const found = {};
      for (const [language, { code }] of Object.entries(UI_LANGUAGES)) {
        await page.selectOption('#uiLanguage', language);
        await expect(page.locator('html')).toHaveAttribute('lang', language);
        await expect(page.locator('#uiLanguage option:checked')).toContainText(code);
        const problems = await page.evaluate(findProblems, TODAY);
        if (problems.length) found[language] = problems;
      }
      expect(found).toEqual({});
      await checkAccessibility(page, `Calendário, mês em ${width} px (${theme})`);
    });
  }
}
