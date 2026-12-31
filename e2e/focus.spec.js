/**
 * Foco visível (Prompt 4e, parte 1): andando com Tab e Shift+Tab, todo controle mostra um anel
 * com 3:1 ou mais nos dois temas, e a barra de baixo do celular não cobre o controle em foco.
 */
import { TYPES } from '../js/config.js';
import { createNotebookFromMaterial } from '../js/study/notebook-material.js';
import { checkAccessibility, expect, holdVoices, open, startStudy, test } from './support.js';

const notebook = createNotebookFromMaterial(
  { tipo: TYPES.WORDS, titulo: 'Viagem', idioma: 'en-US', itens: ['water', 'house'] },
  { titulo: 'Caderno do foco', hoje: new Date(2026, 11, 1, 9) }
);

async function openNotebook(page) {
  await open(page);
  await page.setInputFiles('#notebookFiles', {
    name: 'caderno.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(notebook)),
  });
  await expect(page.locator('li.material--notebook')).toHaveCount(1);
}

async function openStudySetup(page) {
  await open(page, 'palavras');
  await page.fill('#textInput', 'apple\nhouse\nwater');
  await page.click('#btnContinue');
}

const SCREENS = {
  Início: (page) => open(page),
  Texto: (page) => open(page, 'texto'),
  'Conteúdo novo': (page) => open(page, 'conteudo/receita'),
  'Configuração do estudo': async (page) => {
    await openStudySetup(page);
    await page.click('.more-options__title');
  },
  'Cartão de estudo': async (page) => {
    await openStudySetup(page);
    await startStudy(page, 'apple');
  },
  'Caderno aberto': openNotebook,
  Calendário: async (page) => {
    await openNotebook(page);
    await page.evaluate(() => (location.hash = '#/calendario'));
    await page.locator('.segmented__option').filter({ hasText: 'Mês' }).click();
    await expect(page.locator('.calendar-grid').first()).toBeVisible();
  },
};

/** O que a pessoa vê no controle em foco: contraste do anel, corte e altura sob a barra. */
function readFocus() {
  const active = document.activeElement;
  if (!active || active === document.body) return null;
  // Interruptores e opções são campos invisíveis: o anel fica no desenho ao lado. No seletor de
  // idioma do topo, fica na caixa.
  let shown = active;
  if (getComputedStyle(active).opacity === '0') shown = active.nextElementSibling;
  if (active.id === 'uiLanguage') shown = active.parentElement;

  const colors = (text) =>
    [...text.matchAll(/(rgba?|color)\(([^)]+)\)/g)].map(([, kind, body]) => {
      const n = body.match(/[\d.]+(?![\w-]*rgb)/g).map(Number);
      return kind === 'color' ? [...n.slice(0, 3).map((c) => c * 255), n[3] ?? 1] : [...n, 1];
    });
  const over = (top, under) =>
    [0, 1, 2].map((i) => top[i] * (top[3] ?? 1) + under[i] * (1 - (top[3] ?? 1)));
  const luminance = (color) => {
    const [r, g, b] = color.map((c) =>
      c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4
    );
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a, b) => {
    const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
    return (high + 0.05) / (low + 0.05);
  };

  const ancestors = [];
  for (let node = shown.parentElement; node; node = node.parentElement) ancestors.push(node);
  let backgrounds = [[255, 255, 255]];
  for (const node of [...ancestors].reverse()) {
    const style = getComputedStyle(node);
    const [flat] = colors(style.backgroundColor);
    if (flat) backgrounds = backgrounds.map((under) => over(flat, under));
    const stops = style.backgroundImage.includes('gradient') ? colors(style.backgroundImage) : [];
    if (stops.length) backgrounds = stops.map((stop) => over(stop, backgrounds[0]));
  }

  const style = getComputedStyle(shown);
  const width = style.outlineStyle === 'none' ? 0 : parseFloat(style.outlineWidth);
  const ring = colors(style.outlineColor)[0];
  const box = shown.getBoundingClientRect();
  const reach = width + parseFloat(style.outlineOffset);
  const clipped = ancestors.some((node) => {
    if (node === document.body || node === document.documentElement) return false;
    if (getComputedStyle(node).overflowX === 'visible') return false;
    const area = node.getBoundingClientRect();
    return box.left - reach < area.left - 0.5 || box.right + reach > area.right + 0.5;
  });
  const bar = document.querySelector('.nav-mobile');
  const top = bar.getBoundingClientRect();
  const covered =
    top.height && !bar.contains(active) && box.bottom > top.top && box.top < top.bottom
      ? Math.round(box.bottom - top.top)
      : 0;
  active.dataset.focusSeen = String(Number(active.dataset.focusSeen ?? 0) + 1);
  return {
    name: `${active.tagName.toLowerCase()}#${active.id}.${shown.className?.baseVal ?? shown.className}`,
    seen: Number(active.dataset.focusSeen),
    tag: active.tagName,
    ratio: width >= 2 ? Math.min(...backgrounds.map((b) => contrast(over(ring, b), b))) : 0,
    clipped,
    covered,
  };
}

