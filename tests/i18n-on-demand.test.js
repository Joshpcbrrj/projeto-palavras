/**
 * Idiomas sob demanda (Estabilização 10, Decisão 92): cada teste começa com um registro novo,
 * sem nenhum catálogo preparado, como o app ao abrir. O `tests/setup.js` prepara os oito
 * idiomas só na instância dos outros testes.
 */
import { beforeEach, describe, expect, test, vi } from 'vitest';
import * as fflate from 'fflate';
import { JSDOM } from 'jsdom';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { TYPES } from '../js/config.js';

// O pdf.js precisa do `ReadableStream` do Node: o arquivo roda fora da VM (pool `threads`),
// como os outros testes que leem PDF com o jsdom.
globalThis.DOMParser ??= new JSDOM().window.DOMParser;

const saved = vi.hoisted(() => []);
vi.mock('../js/pdf/libs.js', async (importOriginal) => {
  const { jsPDF: RealJsPdf } = await import('jspdf');
  // O jsPDF define `save` em cada instância; trocá-lo evita gravar em disco.
  function JsPdfThatSaves(...args) {
    const doc = new RealJsPdf(...args);
    doc.save = (name) => saved.push({ nome: name, bytes: doc.output('arraybuffer') });
    return doc;
  }
  return { ...(await importOriginal()), getJsPdf: async () => JsPdfThatSaves };
});

const nativeStructuredClone = globalThis.structuredClone;
// O pdf.js em processo, no Node, recusa a lista de transferência do structuredClone nativo.
globalThis.structuredClone = (value) => nativeStructuredClone(value);
vi.setConfig({ testTimeout: 30000 });

const TODAY = new Date(2026, 11, 20);

/** Módulos de uma instância nova do app (registro de idiomas vazio). */
async function freshApp() {
  vi.resetModules();
  const i18n = await import('../js/services/i18n.js');
  const { settings } = await import('../js/services/settings.js');
  settings._reset();
  return { i18n, settings };
}

/** Importadores falsos, controlados pelo teste: cada chamada devolve uma promessa pendente. */
function controlledLoaders() {
  const calls = [];
  const loaders = new Proxy(
    {},
    {
      get: (_target, language) => () =>
        new Promise((resolve, reject) => {
          calls.push({
            language,
            resolve: () => import(`../js/i18n/${language}.js`).then((module) => resolve(module)),
            reject: () => reject(new Error(`sem rede (${language})`)),
          });
        }),
    }
  );
  return { loaders, calls };
}

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

beforeEach(() => {
  saved.length = 0;
  document.documentElement.lang = 'pt-BR';
  document.body.innerHTML = `
    <select id="uiLanguage" aria-label="Idioma da interface">
      <option value="pt-BR">PT</option>
      <option value="en-US">EN</option>
      <option value="es-ES">ES</option>
      <option value="ja-JP">JA</option>
    </select>
    <main><p id="menu">Início</p><button id="theme" aria-label="Alternar tema"></button></main>
  `;
});

