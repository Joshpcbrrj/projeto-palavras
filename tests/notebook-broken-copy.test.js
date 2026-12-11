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

const baixados = vi.hoisted(() => []);
vi.mock('../js/core/dom.js', async (importOriginal) => ({
  ...(await importOriginal()),
  downloadFile: (blob, nome) => baixados.push({ blob, nome }),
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

const HOJE = new Date(2026, 11, 5, 10, 0);
const caderno = createNotebook(
  { titulo: 'Inglês', idioma: 'en-US' },
  { conteudo: { tipo: TYPES.PALAVRAS, idioma: 'en-US', itens: ['ticket', 'train'] } },
  { hoje: new Date(2026, 11, 3) }
);
const AVISO = NOTEBOOK_MESSAGES.avisoCopiaQuebrada;

describe('registro da cópia quebrada no Caderno', () => {
  test('grava a data e liga o aviso, sem mudar a versão do conteúdo', () => {
    const quebrado = recordBrokenCopy(caderno, { hoje: HOJE });
    expect(quebrado.copiaQuebradaEm).toBe('2026-12-05');
    expect(quebrado.avisosCopiaQuebrada).toBe(BROKEN_COPY_NOTICES);
    expect(quebrado.versaoConteudo).toBe(caderno.versaoConteudo);
    expect(quebrado.dataAtualizacao).toBe(caderno.dataAtualizacao);
    expect(caderno.copiaQuebradaEm).toBeUndefined();
    expect(validateNotebook(quebrado)).toEqual(quebrado);
  });

  test('o aviso aparece em três downloads e some no quarto; o registro fica', () => {
    let atual = recordBrokenCopy(caderno, { hoje: HOJE });
    const comAviso = [];
    for (let i = 0; i < 5; i++) {
      const pendente = pendingBrokenCopyNotice(atual);
      atual = consumeBrokenCopyNotice(atual);
      // O arquivo baixado traz o aviso enquanto tiver o campo.
      comAviso.push([pendente, atual.avisosCopiaQuebrada !== undefined]);
    }
    expect(comAviso).toEqual([
      [true, true],
      [true, true],
      [true, true],
      [false, false],
      [false, false],
    ]);
    expect(atual.copiaQuebradaEm).toBe('2026-12-05');
    expect(consumeBrokenCopyNotice(caderno)).toBe(caderno);
  });

  test('reabrir um Caderno íntegro encerra o aviso e mantém o registro', () => {
    const encerrado = dismissBrokenCopyNotice(recordBrokenCopy(caderno, { hoje: HOJE }));
    expect(encerrado.avisosCopiaQuebrada).toBeUndefined();
    expect(encerrado.copiaQuebradaEm).toBe('2026-12-05');
    expect(dismissBrokenCopyNotice(caderno)).toBe(caderno);
  });

  test('a validação recusa campos da cópia quebrada inválidos', () => {
    expect(() => validateNotebook({ ...caderno, copiaQuebradaEm: '05/12/2026' })).toThrow(
      NOTEBOOK_MESSAGES.data
    );
    expect(() => validateNotebook({ ...caderno, avisosCopiaQuebrada: 2 })).toThrow(
      NOTEBOOK_MESSAGES.corrompido
    );
    for (const avisos of [-1, 4, 1.5, '2']) {
      expect(() =>
        validateNotebook({ ...caderno, copiaQuebradaEm: '2026-12-05', avisosCopiaQuebrada: avisos })
      ).toThrow(NOTEBOOK_MESSAGES.corrompido);
    }
    // Sem os campos, o Caderno continua igual (campos opcionais da v1).
    expect(validateNotebook(caderno)).not.toHaveProperty('copiaQuebradaEm');
  });
});

describe('Cadernos abertos com a cópia quebrada', () => {
  const quebrado = {
    formato: 'caderno',
    id: caderno.id,
    caderno: null,
    nomeArquivo: 'convertido.epub',
    arquivo: 'quebrado',
    identificacao: { id: caderno.id, versaoConteudo: 1, data: '2026-12-04' },
    motivo: 'copiaAusente',
  };
  const json = {
    formato: 'caderno',
    id: caderno.id,
    caderno,
    nomeArquivo: 'c.json',
    arquivo: 'json',
  };
  const opcoes = { hoje: HOJE };

  test('o quebrado sozinho espera o JSON', () => {
    const estado = registerOpenNotebook(emptyOpenNotebooksState(), quebrado, opcoes);
    expect(estado.cadernos).toEqual([]);
    expect(estado.leves).toEqual([quebrado]);
  });

  test.each([
    ['quebrado e depois o JSON', [quebrado, json]],
    ['JSON e depois o quebrado', [json, quebrado]],
  ])('%s: o Caderno ganha o registro da quebra', (_, entradas) => {
    let estado = emptyOpenNotebooksState();
    for (const entrada of entradas) estado = registerOpenNotebook(estado, entrada, opcoes);
    expect(estado.leves).toEqual([]);
    expect(estado.cadernos[0].caderno.copiaQuebradaEm).toBe('2026-12-05');
    expect(estado.cadernos[0].arquivos.map((a) => a.arquivo).sort()).toEqual(['json', 'quebrado']);
    expect(estado.cadernos[0].arquivos.find((a) => a.arquivo === 'quebrado').motivo).toBe(
      'copiaAusente'
    );
  });

  test('o leve sozinho com o JSON não grava a quebra', () => {
    const leve = { ...quebrado, arquivo: 'leve', motivo: undefined };
    let estado = registerOpenNotebook(emptyOpenNotebooksState(), leve, opcoes);
    estado = registerOpenNotebook(estado, json, opcoes);
    expect(estado.cadernos[0].caderno).not.toHaveProperty('copiaQuebradaEm');
  });

  test('um Caderno completo íntegro, sem arquivo quebrado, encerra o aviso', () => {
    const anterior = recordBrokenCopy(caderno, { hoje: new Date(2026, 11, 1) });
    const completo = { ...json, caderno: anterior, nomeArquivo: 'c.pdf', arquivo: 'completo' };
    const estado = registerOpenNotebook(emptyOpenNotebooksState(), completo, opcoes);
    expect(estado.cadernos[0].caderno.avisosCopiaQuebrada).toBeUndefined();
    expect(estado.cadernos[0].caderno.copiaQuebradaEm).toBe('2026-12-01');
    // Pelo JSON, o aviso continua.
    const peloJson = registerOpenNotebook(emptyOpenNotebooksState(), {
      ...json,
      caderno: anterior,
    });
    expect(peloJson.cadernos[0].caderno.avisosCopiaQuebrada).toBe(BROKEN_COPY_NOTICES);
  });
});

describe('aviso reforçado dentro do novo Caderno', () => {
  const secao = (c) =>
    buildDashboard(validateNotebook(c), { hoje: HOJE, idiomaInterface: 'pt-BR' }).secoes.find(
      (s) => s.id === 'arquivos'
    );

  test('aparece na área de metadados enquanto o Caderno tiver o aviso', () => {
    const baixado = notebookForDownload(recordBrokenCopy(caderno, { hoje: HOJE }));
    expect(secao(baixado).avisos).toEqual([AVISO]);
    expect(secao(caderno).avisos).toEqual([]);
    // Depois de três downloads, o quarto arquivo já não traz o aviso.
    let atual = baixado;
    for (let i = 0; i < 3; i++) atual = notebookForDownload(atual);
    expect(secao(atual).avisos).toEqual([]);
  });

  // O PDF é conferido com o pdf.js em notebook-copy.test.js.
  test('o EPUB leva o aviso no painel', () => {
    const baixado = notebookForDownload(recordBrokenCopy(caderno, { hoje: HOJE }));
    const { arquivos } = buildNotebookEpubFiles(baixado, { hoje: HOJE });
    expect(arquivos['OEBPS/painel.xhtml']).toContain(`<p class="painel-aviso">${AVISO}</p>`);
    const { arquivos: semAviso } = buildNotebookEpubFiles(caderno, { hoje: HOJE });
    expect(semAviso['OEBPS/painel.xhtml']).not.toContain(AVISO);
  });

  test('o painel de download repete o aviso só quando pedido', () => {
    const div = document.createElement('div');
    div.innerHTML = String(notebookDownloadHtml(0, undefined, { avisoCopiaQuebrada: true }));
    expect(div.querySelector('[data-aviso-copia-quebrada]').textContent).toContain(AVISO);
    div.innerHTML = String(notebookDownloadHtml(0));
    expect(div.querySelector('[data-aviso-copia-quebrada]')).toBeNull();
  });
});

describe('tela Revisar com a cópia quebrada', () => {
  let raiz;

  async function epubQuebrado(nome = 'convertido.epub') {
    const copia = await fullEpubCopy(caderno);
    const { arquivos } = buildNotebookEpubFiles(caderno, { copia });
    delete arquivos[NOTEBOOK_COPY_FILE];
    const bytes = fflate.zipSync(
      Object.fromEntries(
        Object.entries(arquivos).map(([c, v]) => [c, typeof v === 'string' ? fflate.strToU8(v) : v])
      )
    );
    return new File([bytes], nome, { type: 'application/epub+zip' });
  }
  const arquivoJson = (dados, nome = 'caderno.json') =>
    new File([JSON.stringify(dados)], nome, { type: 'application/json' });

  function escolher(seletor, arquivos) {
    const entrada = raiz.querySelector(seletor);
    Object.defineProperty(entrada, 'files', { configurable: true, value: arquivos });
    entrada.dispatchEvent(new Event('change'));
  }
  const abertos = (n = 1) => vi.waitFor(() => expect(toast.sucesso).toHaveBeenCalledTimes(n));
  const texto = () => raiz.textContent.replace(/\s+/g, ' ');

  beforeEach(() => {
    _clearOpenMaterials();
    baixados.length = 0;
    for (const tipo of ['info', 'sucesso', 'erro', 'aviso']) {
      vi.spyOn(toast, tipo).mockImplementation(() => {});
    }
    raiz = document.createElement('div');
    document.body.append(raiz);
    mountScreen(new ReviewScreen(), raiz);
  });

  afterEach(() => {
    raiz.remove();
    vi.restoreAllMocks();
  });

  test('avisa na hora e pede o JSON ou outro Caderno íntegro', async () => {
    escolher('#entradaEpub', [await epubQuebrado()]);
    await abertos();
    expect(toast.aviso).toHaveBeenCalledWith(NOTEBOOK_MESSAGES.copiaQuebrada);
    expect(toast.aviso).not.toHaveBeenCalledWith(NOTEBOOK_MESSAGES.dependeDoJson);
    const cartao = raiz.querySelector('[data-caderno-quebrado]');
    expect(cartao.textContent).toContain(BROKEN_COPY_BADGE);
    expect(cartao.textContent).toContain('convertido.epub');
  });

  test('com o JSON: registra a quebra, avisa antes do download e grava no JSON baixado', async () => {
    escolher('#entradaEpub', [await epubQuebrado()]);
    await abertos();
    escolher('#entradaArquivos', [arquivoJson(caderno)]);
    await abertos(2);
    expect(raiz.querySelector('[data-caderno-quebrado]')).toBeNull();
    expect(raiz.querySelectorAll('[data-aviso-copia-quebrada]')).toHaveLength(2);
    expect(texto()).toContain(AVISO);

    const painel = raiz.querySelector('[data-download-caderno]');
    painel.querySelector('[data-baixar="json"]').click();
    await vi.waitFor(() => expect(baixados).toHaveLength(1));
    const baixado = JSON.parse(await baixados[0].blob.text());
    expect(baixado.copiaQuebradaEm).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(baixado.avisosCopiaQuebrada).toBe(BROKEN_COPY_NOTICES - 1);

    // Outro arquivo da mesma versão leva o mesmo contador (um download por versão).
    painel.querySelector('[data-baixar="json"]').click();
    await vi.waitFor(() => expect(baixados).toHaveLength(2));
    expect(JSON.parse(await baixados[1].blob.text()).avisosCopiaQuebrada).toBe(
      BROKEN_COPY_NOTICES - 1
    );
    expect(baixados[1].nome).toBe(baixados[0].nome);
  });

  test('Caderno leve sozinho continua "Aguardando o JSON", sem registro de quebra', async () => {
    const { bytes } = generateNotebookEpub(caderno, { zipSync: fflate.zipSync });
    escolher('#entradaEpub', [new File([bytes], 'leve.epub', { type: 'application/epub+zip' })]);
    await abertos();
    expect(toast.aviso).not.toHaveBeenCalledWith(NOTEBOOK_MESSAGES.copiaQuebrada);
    escolher('#entradaArquivos', [arquivoJson(caderno)]);
    await abertos(2);
    expect(raiz.querySelector('[data-aviso-copia-quebrada]')).toBeNull();
  });

  test('sem Caderno, nenhum aviso de cópia quebrada aparece', async () => {
    const material = createPackage({ tipo: TYPES.FRASES, idioma: 'en-US', itens: ['Hi.'] });
    escolher('#entradaArquivos', [arquivoJson(material, 'm.json')]);
    await abertos();
    expect(raiz.querySelector('[data-aviso-copia-quebrada]')).toBeNull();
    expect(texto()).not.toContain(AVISO);
    expect(toast.aviso).not.toHaveBeenCalledWith(NOTEBOOK_MESSAGES.copiaQuebrada);
  });
});

test('os textos da cópia quebrada estão nos oito idiomas', () => {
  const textos = [
    NOTEBOOK_MESSAGES.copiaQuebrada,
    NOTEBOOK_MESSAGES.avisoCopiaQuebrada,
    NOTEBOOK_FILE_TEXTS.copiaQuebrada,
    BROKEN_COPY_BADGE,
  ];
  for (const idioma of Object.keys(UI_LANGUAGES).filter((i) => i !== 'pt-BR')) {
    for (const t of textos) expect(translate(t, idioma), `${idioma}: ${t}`).not.toBe(t);
  }
});
