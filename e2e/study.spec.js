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
    await page.click('#btnNext');
    await expect(page.locator('#flashcardText')).toContainText(word, { ignoreCase: true });
  }
  await page.click('#btnPrevious');
  await expect(page.locator('#flashcardText')).toContainText(WORDS[1], { ignoreCase: true });
  await endStudy(page);
  await checkAccessibility(page, 'Resultado do estudo');
});

test('estuda as frases de um texto', async ({ page }) => {
  await open(page, 'texto');
  await page.fill('#textTitle', 'A short story');
  await page.selectOption('#textLanguage', 'en-US');
  await page.fill(
    '#textContent',
    'The sun rises early. Birds sing in the garden.\n\nWe drink coffee together.'
  );
  await page.click('#btnGoListen');
  await expect(page.locator('#tabListen')).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByText('Birds sing in the garden.').first()).toBeVisible();
  await expect(page.locator('#btnPlay')).toBeVisible();
  await checkAccessibility(page, 'Texto (Ouvir)');

  await page.click('#btnStudySentences');
  await expect(page.getByRole('heading', { name: 'Estudar frases' })).toBeVisible();
  await startStudy(page, 'The sun rises early');
  await page.click('#btnNext');
  await expect(page.locator('#flashcardText')).toContainText('Birds sing in the garden');
});

test.describe('sem voz para o idioma do material', () => {
  test.use({ onlyPortugueseVoice: true });

  test('mostra os botões de áudio e avisa que falta a voz', async ({ page }) => {
    await open(page, 'palavras');
    await page.fill('#textInput', WORDS.join('\n'));
    await page.click('#btnContinue');
    await page.selectOption('#cfgLanguage', 'en-US');
    await page.click('.more-options__title');
    // O WebKit do Playwright não tem síntese de voz: o app avisa de outro jeito.
    const hasSynthesis = await page.evaluate(() => 'speechSynthesis' in window);
    await expect(page.locator('#cfgVoiceNotice')).toHaveText(
      hasSynthesis
        ? /^Nenhuma voz de Inglês \(EUA\) instalada/
        : 'Este navegador não oferece síntese de voz. Use Chrome, Edge ou Safari.'
    );

    await page.click('#btnStart');
    await expect(page.locator('#btnListen')).toBeVisible();
    await expect(
      page.getByText('Não há uma voz compatível com este idioma neste dispositivo.')
    ).toBeVisible();
  });
});

test.describe('nenhuma voz no navegador', () => {
  test.use({ noVoices: true });

  test('deixa de dizer "Carregando" e mostra como instalar uma voz', async ({ page }) => {
    await open(page, 'palavras');
    await page.fill('#textInput', WORDS.join('\n'));
    await page.click('#btnContinue');
    await page.selectOption('#cfgLanguage', 'en-GB');
    // O WebKit do Playwright não tem síntese de voz: o aviso fica com o seletor de voz.
    test.skip(
      !(await page.evaluate(() => 'speechSynthesis' in window)),
      'navegador sem síntese de voz'
    );

    // Depois do tempo de espera das vozes, o aviso aparece abaixo do idioma.
    const notice = page.locator('[data-voice-status]');
    await expect(notice).toContainText('Nenhuma voz de Inglês (Reino Unido) neste dispositivo.');
    await expect(notice).toContainText('O MP3 com o Kokoro funciona em inglês');
    await page.click('.more-options__title');
    await expect(page.locator('#cfgVoiceNotice')).toHaveText(
      /^Nenhuma voz de Inglês \(Reino Unido\) instalada/
    );

    await notice.getByText('Como instalar uma voz').click();
    await expect(notice.getByText('Feche e abra o navegador de novo.').first()).toBeVisible();
    await notice.getByText('Outros sistemas').click();
    await expect(notice.getByText('iPhone e iPad')).toBeVisible();
    await checkAccessibility(page, 'Configuração do estudo sem voz');

    // O aviso continua na sessão de estudo.
    await page.click('#btnStart');
    await expect(page.locator('[data-voice-status]')).toContainText('Nenhuma voz de Inglês');
  });
});
