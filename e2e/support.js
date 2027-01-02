/**
 * Apoio dos testes de ponta a ponta: a página de cada teste falha com erro no console,
 * erro de script ou violação da CSP; ajudantes para os fluxos, os downloads e o axe.
 */
import { readFile } from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';
import { test as base, expect } from '@playwright/test';
import * as fflate from 'fflate';

import { decodePackage } from '../js/contracts/package.js';
import { notebookToShn, readShn } from '../js/files/shn.js';
import { appendWrittenLesson, createWrittenNotebook } from '../js/study/written-lesson.js';
import { CDN_COPIES, readLibrary } from '../scripts/cdn-check.js';

export { expect };

/** Palavras fictícias usadas nos fluxos de estudo. */
export const WORDS = ['apple', 'house', 'water'];

const isCdn = (url) => /^(cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com)$/.test(url.hostname);

/**
 * Entrega as bibliotecas da CDN a partir de `node_modules` (os mesmos bytes, conferidos pelo
 * SRI e por `npm run cdn:check`): a CDN às vezes recusa as máquinas da CI com um desafio
 * contra robôs. Uma biblioteca nova sem cópia falha sempre, e não só quando a CDN recusa.
 */
async function serveLibraries(context) {
  await context.route(isCdn, async (route) => {
    const url = route.request().url();
    if (!CDN_COPIES[url]) {
      console.error(`Biblioteca sem cópia local em LIBRARY_FILES (scripts/cdn-check.js): ${url}`);
      return route.abort();
    }
    return route.fulfill({
      body: await readLibrary(url),
      contentType: 'text/javascript; charset=utf-8',
      headers: { 'Access-Control-Allow-Origin': '*' },
    });
  });
}

/** Para de entregar as cópias: sem rede, só vale o que o service worker guardou. */
export const stopServingLibraries = (context) => context.unroute(isCdn);

export const test = base.extend({
  context: async ({ context }, use) => {
    await serveLibraries(context);
    await use(context);
  },
  /** Simula um aparelho só com uma voz em português (o áudio depende do sistema). */
  onlyPortugueseVoice: [false, { option: true }],
  /** Simula um navegador com síntese de voz, mas sem nenhuma voz instalada (Prompt 19). */
  noVoices: [false, { option: true }],
  /** Mensagens de console que o teste espera (por exemplo, falhas de rede sem conexão). */
  expectedErrors: [[], { option: true }],

  page: async ({ page, browserName, onlyPortugueseVoice, noVoices, expectedErrors }, use) => {
    const problems = [];
    if (browserName === 'firefox') {
      // Defeito do Firefox (Playwright 1.65.2): depois de abrir um arquivo na tela Revisar,
      // ler `ariaLabelledByElements` da seção de apoio derruba a página. O app não usa essa
      // API, mas o axe usa para resolver `aria-labelledby`. Sem as propriedades, o axe lê os
      // atributos `aria-*`, com o mesmo resultado. Rever ao atualizar o Playwright.
      await page.addInitScript(() => {
        for (const name of Object.getOwnPropertyNames(Element.prototype)) {
          if (/^aria\w+Elements?$/.test(name)) delete Element.prototype[name];
        }
      });
    }
    await page.addInitScript(
      ({ onlyPortugueseVoice, noVoices }) => {
        // O tradutor embutido do Chromium baixa pacotes de idioma: fica fora dos testes,
        // como no Firefox e no Safari. A tradução precisa de rede (limite da Decisão 54).
        delete globalThis.Translator;
        // No protótipo, e não no objeto: o WebKit descarta o objeto `speechSynthesis` na coleta de
        // lixo e cria outro, sem a troca, e as vozes reais do aparelho voltavam no meio do teste.
        const fakeVoices = (list) => {
          Object.getPrototypeOf(speechSynthesis).getVoices = () => list;
        };
        if (onlyPortugueseVoice && globalThis.speechSynthesis) {
          const voice = { name: 'Voz de teste', lang: 'pt-BR', voiceURI: 'teste-pt-BR' };
          fakeVoices([{ ...voice, localService: true, default: true }]);
        }
        if (noVoices && globalThis.speechSynthesis) fakeVoices([]);
        document.addEventListener('securitypolicyviolation', (event) => {
          console.error(`CSP: ${event.violatedDirective} bloqueou ${event.blockedURI}`);
        });
      },
      { onlyPortugueseVoice, noVoices }
    );
    page.on('console', (message) => {
      if (message.type() !== 'error') return;
      const text = message.text();
      if (!expectedErrors.some((fallback) => fallback.test(text))) problems.push(text);
    });
    page.on('pageerror', (error) => problems.push(`Erro de script: ${error.message}`));
    await use(page);
    expect(problems, 'erros no console, de script ou da CSP').toEqual([]);
  },
});