describe('registro e carregador', () => {
  test('ao abrir, nenhum catálogo está pronto e o português usa os originais', async () => {
    const { i18n } = await freshApp();
    expect(i18n.isLanguageReady('pt-BR')).toBe(true);
    expect(i18n.isLanguageReady('xx-XX')).toBe(true);
    expect(i18n.isLanguageReady('en-US')).toBe(false);
    // Sem preparo, o texto fica no original (nunca uma tradução de outro idioma).
    expect(i18n.translate('Início', 'en-US')).toBe('Início');
    expect(i18n.catalogKeys('en-US')).toEqual([]);
  });

  test('prepara pelo importador padrão e reutiliza na visita, com os modelos do idioma', async () => {
    const { i18n } = await freshApp();
    await i18n.prepareLanguages(['en-US', 'pt-BR', 'xx-XX', undefined]);
    expect(i18n.isLanguageReady('en-US')).toBe(true);
    expect(i18n.translate('Início', 'en-US')).toBe('Home');
    expect(i18n.translate('Frase 2 de 5', 'en-US')).toBe('Sentence 2 of 5');
    expect(i18n.catalogKeys('en-US').length).toBeGreaterThan(100);
    // Outro idioma continua sem catálogo.
    expect(i18n.translate('Início', 'es-ES')).toBe('Início');
  });

  test('compartilha o preparo em andamento e não importa de novo o que já está pronto', async () => {
    const { i18n } = await freshApp();
    const { loaders, calls } = controlledLoaders();
    const first = i18n.prepareLanguages(['es-ES'], { loaders });
    const second = i18n.prepareLanguages(['es-ES', 'es-ES'], { loaders });
    await tick();
    expect(calls).toHaveLength(1);
    calls[0].resolve();
    await Promise.all([first, second]);
    await i18n.prepareLanguages(['es-ES'], { loaders });
    expect(calls).toHaveLength(1);
    expect(i18n.translate('Início', 'es-ES')).toBe('Inicio');
  });

  test('uma falha não fica guardada: a próxima chamada tenta de novo', async () => {
    const { i18n } = await freshApp();
    const { loaders, calls } = controlledLoaders();
    const failed = i18n.prepareLanguages(['fr-FR'], { loaders });
    await tick();
    calls[0].reject();
    await expect(failed).rejects.toThrow('sem rede (fr-FR)');
    expect(i18n.isLanguageReady('fr-FR')).toBe(false);

    const retry = i18n.prepareLanguages(['fr-FR'], { loaders });
    await tick();
    expect(calls).toHaveLength(2);
    calls[1].resolve();
    await retry;
    expect(i18n.translate('Início', 'fr-FR')).toBe('Accueil');
  });
});

