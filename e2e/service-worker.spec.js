/**
 * Service worker e uso sem rede (Decisão 54). Só no Chromium: é o único navegador em que
 * o Playwright controla o service worker e a falta de rede juntos. No Firefox e no Safari,
 * a validação continua manual (Prompt 45).
 */
import { readFileSync } from 'node:fs';

import {
  WORDS,
  open,
  download,
  endStudy,
  uploadFile,
  studyWords,
  expect,
  epubPackage,
  stopServingLibraries,
  test,
} from './support.js';

const SW = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
const VERSION = SW.match(/const VERSION = '([^']+)';/)[1];
const APP_FILES = [...SW.match(/const APP_FILES = \[([\s\S]*?)\];/)[1].matchAll(/'([^']+)'/g)].map(
  ([, path]) => path
);

test.skip(({ browserName }) => browserName !== 'chromium', 'Service worker só no Chromium');
// Os testes mudam a versão do sw.js entregue pelo servidor: um de cada vez.
test.describe.configure({ mode: 'serial' });

/** Abre o app com o service worker e espera ele controlar a página. */
async function install(page) {
  await open(page, '', { sw: true });
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
}

const cacheNames = (page) => page.evaluate(() => caches.keys());

test('instala e guarda os arquivos de APP_FILES', async ({ page }) => {
  await install(page);
  expect(await cacheNames(page)).toContain(`aprendendo-palavras-${VERSION}`);
  const saved = await page.evaluate(async (name) => {
    const cache = await caches.open(name);
    return (await cache.keys()).map((request) => new URL(request.url).pathname);
  }, `aprendendo-palavras-${VERSION}`);
  const expected = APP_FILES.map((path) => new URL(path, 'http://x/').pathname);
  expect(saved.sort()).toEqual(expected.sort());
});

test.describe('versão nova publicada', () => {
  const NEW = 'v0.0.0-e2e';
  test.afterEach(async ({ request }) => {
    await request.post('./__versao');
  });

  test('troca o cache e avisa que há versão nova', async ({ page, request }) => {
    await install(page);
    await request.post(`./__versao?v=${NEW}`);
    await page.evaluate(async () => (await navigator.serviceWorker.getRegistration()).update());

    await expect(
      page.getByText('Nova versão disponível. Recarregue a página para atualizar.')
    ).toBeVisible();
    await expect.poll(() => cacheNames(page)).toContain(`aprendendo-palavras-${NEW}`);
    await expect.poll(() => cacheNames(page)).not.toContain(`aprendendo-palavras-${VERSION}`);
    // O cache das bibliotecas da CDN não depende da versão do app.
    expect(await cacheNames(page)).toContain('aprendendo-palavras-cdn');
  });
});

test.describe('sem rede, com o app instalado', () => {
  // A voz do MP3 (Kokoro) precisa de rede: a falha de download aparece no console.
  test.use({ expectedErrors: [/ERR_INTERNET_DISCONNECTED|Failed to fetch|Kokoro|huggingface/i] });

  test('abre, estuda, revisa e gera PDF, EPUB e JSON', async ({ page, context }) => {
    await install(page);
    // As bibliotecas de PDF e EPUB entram no cache na instalação; sem elas, não há arquivos.
    await expect
      .poll(() =>
        page.evaluate(
          async () => (await (await caches.open('aprendendo-palavras-cdn')).keys()).length
        )
      )
      .toBe(4);

    await stopServingLibraries(context);
    await context.setOffline(true);
    await page.reload();
    await expect(page.getByRole('heading', { name: 'O que você quer fazer hoje?' })).toBeVisible();

    await studyWords(page);
    await endStudy(page);
    const pdf = await download(page, () => page.click('#btnExport'));
    const epub = await download(page, () => page.click('#btnExportEpub'));
    const json = await download(page, () => page.click('#btnSaveProgress'));
    expect(pdf.bytes.subarray(0, 5).toString()).toBe('%PDF-');
    expect(epubPackage(epub.bytes).itens.map((item) => item.toLowerCase())).toEqual(WORDS);
    expect(JSON.parse(json.bytes.toString())).toBeTruthy();

    // Limite escrito na Decisão 54: o modelo da voz do MP3 (Kokoro) precisa de rede.
    await page.click('#btnExportMp3');
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('button', { name: 'Gerar MP3' }).click();
    await expect(dialog.getByText(/Não foi possível carregar a voz Kokoro/)).toBeVisible({
      timeout: 30_000,
    });
    await dialog.getByRole('button', { name: 'Fechar' }).click();

    await page.goto('about:blank');
    await page.goto('./?sw#/revisar');
    await uploadFile(page, '#filesInput', pdf);
    await expect(page.locator('li.material').filter({ hasText: pdf.nome })).toContainText(
      `${WORDS.length} palavras`
    );
  });
});