/**
 * Abre o app numa página nova (sem passar pela confirmação de saída das telas).
 * @param {import('@playwright/test').Page} page
 * @param {string} [route] por exemplo, 'revisar'
 * @param {{ sw?: boolean }} [options] `sw` registra o service worker (em localhost, só com `?sw`)
 */
export async function open(page, route = '', { sw = false } = {}) {
  if (page.url() !== 'about:blank') await page.goto('about:blank');
  await page.goto(`./${sw ? '?sw' : ''}${route ? `#/${route}` : ''}`);
  await expect(page.locator('#app > *').first()).toBeVisible();
}

/**
 * Violações já conhecidas, que dependem de mudar o app e ficam para um PR `fix/...` próprio
 * (lista no G2 do docs/plans/PLANO-DE-MELHORIAS.md). `alvo` limita a pendência a um elemento; sem ele,
 * vale para a regra inteira. Cada ocorrência aparece como anotação no relatório do teste:
 * nada é desligado em silêncio. Ao corrigir no app, apagar a linha daqui.
 */
export const ACCESSIBILITY_EXCEPTIONS = Object.freeze([
  {
    rule: 'color-contrast',
    motivo:
      'G2: o texto secundário (--texto-3 e textos com opacidade) fica abaixo de 4,5:1 no tema claro e no escuro',
  },
  {
    rule: 'label-content-name-mismatch',
    target: '.brand',
    motivo: 'G2: o aria-label do link da marca não contém o slogan visível',
  },
]);

const pending = (rule, target) =>
  ACCESSIBILITY_EXCEPTIONS.find((p) => p.rule === rule && (!p.target || p.target === target));

/**
 * Verificação automática de acessibilidade da tela atual: nenhuma violação séria ou
 * crítica das regras WCAG 2.1 A e AA, fora as pendências listadas acima.
 * @param {import('@playwright/test').Page} page
 * @param {string} screen nome da tela, para a mensagem de erro
 */
export async function checkAccessibility(page, screen) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  const serious = [];
  for (const violation of violations) {
    if (violation.impact !== 'serious' && violation.impact !== 'critical') continue;
    for (const node of violation.nodes) {
      const target = node.target.join(' ');
      const known = pending(violation.id, target);
      if (known) {
        test.info().annotations.push({
          type: 'acessibilidade pendente',
          description: `${screen}: ${violation.id} em ${target} (${known.motivo})`,
        });
      } else {
        serious.push(`${violation.id} (${violation.impact}): ${target}`);
      }
    }
  }
  expect(serious, `violações de acessibilidade na tela ${screen}`).toEqual([]);
}

/**
 * Executa a ação e devolve o arquivo baixado.
 * @returns {Promise<{ nome: string, caminho: string, bytes: Buffer }>}
 */
export async function download(page, action) {
  const [download] = await Promise.all([page.waitForEvent('download'), action()]);
  const name = download.suggestedFilename();
  const path = test.info().outputPath(name);
  await download.saveAs(path);
  return { nome: name, path, bytes: await readFile(path) };
}

const FILE_TYPES = {
  shn: 'application/vnd.skillhnotes+zip',
  pdf: 'application/pdf',
  epub: 'application/epub+zip',
  json: 'application/json',
};

/**
 * Envia um arquivo baixado para um campo de arquivo. Vai o conteúdo, não o caminho: o WebKit
 * no Windows às vezes não consegue ler o arquivo pelo caminho (NotFoundError).
 * @param {{ nome: string, bytes: Buffer }} file
 */
export async function uploadFile(page, selector, { nome: name, bytes }) {
  const mimeType = FILE_TYPES[name.split('.').pop()];
  await page.setInputFiles(selector, { name: name, mimeType, buffer: bytes });
}

