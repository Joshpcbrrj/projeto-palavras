import { checkAccessibility, expect, open, test } from './support.js';
import { TYPES } from '../js/config.js';
import { createNotebookFromMaterial } from '../js/study/notebook-material.js';

/**
 * Sessão de erros (Prompt 4b, parte 2): começa na fila do dia, mistura itens de dois Cadernos,
 * grava as marcas e termina com o resumo. As datas de revisão do JSON baixado não mudam.
 */

// O relógio da página fica fixo: a data não vira no meio do teste.
const TODAY = new Date('2026-12-30T12:00:00-03:00');
const DUE = '2026-12-28';

function notebook(titulo, material) {
  const base = createNotebookFromMaterial(
    { tipo: TYPES.WORDS, titulo: `Conteúdo ${titulo}`, idioma: 'en-US', ...material },
    { titulo, hoje: new Date(2026, 11, 1, 9) }
  );
  return { ...base, sessoes: base.sessoes.map((lesson) => ({ ...lesson, dataRevisao: DUE })) };
}

const weak = { revisadoEm: '2026-12-20', revisarEm: '2026-12-21', nivel: 'fraca' };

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
  await expect(page.locator('[data-queue-session]')).toBeVisible();
}

test('praticar itens de dois Cadernos, ver o resumo e baixar sem mudar as datas', async ({
  page,
}) => {
  await openQueue(page, [
    notebook('Viagem', { itens: ['gate'], significados: ['portão'], progresso: [weak] }),
    notebook('Cozinha', { itens: ['knife'], significados: ['faca'] }),
  ]);
  const start = page.locator('[data-queue-session]');
  await expect(start).toContainText('1 item marcado "Revisar" nos Cadernos abertos.');
  await start.locator('[data-session-size]').selectOption('5');
  await checkAccessibility(page, 'Fila do dia com a sessão de erros');
  await start.getByRole('button', { name: 'Começar a sessão' }).click();

  const item = page.locator('[data-session-text]');
  for (const n of [1, 2]) {
    await expect(page.locator('.study__counter')).toHaveText(`Item ${n} de 2`);
    await expect(item).toBeFocused();
    const word = (await item.textContent()).trim();
    if (n === 1) await checkAccessibility(page, 'Sessão de erros, item');
    await page.getByRole('button', { name: 'Mostrar resposta' }).click();
    await expect(page.locator('[data-session-answer]')).toHaveText(
      word === 'gate' ? /portão/ : /faca/
    );
    if (n === 1) await checkAccessibility(page, 'Sessão de erros, resposta');
    const mark = word === 'gate' ? 'Entendi' : 'Revisar';
    await page.getByRole('button', { name: mark, exact: true }).click();
  }
  const summary = page.locator('[data-session-summary]');
  await expect(summary.getByRole('heading')).toHaveText('Sessão concluída. Itens praticados: 2');
  await expect(summary.getByRole('heading')).toBeFocused();
  await expect(summary).toContainText('Baixe os Cadernos para guardar as marcas');
  await expect(page.locator('[data-session-remaining] strong')).toHaveText(['knife']);
  await checkAccessibility(page, 'Sessão de erros, resumo');

  await summary.getByRole('button', { name: 'Ir para os Cadernos abertos' }).click();
  const card = page.locator('li.material--notebook').filter({ hasText: 'Viagem.json' });
  const panel = card.locator('[data-notebook-download]');
  const button = panel.locator('[data-download="json"]');
  // As marcas novas já deixam o painel aberto; clicar no título dele o fecharia
  await expect(button).toBeVisible();
  const [download] = await Promise.all([page.waitForEvent('download'), button.click()]);
  const chunks = [];
  for await (const chunk of await download.createReadStream()) chunks.push(chunk);
  const saved = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  expect(saved.versaoConteudo).toBe(2);
  expect(saved.sessoes[0]).toMatchObject({ dataRevisao: DUE, etapaRevisao: 0 });
  expect(saved.sessoes[0].conteudo.progresso).toEqual([{ ...weak, nivel: 'forte' }]);
  expect(saved.diasEstudo).toEqual(['2026-12-01']);
});

test('em 320 px, a sessão não alarga a página', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await openQueue(page, [
    notebook('Um título de Caderno bem comprido', {
      tipo: TYPES.SENTENCES,
      itens: ['Could you please tell me where the boarding gate for this flight is?'],
      significados: ['Você poderia me dizer onde fica o portão de embarque deste voo?'],
      progresso: [weak],
    }),
  ]);
  const overflow = () =>
    page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
  expect(await overflow()).toBeLessThanOrEqual(0);
  await page.locator('[data-session-start]').click();
  await page.getByRole('button', { name: 'Mostrar resposta' }).click();
  expect(await overflow()).toBeLessThanOrEqual(0);
  await page.getByRole('button', { name: 'Revisar', exact: true }).click();
  await expect(page.locator('[data-session-summary]')).toBeVisible();
  expect(await overflow()).toBeLessThanOrEqual(0);
});
