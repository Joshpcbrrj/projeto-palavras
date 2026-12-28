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
  /** Abre a configuração com as vozes ainda carregando; `window.deliverVoices` as entrega. */
  async function openLoading(page) {
    // Síntese simulada também no WebKit, que não tem uma no Playwright.
    await page.addInitScript(() => {
      // O prazo de `VoiceManager.carregar` (2,5 s) não vence: numa máquina lenta, o aviso
      // entraria antes de o teste entregar as vozes.
      const { setTimeout } = window;
      window.setTimeout = (run, ms, ...args) =>
        ms === 2500 ? 0 : setTimeout.call(window, run, ms, ...args);
      const listeners = new Set();
      let list = [];
      Object.defineProperty(window, 'speechSynthesis', {
        value: {
          getVoices: () => list,
          addEventListener: (type, listener) => listeners.add(listener),
          cancel() {},
          speak() {},
        },
      });
      Object.defineProperty(window, 'SpeechSynthesisUtterance', { value: class {} });
      window.deliverVoices = (voices) => {
        list = voices;
        listeners.forEach((listener) => listener());
      };
    });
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
