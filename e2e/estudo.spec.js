import {
  PALAVRAS,
  abrir,
  encerrarEstudo,
  estudarPalavras,
  expect,
  test,
  verificarAcessibilidade,
} from './apoio.js';

test('estuda uma lista de palavras até o fim da sessão', async ({ page }) => {
  await estudarPalavras(page);
  await verificarAcessibilidade(page, 'Estudo de palavras');
  for (const palavra of PALAVRAS.slice(1)) {
    await page.click('#btnProximo');
    await expect(page.locator('#flashcardTexto')).toContainText(palavra, { ignoreCase: true });
  }
  await page.click('#btnAnterior');
  await expect(page.locator('#flashcardTexto')).toContainText(PALAVRAS[1], { ignoreCase: true });
  await encerrarEstudo(page);
  await verificarAcessibilidade(page, 'Resultado do estudo');
});

test('estuda as frases de um texto', async ({ page }) => {
  await abrir(page, 'texto');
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
  await verificarAcessibilidade(page, 'Texto (Ouvir)');

  await page.click('#btnEstudarFrases');
  await expect(page.getByRole('heading', { name: 'Estudar frases' })).toBeVisible();
  await page.click('.mais-opcoes__titulo');
  await page.locator('#cfgAudio').uncheck({ force: true });
  await page.locator('#cfgEmbaralhar').uncheck({ force: true });
  await page.click('#btnIniciar');
  await expect(page.locator('#flashcardTexto')).toContainText('The sun rises early');
  await page.click('#btnPausar');
  await page.click('#btnProximo');
  await expect(page.locator('#flashcardTexto')).toContainText('Birds sing in the garden');
});

test.describe('sem voz para o idioma do material', () => {
  test.use({ soVozPortugues: true });

  test('mostra os botões de áudio e avisa que falta a voz', async ({ page }) => {
    await abrir(page, 'palavras');
    await page.fill('#textoEntrada', PALAVRAS.join('\n'));
    await page.click('#btnContinuar');
    await page.selectOption('#cfgIdioma', 'en-US');
    await page.click('.mais-opcoes__titulo');
    // O WebKit do Playwright não tem síntese de voz: o app avisa de outro jeito.
    const temSintese = await page.evaluate(() => 'speechSynthesis' in window);
    await expect(page.locator('#cfgVozAviso')).toHaveText(
      temSintese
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