describe('troca do idioma da interface', () => {
  test('prepara e só então aplica: textos, lang, seletor e atributos acessíveis', async () => {
    const { i18n, settings } = await freshApp();
    const { loaders, calls } = controlledLoaders();
    const selector = document.getElementById('uiLanguage');
    const change = i18n.changeUiLanguage('ja-JP', { loaders });
    await tick();
    // Durante o carregamento a interface anterior continua, e o seletor avisa que está ocupado.
    expect(selector.getAttribute('aria-busy')).toBe('true');
    expect(document.documentElement.lang).toBe('pt-BR');
    expect(settings.get('idiomaInterface')).toBe('pt-BR');
    calls[0].resolve();
    expect(await change).toBe('ja-JP');
    expect(selector.hasAttribute('aria-busy')).toBe(false);
    expect(document.documentElement.lang).toBe('ja-JP');
    expect(selector.value).toBe('ja-JP');
    expect(settings.get('idiomaInterface')).toBe('ja-JP');
    expect(document.getElementById('menu').textContent).toBe(i18n.translate('Início', 'ja-JP'));
    expect(document.getElementById('theme').getAttribute('aria-label')).toBe(
      i18n.translate('Alternar tema', 'ja-JP')
    );
    expect(selector.getAttribute('aria-label')).toBe(
      i18n.translate('Idioma da interface', 'ja-JP')
    );
  });

  test('trocas rápidas invertidas: vale a última, mesmo que a anterior termine depois', async () => {
    const { i18n, settings } = await freshApp();
    const { loaders, calls } = controlledLoaders();
    const slow = i18n.changeUiLanguage('en-US', { loaders });
    const fast = i18n.changeUiLanguage('es-ES', { loaders });
    await tick();
    calls.find((c) => c.language === 'es-ES').resolve();
    expect(await fast).toBe('es-ES');
    calls.find((c) => c.language === 'en-US').resolve();
    expect(await slow).toBeNull();
    expect(document.documentElement.lang).toBe('es-ES');
    expect(settings.get('idiomaInterface')).toBe('es-ES');
    expect(document.getElementById('menu').textContent).toBe('Inicio');
    // O catálogo que chegou atrasado fica pronto para a próxima troca, sem nova importação.
    expect(await i18n.changeUiLanguage('en-US', { loaders })).toBe('en-US');
    expect(calls).toHaveLength(2);
  });

  test('falha: mantém a interface anterior, avisa e permite nova tentativa', async () => {
    const { i18n, settings } = await freshApp();
    await i18n.changeUiLanguage('es-ES');
    const { loaders, calls } = controlledLoaders();
    const selector = document.getElementById('uiLanguage');
    const onFailure = vi.fn();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    selector.value = 'ja-JP';
    const change = i18n.changeUiLanguage('ja-JP', { loaders, onFailure });
    await tick();
    calls[0].reject();
    expect(await change).toBeNull();
    expect(onFailure).toHaveBeenCalledWith(i18n.UI_LANGUAGE_TEXTS.falha);
    expect(selector.value).toBe('es-ES');
    expect(selector.hasAttribute('aria-busy')).toBe(false);
    expect(document.documentElement.lang).toBe('es-ES');
    expect(settings.get('idiomaInterface')).toBe('es-ES');
    expect(document.getElementById('menu').textContent).toBe('Inicio');

    const retry = i18n.changeUiLanguage('ja-JP', { loaders, onFailure });
    await tick();
    calls[1].resolve();
    expect(await retry).toBe('ja-JP');
    expect(onFailure).toHaveBeenCalledTimes(1);
  });

  test('a falha de uma troca superada não avisa nem desfaz a mais recente', async () => {
    const { i18n } = await freshApp();
    const { loaders, calls } = controlledLoaders();
    const onFailure = vi.fn();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const old = i18n.changeUiLanguage('ja-JP', { loaders, onFailure });
    const latest = i18n.changeUiLanguage('en-US', { loaders, onFailure });
    await tick();
    calls.find((c) => c.language === 'ja-JP').reject();
    expect(await old).toBeNull();
    expect(onFailure).not.toHaveBeenCalled();
    expect(document.getElementById('uiLanguage').getAttribute('aria-busy')).toBe('true');
    calls.find((c) => c.language === 'en-US').resolve();
    expect(await latest).toBe('en-US');
  });

  test('sem aviso nem seletor, a falha só mantém o idioma anterior', async () => {
    const { i18n } = await freshApp();
    document.getElementById('uiLanguage').remove();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const loaders = { 'it-IT': () => Promise.reject(new Error('sem rede')) };
    expect(await i18n.changeUiLanguage('it-IT', { loaders })).toBeNull();
    expect(i18n.currentUiLanguage()).toBe('pt-BR');
    expect(await i18n.changeUiLanguage('xx-XX')).toBe('pt-BR');
  });

  test('o seletor usa a troca sob demanda e o aviso de falha', async () => {
    const { i18n, settings } = await freshApp();
    const onFailure = vi.fn();
    i18n.initUiLanguage({ onFailure });
    const selector = document.getElementById('uiLanguage');
    selector.value = 'en-US';
    selector.dispatchEvent(new Event('change'));
    await vi.waitFor(() => expect(document.documentElement.lang).toBe('en-US'));
    expect(settings.get('idiomaInterface')).toBe('en-US');
    expect(document.getElementById('menu').textContent).toBe('Home');
    expect(onFailure).not.toHaveBeenCalled();
  });
});

