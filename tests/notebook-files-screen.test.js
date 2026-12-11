/**
 * Tela Revisar, arquivos do Caderno (P10): lembrete, avisos de escolha, oferta do jeito
 * separado, versões diferentes do mesmo Caderno e painel de download. Nada disso aparece
 * para quem usa só materiais avulsos, sem Caderno.
 */
import { mountScreen } from './helpers/screens.js';
import * as fflate from 'fflate';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

vi.mock('../js/epub/libs.js', async (importOriginal) => ({
  ...(await importOriginal()),
  getFflate: async () => fflate,
}));

const downloadedFiles = vi.hoisted(() => []);
vi.mock('../js/core/dom.js', async (importOriginal) => ({
  ...(await importOriginal()),
  downloadFile: (blob, name) => downloadedFiles.push({ blob, nome: name }),
}));

const { ReviewScreen, NOTEBOOK_REMINDER, VERSION_3_FILES_NOTICE, _clearOpenMaterials } =
  await import('../js/screens/ReviewScreen.js');
const { TYPES, UI_LANGUAGES } = await import('../js/config.js');
const { createNotebook, appendLesson } = await import('../js/study/notebook.js');
const { NOTEBOOK_FILE_TEXTS } = await import('../js/study/notebook-content.js');
const { readNotebookMarker } = await import('../js/study/notebook-copy.js');
const { generateNotebookEpub } = await import('../js/epub/notebook.js');
const { createPackage } = await import('../js/pdf/format.js');
const { toast } = await import('../js/ui/toast.js');
const { translate } = await import('../js/services/i18n.js');
const { fullEpubCopy } = await import('./helpers/notebook-copy.js');

let root;

const v1 = createNotebook(
  { titulo: 'Inglês', idioma: 'en-US' },
  { conteudo: { tipo: TYPES.WORDS, idioma: 'en-US', itens: ['ticket'] } },
  { hoje: new Date(2026, 11, 3) }
);
const v2 = appendLesson(
  v1,
  { conteudo: { tipo: TYPES.SENTENCES, idioma: 'en-US', itens: ['Hi.'] } },
  { hoje: new Date(2026, 11, 4) }
);

const jsonFile = (data, name = 'caderno.json') =>
  new File([JSON.stringify(data)], name, { type: 'application/json' });

async function epubFile(notebook, name, full = false) {
  const copy = full ? await fullEpubCopy(notebook) : undefined;
  const { bytes } = generateNotebookEpub(notebook, { zipSync: fflate.zipSync, copia: copy });
  return new File([bytes], name, { type: 'application/epub+zip' });
}

function choose(selector, files) {
  const input = root.querySelector(selector);
  Object.defineProperty(input, 'files', { configurable: true, value: files });
  input.dispatchEvent(new Event('change'));
}

const openedCount = (n = 1) => vi.waitFor(() => expect(toast.sucesso).toHaveBeenCalledTimes(n));
const text = () => root.textContent.replace(/\s+/g, ' ');
const dashboard = () => root.querySelector('[data-download-caderno]');

function mark(selector, marked = true) {
  const field = dashboard().querySelector(selector);
  field.checked = marked;
  field.dispatchEvent(new Event('change', { bubbles: true }));
}

const panelButtons = () =>
  [...dashboard().querySelectorAll('[data-baixar]')].map((b) => b.dataset.baixar);

beforeEach(() => {
  _clearOpenMaterials();
  downloadedFiles.length = 0;
  for (const type of ['info', 'sucesso', 'erro', 'aviso']) {
    vi.spyOn(toast, type).mockImplementation(() => {});
  }
  root = document.createElement('div');
  document.body.append(root);
  mountScreen(new ReviewScreen(), root);
});

afterEach(() => {
  root.remove();
  vi.restoreAllMocks();
});

describe('sem Caderno', () => {
  test('lições avulsas não mostram nenhum aviso de arquivos do Caderno', async () => {
    expect(root.querySelector('.lembrete-caderno')).toBeNull();
    const material = createPackage({ tipo: TYPES.SENTENCES, idioma: 'en-US', itens: ['Hi.'] });
    choose('#entradaArquivos', [jsonFile(material, 'm.json')]);
    await openedCount();
    expect(root.querySelector('.lembrete-caderno')).toBeNull();
    expect(root.querySelector('[data-download-caderno]')).toBeNull();
    expect(root.querySelector('.caderno-aviso')).toBeNull();
    expect(text()).not.toContain('arquivo principal');
    expect(text()).not.toContain(NOTEBOOK_FILE_TEXTS.separados);
    expect(toast.aviso).not.toHaveBeenCalled();
  });
});