/**
 * Um Caderno ainda na versão 1, como o criado na visita: um teste começa dele, sem repetir na
 * tela os passos que outro teste já confere.
 * @param {{ titulo: string, tipo: string }} notebook
 * @param {object[]} lessons `tipo`, `idioma`, `texto`, `titulo`, `campos` e `etiquetas`
 */
export function buildNotebook({ titulo: title, tipo: type }, [first, ...rest]) {
  const created = createWrittenNotebook({
    titulo: title,
    tipo: type,
    idioma: first.idioma,
    licao: first,
  });
  const notebook = rest.reduce((current, lesson) => appendWrittenLesson(current, lesson), created);
  return { ...notebook, versaoConteudo: 1 };
}

/** O `.shn` de um Caderno, gerado pelo código do app, para `uploadFile`. */
export async function notebookFile(notebook) {
  return { nome: 'caderno.shn', bytes: Buffer.from(await notebookToShn(notebook, fflate)) };
}

/** O Caderno de um arquivo baixado: o `.shn`, lido e validado como no app, ou o JSON. */
export async function readNotebook({ nome: name, bytes }) {
  if (!name.endsWith('.shn')) return JSON.parse(bytes.toString());
  return (await readShn(new Uint8Array(bytes), fflate)).caderno;
}

/** Lê o pacote do app embutido num EPUB baixado (`<meta property="ap:pacote">`). */
export function epubPackage(bytes) {
  const opf = new TextDecoder().decode(
    fflate.unzipSync(new Uint8Array(bytes))['OEBPS/content.opf']
  );
  const encoded = opf.match(/<meta property="ap:pacote">([^<]+)<\/meta>/)?.[1];
  expect(encoded, 'pacote embutido no EPUB').toBeTruthy();
  return decodePackage(encoded);
}

/**
 * Liga ou desliga um alternador (checkbox ou rádio) pelo rótulo, como uma pessoa faria: o
 * `<input>` fica escondido atrás do desenho do alternador.
 */
export async function toggle(page, selector, on) {
  const field = page.locator(selector);
  if ((await field.isChecked()) !== on) {
    const id = await field.getAttribute('id');
    await page
      .locator(id ? `label[for="${id}"]` : `label:has(${selector})`)
      .first()
      .click();
  }
  await expect(field).toBeChecked({ checked: on });
}

/**
 * Na configuração do estudo: desliga o áudio automático (a voz depende do sistema) e a
 * ordem aleatória, põe 30 s entre os itens, começa e pausa a sessão no primeiro cartão.
 */
export async function startStudy(page, first) {
  await page.click('.more-options__title');
  await toggle(page, '#cfgAudio', false);
  await toggle(page, '#cfgShuffle', false);
  // Sem áudio, a sessão avança sozinha no fim da pausa entre os itens. Com a pausa padrão, de 2 s, ela
  // passava à frente do clique em "Pausar" numa máquina lenta (visto no trace do WebKit na CI).
  await page.fill('#cfgPause', '30');
  await page.press('#cfgPause', 'Tab');
  await expect(page.locator('#cfgPause')).toHaveValue('30');
  await page.click('#btnStart');
  await expect(page.locator('#flashcardText')).toContainText(first, { ignoreCase: true });
  await page.click('#btnPause');
}

/** Estuda uma lista de palavras em inglês, com a sessão pausada no primeiro cartão. */
export async function studyWords(page, words = WORDS) {
  await open(page, 'palavras');
  await page.fill('#textInput', words.join('\n'));
  await page.click('#btnContinue');
  await page.selectOption('#cfgLanguage', 'en-US');
  await startStudy(page, words[0]);
}

/** Deixa as vozes carregando até `window.deliverVoices(vozes)`, chamada antes de abrir o app. */
export async function holdVoices(page) {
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
}

/** Encerra o estudo, abre "Opções dos arquivos" e marca "todos" os itens para os arquivos. */
export async function endStudy(page) {
  await page.click('#btnEnd');
  await expect(page.getByRole('heading', { name: 'Sessão encerrada' })).toBeVisible();
  await page.locator('[data-study-outputs] [data-more-options] > summary').click();
  await toggle(page, 'input[type=radio][value=todos]', true);
}
