/**
 * Foco que volta (Prompt 4e, parte 2): quando um diálogo ou o card de um Caderno é redesenhado,
 * o foco fica no mesmo controle ou, se ele não existe mais, no equivalente.
 *
 * Tudo pelo teclado: no WebKit, o clique não dá foco ao botão.
 */
import { readFileSync } from 'node:fs';
import * as fflate from 'fflate';
import { generateNotebookEpub } from '../js/epub/notebook.js';
import {
  checkAccessibility,
  endStudy,
  expect,
  open,
  studyWords,
  test,
  uploadFile,
} from './support.js';

const fixture = JSON.parse(
  readFileSync(new URL('../tests/fixtures/notebook-review-modes.json', import.meta.url), 'utf8')
);
const fileOf = (nome, notebook) => ({ nome, bytes: Buffer.from(JSON.stringify(notebook)) });

/** O Caderno sem a cópia dos dados: o app oferece "Refazer o Caderno". */
const lightFile = () => ({
  nome: 'leve.epub',
  bytes: Buffer.from(generateNotebookEpub(fixture, { zipSync: fflate.zipSync }).bytes),
});

async function press(control, key = 'Enter') {
  await control.focus();
  await control.press(key);
}

async function openNotebook(page) {
  await open(page, 'revisar');
  await uploadFile(page, '#filesInput', fileOf('a.json', fixture));
  await expect(page.locator('li.material--notebook')).toHaveCount(1);
}

/** Um segundo arquivo do mesmo Caderno, com outro título no primeiro conteúdo. */
async function openCopy(page, version = fixture.versaoConteudo) {
  const copy = { ...structuredClone(fixture), versaoConteudo: version };
  copy.sessoes[0].titulo = 'Outro título';
  await openNotebook(page);
  await uploadFile(page, '#filesInput', fileOf('b.json', copy));
}

const dialogs = (page) => page.locator('dialog[open]');
const editButton = (page) => page.locator('[data-edit-notebook="0"]');

test('MP3: mudar uma opção mantém o foco nela', async ({ page }) => {
  await studyWords(page);
  await endStudy(page);
  const opener = page.locator('#btnExportMp3');
  await press(opener);
  for (const [selector, value] of [
    ['#mp3Preset', 'shadowing'],
    ['#mp3Repetitions', '3'],
    ['#mp3Pause', '1500'],
  ]) {
    const field = page.locator(selector);
    await field.focus();
    await field.selectOption(value);
    await expect(field).toHaveValue(value);
    await expect(field).toBeFocused();
  }
  for (const selector of ['#mp3Numbered', '#mp3Random', '#mp3ShadowingPause', '#mp3Preview']) {
    const box = page.locator(selector);
    const before = await box.isChecked();
    await press(box, 'Space');
    await expect(box).toBeChecked({ checked: !before });
    await expect(box).toBeFocused();
  }
  await checkAccessibility(page, 'Exportar MP3, com as opções mudadas');
  await page.keyboard.press('Escape');
  await expect(opener).toBeFocused();
});

test('Notas: depois de uma mudança, fechar volta ao botão das notas', async ({ page }) => {
  await openNotebook(page);
  const button = page.locator('[data-notebook-notes="0"]');
  await press(button);
  await press(page.locator('[data-notes-enabled]'), 'Space');
  await page.keyboard.press('Escape');
  await expect(dialogs(page)).toHaveCount(0);
  await expect(button).toBeFocused();
});

test('Editar conteúdo: salvar e fechar volta ao "Editar" do mesmo conteúdo', async ({ page }) => {
  await openNotebook(page);
  await press(page.locator('[data-notebook-lessons] > summary'));
  const button = page.locator('[data-edit-lesson]').nth(1);
  await press(button);
  await page.locator('dialog [data-content-note]').fill('aula de sexta');
  await press(page.locator('[data-save-edit]'));
  await expect(page.locator('[data-new-version]')).toBeVisible();
  // O foco fica no diálogo novo, e não no card por trás dele.
  await expect(page.locator('dialog :focus')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(dialogs(page)).toHaveCount(0);
  await expect(button).toBeFocused();
  await checkAccessibility(page, 'Caderno aberto, com um conteúdo editado');
});

test('Editar Caderno: desistir de escolher o conteúdo volta ao "Editar Caderno"', async ({
  page,
}) => {
  await openNotebook(page);
  await press(editButton(page));
  await press(page.locator('[data-edit-content]'));
  await expect(page.locator('dialog [data-choice]').first()).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialogs(page)).toHaveCount(0);
  await expect(editButton(page)).toBeFocused();
});

test('Comparar: aplicar leva ao "Editar Caderno" do Caderno combinado', async ({ page }) => {
  await openCopy(page);
  await press(page.locator('[data-conflict-compare]'));
  await press(page.locator('[data-conflict-next]'));
  await press(page.locator('[data-conflict-apply]'));
  await expect(page.locator('[data-combined-badge]')).toBeVisible();
  await expect(editButton(page)).toBeFocused();
});

test('Comparar versões: aplicar não perde o foco', async ({ page }) => {
  await openCopy(page, fixture.versaoConteudo + 1);
  await press(page.locator('[data-compare-version]').first());
  await press(page.locator('[data-conflict-next]'));
  await press(page.locator('[data-conflict-apply]'));
  await expect(page.locator('[data-combined-badge]')).toBeVisible();
  await expect(editButton(page)).toBeFocused();
});

for (const side of ['a', 'b']) {
  test(`Continuar só com ${side.toUpperCase()} leva ao "Editar Caderno"`, async ({ page }) => {
    await openCopy(page);
    await press(page.locator(`[data-conflict-keep="${side}"]`));
    await expect(page.locator('[data-conflict-panel]')).toHaveCount(0);
    await expect(editButton(page)).toBeFocused();
  });
}

/** Onde existe "Refazer o Caderno": como chegar, o botão e o destino depois de confirmar. */
const REBUILD = {
  'no card': {
    prepare: async (page) => {
      await open(page, 'revisar');
      await uploadFile(page, '#filesInput', lightFile());
    },
    button: '[data-recover-notebook]',
    after: '[data-edit-notebook="0"]',
  },
  'no Gerenciar': {
    prepare: async (page) => {
      await open(page, 'gerenciar-epub');
      await uploadFile(page, '#manageFiles', lightFile());
    },
    button: '[data-rebuild-json]',
    after: '[data-action="edit-notebook"]',
  },
  'ao incrementar': {
    prepare: async (page) => {
      await open(page, 'texto');
      await page.fill('#textContent', 'Hello there.');
      await press(page.locator('#btnAppendNotebook'));
      await uploadFile(page, '#uploadedNotebook', lightFile());
    },
    button: '[data-rebuild-json]',
    after: '[data-lesson-type-select]',
  },
};

for (const [place, { prepare, button, after }] of Object.entries(REBUILD)) {
  test(`Refazer o Caderno ${place}: o foco volta ao cancelar e segue ao confirmar`, async ({
    page,
  }) => {
    await prepare(page);
    const rebuild = page.locator(button);
    const confirm = page.locator('dialog', { has: page.locator('[data-recovery-losses]') });
    await press(rebuild);
    await expect(confirm).toBeVisible();
    await press(confirm.locator('button[value="nao"]'));
    await expect(confirm).toHaveCount(0);
    await expect(rebuild).toBeFocused();

    await press(rebuild);
    await press(confirm.locator('button[value="sim"]'));
    await expect(rebuild).toHaveCount(0);
    await expect(page.locator(after)).toBeFocused();
    await checkAccessibility(page, `Caderno refeito ${place}`);
  });
}
