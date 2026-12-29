import { readFileSync } from 'node:fs';
import { CDN } from '../js/config.js';
import { test, expect, open, download, uploadFile, readNotebook } from './support.js';

const markers = ['NuvemZeta731', 'BosqueAlfa827', 'NotaDelta512', 'CadernoGama613'];
const [title, text, note, notebook] = markers;
const libraries = Object.values(CDN);
const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
const files = [...sw.match(/const APP_FILES = \[([\s\S]*?)\];/)[1].matchAll(/'([^']+)'/g)].map(
  ([, file]) => file
);

function observe(context, baseURL) {
  const requests = [];
  context.on('request', (request) => {
    requests.push(
      (async () => {
        const url = request.url();
        const violations = [];
        if (new URL(url).origin !== new URL(baseURL).origin && !libraries.includes(url))
          violations.push('destino: ' + url);
        const parts = {
          url,
          headers: JSON.stringify(await request.allHeaders()),
          body: request.postData() ?? '',
        };
        for (const [part, value] of Object.entries(parts)) {
          if (markers.some((marker) => value.toLowerCase().includes(marker.toLowerCase())))
            violations.push(part + ': ' + url);
        }
        return violations;
      })()
    );
  });
  return async () => (await Promise.all(requests)).flat();
}

async function stored(page) {
  const result = await page.evaluate(async () => {
    const entries = [];
    for (const name of await caches.keys()) {
      const cache = await caches.open(name);
      for (const request of await cache.keys()) entries.push(request.url);
    }
    return {
      local: Object.keys(localStorage),
      session: Object.keys(sessionStorage),
      databases: indexedDB.databases ? await indexedDB.databases() : null,
      entries,
    };
  });
  if (result.databases === null) {
    test
      .info()
      .annotations.push({ type: 'limite', description: 'indexedDB.databases indisponível' });
    console.warn('indexedDB.databases indisponível');
    delete result.databases;
  }
  const allowed = new Set([...files.map((file) => new URL(file, page.url()).href), ...libraries]);
  return {
    ...result,
    entries: result.entries.filter((url) => !allowed.has(url)),
    cookies: await page.context().cookies(),
  };
}

async function checkStorage(page) {
  for (const [key, values] of Object.entries(await stored(page))) expect(values, key).toEqual([]);
}

test('dados locais ao criar, estudar, baixar e reabrir um Caderno com Nota', async ({
  page,
  context,
  baseURL,
  browserName,
}) => {
  const leaks = observe(context, baseURL);
  const spoken = [];
  await context.exposeFunction('recordSpeech', (value) => spoken.push(value));
  await context.addInitScript(() => {
    Object.defineProperty(window, 'speechSynthesis', {
      value: {
        getVoices: () => [
          { name: 'Online', voiceURI: 'online', lang: 'en-US', localService: false },
        ],
        cancel() {},
        speak(u) {
          window.recordSpeech(u.text);
        },
      },
    });
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { value: class {} });
  });
  // Só o Chromium expõe as requisições do service worker ao Playwright.
  const swEnabled = browserName === 'chromium';
  await open(page, '', { sw: swEnabled });
  if (swEnabled) {
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
    expect(await page.evaluate(async () => Boolean(await caches.match('./index.html')))).toBe(true);
  }
  await page.locator('[data-content-card="diario"]').click();
  await page.getByLabel('Título', { exact: true }).fill(title);
  await page.getByLabel('Texto', { exact: true }).fill(text);
  await page.getByLabel('Nota (opcional)').fill(note);
  await page.getByRole('button', { name: 'Adicionar ao caderno' }).click();
  await page.fill('#notebookTitle', notebook);
  await page.getByRole('button', { name: 'Adicionar', exact: true }).click();
  const card = page.locator('li.material--notebook').filter({ hasText: notebook });
  await expect(card).toContainText('1 conteúdo');
  // Diário não oferece revisão. Estude a mesma palavra sem fechar o Caderno.
  const study = await context.newPage();
  await open(study, 'palavras');
  await study.fill('#textInput', text);
  await study.click('#btnContinue');
  await study.selectOption('#cfgLanguage', 'en-US');
  await study.click('#btnStart');
  const dialog = study.getByRole('dialog', { name: 'Permitir o uso de vozes online?' });
  await dialog.getByText('Estudar sem áudio').click();
  await expect(study.locator('#flashcardText')).toContainText(text, { ignoreCase: true });
  await study.click('#btnEnd');
  await expect(study.getByRole('heading', { name: 'Sessão encerrada' })).toBeVisible();
  await checkStorage(study);
  const saved = await download(page, () =>
    card.getByRole('button', { name: 'Salvar meu Caderno' }).click()
  );
  expect((await readNotebook(saved)).sessoes[0].notaConteudo).toBe(note);
  await checkStorage(page);
  await open(page, 'revisar');
  await uploadFile(page, '#filesInput', saved);
  await expect(card).toContainText('1 conteúdo');
  await checkStorage(page);
  expect(spoken).toEqual([]);
  expect(await leaks()).toEqual([]);
});

test('detecta gravação deliberada', async ({ page }) => {
  await open(page);
  await page.evaluate(async (value) => {
    localStorage.setItem('prova', value);
    const cache = await caches.open('prova');
    await cache.put('/indevido', new Response(value));
  }, note);
  const result = await stored(page);
  expect(result.local).toEqual(['prova']);
  expect(result.entries).toEqual([new URL('/indevido', page.url()).href]);
});

test('detecta destino, endereço, cabeçalho e corpo sem sair do navegador', async ({
  page,
  context,
  baseURL,
}) => {
  // Página isolada para exercitar a sonda sem alterar a CSP do app.
  await page.route(baseURL, (route) =>
    route.fulfill({ contentType: 'text/html', body: '<title>Prova</title>' })
  );
  await page.goto(baseURL);
  const leaks = observe(context, baseURL);
  const url = 'https://probe.invalid/' + title;
  await page.route(url, (route) =>
    route.fulfill({ body: 'ok', headers: { 'Access-Control-Allow-Origin': '*' } })
  );
  await page.evaluate(
    ({ url, text, note }) =>
      fetch(url, { method: 'POST', headers: { Accept: text }, body: note }).then((r) => r.text()),
    { url, text, note }
  );
  expect(await leaks()).toEqual(
    ['destino', 'url', 'headers', 'body'].map((part) => part + ': ' + url)
  );
});
