/**
 * Tela Revisar, arquivos do Caderno (P10): lembrete, avisos de escolha, oferta do jeito
 * separado, versões diferentes do mesmo Caderno e painel de download. Nada disso aparece
 * para quem usa só materiais avulsos, sem Caderno.
 */
import { mountScreen } from './helpers/screens.js';
import * as fflate from 'fflate';
import { SHN_MESSAGES } from '../js/contracts/shn.js';
import { notebookToShn } from '../js/files/shn.js';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

vi.mock('../js/files/compression.js', async (importOriginal) => ({
  ...(await importOriginal()),
  getFflate: async () => fflate,
}));

// O ZIP de "Baixar tudo" leva o PDF leve: o jsPDF vem do pacote, sem a CDN.
vi.mock('../js/pdf/libs.js', async (importOriginal) => ({
  ...(await importOriginal()),
  getJsPdf: async () => (await import('jspdf')).jsPDF,
}));

const downloadedFiles = vi.hoisted(() => []);
// Erro a lançar no próximo download (para o aviso de falha), ou null.
const downloadError = vi.hoisted(() => ({ value: null }));
vi.mock('../js/core/dom.js', async (importOriginal) => ({
  ...(await importOriginal()),
  downloadFile: (blob, name) => {
    if (downloadError.value) throw downloadError.value;
    downloadedFiles.push({ blob, nome: name });
  },
}));

const { ReviewScreen, NOTEBOOK_REMINDER, VERSION_3_FILES_NOTICE, _clearOpenMaterials } =
  await import('../js/screens/ReviewScreen.js');
const { TYPES, UI_LANGUAGES } = await import('../js/config.js');
const { createNotebook, appendLesson } = await import('../js/study/notebook.js');
const { NOTEBOOK_FILE_TEXTS } = await import('../js/study/notebook-content.js');
const { readNotebookMarker } = await import('../js/study/notebook-copy.js');
const { generateNotebookEpub } = await import('../js/epub/notebook.js');
const { createPackage } = await import('../js/contracts/package.js');
const { toast } = await import('../js/ui/toast.js');
const { NOTEBOOK_DOWNLOAD_ERROR } = await import('../js/services/notebook-files.js');
const { showNewVersion } = await import('../js/ui/notebookActions.js');
const { translate } = await import('../js/services/i18n.js');
const { fullEpubBytes } = await import('./helpers/notebook-copy.js');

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

const shnFile = async (notebook, name = 'caderno.shn') =>
  new File([await notebookToShn(notebook, fflate)], name);

async function epubFile(notebook, name, full = false) {
  const bytes = full
    ? await fullEpubBytes(notebook)
    : generateNotebookEpub(notebook, { zipSync: fflate.zipSync }).bytes;
  return new File([bytes], name, { type: 'application/epub+zip' });
}

function choose(selector, files) {
  const input = root.querySelector(selector);
  Object.defineProperty(input, 'files', { configurable: true, value: files });
  input.dispatchEvent(new Event('change'));
}

const openedCount = (n = 1) => vi.waitFor(() => expect(toast.sucesso).toHaveBeenCalledTimes(n));
const text = () => root.textContent.replace(/\s+/g, ' ');
const dashboard = () => root.querySelector('[data-notebook-download]');

const panelButtons = () =>
  [...dashboard().querySelectorAll('[data-download]')].map((b) => b.dataset.download);

beforeEach(() => {
  _clearOpenMaterials();
  downloadedFiles.length = 0;
  downloadError.value = null;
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
    expect(root.querySelector('.notebook-reminder')).toBeNull();
    const material = createPackage({ tipo: TYPES.SENTENCES, idioma: 'en-US', itens: ['Hi.'] });
    choose('#filesInput', [jsonFile(material, 'm.json')]);
    await openedCount();
    expect(root.querySelector('.notebook-reminder')).toBeNull();
    expect(root.querySelector('[data-notebook-download]')).toBeNull();
    expect(root.querySelector('.notebook-notice')).toBeNull();
    expect(text()).not.toContain('arquivo principal');
    expect(text()).not.toContain(NOTEBOOK_FILE_TEXTS.separados);
    expect(toast.aviso).not.toHaveBeenCalled();
  });
});

