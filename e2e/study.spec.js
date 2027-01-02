import {
  WORDS,
  download,
  holdVoices,
  open,
  endStudy,
  studyWords,
  expect,
  startStudy,
  test,
  checkAccessibility,
  toggle,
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
  await expect(page.getByRole('heading', { name: 'Idiomas · Frases' })).toBeVisible();
  await startStudy(page, 'The sun rises early');
  await page.click('#btnNext');
  await expect(page.locator('#flashcardText')).toContainText('Birds sing in the garden');
});

/** Responde a frase do ditado que está na tela e passa para a próxima. */
async function answerDictation(page, answer) {
  await page.fill('#dictationAnswer', answer);
  await page.click('#btnCheckDictation');
  await expect(page.locator('#dictationFeedback')).toContainText('Original');
  await page.click('#btnNext');
}

test('repete só o que faltou e volta ao resultado com todos os itens', async ({ page }) => {
  const sentences = ['The sun rises early', 'Birds sing here', 'We drink coffee'];
  await open(page, 'frases');
  await page.fill('#textInput', sentences.join('\n'));
  await page.click('#btnContinue');
  await page.selectOption('#cfgLanguage', 'en-US');
  await page.click('.more-options__title');
  await toggle(page, '#cfgAudio', false);
  await toggle(page, '#cfgShuffle', false);
  await toggle(page, '#cfgDictation', true);
  await page.click('#btnStart');

  await answerDictation(page, sentences[0]);
  await answerDictation(page, 'wrong');
  await answerDictation(page, 'wrong');
  await expect(page.getByRole('heading', { name: 'Estudo concluído!' })).toBeVisible();
  await checkAccessibility(page, 'Resultado com itens que faltaram');

  await page.getByRole('button', { name: 'Repetir só o que faltou (2)' }).click();
  await expect(page.getByText('Repetindo só o que faltou.')).toBeVisible();
  await expect(page.locator('#studyCounter')).toHaveText('Frase 1 de 2');
  await checkAccessibility(page, 'Rodada do que faltou');
  await page.click('#btnRevealDictation');
  const original = page.locator('#dictationFeedback .dictation-practice__line').first();
  const shown = (await original.innerText()).replace('Original: ', '').trim();
  await page.click('#btnNext');
  await answerDictation(
    page,
    sentences.slice(1).find((sentence) => sentence !== shown)
  );

  await expect(page.getByText('Você acertou 1 de 2. Ainda falta 1.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Rodada concluída' })).toBeFocused();
  await checkAccessibility(page, 'Fim da rodada');
  await page.getByRole('button', { name: 'Repetir o que ainda falta (1)' }).click();
  await answerDictation(page, shown);
  await expect(page.getByText('Você acertou tudo nesta rodada.')).toBeVisible();

  await page.getByRole('button', { name: 'Voltar ao resultado' }).click();
  await expect(page.getByRole('button', { name: 'Repetir só o que faltou (2)' })).toBeFocused();
  const { bytes } = await download(page, () => page.click('#btnSaveProgress'));
  const saved = JSON.parse(bytes.toString('utf8'));
  expect(saved.material.itens).toEqual(sentences);
  expect(saved.sessao.itens).toEqual(sentences);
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
        ? 'Nenhuma voz de Inglês (EUA) neste dispositivo.'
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

    // Depois do tempo de espera das vozes, o aviso aparece abaixo de "Iniciar estudo".
    const notice = page.locator('[data-voice-status]');
    await expect(notice).toContainText('Nenhuma voz de Inglês (Reino Unido) neste dispositivo.');
    await expect(notice).toContainText('O MP3 com o Kokoro funciona em inglês');
    await page.click('.more-options__title');
    await expect(page.locator('#cfgVoiceNotice')).toHaveText(
      'Nenhuma voz de Inglês (Reino Unido) neste dispositivo.'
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

test.describe('vozes que chegam com a configuração aberta', () => {
  /** Abre a configuração com as vozes ainda carregando (`holdVoices`). */
  async function openLoading(page) {
    await holdVoices(page);
    await open(page, 'palavras');
    await page.fill('#textInput', WORDS.join('\n'));
    await page.click('#btnContinue');
    await page.selectOption('#cfgLanguage', 'en-US');
  }

  /** Mira o botão, entrega as vozes e clica no mesmo ponto, como quem já ia tocar nele. */
  async function clickWhileVoicesArrive(page, lang) {
    const button = page.locator('#btnStart');
    await button.scrollIntoViewIfNeeded();
    const before = await button.boundingBox();
    await page.mouse.move(before.x + before.width / 2, before.y + before.height / 2);
    await page.evaluate(
      (lang) =>
        window.deliverVoices([{ name: 'Teste', voiceURI: 'teste', lang, localService: true }]),
      lang
    );
    await expect(page.locator('#cfgVoiceNotice')).not.toContainText('Carregando');
    const after = await button.boundingBox();
    expect(Math.abs(after.y - before.y)).toBeLessThan(1);
    await page.mouse.down();
    await page.mouse.up();
    await expect(page.locator('#flashcardText')).toBeVisible();
  }

  for (const [situation, lang] of [
    ['sem voz do idioma', 'pt-BR'],
    ['com voz do idioma', 'en-US'],
  ]) {
    test(`"Iniciar estudo" não sai do lugar, ${situation}`, async ({ page }) => {
      await openLoading(page);
      await clickWhileVoicesArrive(page, lang);
    });

    test(`"Iniciar estudo" não sai do lugar com "Mais opções" aberto, ${situation}`, async ({
      page,
    }) => {
      await openLoading(page);
      await page.click('.more-options__title');
      await clickWhileVoicesArrive(page, lang);
    });
  }

  test('"Iniciar estudo" não sai do lugar quando a página cabe na tela', async ({ page }) => {
    await page.setViewportSize({ width: page.viewportSize().width, height: 1400 });
    await openLoading(page);
    await clickWhileVoicesArrive(page, 'pt-BR');
  });
});
