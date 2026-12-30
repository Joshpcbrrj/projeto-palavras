import { test, expect, open, checkAccessibility, WORDS } from './support.js';

async function prepare(page, unknown = false) {
  await page.addInitScript((unknown) => {
    const voices = [
      { name: 'Clara Natural', voiceURI: 'clara', lang: 'en-US', localService: false },
      { name: 'Ana', voiceURI: 'ana', lang: 'en-US', localService: true },
    ];
    if (unknown) voices.splice(0, 2, { name: 'Teste', voiceURI: 'teste', lang: 'en-US' });
    window.spoken = [];
    Object.defineProperty(window, 'speechSynthesis', {
      value: {
        getVoices: () => voices,
        cancel() {},
        speak(u) {
          window.spoken.push(u.voice.name);
          u.onend?.();
        },
      },
    });
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { value: class {} });
  }, unknown);
  await open(page, 'palavras');
  await page.fill('#textInput', WORDS.join('\n'));
  await page.click('#btnContinue');
  await page.selectOption('#cfgLanguage', 'en-US');
  await page.click('.more-options__title');
  const trigger = page.locator('#cfgVoiceTest');
  await trigger.focus();
  await trigger.press('Enter');
  return trigger;
}

test('a voz online aguarda autorização e o diálogo devolve o foco', async ({ page }) => {
  const trigger = await prepare(page);
  const dialog = page.getByRole('dialog', { name: 'Permitir o uso de vozes online?' });
  await expect(dialog).toHaveAccessibleDescription(/Clara Natural.*fornecedor da voz/);
  await expect(dialog.getByText('Cancelar')).toBeFocused();
  await expect(dialog.getByText('Usar voz local (Ana)')).toBeVisible();
  await checkAccessibility(page, 'Consentimento das vozes');
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await trigger.press('Enter');
  await expect(dialog).toBeVisible();
  expect(await page.evaluate(() => window.spoken)).not.toContain('Clara Natural');
  await dialog.getByText('Permitir vozes online').click();
  await expect.poll(() => page.evaluate(() => window.spoken)).toContain('Clara Natural');
  await expect(trigger).toBeFocused();
});

test('origem incerta no tema escuro permite recusar sem insistência', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  const trigger = await prepare(page, true);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toHaveAccessibleDescription(/não informou.*fornecedor/);
  await expect(dialog.getByRole('button')).toHaveCount(3);
  await checkAccessibility(page, 'Origem incerta da voz');
  await dialog.getByText('Estudar sem áudio').click();
  await expect(trigger).toBeFocused();
  await trigger.press('Enter');
  await expect(dialog).toHaveCount(0);
  expect(await page.evaluate(() => window.spoken)).toEqual([]);
});

// Temporário: prova da repetição na CI.