describe('aviso dos arquivos avulsos da versão 3 (Decisões 24 e 97)', () => {
  const notice = () => root.querySelector('[data-version-3-notice]');

  test('não aparece sem arquivo aberto', () => {
    expect(notice()).toBeNull();
  });

  test('aparece junto da lista com um JSON avulso do app e some ao limpar', async () => {
    const material = createPackage({ tipo: TYPES.SENTENCES, idioma: 'en-US', itens: ['Hi.'] });
    choose('#filesInput', [jsonFile(material, 'm.json')]);
    await openedCount();
    expect(notice().textContent).toContain(VERSION_3_FILES_NOTICE);
    expect(notice().getAttribute('role')).toBe('note');
    expect(root.querySelector('#materialsArea').firstElementChild).toBe(notice());
    root.querySelector('#btnClearList').click();
    expect(notice()).toBeNull();
  });

  test('não aparece com texto livre nem só com um Caderno', async () => {
    const text = (name) => new File(['Hello there.'], name, { type: 'text/plain' });
    choose('#filesInput', [text('a.txt'), text('b.txt'), jsonFile(v2)]);
    await openedCount();
    expect(root.querySelector('.notebook-reminder')).not.toBeNull();
    expect(notice()).toBeNull();
  });

  test('o aviso está nos oito idiomas e diz que nada da versão 3 abre nem é convertido (Decisão 97)', () => {
    expect(VERSION_3_FILES_NOTICE).toContain('4.0.0');
    expect(VERSION_3_FILES_NOTICE).toContain('os Cadernos (.shn e JSON), PDFs, EPUBs e Marcadores');
    expect(VERSION_3_FILES_NOTICE).toContain('não serão convertidos');
    expect(VERSION_3_FILES_NOTICE).not.toContain('transforme o material num Caderno');
    for (const language of Object.keys(UI_LANGUAGES).filter((i) => i !== 'pt-BR')) {
      const translated = translate(VERSION_3_FILES_NOTICE, language);
      expect(translated, language).not.toBe(VERSION_3_FILES_NOTICE);
      expect(translated, language).toContain('4.0.0');
    }
  });
});

