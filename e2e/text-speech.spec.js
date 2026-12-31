/**
 * Fala na tela Texto (Prompt 4e, parte 3): trocar de aba ou sair silencia a tradução, o teste
 * de voz e a frase da lacuna, sem aviso de falha. Uma falha real continua avisando.
 */
import { checkAccessibility, expect, open, test } from './support.js';

/** Voz simulada: a fala só termina com `cancel()`, que dispara `onerror`, como no navegador. */
async function installVoice(page) {
  await page.addInitScript(() => {
    const voices = ['en-US', 'pt-BR'].map((lang) => ({
      name: `Voz ${lang}`,
      voiceURI: lang,
      lang,
      localService: true,
    }));
    let current = null;
    window.speech = { spoken: [], interrupted: 0, fail: () => current.onerror() };
    // O aviso some sozinho: guarda todos os que apareceram.
    window.notices = [];
    new MutationObserver((mutations) => {
      for (const node of mutations.flatMap((mutation) => [...mutation.addedNodes])) {
        if (node.classList?.contains('toast')) window.notices.push(node.textContent);
      }
    }).observe(document, { childList: true, subtree: true });
    Object.defineProperty(window, 'speechSynthesis', {
      value: {
        getVoices: () => voices,
        get speaking() {
          return Boolean(current);
        },
        cancel() {
          const utterance = current;
          current = null;
          if (!utterance) return;
          utterance.onerror();
          window.speech.interrupted += 1;
        },
        speak(utterance) {
          if (utterance.volume === 0) return;
          current = utterance;
          window.speech.spoken.push(utterance.text);
        },
      },
    });
    Object.defineProperty(window, 'SpeechSynthesisUtterance', {
      value: class {
        constructor(text) {
          this.text = text;
        }
      },
    });
  });
}

async function openReader(page) {
  await installVoice(page);
  await open(page, 'texto');
  await page.fill('#textContent', 'The house is big. The water is cold.');
  await page.fill('#alignedTranslationText', 'A casa é grande.\nA água é fria.');
  await page.click('#btnGoListen');
  await page.selectOption('#readerLanguage', 'en-US');
  await page.selectOption('#readerTargetLanguage', 'pt-BR');
}

const notices = (page) => page.evaluate(() => window.notices);
const spoken = (page) => page.evaluate(() => window.speech.spoken.length);
const interrupted = (page) => page.evaluate(() => window.speech.interrupted);

async function startCloze(page) {
  await page.click('#btnClozeSentence');
  await page.click('#clozeListen');
}

const SPEECHES = [
  ['a tradução', (page) => page.click('[data-listen-translation="0"]')],
  ['o teste de voz', (page) => page.click('#readerVoiceTest')],
  ['a frase da lacuna', startCloze],
];

for (const [name, start] of SPEECHES) {
  test(`passar de Ouvir para Editar silencia ${name}, sem aviso`, async ({ page }) => {
    await openReader(page);
    await start(page);
    await expect.poll(() => spoken(page)).toBe(1);
    await page.click('#tabEdit');
    await expect(page.locator('#textContent')).toBeVisible();
    await expect.poll(() => interrupted(page)).toBe(1);
    expect(await notices(page)).toEqual([]);
  });

  test(`sair da tela silencia ${name}, sem aviso`, async ({ page }) => {
    await openReader(page);
    await start(page);
    await expect.poll(() => spoken(page)).toBe(1);
    await page.evaluate(() => (location.hash = '#/idiomas'));
    await page.getByRole('dialog').getByRole('button', { name: 'Sair sem salvar' }).click();
    await expect(page.locator('#readerText')).toHaveCount(0);
    await expect.poll(() => interrupted(page)).toBe(1);
    expect(await notices(page)).toEqual([]);
  });
}

test('na lacuna, ouvir de novo não avisa falha, mas uma falha real avisa', async ({ page }) => {
  await openReader(page);
  await startCloze(page);
  await expect.poll(() => spoken(page)).toBe(1);
  await page.click('#clozeListen');
  await expect.poll(() => spoken(page)).toBe(2);
  expect(await notices(page)).toEqual([]);

  await page.evaluate(() => window.speech.fail());
  await expect
    .poll(() => notices(page))
    .toEqual([expect.stringContaining('Não foi possível reproduzir a frase neste dispositivo.')]);
});

test('as abas Ouvir e Editar, com a tradução, passam no axe', async ({ page }) => {
  await openReader(page);
  await checkAccessibility(page, 'Ouvir, com a tradução');
  await page.click('#tabEdit');
  await checkAccessibility(page, 'Editar, com a tradução');
});
