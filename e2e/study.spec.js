import {
  WORDS,
  open,
  endStudy,
  studyWords,
  expect,
  startStudy,
  test,
  checkAccessibility,
} from './support.js';

test('estuda uma lista de palavras até o fim da sessão', async ({ page }) => {
  await studyWords(page);
  await checkAccessibility(page, 'Estudo de palavras');
  for (const word of WORDS.slice(1)) {
    await page.click('#btnProximo');
    await expect(page.locator('#flashcardTexto')).toContainText(word, { ignoreCase: true });
  }
  await page.click('#btnAnterior');
  await expect(page.locator('#flashcardTexto')).toContainText(WORDS[1], { ignoreCase: true });
  await endStudy(page);
  await checkAccessibility(page, 'Resultado do estudo');
});

test('estuda as frases de um texto', async ({ page }) => {
  await open(page, 'texto');
  await page.fill('#textoTitulo', 'A short story');
  await page.selectOption('#textoIdioma', 'en-US');
  await page.fill(
    '#textoConteudo',
    'The sun rises early. Birds sing in the garden.\n\nWe drink coffee together.'
  );
  await page.click('#btnIrOuvir');
  await expect(page.locator('#abaOuvir')).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByText('Birds sing in the garden.').first()).toBeVisible();
  await expect(page.locator('#btnTocar')).toBeVisible();
  await checkAccessibility(page, 'Texto (Ouvir)');

  await page.click('#btnEstudarFrases');
  await expect(page.getByRole('heading', { name: 'Estudar frases' })).toBeVisible();
  await startStudy(page, 'The sun rises early');
  await page.click('#btnProximo');
  await expect(page.locator('#flashcardTexto')).toContainText('Birds sing in the garden');
});

test.describe('sem voz para o idioma do material', () => {
  test.use({ onlyPortugueseVoice: true });

  test('mostra os botões de áudio e avisa que falta a voz', async ({ page }) => {
    await open(page, 'palavras');
    await page.fill('#textoEntrada', WORDS.join('\n'));
    await page.click('#btnContinuar');
    await page.selectOption('#cfgIdioma', 'en-US');
    await page.click('.mais-opcoes__titulo');
    // O WebKit do Playwright não tem síntese de voz: o app avisa de outro jeito.
    const hasSynthesis = await page.evaluate(() => 'speechSynthesis' in window);
    await expect(page.locator('#cfgVozAviso')).toHaveText(
      hasSynthesis
        ? /^Nenhuma voz de Inglês \(EUA\) instalada/
        : 'Este navegador não oferece síntese de voz. Use Chrome, Edge ou Safari.'
    );

    await page.click('#btnIniciar');
    await expect(page.locator('#btnOuvir')).toBeVisible();
    await expect(
      page.getByText('Não há uma voz compatível com este idioma neste dispositivo.')
    ).toBeVisible();
  });
});