describe('aviso dos arquivos avulsos da versão 3 (Decisões 24 e 51)', () => {
  const notice = () => root.querySelector('[data-aviso-versao-3]');

  test('não aparece sem arquivo aberto', () => {
    expect(notice()).toBeNull();
  });

  test('aparece no topo com um JSON avulso do app e some ao limpar', async () => {
    const material = createPackage({ tipo: TYPES.SENTENCES, idioma: 'en-US', itens: ['Hi.'] });
    choose('#entradaArquivos', [jsonFile(material, 'm.json')]);
    await openedCount();
    expect(notice().textContent).toContain(VERSION_3_FILES_NOTICE);
    expect(notice().getAttribute('role')).toBe('note');
    expect(root.querySelector('.tela').firstElementChild.contains(notice())).toBe(true);
    root.querySelector('#btnLimparLista').click();
    expect(notice()).toBeNull();
  });

  test('não aparece com texto livre nem só com um Caderno', async () => {
    choose('#entradaArquivos', [new File(['Hello there.'], 'notas.txt', { type: 'text/plain' })]);
    await openedCount();
    choose('#entradaArquivos', [jsonFile(v2)]);
    await openedCount(2);
    expect(root.querySelector('.lembrete-caderno')).not.toBeNull();
    expect(notice()).toBeNull();
  });

  test('o aviso está nos oito idiomas e não cita os Cadernos como perdidos', () => {
    expect(VERSION_3_FILES_NOTICE).toContain('4.0.0');
    expect(VERSION_3_FILES_NOTICE).toContain('os Cadernos serão convertidos');
    for (const language of Object.keys(UI_LANGUAGES).filter((i) => i !== 'pt-BR')) {
      const translated = translate(VERSION_3_FILES_NOTICE, language);
      expect(translated, language).not.toBe(VERSION_3_FILES_NOTICE);
      expect(translated, language).toContain('4.0.0');
    }
  });
});