describe('com Caderno', () => {
  test('lembrete fixo no topo da tela, que some ao limpar os cadernos', async () => {
    choose('#filesInput', [jsonFile(v2)]);
    await openedCount();
    const reminder = root.querySelector('.notebook-reminder');
    expect(reminder.textContent).toContain(NOTEBOOK_REMINDER);
    // No topo: antes da área de abrir arquivos.
    const area = root.querySelector('#fileArea');
    expect(reminder.compareDocumentPosition(area)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    root.querySelector('#btnClearNotebooks').click();
    expect(root.querySelector('.notebook-reminder')).toBeNull();
  });

  test('um Caderno leve vindo da tela inicial leva o foco a ele, e não à área no fim da tela', async () => {
    location.hash = '#/revisar?area=epub';
    const screen = new ReviewScreen({ files: [await epubFile(v2, 'leve.epub')] });
    try {
      mountScreen(screen, root);
      await screen.opening;
      expect(root.querySelector('[data-light-notebook]')).not.toBeNull();
      expect(document.activeElement).toBe(root.querySelector('#openNotebooksCard'));
    } finally {
      location.hash = '';
    }
  });

  test('o lembrete aparece também com só um Caderno leve aguardando o JSON', async () => {
    choose('#filesInput', [await epubFile(v2, 'leve.epub')]);
    await openedCount();
    expect(root.querySelector('.notebook-reminder')).not.toBeNull();
  });

  test('o card usa o mesmo painel da versão nova: o .shn em destaque e o resto abaixo', async () => {
    choose('#filesInput', [jsonFile(v2)]);
    await openedCount();
    expect(root.querySelector('[data-separate-offer]')).toBeNull();
    // Recolhido no card, para não pesar.
    expect(dashboard().open).toBe(false);
    expect(panelButtons()).toEqual(['shn', 'json', 'pdf', 'epub', 'zip']);
    expect(dashboard().querySelector('.btn--primary').dataset.download).toBe('shn');

    // Mesmo painel em todos os fluxos: o diálogo da versão nova tem os mesmos botões.
    const { dialogo: dialog } = showNewVersion(v2, { hoje: new Date(2026, 11, 5) });
    const structure = (panel) =>
      [...panel.querySelectorAll('[data-download]')].map(
        (b) => `${b.dataset.download}:${b.className}`
      );
    expect(structure(dialog.querySelector('[data-notebook-download]'))).toEqual(
      structure(dashboard())
    );
    dialog.querySelector('[data-close]').click();
  });

  test('"Salvar meu Caderno", a versão para ler e o ZIP usam o mesmo nome-base', async () => {
    choose('#filesInput', [jsonFile(v2)]);
    await openedCount();
    dashboard().querySelector('[data-download="zip"]').click();
    await vi.waitFor(() => expect(downloadedFiles).toHaveLength(1));
    dashboard().querySelector('[data-download-main] [data-download="shn"]').click();
    await vi.waitFor(() => expect(downloadedFiles).toHaveLength(2));
    dashboard().querySelector('[data-download-read] [data-download="epub"]').click();
    await vi.waitFor(() => expect(downloadedFiles).toHaveLength(3));

    const [zip, shn, light] = downloadedFiles;
    const base = zip.nome.replace(/\.zip$/, '');
    expect(shn.nome).toBe(`${base}.shn`);
    expect(light.nome).toBe(`${base}.epub`);
    const content = fflate.unzipSync(new Uint8Array(await zip.blob.arrayBuffer()));
    expect(Object.keys(content)).toEqual([`${base}.shn`, `${base}.pdf`, `${base}.epub`]);
    const mode = async (file) =>
      readNotebookMarker(
        new TextDecoder().decode(
          fflate.unzipSync(new Uint8Array(await file.blob.arrayBuffer()))['OEBPS/content.opf']
        )
      ).modo;
    expect(await mode(light)).toBe('leve');
    expect(toast.sucesso).toHaveBeenCalledWith(
      `Arquivo gerado: ${zip.nome}. Confira se o download terminou.`
    );
  });

  test('o .shn abre como o JSON e completa o PDF ou o EPUB que esperava por ele', async () => {
    choose('#filesInput', [await epubFile(v2, 'leve.epub')]);
    await openedCount();
    expect(text()).toContain('Aguardando o Caderno');
    choose('#filesInput', [await shnFile(v2)]);
    await openedCount(2);
    expect(root.querySelector('[data-light-notebook]')).toBeNull();
    expect(root.querySelector('.material--notebook').textContent).toContain('Versão 2');
    expect(root.querySelector('[data-separate-offer]')).toBeNull();
  });

  test('um .shn de outra versão entra na comparação de versões, como o JSON', async () => {
    choose('#filesInput', [jsonFile(v1, 'antigo.json')]);
    await openedCount();
    choose('#filesInput', [await shnFile(v2, 'novo.shn')]);
    await openedCount(2);
    expect(root.querySelector('[data-versions-notice]').textContent).toContain(
      'O mais recente é "novo.shn", versão 2.'
    );
    expect(root.querySelector('.material--notebook').textContent).toContain('Versão 2');
  });

  test('o .shn e o JSON da mesma versão com dados diferentes ficam em conflito', async () => {
    choose('#filesInput', [jsonFile(v2)]);
    await openedCount();
    choose('#filesInput', [await shnFile({ ...v2, titulo: 'Outro título' }, 'b.shn')]);
    await openedCount(2);
    expect(root.querySelector('.conflict-copy--b').textContent).toContain('b.shn');
  });

  test('um .shn alterado é recusado com o motivo, e o Caderno aberto não muda', async () => {
    choose('#filesInput', [jsonFile(v2)]);
    await openedCount();
    const before = root.querySelector('.material--notebook').textContent;
    const files = fflate.unzipSync(new Uint8Array(await (await shnFile(v2)).arrayBuffer()));
    const { mimetype, ...rest } = files;
    rest['caderno.json'] = rest['caderno.json'].slice();
    rest['caderno.json'][20] ^= 1;
    const bytes = fflate.zipSync({ mimetype: [mimetype, { level: 0 }], ...rest });
    choose('#filesInput', [new File([bytes], 'alterado.shn')]);
    await vi.waitFor(() => expect(toast.erro).toHaveBeenCalledWith(SHN_MESSAGES.alterado));
    expect(root.querySelector('.material--notebook').textContent).toBe(before);
  });

  test('Caderno completo: repete o aviso e oferece o .shn e o Caderno leve', async () => {
    choose('#filesInput', [await epubFile(v2, 'completo.epub', true)]);
    await openedCount();
    const expected = `Você abriu um Caderno completo. ${NOTEBOOK_FILE_TEXTS.separados}`;
    expect(toast.aviso).toHaveBeenCalledWith(expected);
    const offer = root.querySelector('[data-separate-offer]');
    expect(offer.textContent.replace(/\s+/g, ' ')).toContain(expected);

    offer.querySelector('[data-download-separate]').click();
    await vi.waitFor(() => expect(downloadedFiles).toHaveLength(1));
    const content = fflate.unzipSync(new Uint8Array(await downloadedFiles[0].blob.arrayBuffer()));
    const names = Object.keys(content);
    expect(names.map((n) => n.split('.').pop())).toEqual(['shn', 'epub']);
    // O EPUB oferecido é o leve, no mesmo formato do arquivo aberto.
    const epub = fflate.unzipSync(content[names[1]]);
    expect(readNotebookMarker(new TextDecoder().decode(epub['OEBPS/content.opf'])).modo).toBe(
      'leve'
    );
  });

  test('Caderno completo: a falha ao baixar o .shn e o Caderno leve vira aviso, e o botão volta', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    choose('#filesInput', [await epubFile(v2, 'completo.epub', true)]);
    await openedCount();
    const button = root.querySelector('[data-download-separate]');

    // O serviço troca o erro do navegador pela mensagem do download do Caderno.
    downloadError.value = new Error('Sem espaço no disco.');
    button.click();
    await vi.waitFor(() => expect(toast.erro).toHaveBeenCalledWith(NOTEBOOK_DOWNLOAD_ERROR));
    expect(button.disabled).toBe(false);
    expect(downloadedFiles).toHaveLength(0);
  });

  test('JSON e Caderno do mesmo id com versões diferentes: avisa qual é o mais recente', async () => {
    choose('#filesInput', [jsonFile(v1, 'antigo.json')]);
    await openedCount();
    choose('#filesInput', [await epubFile(v2, 'novo-leve.epub')]);
    await openedCount(2);
    const notice = root.querySelector('[data-versions-notice]').textContent.replace(/\s+/g, ' ');
    expect(notice).toContain('O mais recente é "novo-leve.epub", versão 2.');
    expect(notice).toContain('O Caderno da versão 2 não está aberto');
  });

  test('o Caderno mostrado é o mais recente com os dados, em qualquer ordem', async () => {
    choose('#filesInput', [await epubFile(v2, 'novo.epub', true)]);
    await openedCount();
    choose('#filesInput', [jsonFile(v1, 'antigo.json')]);
    await openedCount(2);
    expect(root.querySelector('.material--notebook').textContent).toContain('Versão 2');
    const notice = root.querySelector('[data-versions-notice]').textContent;
    expect(notice).toContain('O mais recente é "novo.epub", versão 2.');
    expect(notice).not.toContain('não está aberto');
  });

  test('os textos novos da tela estão nos oito idiomas', () => {
    const texts = [
      NOTEBOOK_REMINDER,
      `Você abriu um Caderno completo. ${NOTEBOOK_FILE_TEXTS.separados}`,
      'Baixar agora o .shn e o Caderno leve (ZIP)',
      'Há arquivos deste Caderno com versões diferentes. O mais recente é "a.pdf", versão 3.',
      'O Caderno da versão 3 não está aberto: abra o .shn ou o JSON dela para revisar a versão mais recente.',
      'Baixar arquivos do Caderno',
      'Salvar meu Caderno',
      'Versão para ler ou imprimir',
      'Baixar tudo (ZIP)',
      'Baixar PDF',
      'Baixar EPUB',
      'Preparando o arquivo…',
      'Arquivo gerado: c.zip. Confira se o download terminou.',
      'Caderno gerado: c.zip.',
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
