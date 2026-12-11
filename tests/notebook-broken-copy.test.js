/**
 * Cópia do JSON quebrada (Prompt 11, P10b): registro `copiaQuebradaEm` no Caderno, aviso
 * reforçado antes do download e dentro do novo Caderno, regra de quando o aviso some e a
 * tela Revisar com o arquivo quebrado, com e sem o JSON. Sem Caderno, nenhum aviso aparece.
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

const { ReviewScreen, _clearOpenMaterials } = await import('../js/screens/ReviewScreen.js');
const { BROKEN_COPY_BADGE } = await import('../js/ui/openNotebooks.js');
const { TYPES, UI_LANGUAGES } = await import('../js/config.js');
const {
  BROKEN_COPY_NOTICES,
  NOTEBOOK_MESSAGES,
  pendingBrokenCopyNotice,
  consumeBrokenCopyNotice,
  createNotebook,
  dismissBrokenCopyNotice,
  recordBrokenCopy,
  validateNotebook,
} = await import('../js/study/notebook.js');
const { registerOpenNotebook, emptyOpenNotebooksState } =
  await import('../js/study/open-notebooks.js');
const { NOTEBOOK_FILE_TEXTS, buildDashboard } = await import('../js/study/notebook-content.js');
const { buildNotebookEpubFiles, generateNotebookEpub, NOTEBOOK_COPY_FILE } =
  await import('../js/epub/notebook.js');
const { notebookForDownload } = await import('../js/services/notebook-files.js');
const { notebookDownloadHtml } = await import('../js/ui/notebookDownload.js');
const { createPackage } = await import('../js/pdf/format.js');
const { toast } = await import('../js/ui/toast.js');
const { translate } = await import('../js/services/i18n.js');
const { fullEpubCopy } = await import('./helpers/notebook-copy.js');

const TODAY = new Date(2026, 11, 5, 10, 0);
const notebook = createNotebook(
  { titulo: 'Inglês', idioma: 'en-US' },
  { conteudo: { tipo: TYPES.WORDS, idioma: 'en-US', itens: ['ticket', 'train'] } },
  { hoje: new Date(2026, 11, 3) }
);
const NOTICE = NOTEBOOK_MESSAGES.avisoCopiaQuebrada;

describe('registro da cópia quebrada no Caderno', () => {
  test('grava a data e liga o aviso, sem mudar a versão do conteúdo', () => {
    const broken = recordBrokenCopy(notebook, { hoje: TODAY });
    expect(broken.copiaQuebradaEm).toBe('2026-12-05');
    expect(broken.avisosCopiaQuebrada).toBe(BROKEN_COPY_NOTICES);
    expect(broken.versaoConteudo).toBe(notebook.versaoConteudo);
    expect(broken.dataAtualizacao).toBe(notebook.dataAtualizacao);
    expect(notebook.copiaQuebradaEm).toBeUndefined();
    expect(validateNotebook(broken)).toEqual(broken);
  });

  test('o aviso aparece em três downloads e some no quarto; o registro fica', () => {
    let current = recordBrokenCopy(notebook, { hoje: TODAY });
    const withNotice = [];
    for (let i = 0; i < 5; i++) {
      const pending = pendingBrokenCopyNotice(current);
      current = consumeBrokenCopyNotice(current);
      // O arquivo baixado traz o aviso enquanto tiver o campo.
      withNotice.push([pending, current.avisosCopiaQuebrada !== undefined]);
    }
    expect(withNotice).toEqual([
      [true, true],
      [true, true],
      [true, true],
      [false, false],
      [false, false],
    ]);
    expect(current.copiaQuebradaEm).toBe('2026-12-05');
    expect(consumeBrokenCopyNotice(notebook)).toBe(notebook);
  });

  test('reabrir um Caderno íntegro encerra o aviso e mantém o registro', () => {
    const ended = dismissBrokenCopyNotice(recordBrokenCopy(notebook, { hoje: TODAY }));
    expect(ended.avisosCopiaQuebrada).toBeUndefined();
    expect(ended.copiaQuebradaEm).toBe('2026-12-05');
    expect(dismissBrokenCopyNotice(notebook)).toBe(notebook);
  });

  test('a validação recusa campos da cópia quebrada inválidos', () => {
    expect(() => validateNotebook({ ...notebook, copiaQuebradaEm: '05/12/2026' })).toThrow(
      NOTEBOOK_MESSAGES.data
    );
    expect(() => validateNotebook({ ...notebook, avisosCopiaQuebrada: 2 })).toThrow(
      NOTEBOOK_MESSAGES.corrompido
    );
    for (const notices of [-1, 4, 1.5, '2']) {
      expect(() =>
        validateNotebook({
          ...notebook,
          copiaQuebradaEm: '2026-12-05',
          avisosCopiaQuebrada: notices,
        })
      ).toThrow(NOTEBOOK_MESSAGES.corrompido);
    }
    // Sem os campos, o Caderno continua igual (campos opcionais da v1).
    expect(validateNotebook(notebook)).not.toHaveProperty('copiaQuebradaEm');
  });
});

describe('Cadernos abertos com a cópia quebrada', () => {
  const broken = {
    formato: 'caderno',
    id: notebook.id,
    caderno: null,
    fileName: 'convertido.epub',
    arquivo: 'quebrado',
    identificacao: { id: notebook.id, versaoConteudo: 1, data: '2026-12-04' },
    motivo: 'copiaAusente',
  };
  const json = {
    formato: 'caderno',
    id: notebook.id,
    caderno: notebook,
    fileName: 'c.json',
    arquivo: 'json',
  };
  const options = { hoje: TODAY };

  test('o quebrado sozinho espera o JSON', () => {
    const state = registerOpenNotebook(emptyOpenNotebooksState(), broken, options);
    expect(state.notebooks).toEqual([]);
    expect(state.lightOnes).toEqual([broken]);
  });

  test.each([
    ['quebrado e depois o JSON', [broken, json]],
    ['JSON e depois o quebrado', [json, broken]],
  ])('%s: o Caderno ganha o registro da quebra', (_, inputs) => {
    let state = emptyOpenNotebooksState();
    for (const input of inputs) state = registerOpenNotebook(state, input, options);
    expect(state.lightOnes).toEqual([]);
    expect(state.notebooks[0].caderno.copiaQuebradaEm).toBe('2026-12-05');
    expect(state.notebooks[0].arquivos.map((a) => a.arquivo).sort()).toEqual(['json', 'quebrado']);
    expect(state.notebooks[0].arquivos.find((a) => a.arquivo === 'quebrado').motivo).toBe(
      'copiaAusente'
    );
  });

  test('o leve sozinho com o JSON não grava a quebra', () => {
    const light = { ...broken, arquivo: 'leve', motivo: undefined };
    let state = registerOpenNotebook(emptyOpenNotebooksState(), light, options);
    state = registerOpenNotebook(state, json, options);
    expect(state.notebooks[0].caderno).not.toHaveProperty('copiaQuebradaEm');
  });

  test('um Caderno completo íntegro, sem arquivo quebrado, encerra o aviso', () => {
    const previous = recordBrokenCopy(notebook, { hoje: new Date(2026, 11, 1) });
    const full = { ...json, caderno: previous, fileName: 'c.pdf', arquivo: 'completo' };
    const state = registerOpenNotebook(emptyOpenNotebooksState(), full, options);
    expect(state.notebooks[0].caderno.avisosCopiaQuebrada).toBeUndefined();
    expect(state.notebooks[0].caderno.copiaQuebradaEm).toBe('2026-12-01');
    // Pelo JSON, o aviso continua.
    const fromJson = registerOpenNotebook(emptyOpenNotebooksState(), {
      ...json,
      caderno: previous,
    });
    expect(fromJson.notebooks[0].caderno.avisosCopiaQuebrada).toBe(BROKEN_COPY_NOTICES);
  });
});

describe('aviso reforçado dentro do novo Caderno', () => {
  const section = (c) =>
    buildDashboard(validateNotebook(c), { hoje: TODAY, idiomaInterface: 'pt-BR' }).sections.find(
      (s) => s.id === 'arquivos'
    );

  test('aparece na área de metadados enquanto o Caderno tiver o aviso', () => {
    const downloaded = notebookForDownload(recordBrokenCopy(notebook, { hoje: TODAY }));
    expect(section(downloaded).notices).toEqual([NOTICE]);
    expect(section(notebook).notices).toEqual([]);
    // Depois de três downloads, o quarto arquivo já não traz o aviso.
    let current = downloaded;
    for (let i = 0; i < 3; i++) current = notebookForDownload(current);
    expect(section(current).notices).toEqual([]);
  });

  // O PDF é conferido com o pdf.js em notebook-copy.test.js.
  test('o EPUB leva o aviso no painel', () => {
    const downloaded = notebookForDownload(recordBrokenCopy(notebook, { hoje: TODAY }));
    const { arquivos: files } = buildNotebookEpubFiles(downloaded, { hoje: TODAY });
    expect(files['OEBPS/painel.xhtml']).toContain(`<p class="painel-aviso">${NOTICE}</p>`);
    const { arquivos: withoutNotice } = buildNotebookEpubFiles(notebook, { hoje: TODAY });
    expect(withoutNotice['OEBPS/painel.xhtml']).not.toContain(NOTICE);
  });

  test('o painel de download repete o aviso só quando pedido', () => {
    const div = document.createElement('div');
    div.innerHTML = String(notebookDownloadHtml(0, undefined, { avisoCopiaQuebrada: true }));
    expect(div.querySelector('[data-aviso-copia-quebrada]').textContent).toContain(NOTICE);
    div.innerHTML = String(notebookDownloadHtml(0));
    expect(div.querySelector('[data-aviso-copia-quebrada]')).toBeNull();
  });
});

describe('tela Revisar com a cópia quebrada', () => {
  let root;

  async function brokenEpub(name = 'convertido.epub') {
    const copy = await fullEpubCopy(notebook);
    const { arquivos: files } = buildNotebookEpubFiles(notebook, { copia: copy });
    delete files[NOTEBOOK_COPY_FILE];
    const bytes = fflate.zipSync(
      Object.fromEntries(
        Object.entries(files).map(([c, v]) => [c, typeof v === 'string' ? fflate.strToU8(v) : v])
      )
    );
    return new File([bytes], name, { type: 'application/epub+zip' });
  }
  const jsonFile = (data, name = 'caderno.json') =>
    new File([JSON.stringify(data)], name, { type: 'application/json' });

  function choose(selector, files) {
    const input = root.querySelector(selector);
    Object.defineProperty(input, 'files', { configurable: true, value: files });
    input.dispatchEvent(new Event('change'));
  }
  const openedCount = (n = 1) => vi.waitFor(() => expect(toast.sucesso).toHaveBeenCalledTimes(n));
  const text = () => root.textContent.replace(/\s+/g, ' ');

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

  test('avisa na hora e pede o JSON ou outro Caderno íntegro', async () => {
    choose('#entradaEpub', [await brokenEpub()]);
    await openedCount();
    expect(toast.aviso).toHaveBeenCalledWith(NOTEBOOK_MESSAGES.brokenCopy);
    expect(toast.aviso).not.toHaveBeenCalledWith(NOTEBOOK_MESSAGES.dependsOnJson);
    const card = root.querySelector('[data-caderno-quebrado]');
    expect(card.textContent).toContain(BROKEN_COPY_BADGE);
    expect(card.textContent).toContain('convertido.epub');
  });

  test('com o JSON: registra a quebra, avisa antes do download e grava no JSON baixado', async () => {
    choose('#entradaEpub', [await brokenEpub()]);
    await openedCount();
    choose('#entradaArquivos', [jsonFile(notebook)]);
    await openedCount(2);
    expect(root.querySelector('[data-caderno-quebrado]')).toBeNull();
    expect(root.querySelectorAll('[data-aviso-copia-quebrada]')).toHaveLength(2);
    expect(text()).toContain(NOTICE);

    const dashboard = root.querySelector('[data-download-caderno]');
    dashboard.querySelector('[data-baixar="json"]').click();
    await vi.waitFor(() => expect(downloadedFiles).toHaveLength(1));
    const downloaded = JSON.parse(await downloadedFiles[0].blob.text());
    expect(downloaded.copiaQuebradaEm).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(downloaded.avisosCopiaQuebrada).toBe(BROKEN_COPY_NOTICES - 1);

    // Outro arquivo da mesma versão leva o mesmo contador (um download por versão).
    dashboard.querySelector('[data-baixar="json"]').click();
    await vi.waitFor(() => expect(downloadedFiles).toHaveLength(2));
    expect(JSON.parse(await downloadedFiles[1].blob.text()).avisosCopiaQuebrada).toBe(
      BROKEN_COPY_NOTICES - 1
    );
    expect(downloadedFiles[1].nome).toBe(downloadedFiles[0].nome);
  });

  test('Caderno leve sozinho continua "Aguardando o JSON", sem registro de quebra', async () => {
    const { bytes } = generateNotebookEpub(notebook, { zipSync: fflate.zipSync });
    choose('#entradaEpub', [new File([bytes], 'leve.epub', { type: 'application/epub+zip' })]);
    await openedCount();
    expect(toast.aviso).not.toHaveBeenCalledWith(NOTEBOOK_MESSAGES.brokenCopy);
    choose('#entradaArquivos', [jsonFile(notebook)]);
    await openedCount(2);
    expect(root.querySelector('[data-aviso-copia-quebrada]')).toBeNull();
  });

  test('sem Caderno, nenhum aviso de cópia quebrada aparece', async () => {
    const material = createPackage({ tipo: TYPES.SENTENCES, idioma: 'en-US', itens: ['Hi.'] });
    choose('#entradaArquivos', [jsonFile(material, 'm.json')]);
    await openedCount();
    expect(root.querySelector('[data-aviso-copia-quebrada]')).toBeNull();
    expect(text()).not.toContain(NOTICE);
    expect(toast.aviso).not.toHaveBeenCalledWith(NOTEBOOK_MESSAGES.brokenCopy);
  });
});

test('os textos da cópia quebrada estão nos oito idiomas', () => {
  const texts = [
    NOTEBOOK_MESSAGES.brokenCopy,
    NOTEBOOK_MESSAGES.avisoCopiaQuebrada,
    NOTEBOOK_FILE_TEXTS.brokenCopy,
    BROKEN_COPY_BADGE,
  ];
  for (const language of Object.keys(UI_LANGUAGES).filter((i) => i !== 'pt-BR')) {
    for (const t of texts) expect(translate(t, language), `${language}: ${t}`).not.toBe(t);
  }
});
