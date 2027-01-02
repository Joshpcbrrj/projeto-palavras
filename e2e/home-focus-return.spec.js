/**
 * Volta à tela inicial: o foco vai a quem abriu a tela, pelo link do topo e pelo "voltar" do
 * navegador, a partir de cada porta de entrada. E, em Revisar, limpar uma lista não perde o foco.
 *
 * Tudo pelo teclado: no WebKit, o clique não dá foco ao botão.
 */
import { readFileSync } from 'node:fs';
import { checkAccessibility, download, expect, open, test } from './support.js';

const notebook = {
  nome: 'a.json',
  bytes: readFileSync(new URL('../tests/fixtures/notebook-review-modes.json', import.meta.url)),
};
const text = { nome: 't.txt', bytes: Buffer.from('The house is big. I drink water every day.') };

async function press(control, key = 'Enter') {
  await control.focus();
  await control.press(key);
}

/** Aperta o botão e entrega o arquivo ao seletor que ele abre. */
async function choose(page, button, { nome: name, bytes: buffer }) {
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), press(button)]);
  await chooser.setFiles({ name, mimeType: 'application/octet-stream', buffer });
}

const pressOpener = (page, opener) => press(page.locator(opener));

/** Cada porta: quem abre (e recebe o foco na volta), a tela aberta e, se não for só apertar, como. */
const DOORS = {
  Idiomas: { opener: '[data-content-card="idiomas"]', hash: /#\/idiomas$/ },
  'um tipo de conteúdo': { opener: '[data-content-card="diario"]', hash: /#\/conteudo\/diario$/ },
  '"Mais tipos"': { opener: '[data-more-type="receita"]', hash: /#\/conteudo\/receita$/ },
  Frases: { opener: '[data-more-type="frases"]', hash: /#\/frases$/ },
  '"Abrir Caderno"': {
    opener: '[data-home-action="open"]',
    hash: /#\/revisar/,
    enter: (page, opener) => choose(page, page.locator(opener), notebook),
    ready: '#openNotebooksCard',
  },
  '"Editar Caderno"': {
    opener: '[data-home-action="edit"]',
    hash: /#\/revisar/,
    enter: async (page, opener) => {
      await choose(page, page.locator(opener), notebook);
      await expect(page.locator('dialog[open]')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.locator('dialog[open]')).toHaveCount(0);
    },
  },
  '"Criar Caderno"': {
    opener: '[data-home-action="create"]',
    hash: /#\/revisar/,
    enter: async (page, opener) => {
      await pressOpener(page, opener);
      const dialog = page.locator('dialog[open]');
      await dialog.locator('input[required], input[maxlength]').first().fill('Meu Caderno');
      await dialog.locator('textarea:visible').first().fill('casa');
      await press(dialog.getByRole('button', { name: 'Criar Caderno' }));
      await expect(dialog).toHaveCount(0);
    },
    ready: '#openNotebooksCard',
    unsaved: true,
  },
  '"Abrir conteúdo salvo"': {
    opener: '#btnOpenSaved',
    hash: /#\/conteudo\/livre$/,
    enter: async (page, opener) => {
      await open(page, 'conteudo/livre');
      await page.locator('[data-content-text]').fill('Um texto.');
      await press(page.locator('[data-content-save-toggle]'));
      const saved = await download(page, () => page.locator('[data-content-save="json"]').click());
      await open(page, '');
      await choose(page, page.locator(opener), saved);
    },
  },
  '"Ler" (visualizador)': {
    opener: 'button[data-content-card="ler"]',
    hash: /#\/arquivo$/,
    enter: async (page, opener) => {
      await pressOpener(page, opener);
      await choose(page, page.locator('[data-open-file="txt"]'), text);
    },
    ready: '[data-viewer] h1',
  },
  '"Apoie"': { opener: '.footer__support', hash: /#\/apoie$/ },
};

const WAYS = {
  'pelo link': (page) => press(page.locator('.back-link a').first()),
  'pelo "voltar" do navegador': (page) => page.goBack(),
};

for (const [door, { opener, hash, enter = pressOpener, ready, unsaved }] of Object.entries(DOORS)) {
  for (const [way, goBack] of Object.entries(WAYS)) {
    test(`${door}: a volta ${way} dá o foco a quem abriu`, async ({ page }) => {
      await open(page, '');
      await enter(page, opener);
      await expect(page).toHaveURL(hash);
      if (ready) await expect(page.locator(ready).first()).toBeVisible();
      await goBack(page);
      if (unsaved) await press(page.locator('dialog[open] button[value="sim"]'));
      await expect(page.locator('[data-home-action="open"]')).toBeVisible();
      await expect(page.locator(opener)).toBeFocused();
    });
  }
}

test('Frases aberta por Idiomas continua voltando a Idiomas', async ({ page }) => {
  await open(page, 'idiomas');
  const card = page.locator('#app a[href="#/frases"]');
  await press(card);
  await expect(page.locator('.back-link a')).toHaveText(/Voltar a Idiomas/);
  await WAYS['pelo link'](page);
  await expect(card).toBeFocused();
});

for (const [button, name] of [
  ['#btnClearNotebooks', 'Limpar cadernos'],
  ['#btnClearList', 'Limpar lista'],
]) {
  test(`"${name}" leva o foco à área de abrir arquivo`, async ({ page }) => {
    await open(page, 'revisar');
    await page.setInputFiles(
      '#filesInput',
      [notebook, text].map(({ nome: name, bytes: buffer }) => ({
        name,
        mimeType: 'application/octet-stream',
        buffer,
      }))
    );
    await press(page.locator(button));
    await expect(page.locator(button)).toHaveCount(0);
    await expect(page.locator('#fileArea')).toBeFocused();
    await checkAccessibility(page, `Revisar, depois de ${name}`);
  });
}