describe('com Caderno', () => {
  test('lembrete fixo no topo da tela, que some ao limpar os cadernos', async () => {
    choose('#entradaArquivos', [jsonFile(v2)]);
    await openedCount();
    const reminder = root.querySelector('.lembrete-caderno');
    expect(reminder.textContent).toContain(NOTEBOOK_REMINDER);
    // No topo: antes da área de abrir arquivos.
    expect(root.querySelector('.tela').firstElementChild.contains(reminder)).toBe(true);
    root.querySelector('#btnLimparCadernos').click();
    expect(root.querySelector('.lembrete-caderno')).toBeNull();
  });

  test('o lembrete aparece também com só um Caderno leve aguardando o JSON', async () => {
    choose('#entradaEpub', [await epubFile(v2, 'leve.epub')]);
    await openedCount();
    expect(root.querySelector('.lembrete-caderno')).not.toBeNull();
  });

  test('painel de download: separados por padrão, aviso só ao escolher só o Caderno', async () => {
    choose('#entradaArquivos', [jsonFile(v2)]);
    await openedCount();
    expect(root.querySelector('[data-oferta-separados]')).toBeNull();
    const notice = dashboard().querySelector('[data-aviso-separados]');
    expect(notice.hidden).toBe(true);
    expect(panelButtons()).toEqual(['zip', 'json', 'pdf']);

    mark('input[value="so-caderno"]');
    expect(notice.hidden).toBe(false);
    expect(notice.textContent).toContain(NOTEBOOK_FILE_TEXTS.separados);
    // O JSON puro continua com botão próprio no "só o Caderno" (Decisão 21h).
    expect(panelButtons()).toEqual(['zip', 'json', 'pdf']);

    mark('input[value="pdf"]', false);
    expect(panelButtons()).toEqual(['json']);
    expect(dashboard().textContent).toContain('Escolha pelo menos um formato do Caderno.');

    mark('input[value="separados"]');
    expect(notice.hidden).toBe(true);
    expect(panelButtons()).toEqual(['zip', 'json']);
  });

  test('"Baixar tudo (ZIP)" e o botão por arquivo usam o mesmo nome-base', async () => {
    choose('#entradaArquivos', [jsonFile(v2)]);
    await openedCount();
    mark('input[value="pdf"]', false);
    mark('input[value="epub"]');
    dashboard().querySelector('[data-baixar="zip"]').click();
    await vi.waitFor(() => expect(downloadedFiles).toHaveLength(1));
    dashboard().querySelector('[data-baixar="json"]').click();
    await vi.waitFor(() => expect(downloadedFiles).toHaveLength(2));

    const [zip, json] = downloadedFiles;
    // No "só o Caderno", o ZIP leva só o Caderno completo, e o JSON tem botão próprio.
    mark('input[value="so-caderno"]');
    dashboard().querySelector('[data-baixar="zip"]').click();
    await vi.waitFor(() => expect(downloadedFiles).toHaveLength(3));
    dashboard().querySelector('[data-baixar="json"]').click();
    await vi.waitFor(() => expect(downloadedFiles).toHaveLength(4));
    const notebookOnly = fflate.unzipSync(
      new Uint8Array(await downloadedFiles[2].blob.arrayBuffer())
    );
    expect(Object.keys(notebookOnly).map((n) => n.split('.').pop())).toEqual(['epub']);
    expect(downloadedFiles[3].nome.endsWith('.json')).toBe(true);

    const base = zip.nome.replace(/\.zip$/, '');
    expect(json.nome).toBe(`${base}.json`);
    const content = fflate.unzipSync(new Uint8Array(await zip.blob.arrayBuffer()));
    expect(Object.keys(content)).toEqual([`${base}.json`, `${base}.epub`]);
    expect(toast.sucesso).toHaveBeenCalledWith(`Arquivo baixado: ${zip.nome}`);
  });

  test('Caderno completo: repete o aviso e oferece o JSON e o Caderno leve', async () => {
    choose('#entradaEpub', [await epubFile(v2, 'completo.epub', true)]);
    await openedCount();
    const expected = `Você abriu um Caderno completo. ${NOTEBOOK_FILE_TEXTS.separados}`;
    expect(toast.aviso).toHaveBeenCalledWith(expected);
    const offer = root.querySelector('[data-oferta-separados]');
    expect(offer.textContent.replace(/\s+/g, ' ')).toContain(expected);

    offer.querySelector('[data-baixar-separados]').click();
    await vi.waitFor(() => expect(downloadedFiles).toHaveLength(1));
    const content = fflate.unzipSync(new Uint8Array(await downloadedFiles[0].blob.arrayBuffer()));
    const names = Object.keys(content);
    expect(names.map((n) => n.split('.').pop())).toEqual(['json', 'epub']);
    // O EPUB oferecido é o leve, no mesmo formato do arquivo aberto.
    const epub = fflate.unzipSync(content[names[1]]);
    expect(readNotebookMarker(new TextDecoder().decode(epub['OEBPS/content.opf'])).modo).toBe(
      'leve'
    );
  });

  test('JSON e Caderno do mesmo id com versões diferentes: avisa qual é o mais recente', async () => {
    choose('#entradaArquivos', [jsonFile(v1, 'antigo.json')]);
    await openedCount();
    choose('#entradaEpub', [await epubFile(v2, 'novo-leve.epub')]);
    await openedCount(2);
    const notice = root.querySelector('[data-aviso-versoes]').textContent.replace(/\s+/g, ' ');
    expect(notice).toContain('O mais recente é "novo-leve.epub", versão 2.');
    expect(notice).toContain('O JSON da versão 2 não está aberto');
  });

  test('o Caderno mostrado é o mais recente com os dados, em qualquer ordem', async () => {
    choose('#entradaEpub', [await epubFile(v2, 'novo.epub', true)]);
    await openedCount();
    choose('#entradaArquivos', [jsonFile(v1, 'antigo.json')]);
    await openedCount(2);
    expect(root.querySelector('.material--caderno').textContent).toContain('Versão 2');
    const notice = root.querySelector('[data-aviso-versoes]').textContent;
    expect(notice).toContain('O mais recente é "novo.epub", versão 2.');
    expect(notice).not.toContain('não está aberto');
  });

  test('os textos novos da tela estão nos oito idiomas', () => {
    const texts = [
      NOTEBOOK_REMINDER,
      `Você abriu um Caderno completo. ${NOTEBOOK_FILE_TEXTS.separados}`,
      'Baixar agora o JSON e o Caderno leve (ZIP)',
      'Há arquivos deste Caderno com versões diferentes. O mais recente é "a.pdf", versão 3.',
      'O JSON da versão 3 não está aberto: abra-o para revisar a versão mais recente.',
      'Baixar arquivos do Caderno',
      'Como guardar',
      'JSON e Caderno leve, separados (recomendado)',
      'Só o Caderno completo',
      'Formatos do Caderno',
      'Baixar tudo (ZIP)',
      'Baixar JSON',
      'Baixar PDF',
      'Baixar EPUB',
      'Escolha pelo menos um formato do Caderno.',
      'Gerando arquivos…',
      'Arquivo baixado: c.zip',
      'Não foi possível baixar os arquivos do Caderno.',
    ];
    for (const language of Object.keys(UI_LANGUAGES).filter((i) => i !== 'pt-BR')) {
      for (const t of texts) expect(translate(t, language), `${language}: ${t}`).not.toBe(t);
    }
    expect(translate(texts[3], 'en-US')).toBe(
      'Some files of this notebook have different versions. The most recent is "a.pdf", version 3.'
    );
  });
});