describe('arquivos com a interface e o arquivo em idiomas diferentes', () => {
  const words = (overrides = {}) => ({
    tipo: TYPES.WORDS,
    titulo: 'Cozinha',
    idioma: 'en-US',
    itens: ['water', 'bread'],
    ...overrides,
  });

  async function twoLessonNotebook() {
    const { createNotebook, appendLesson } = await import('../js/study/notebook.js');
    const notebook = createNotebook(
      { titulo: 'Viagem', idioma: 'en-US' },
      { conteudo: words() },
      { hoje: TODAY }
    );
    return appendLesson(
      notebook,
      { conteudo: words({ titulo: 'Casa', itens: ['door', 'window'] }) },
      { hoje: TODAY }
    );
  }

  async function pdfText(bytes) {
    const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(bytes) }).promise;
    const { extractPdfText } = await import('../js/pdf/importer.js');
    return extractPdfText(pdf);
  }

  test('conteúdo avulso: PDF e EPUB saem no idioma do pacote, não no da tela', async () => {
    const { i18n, settings } = await freshApp();
    await i18n.changeUiLanguage('en-US');
    expect(settings.get('idiomaInterface')).toBe('en-US');
    const { createPackage } = await import('../js/contracts/package.js');
    const pkg = createPackage({ ...words(), idiomaInterface: 'fr-FR' });
    expect(i18n.isLanguageReady('fr-FR')).toBe(false);

    const { exportPdf } = await import('../js/pdf/exporter.js');
    await exportPdf(pkg, { fileName: 'cozinha.pdf' });
    expect(i18n.isLanguageReady('fr-FR')).toBe(true);
    const text = await pdfText(saved[0].bytes);
    expect(text).toContain(i18n.translate('Como revisar este arquivo', 'fr-FR'));
    expect(text).not.toContain(i18n.translate('Como revisar este arquivo', 'en-US'));

    const { exportEpub } = await import('../js/epub/exporter.js');
    let blob;
    const itPkg = createPackage({ ...words(), idiomaInterface: 'it-IT' });
    await exportEpub(itPkg, {
      fileName: 'cozinha.epub',
      hoje: TODAY,
      loadZip: async () => fflate,
      baixar: (file) => (blob = file),
    });
    const files = fflate.unzipSync(new Uint8Array(await blob.arrayBuffer()));
    const xhtml = Object.entries(files)
      .filter(([name]) => name.endsWith('.xhtml'))
      .map(([, bytes]) => new TextDecoder().decode(bytes))
      .join('\n');
    expect(i18n.isLanguageReady('it-IT')).toBe(true);
    expect(xhtml).toContain(i18n.translate('Como revisar este arquivo', 'it-IT'));
  });

  test.each(['pdf', 'epub'])(
    'Caderno em %s: gerado em francês e recuperado com a interface em inglês',
    async (format) => {
      // Geração: a tela em espanhol, o arquivo em francês.
      let { i18n } = await freshApp();
      await i18n.changeUiLanguage('es-ES');
      const notebook = await twoLessonNotebook();
      const { generateNotebookFile } = await import('../js/services/notebook-files.js');
      const { jsPDF } = await import('jspdf');
      const file = await generateNotebookFile(notebook, format, {
        hoje: TODAY,
        idiomaInterface: 'fr-FR',
        loadJsPdf: async () => jsPDF,
        loadZip: async () => fflate,
      });
      expect(i18n.isLanguageReady('fr-FR')).toBe(true);

      // Recuperação noutra visita: só o inglês da tela está pronto ao escolher o arquivo.
      ({ i18n } = await freshApp());
      await i18n.changeUiLanguage('en-US');
      expect(i18n.isLanguageReady('fr-FR')).toBe(false);
      const { rebuildNotebookJson } = await import('../js/services/notebook-recovery.js');
      const result = await rebuildNotebookJson(
        { name: file.nome, arrayBuffer: async () => file.bytes.buffer },
        {
          hoje: TODAY,
          idioma: 'en-US',
          loadPdfJs: async () => pdfjsLib,
          loadZip: async () => fflate,
        }
      );
      expect(result.summary.licoes).toBe(2);
      expect(result.caderno.sessoes.map((s) => s.conteudo.idiomaInterface)).toEqual([
        'fr-FR',
        'fr-FR',
      ]);
      expect(result.caderno.sessoes.map((s) => s.conteudo.itens)).toEqual([
        ['water', 'bread'],
        ['door', 'window'],
      ]);
      // As perdas saem no idioma da tela.
      const { ALWAYS_LOST } = await import('../js/study/notebook-recovery.js');
      expect(result.losses[0]).toBe(i18n.translate(ALWAYS_LOST[0], 'en-US'));
    }
  );
});

describe('rótulos da recuperação', () => {
  test('rótulos de um idioma ainda não preparado não ficam guardados', async () => {
    const { i18n } = await freshApp();
    const { recoveryLabels } = await import('../js/study/recovery-labels.js');
    const before = recoveryLabels('fr-FR');
    expect(before.sumario).toBe('Sumário');
    await i18n.prepareLanguages(['fr-FR']);
    const after = recoveryLabels('fr-FR');
    expect(after.sumario).toBe(i18n.translate('Sumário', 'fr-FR'));
    expect(after).not.toBe(before);
    expect(recoveryLabels('fr-FR')).toBe(after);
  });
});
