/**
 * Service worker e uso sem rede (Decisão 54). Só no Chromium: é o único navegador em que
 * o Playwright controla o service worker e a falta de rede juntos. No Firefox e no Safari,
 * a validação continua manual (Prompt 45).
 */
import { readFileSync } from 'node:fs';

import {
  PALAVRAS,
  abrir,
  baixar,
  encerrarEstudo,
  enviarArquivo,
  estudarPalavras,
  expect,
  pacoteDoEpub,
  test,
} from './support.js';

const SW = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
const VERSAO = SW.match(/const VERSAO = '([^']+)';/)[1];
const ARQUIVOS_APP = [
  ...SW.match(/const ARQUIVOS_APP = \[([\s\S]*?)\];/)[1].matchAll(/'([^']+)'/g),
].map(([, caminho]) => caminho);

test.skip(({ browserName }) => browserName !== 'chromium', 'Service worker só no Chromium');
// Os testes mudam a versão do sw.js entregue pelo servidor: um de cada vez.
test.describe.configure({ mode: 'serial' });

/** Abre o app com o service worker e espera ele controlar a página. */
async function instalar(page) {
  await abrir(page, '', { sw: true });
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
}

const nomesDosCaches = (page) => page.evaluate(() => caches.keys());

test('instala e guarda os arquivos de ARQUIVOS_APP', async ({ page }) => {
  await instalar(page);
  expect(await nomesDosCaches(page)).toContain(`aprendendo-palavras-${VERSAO}`);
  const guardados = await page.evaluate(async (nome) => {
    const cache = await caches.open(nome);
    return (await cache.keys()).map((pedido) => new URL(pedido.url).pathname);
  }, `aprendendo-palavras-${VERSAO}`);
  const esperados = ARQUIVOS_APP.map((caminho) => new URL(caminho, 'http://x/').pathname);
  expect(guardados.sort()).toEqual(esperados.sort());
});

test.describe('versão nova publicada', () => {
  const NOVA = 'v0.0.0-e2e';
  test.afterEach(async ({ request }) => {
    await request.post('./__versao');
  });

  test('troca o cache e avisa que há versão nova', async ({ page, request }) => {
    await instalar(page);
    await request.post(`./__versao?v=${NOVA}`);
    await page.evaluate(async () => (await navigator.serviceWorker.getRegistration()).update());

    await expect(
      page.getByText('Nova versão disponível. Recarregue a página para atualizar.')
    ).toBeVisible();
    await expect.poll(() => nomesDosCaches(page)).toContain(`aprendendo-palavras-${NOVA}`);
    await expect.poll(() => nomesDosCaches(page)).not.toContain(`aprendendo-palavras-${VERSAO}`);
    // O cache das bibliotecas da CDN não depende da versão do app.
    expect(await nomesDosCaches(page)).toContain('aprendendo-palavras-cdn');
  });
});

test.describe('sem rede, com o app instalado', () => {
  // A voz do MP3 (Kokoro) precisa de rede: a falha de download aparece no console.
  test.use({ errosEsperados: [/ERR_INTERNET_DISCONNECTED|Failed to fetch|Kokoro|huggingface/i] });

  test('abre, estuda, revisa e gera PDF, EPUB e JSON', async ({ page, context }) => {
    await instalar(page);
    // As bibliotecas de PDF e EPUB vêm da CDN na instalação; sem elas, não há arquivos.
    await expect
      .poll(() =>
        page.evaluate(
          async () => (await (await caches.open('aprendendo-palavras-cdn')).keys()).length
        )
      )
      .toBe(4);

    await context.setOffline(true);
    await page.reload();
    await expect(page.getByRole('heading', { name: 'O que você quer estudar?' })).toBeVisible();

    await estudarPalavras(page);
    await encerrarEstudo(page);
    const pdf = await baixar(page, () => page.click('#btnExportar'));
    const epub = await baixar(page, () => page.click('#btnExportarEpub'));
    const json = await baixar(page, () => page.click('#btnSalvarProgresso'));
    expect(pdf.bytes.subarray(0, 5).toString()).toBe('%PDF-');
    expect(pacoteDoEpub(epub.bytes).itens.map((item) => item.toLowerCase())).toEqual(PALAVRAS);
    expect(JSON.parse(json.bytes.toString())).toBeTruthy();

    // Limite escrito na Decisão 54: o modelo da voz do MP3 (Kokoro) precisa de rede.
    await page.click('#btnExportarMp3');
    const dialogo = page.getByRole('dialog');
    await dialogo.getByRole('button', { name: 'Gerar MP3' }).click();
    await expect(dialogo.getByText(/Não foi possível carregar a voz Kokoro/)).toBeVisible({
      timeout: 30_000,
    });
    await dialogo.getByRole('button', { name: 'Fechar' }).click();

    await page.goto('about:blank');
    await page.goto('./?sw#/revisar');
    await enviarArquivo(page, '#entradaArquivos', pdf);
    await expect(page.locator('li.material').filter({ hasText: pdf.nome })).toContainText(
      `${PALAVRAS.length} palavras`
    );
  });
});