/** Anda pela tela inteira com a tecla e devolve cada controle que recebeu o foco. */
async function walk(page, key) {
  await page.evaluate(() => {
    document.activeElement?.blur();
    window.scrollTo(0, 0);
    document.querySelectorAll('[data-focus-seen]').forEach((el) => delete el.dataset.focusSeen);
  });
  const controls = [];
  for (let i = 0; i < 120; i++) {
    await page.keyboard.press(key);
    await page.evaluate(
      () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
    );
    const control = await page.evaluate(readFocus);
    if (control?.seen > 1) break;
    if (control) controls.push(control);
  }
  expect(controls.length, 'controles alcançados pelo teclado').toBeGreaterThan(5);
  return controls;
}

test.beforeEach(({ page }) => page.emulateMedia({ reducedMotion: 'reduce' }));

for (const [screen, prepare] of Object.entries(SCREENS)) {
  test(`anel de foco visível nos dois temas: ${screen}`, async ({ page }) => {
    await prepare(page);
    for (const theme of ['claro', 'escuro']) {
      if (theme === 'escuro') await page.click('#btnTheme');
      const weak = (await walk(page, 'Tab')).filter((c) => c.ratio < 3 || c.clipped);
      expect(weak, `controles sem anel visível no tema ${theme}`).toEqual([]);
      await checkAccessibility(page, `${screen}, com foco, no tema ${theme}`);
    }
  });

  test(`a barra de baixo não cobre o controle em foco: ${screen}`, async ({ page }) => {
    await prepare(page);
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      for (const key of ['Tab', 'Shift+Tab']) {
        // Uma área de texto alta pode ter a base sob a barra: o navegador rola até o cursor.
        const hidden = (await walk(page, key)).filter((c) => c.covered && c.tag !== 'TEXTAREA');
        expect(hidden, `controles sob a barra em ${width} px, com ${key}`).toEqual([]);
      }
    }
  });
}

test('num diálogo com rolagem, o anel aparece inteiro', async ({ page }) => {
  await open(page);
  await page.setViewportSize({ width: 1280, height: 844 });
  await page.click('.home-card--create');
  const dialog = page.locator('dialog[open]');
  await expect(dialog).toBeVisible();
  expect(await dialog.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
  await dialog.evaluate((el) => (el.scrollTop = 0));
  const button = dialog.locator('.btn--primary');
  for (let i = 0; i < 60; i++) {
    if (await button.evaluate((el) => el === document.activeElement)) break;
    await page.keyboard.press('Tab');
  }
  await expect(button).toBeFocused();
  const room = await button.evaluate((el) => {
    const area = el.closest('dialog').getBoundingClientRect();
    return area.bottom - el.getBoundingClientRect().bottom;
  });
  // 3 px do anel e 2 px de folga, além da borda do diálogo.
  expect(room).toBeGreaterThanOrEqual(6);
  await checkAccessibility(page, 'Criar Caderno, com foco');
});

/** Telas em que o aviso de voz entra acima dos controles, e um controle perto da barra. */
const WITH_VOICE_NOTICE = {
  'Cartão de estudo': { prepare: SCREENS['Cartão de estudo'], control: '#studySpeed' },
  'Texto, em Ouvir': {
    prepare: async (page) => {
      await open(page, 'texto');
      await page.selectOption('#textLanguage', 'en-US');
      await page.fill('#textContent', 'The water is cold. The house is big.');
      await page.click('#tabListen');
    },
    control: '#btnPlay',
  },
};

for (const [screen, { prepare, control }] of Object.entries(WITH_VOICE_NOTICE)) {
  test(`o aviso de voz que chega tarde não tira do lugar o controle em foco: ${screen}`, async ({
    page,
  }) => {
    // Antes de abrir: ao estreitar a página já aberta, o WebKit refaz as linhas um quadro depois.
    await page.setViewportSize({ width: 390, height: 844 });
    await holdVoices(page);
    await prepare(page);
    // A entrada da tela a desloca alguns pixels até a animação acabar.
    await page
      .locator('.screen')
      .evaluate((screen) =>
        Promise.all(screen.getAnimations({ subtree: true }).map((entry) => entry.finished))
      );
    const field = page.locator(control);
    await field.focus();
    // Encostado na barra de baixo, como o Tab o deixa.
    await field.evaluate((el) => el.scrollIntoView({ block: 'end', behavior: 'instant' }));
    const notice = page.locator('[data-voice-status]');
    /** Entrega as vozes e devolve quanto o controle andou: na hora e nos quadros seguintes. */
    const deliver = (lang) =>
      field.evaluate(async (el, lang) => {
        const top = () => el.getBoundingClientRect().top;
        const before = top();
        window.deliverVoices([{ name: 'Teste', voiceURI: lang, lang, localService: true }]);
        const now = Math.abs(top() - before);
        await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
        return { now, later: Math.abs(top() - before) };
      }, lang);

    for (const [lang, visible] of [
      ['pt-BR', true],
      ['en-US', false],
    ]) {
      await expect(notice).toBeVisible({ visible: !visible });
      const moved = await deliver(lang);
      await expect(notice).toBeVisible({ visible });
      expect(moved.now).toBeLessThan(1);
      expect(moved.later).toBeLessThan(1);
      expect((await page.evaluate(readFocus)).covered).toBe(0);
    }
    await expect(field).toBeFocused();
    await checkAccessibility(page, `${screen}, com foco, depois do aviso de voz`);
  });
}
