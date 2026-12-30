/**
 * Criar, converter e incrementar um Caderno (Prompt 12, fases P5a, P5b, P5c, P5g e P7):
 * idioma-base fixo e variante por lição (Decisão 22), leitura do Caderno enviado (JSON, PDF
 * e EPUB), versão nova para download, dia de estudo, aviso de revisões pendentes, falhas
 * de um formato sem perder os outros e os textos nos 8 idiomas.
 */
import { mountScreen } from './helpers/screens.js';
import * as fflate from 'fflate';
import { notebookToShn } from '../js/files/shn.js';
import { NOTEBOOK_ACCEPT } from '../js/study/notebook-file-types.js';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

vi.mock('../js/files/compression.js', async (importOriginal) => ({
  ...(await importOriginal()),
  getFflate: async () => fflate,
}));

// pdf.js de mentira: devolve as propriedades do PDF, onde ficam o pacote do material e o
// marcador do Caderno (a leitura do PDF de verdade tem testes próprios).
const fakePdf = vi.hoisted(() => ({ keywords: '' }));
vi.mock('../js/pdf/libs.js', async (importOriginal) => ({
  ...(await importOriginal()),
  getPdfJs: async () => ({
    getDocument: () => ({
      promise: Promise.resolve({
        getMetadata: async () => ({ info: { Keywords: fakePdf.keywords } }),
      }),
    }),
  }),
}));

const { jsPDF } = await import('jspdf');
const { UI_LANGUAGES, TYPES } = await import('../js/config.js');
const {
  NotebookError,
  NOTEBOOK_FORMAT,
  MAX_LESSONS,
  NOTEBOOK_MESSAGES,
  createNotebook,
  appendLesson,
  validateNotebook,
} = await import('../js/study/notebook.js');
const {
  MATERIAL_MESSAGES,
  convertToNotebook,
  createNotebookFromMaterial,
  appendLessonFromMaterial,
  lessonFromMaterial,
  notebookLessons,
  isConvertibleMaterial,
  notebookErrorMessage,
  newVersionState,
  lessonVariant,
  selectableVariants,
} = await import('../js/study/notebook-material.js');
const { NOTEBOOK_STATUS } = await import('../js/study/notebook-study.js');
const { UPLOAD_STATES, UPLOAD_MESSAGES, readUploadedNotebook, uploadState } =
  await import('../js/services/uploaded-notebook.js');
const {
  ZIP_MISSING_NOTICE,
  NOTEBOOK_FORMATS,
  SAVE_OPTIONS,
  zipMissingNotice,
  generateNotebookZip,
} = await import('../js/services/notebook-files.js');
const { encodePackage, createPackage } = await import('../js/contracts/package.js');
const { notebookEntry, readFile } = await import('../js/pdf/importer.js');
const { generateEpub } = await import('../js/epub/exporter.js');
const { readEpubFile } = await import('../js/epub/importer.js');
const { generateNotebookEpub } = await import('../js/epub/notebook.js');
const { fullEpubCopy, fullPdfCopy } = await import('./helpers/notebook-copy.js');
const { translate } = await import('../js/services/i18n.js');
const { settings } = await import('../js/services/settings.js');
const { toast } = await import('../js/ui/toast.js');
const {
  CREATE_NOTEBOOK_TEXTS,
  openCreateNotebook,
  openAppendLesson,
  notebookButtonsHtml,
  bindNotebookButtons,
  showNewVersion,
} = await import('../js/ui/notebookActions.js');
const { ReviewScreen, _clearOpenMaterials } = await import('../js/screens/ReviewScreen.js');
const { downloadFromPanel, notebookDownloadHtml } = await import('../js/ui/notebookDownload.js');
const { baseLanguageByName, parseLocalDate, recoveryLabels } =
  await import('../js/study/notebook-recovery.js');
const { notebookLanguageName } = await import('../js/study/notebook-content.js');
const { PDF_NOTEBOOK_NOTICES } = await import('../js/pdf/notebook.js');
const { render } = await import('../js/core/dom.js');

const TODAY = new Date(2026, 11, 5, 18, 56);
const YESTERDAY = new Date(2026, 11, 4, 9, 0);
const libs = { loadJsPdf: async () => jsPDF, loadZip: async () => fflate };

/** Material aberto para estudo, com progresso por item. */
const material = (data = {}) => ({
  tipo: TYPES.WORDS,
  titulo: 'Viagem',
  idioma: 'en-US',
  itens: ['ticket', 'train'],
  significados: ['bilhete', ''],
  progresso: [{ revisadoEm: '2026-12-01', revisarEm: '2026-12-08', nivel: 'fraca' }, null],
  revisao: { etapa: 2, intervaloDias: 7, revisarEm: '2026-12-12' },
  ...data,
});

const newOne = () => createNotebookFromMaterial(material(), { titulo: 'Inglês', hoje: YESTERDAY });

function errorOf(fn) {
  try {
    fn();
  } catch (error) {
    return error;
  }
  throw new Error('deveria ter falhado');
}

const jsonFile = (data, name = 'caderno.json') =>
  new File([typeof data === 'string' ? data : JSON.stringify(data)], name, {
    type: 'application/json',
  });
const epubFile = (bytes, name = 'c.epub') =>
  new File([bytes], name, { type: 'application/epub+zip' });
const pdfFile = (name = 'c.pdf') =>
  new File([new Uint8Array(8)], name, { type: 'application/pdf' });

describe('criar (P5a) e idioma (Decisão 22)', () => {
  test('o material vira a primeira lição, com o progresso e sem a revisão avulsa', () => {
    const notebook = newOne();
    expect(notebook).toMatchObject({
      titulo: 'Inglês',
      idioma: 'en',
      versaoConteudo: 1,
      dataCriacao: '2026-12-04',
      dataAtualizacao: '2026-12-04',
      diasEstudo: ['2026-12-04'],
    });
    const [lesson] = notebook.sessoes;
    expect(lesson).toMatchObject({
      titulo: 'Viagem',
      dataCriacao: '2026-12-04',
      horaCriacao: '09:00',
      dataRevisao: '2026-12-05',
      etapaRevisao: 0,
    });
    expect(lesson.conteudo.idioma).toBe('en-US');
    expect(lesson.conteudo.idiomaOrigem).toBe('en-US');
    expect(lesson.conteudo.progresso[0]).toMatchObject({ nivel: 'fraca', revisarEm: '2026-12-08' });
    expect(lesson.conteudo.significados).toEqual(['bilhete', '']);
    expect(lesson.conteudo.revisao).toBeNull();
  });

  test('a variante escolhida vale mais que a do material; outra base é ignorada', () => {
    const gb = createNotebookFromMaterial(material(), { variante: 'en-GB', hoje: TODAY });
    expect(gb.idioma).toBe('en');
    expect(gb.sessoes[0].conteudo.idioma).toBe('en-GB');
    const ignored = createNotebookFromMaterial(material(), { variante: 'pt-BR', hoje: TODAY });
    expect(ignored.sessoes[0].conteudo.idioma).toBe('en-US');
    expect(lessonFromMaterial(material({ idioma: 'pt-PT' })).conteudo.idioma).toBe('pt-PT');
  });

  test('seletor só nos idiomas com mais de uma variante', () => {
    expect(selectableVariants('en-US')).toEqual(['en-US', 'en-GB']);
    expect(selectableVariants('pt-PT')).toEqual(['pt-BR', 'pt-PT']);
    expect(selectableVariants('es-ES')).toEqual([]);
    expect(selectableVariants('ja-JP')).toEqual([]);
  });

  test('o Caderno guarda só o idioma-base; a validação exige a base em cada lição', () => {
    const notebook = newOne();
    expect(() => validateNotebook({ ...notebook, idioma: 'en-US' })).toThrow(
      NOTEBOOK_MESSAGES.idioma
    );
    const otherLesson = structuredClone(notebook);
    otherLesson.sessoes[0].conteudo.idioma = 'es-ES';
    otherLesson.sessoes[0].conteudo.idiomaOrigem = 'es-ES';
    expect(() => validateNotebook(otherLesson)).toThrow(NOTEBOOK_MESSAGES.idiomaLicao);
  });

  test('título vazio usa o título do material; criador opcional', () => {
    const notebook = createNotebookFromMaterial(material(), {
      titulo: '  ',
      criador: 'Ana',
      hoje: TODAY,
    });
    expect(notebook.titulo).toBe('Viagem');
    expect(notebook.criador).toBe('Ana');
    expect(createNotebookFromMaterial(material(), { criador: ' ' })).not.toHaveProperty('criador');
  });

  test('lista de lições do app com a variante de cada uma', () => {
    const notebook = appendLessonFromMaterial(newOne(), material({ titulo: 'Hotel' }), {
      variante: 'en-GB',
      hoje: TODAY,
    });
    const [first, second] = notebook.sessoes;
    expect(notebookLessons(notebook, 'pt-BR')).toEqual([
      {
        id: first.id,
        number: 1,
        titulo: 'Viagem',
        modo: 'palavras',
        tipo: 'palavras',
        etiquetas: [],
        idioma: 'en-US',
        languageName: 'Inglês (EUA)',
        dataCriacao: first.dataCriacao,
        dataRevisao: first.dataRevisao,
        foraDoEstudo: false,
      },
      {
        id: second.id,
        number: 2,
        titulo: 'Hotel',
        modo: 'palavras',
        tipo: 'palavras',
        etiquetas: [],
        idioma: 'en-GB',
        languageName: 'Inglês (Reino Unido)',
        dataCriacao: second.dataCriacao,
        dataRevisao: second.dataRevisao,
        foraDoEstudo: false,
      },
    ]);
    expect(notebookLessons(notebook, 'en-US')[1].languageName).toBe('English (UK)');
  });
});

describe('incrementar (P5c)', () => {
  test('soma 1 em versaoConteudo, atualiza a data e registra o dia de hoje uma vez', () => {
    const notebook = newOne();
    const more = appendLessonFromMaterial(notebook, material({ titulo: 'Hotel' }), { hoje: TODAY });
    expect(more.versaoConteudo).toBe(2);
    expect(more.dataAtualizacao).toBe('2026-12-05');
    expect(more.diasEstudo).toEqual(['2026-12-04', '2026-12-05']);
    expect(more.sessoes).toHaveLength(2);
    expect(more.sessoes[1]).toMatchObject({ titulo: 'Hotel', horaCriacao: '18:56' });
    // O original não muda (o arquivo enviado nunca é alterado).
    expect(notebook.sessoes).toHaveLength(1);
    // Outra lição no mesmo dia: o dia não se repete.
    const other = appendLessonFromMaterial(more, material({ titulo: 'Mapa' }), { hoje: TODAY });
    expect(other.diasEstudo).toEqual(['2026-12-04', '2026-12-05']);
    expect(other.versaoConteudo).toBe(3);
  });

  test('variante herdada do material ou escolhida, sempre na base do Caderno', () => {
    const notebook = newOne();
    expect(
      appendLessonFromMaterial(notebook, material({ idioma: 'en-GB' }), { hoje: TODAY }).sessoes[1]
        .conteudo.idioma
    ).toBe('en-GB');
    expect(
      appendLessonFromMaterial(notebook, material(), { variante: 'en-GB', hoje: TODAY }).sessoes[1]
        .conteudo.idioma
    ).toBe('en-GB');
  });

  test('material em outro idioma é recusado com a mensagem', () => {
    const error = errorOf(() =>
      appendLessonFromMaterial(newOne(), material({ idioma: 'es-ES' }), { hoje: TODAY })
    );
    expect(error).toBeInstanceOf(NotebookError);
    expect(error.motivo).toBe('outroIdioma');
    expect(error.message).toBe(
      'Este material está em espanhol; este Caderno é de inglês. Crie outro Caderno para ele.'
    );
    expect(error.values).toEqual({ material: 'es', caderno: 'en' });
    expect(notebookErrorMessage(error, 'pt-BR')).toBe(error.message);
    expect(notebookErrorMessage(error, 'en-US')).toBe(
      'This material is in Spanish; this notebook is for English. Create another notebook for it.'
    );
    expect(notebookErrorMessage(error, 'es-ES')).toBe(
      'Este material está en español; este cuaderno es de inglés. Crea otro cuaderno para él.'
    );
    // appendLesson também recusa, direto.
    expect(() =>
      appendLesson(newOne(), { conteudo: material({ idioma: 'fr-FR' }) }, { hoje: TODAY })
    ).toThrow(NotebookError);
  });

  test('outros erros saem traduzidos', () => {
    const error = new NotebookError(NOTEBOOK_MESSAGES.versao, 'versao');
    expect(notebookErrorMessage(error, 'en-US')).toBe(translate(NOTEBOOK_MESSAGES.versao, 'en-US'));
  });
});

describe('converter (P5b)', () => {
  beforeEach(() => {
    fakePdf.keywords = '';
  });

  test('PDF de material avulso: o progresso e o idioma vêm do arquivo', async () => {
    const pkg = createPackage(material({ idioma: 'en-GB' }));
    fakePdf.keywords = encodePackage(pkg);
    const [openEntry] = await readFile(pdfFile('material.pdf'));
    expect(isConvertibleMaterial(openEntry)).toBe(true);
    const notebook = convertToNotebook(openEntry, { hoje: TODAY });
    expect(notebook.idioma).toBe('en');
    expect(notebook.sessoes[0].conteudo.idioma).toBe('en-GB');
    expect(notebook.sessoes[0].conteudo.progresso[0]).toMatchObject({ nivel: 'fraca' });
    expect(notebook.titulo).toBe('Viagem');
  });

  test('EPUB de material avulso: o progresso e o idioma vêm do arquivo', async () => {
    const pkg = createPackage(material({ idioma: 'pt-PT', itens: ['comboio', 'bilhete'] }));
    const bytes = generateEpub(pkg, { zipSync: fflate.zipSync, hoje: TODAY });
    const [openEntry] = await readEpubFile(epubFile(bytes, 'material.epub'));
    const notebook = convertToNotebook(openEntry, { variante: 'pt-BR', hoje: TODAY });
    expect(notebook.idioma).toBe('pt');
    // A escolha da pessoa vale mais que a do arquivo.
    expect(notebook.sessoes[0].conteudo.idioma).toBe('pt-BR');
    expect(notebook.sessoes[0].conteudo.itens).toEqual(['comboio', 'bilhete']);
    expect(notebook.sessoes[0].conteudo.progresso[0]).toMatchObject({ nivel: 'fraca' });
  });

  test('formato antigo, texto simples e Caderno não viram Caderno', () => {
    for (const origin of ['legado', 'texto-livre']) {
      const error = errorOf(() => convertToNotebook({ ...createPackage(material()), origin }));
      expect(error.message).toBe(MATERIAL_MESSAGES.naoConvertivel);
    }
    expect(isConvertibleMaterial({ origin: 'pacote', formato: 'caderno' })).toBe(false);
    expect(isConvertibleMaterial(null)).toBe(false);
  });
});

describe('versão nova: dia de estudo, aviso e status (P5g)', () => {
  const withDelay = () => {
    // Lição de 01/12 com revisão em 02/12: atrasada em 05/12.
    const old = createNotebookFromMaterial(material(), { hoje: new Date(2026, 11, 1) });
    return appendLessonFromMaterial(old, material({ titulo: 'Hotel' }), { hoje: TODAY });
  };

  test('lição nova com revisões em atraso: aviso e status', () => {
    const state = newVersionState(withDelay(), { hoje: TODAY });
    expect(state.pending).toBe(1);
    expect(state.aviso).toBe('Conteúdo novo adicionado, mas falta revisar 1 conteúdo');
    expect(state.status).toBe(NOTEBOOK_STATUS.estudouComAtrasadas);
    expect(state.evento).toBe('licaoNova');
  });

  test('lição nova com revisão para hoje: status "para hoje"', () => {
    const state = newVersionState(
      appendLessonFromMaterial(newOne(), material({ titulo: 'Hotel' }), { hoje: TODAY }),
      { hoje: TODAY }
    );
    expect(state.aviso).toBe('Conteúdo novo adicionado, mas falta revisar 1 conteúdo');
    expect(state.status).toBe(NOTEBOOK_STATUS.estudouComHoje);
  });

  test('Caderno recém-criado: dia registrado e sem aviso', () => {
    const notebook = createNotebookFromMaterial(material(), { hoje: TODAY });
    expect(notebook.diasEstudo).toEqual(['2026-12-05']);
    const state = newVersionState(notebook, { hoje: TODAY });
    expect(state.aviso).toBeNull();
    expect(state.status).toBe(NOTEBOOK_STATUS.estudouSemPendentes);
  });
});

describe('Caderno enviado para incrementar (JSON, PDF e EPUB)', () => {
  beforeEach(() => {
    fakePdf.keywords = '';
  });

  test('JSON: pronto, sem o aviso do completo', async () => {
    const { state, errors } = await readUploadedNotebook([jsonFile(newOne())]);
    expect(errors).toEqual([]);
    const upload = uploadState(state);
    expect(upload.state).toBe(UPLOAD_STATES.READY);
    expect(upload.completo).toBe(false);
    expect(upload.openEntry.caderno.titulo).toBe('Inglês');
  });

  test('PDF completo: pronto, com o aviso da Decisão 11', async () => {
    fakePdf.keywords = (await fullPdfCopy(newOne())).marcador;
    const upload = uploadState((await readUploadedNotebook([pdfFile()])).state);
    expect(upload.state).toBe(UPLOAD_STATES.READY);
    expect(upload.completo).toBe(true);
  });

  test('EPUB completo: pronto, com o aviso da Decisão 11', async () => {
    const notebook = newOne();
    const copy = await fullEpubCopy(notebook);
    const { bytes } = generateNotebookEpub(notebook, { zipSync: fflate.zipSync, copia: copy });
    const upload = uploadState((await readUploadedNotebook([epubFile(bytes)])).state);
    expect(upload.state).toBe(UPLOAD_STATES.READY);
    expect(upload.completo).toBe(true);
  });

  test('Caderno leve sozinho: aguarda o JSON; com o JSON, fica pronto', async () => {
    const notebook = newOne();
    const { bytes } = generateNotebookEpub(notebook, { zipSync: fflate.zipSync });
    const first = await readUploadedNotebook([epubFile(bytes, 'leve.epub')]);
    const waiting = uploadState(first.state);
    expect(waiting).toMatchObject({ state: UPLOAD_STATES.WAITING, quebrado: false });
    expect(waiting.leve.originalFile.name).toBe('leve.epub');
    const second = await readUploadedNotebook([jsonFile(notebook)], { state: first.state });
    expect(uploadState(second.state)).toMatchObject({
      state: UPLOAD_STATES.READY,
      completo: false,
    });
  });

  test('arquivo inválido ou de outra versão é recusado antes de qualquer alteração', async () => {
    const { state, errors } = await readUploadedNotebook([
      jsonFile({ ...newOne(), versao: 2 }, 'v2.json'),
      jsonFile('{ quebrado', 'ruim.json'),
      jsonFile({ app: 'aprendendo-palavras', formato: 'caderno', versao: 1 }, 'vazio.json'),
    ]);
    expect(errors[0]).toBe(NOTEBOOK_MESSAGES.versao);
    expect(errors).toHaveLength(3);
    expect(uploadState(state).state).toBe(UPLOAD_STATES.EMPTY);
  });

  test('material avulso não é um Caderno', async () => {
    const { errors } = await readUploadedNotebook([
      jsonFile(createPackage(material()), 'material.json'),
    ]);
    expect(errors).toEqual([NOTEBOOK_MESSAGES.outroArquivo]);
  });

  test('arquivos de Cadernos diferentes: pede um só', async () => {
    const { state } = await readUploadedNotebook([
      jsonFile(newOne(), 'a.json'),
      jsonFile(newOne(), 'b.json'),
    ]);
    expect(uploadState(state).state).toBe(UPLOAD_STATES.MANY);
  });
});

describe('ZIP com falha de um formato (P7)', () => {
  const both = [NOTEBOOK_FORMATS.PDF, NOTEBOOK_FORMATS.EPUB];
  const failingZip = (failure, option = SAVE_OPTIONS.SEPARATE) =>
    generateNotebookZip(
      newOne(),
      { option, formats: both },
      {
        hoje: TODAY,
        ...libs,
        ...(failure === 'pdf'
          ? {
              loadJsPdf: async () => {
                throw new Error('jsPDF indisponível');
              },
            }
          : {}),
        ...(failure === 'epub' || failure === 'todos'
          ? {
              loadZip: async () => ({
                ...fflate,
                zipSync: (inputs) => {
                  if (Object.keys(inputs).some((n) => n.startsWith('OEBPS/'))) {
                    throw new Error('EPUB falhou');
                  }
                  return fflate.zipSync(inputs);
                },
              }),
            }
          : {}),
      }
    );
  const names = (zip) => Object.keys(fflate.unzipSync(zip.bytes)).map((n) => n.split('.').pop());

  test('falha do PDF: o ZIP sai com o .shn e o EPUB e diz o que faltou', async () => {
    const zip = await failingZip('pdf');
    expect(names(zip).sort()).toEqual(['epub', 'shn']);
    expect(zip.missing.map((f) => f.arquivo)).toEqual(['pdf']);
    expect(zipMissingNotice('pdf')).toBe('O PDF não pôde ser gerado e ficou fora do ZIP.');
  });

  test('falha do EPUB: o ZIP sai com o .shn e o PDF', async () => {
    const zip = await failingZip('epub');
    expect(names(zip).sort()).toEqual(['pdf', 'shn']);
    expect(zip.missing.map((f) => f.arquivo)).toEqual(['epub']);
  });

  test('só o Caderno, com os dois formatos falhando: recusa com o erro', async () => {
    const options = {
      hoje: TODAY,
      loadJsPdf: async () => {
        throw new Error('jsPDF indisponível');
      },
      loadZip: async () => ({
        ...fflate,
        zipSync: (inputs) => {
          if (Object.keys(inputs).some((n) => n.startsWith('OEBPS/'))) throw new Error('x');
          return fflate.zipSync(inputs);
        },
      }),
    };
    await expect(
      generateNotebookZip(newOne(), { option: SAVE_OPTIONS.NOTEBOOK_ONLY, formats: both }, options)
    ).rejects.toThrow('jsPDF indisponível');
  });

  test('o JSON sempre vai: uma falha nele recusa o ZIP inteiro', async () => {
    const huge = { ...newOne(), titulo: 'x' };
    // Caderno inválido: a serialização do JSON falha.
    huge.sessoes = [];
    await expect(
      generateNotebookZip(huge, { option: SAVE_OPTIONS.SEPARATE, formats: both }, libs)
    ).rejects.toThrow(NOTEBOOK_MESSAGES.semSessoes);
  });
});

describe('interface: criar, incrementar e baixar', () => {
  const dialogs = () => [...document.querySelectorAll('dialog')];
  const last = () => dialogs().at(-1);
  const answer = (value) => {
    const d = last();
    d.returnValue = value;
    d.dispatchEvent(new Event('close'));
  };
  function chooseFiles(input, files) {
    Object.defineProperty(input, 'files', { configurable: true, value: files });
    input.dispatchEvent(new Event('change'));
  }

  beforeEach(() => {
    settings.set('idiomaInterface', 'pt-BR');
    fakePdf.keywords = '';
    for (const type of ['info', 'sucesso', 'erro', 'aviso']) {
      vi.spyOn(toast, type).mockImplementation(() => {});
    }
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    dialogs().forEach((d) => d.remove());
    vi.restoreAllMocks();
  });

  test('botões na área de exportação', () => {
    const div = document.createElement('div');
    div.innerHTML = String(notebookButtonsHtml());
    expect([...div.querySelectorAll('button')].map((b) => b.id)).toEqual([
      'btnCreateNotebook',
      'btnAppendNotebook',
    ]);
  });

  test('criar: título, criador e variante; a versão nova mostra as lições com a variante', async () => {
    const closed = openCreateNotebook(material(), { hoje: () => TODAY });
    const d = last();
    expect(d.querySelector('[data-notebook-language]').textContent).toBe('Inglês');
    d.querySelector('#notebookTitle').value = 'Meu inglês';
    d.querySelector('#notebookCreator').value = 'Bia';
    d.querySelector('#notebookVariant').value = 'en-GB';
    d.querySelector('[data-create-notebook]').click();
    const notebook = await closed;
    expect(notebook).toMatchObject({ titulo: 'Meu inglês', criador: 'Bia', idioma: 'en' });
    expect(notebook.sessoes[0].conteudo.idioma).toBe('en-GB');
    const version = last();
    expect(version.querySelector('[data-new-version]')).not.toBeNull();
    expect(version.querySelector('[data-lesson-list]').textContent).toContain(
      'Idioma: Inglês (Reino Unido)'
    );
    expect(version.querySelector('[data-notebook-download]').open).toBe(true);
    expect(version.querySelector('[data-pending-notice]')).toBeNull();
  });

  test('os botões abrem os diálogos com o material atual; sem material, nada abre', () => {
    const div = document.createElement('div');
    div.innerHTML = String(notebookButtonsHtml());
    let current = null;
    bindNotebookButtons(div, () => current);
    div.querySelector('#btnCreateNotebook').click();
    expect(dialogs()).toHaveLength(0);
    current = material();
    div.querySelector('#btnCreateNotebook').click();
    expect(last().querySelector('.dialog__title').textContent).toBe('Criar Caderno');
    div.querySelector('#btnAppendNotebook').click();
    expect(last().querySelector('.dialog__title').textContent).toBe('Incrementar ao Caderno');
  });

  test('tela Revisar: o material avulso aberto oferece "Converter em Caderno"', async () => {
    _clearOpenMaterials();
    fakePdf.keywords = encodePackage(createPackage(material()));
    const root = document.createElement('div');
    document.body.append(root);
    mountScreen(new ReviewScreen(), root);
    const input = root.querySelector('#filesInput');
    Object.defineProperty(input, 'files', { configurable: true, value: [pdfFile()] });
    input.dispatchEvent(new Event('change'));
    await vi.waitFor(() => expect(root.querySelector('[data-action="converter"]')).not.toBeNull());
    root.querySelector('[data-action="converter"]').click();
    const d = last();
    expect(d.querySelector('.dialog__title').textContent).toBe('Converter em Caderno');
    d.querySelector('[data-create-notebook]').click();
    expect(last().querySelector('[data-lesson-list]').textContent).toContain('Viagem');
    root.remove();
    _clearOpenMaterials();
  });

  test('sem seletor de variante num idioma com uma variante só', () => {
    openCreateNotebook(material({ idioma: 'es-ES', itens: ['hola'] }));
    expect(last().querySelector('#notebookVariant')).toBeNull();
  });

  test('converter: mesmo diálogo, título próprio e recusa de material que não converte', async () => {
    const closed = openCreateNotebook(
      { ...createPackage(material()), origin: 'legado' },
      {
        converter: true,
      }
    );
    const d = last();
    expect(d.querySelector('.dialog__title').textContent).toBe('Converter em Caderno');
    d.querySelector('[data-create-notebook]').click();
    expect(d.querySelector('[data-notebook-status]').textContent).toBe(
      MATERIAL_MESSAGES.naoConvertivel
    );
    d.querySelector('[data-close]').click();
    expect(await closed).toBeNull();
  });

  test('incrementar enviando o JSON: lição nova e aviso de revisões pendentes', async () => {
    const notebook = createNotebookFromMaterial(material(), { titulo: 'Inglês', hoje: YESTERDAY });
    const closed = openAppendLesson(material({ titulo: 'Hotel' }), { hoje: () => TODAY });
    const d = last();
    const button = d.querySelector('[data-append-lesson]');
    expect(button.disabled).toBe(true);
    chooseFiles(d.querySelector('#uploadedNotebook'), [jsonFile(notebook)]);
    await vi.waitFor(() => expect(button.disabled).toBe(false));
    expect(d.querySelector('[data-uploaded-notebook]').textContent).toContain('Inglês');
    expect(d.querySelector('[data-full-notice]')).toBeNull();
    button.click();
    const result = await closed;
    expect(result.sessoes.map((s) => s.titulo)).toEqual(['Viagem', 'Hotel']);
    expect(result.versaoConteudo).toBe(2);
    const version = last();
    expect(version.querySelector('[data-pending-notice]').textContent).toContain(
      'Conteúdo novo adicionado, mas falta revisar 1 conteúdo'
    );
    expect(version.querySelector('[data-new-status]').textContent).toContain(
      NOTEBOOK_STATUS.estudouComHoje
    );
  });

  test('incrementar enviando o .shn: abre como o JSON, sem o aviso do completo', async () => {
    const notebook = createNotebookFromMaterial(material(), { titulo: 'Inglês', hoje: YESTERDAY });
    const closed = openAppendLesson(material({ titulo: 'Hotel' }), { hoje: () => TODAY });
    const d = last();
    const input = d.querySelector('#uploadedNotebook');
    expect(input.accept).toBe(NOTEBOOK_ACCEPT);
    chooseFiles(input, [new File([await notebookToShn(notebook, fflate)], 'ingles.shn')]);
    const button = d.querySelector('[data-append-lesson]');
    await vi.waitFor(() => expect(button.disabled).toBe(false));
    expect(d.querySelector('[data-full-notice]')).toBeNull();
    button.click();
    expect((await closed).sessoes.map((s) => s.titulo)).toEqual(['Viagem', 'Hotel']);
  });

  test('incrementar enviando o PDF completo: aviso de passar para o JSON separado', async () => {
    fakePdf.keywords = (await fullPdfCopy(newOne())).marcador;
    openAppendLesson(material(), { hoje: () => TODAY });
    const d = last();
    chooseFiles(d.querySelector('#uploadedNotebook'), [pdfFile()]);
    await vi.waitFor(() => expect(d.querySelector('[data-full-notice]')).not.toBeNull());
    expect(d.querySelector('[data-append-lesson]').disabled).toBe(false);
  });

  test('incrementar enviando o EPUB: material em outro idioma é recusado', async () => {
    const notebook = newOne();
    const copy = await fullEpubCopy(notebook);
    const { bytes } = generateNotebookEpub(notebook, { zipSync: fflate.zipSync, copia: copy });
    const closed = openAppendLesson(material({ idioma: 'es-ES', itens: ['hola'] }), {
      hoje: () => TODAY,
    });
    const d = last();
    const button = d.querySelector('[data-append-lesson]');
    chooseFiles(d.querySelector('#uploadedNotebook'), [epubFile(bytes)]);
    await vi.waitFor(() => expect(button.disabled).toBe(false));
    button.click();
    expect(d.querySelector('[data-notebook-status]').textContent).toBe(
      'Este material está em espanhol; este Caderno é de inglês. Crie outro Caderno para ele.'
    );
    expect(d.isConnected).toBe(true);
    d.querySelector('[data-close]').click();
    expect(await closed).toBeNull();
  });

  test('Caderno leve sozinho: pede o JSON e oferece refazer o JSON a partir das lições', async () => {
    const notebook = newOne();
    const { bytes } = generateNotebookEpub(notebook, { zipSync: fflate.zipSync, hoje: TODAY });
    const closed = openAppendLesson(material({ titulo: 'Hotel' }), { hoje: () => TODAY });
    const d = last();
    chooseFiles(d.querySelector('#uploadedNotebook'), [epubFile(bytes, 'leve.epub')]);
    await vi.waitFor(() => expect(d.querySelector('[data-waiting-json]')).not.toBeNull());
    expect(d.querySelector('[data-waiting-json]').textContent).toContain(
      NOTEBOOK_MESSAGES.dependsOnJson
    );
    expect(d.querySelector('[data-choose-json]')).not.toBeNull();
    expect(d.querySelector('[data-append-lesson]').disabled).toBe(true);

    d.querySelector('[data-rebuild-json]').click();
    await vi.waitFor(() => expect(dialogs()).toHaveLength(2));
    expect(last().querySelector('[data-recovery-losses]')).not.toBeNull();
    answer('sim');
    const button = d.querySelector('[data-append-lesson]');
    await vi.waitFor(() => expect(button.disabled).toBe(false));
    button.click();
    const result = await closed;
    expect(result.recuperadoEm).toBe('2026-12-05');
    expect(result.sessoes.map((s) => s.titulo)).toEqual(['Viagem', 'Hotel']);
  });

  test('download da versão nova: o aviso da cópia quebrada é consumido uma vez', async () => {
    const notebook = { ...newOne(), copiaQuebradaEm: '2026-12-04', avisosCopiaQuebrada: 3 };
    const downloadedFiles = [];
    const download = (blob, name) => downloadedFiles.push({ blob, nome: name });
    const { dialogo: dialog } = showNewVersion(notebook, {
      hoje: TODAY,
      downloadOptions: { baixar: download, ...libs },
    });
    expect(dialog.querySelector('[data-broken-copy-notice]')).not.toBeNull();
    dialog.querySelector('[data-download="json"]').click();
    await vi.waitFor(() => expect(downloadedFiles).toHaveLength(1));
    dialog.querySelector('[data-download="json"]').click();
    await vi.waitFor(() => expect(downloadedFiles).toHaveLength(2));
    for (const { blob, nome: name } of downloadedFiles) {
      expect(name).toBe('caderno_ingles.json');
      expect(JSON.parse(await blob.text()).avisosCopiaQuebrada).toBe(2);
    }
  });

  test('o EPUB da versão nova leva o aviso de revisões pendentes no painel', async () => {
    const old = createNotebookFromMaterial(material(), { hoje: new Date(2026, 11, 1) });
    const notebook = appendLessonFromMaterial(old, material({ titulo: 'Hotel' }), { hoje: TODAY });
    const downloadedFiles = [];
    const { dialogo: dialog } = showNewVersion(notebook, {
      hoje: TODAY,
      downloadOptions: {
        baixar: (blob, name) => downloadedFiles.push({ blob, nome: name }),
        ...libs,
      },
    });
    dialog.querySelector('[data-download="epub"]').click();
    await vi.waitFor(() => expect(downloadedFiles).toHaveLength(1));
    const files = fflate.unzipSync(new Uint8Array(await downloadedFiles[0].blob.arrayBuffer()));
    const xhtml = fflate.strFromU8(files['OEBPS/painel.xhtml']);
    expect(xhtml).toContain('Conteúdo novo adicionado, mas falta revisar 1 conteúdo');
    expect(xhtml).toContain(NOTEBOOK_STATUS.estudouComAtrasadas);
  });

  test('falha do PDF: o JSON e o EPUB continuam disponíveis e o erro é informado', async () => {
    const downloadedFiles = [];
    const { dialogo: dialog } = showNewVersion(newOne(), {
      hoje: TODAY,
      downloadOptions: {
        baixar: (blob, name) => downloadedFiles.push(name),
        ...libs,
        loadJsPdf: async () => {
          throw new Error('jsPDF indisponível');
        },
      },
    });
    dialog.querySelector('[data-download="pdf"]').click();
    await vi.waitFor(() => expect(toast.erro).toHaveBeenCalledWith('jsPDF indisponível'));
    dialog.querySelector('[data-download="json"]').click();
    await vi.waitFor(() => expect(downloadedFiles).toHaveLength(1));
    dialog.querySelector('[data-download="epub"]').click();
    await vi.waitFor(() => expect(downloadedFiles).toHaveLength(2));
    dialog.querySelector('[data-download="zip"]').click();
    await vi.waitFor(() => expect(downloadedFiles).toHaveLength(3));
    expect(downloadedFiles.at(-1)).toMatch(/\.zip$/);
    expect(toast.erro).toHaveBeenCalledWith(zipMissingNotice('pdf'));
  });

  test('falha do EPUB: o JSON e o PDF continuam disponíveis', async () => {
    const downloadedFiles = [];
    const { dialogo: dialog } = showNewVersion(newOne(), {
      hoje: TODAY,
      downloadOptions: {
        baixar: (blob, name) => downloadedFiles.push(name),
        loadJsPdf: libs.loadJsPdf,
        loadZip: async () => ({
          ...fflate,
          zipSync: (inputs) => {
            if (Object.keys(inputs).some((n) => n.startsWith('OEBPS/'))) {
              throw new Error('EPUB falhou');
            }
            return fflate.zipSync(inputs);
          },
        }),
      },
    });
    dialog.querySelector('[data-download="epub"]').click();
    await vi.waitFor(() => expect(toast.erro).toHaveBeenCalledWith('EPUB falhou'));
    dialog.querySelector('[data-download="pdf"]').click();
    await vi.waitFor(() => expect(downloadedFiles).toHaveLength(1));
    dialog.querySelector('[data-download="json"]').click();
    await vi.waitFor(() => expect(downloadedFiles).toHaveLength(2));
    expect(downloadedFiles.map((n) => n.split('.').pop())).toEqual(['pdf', 'json']);
  });

  describe('casos de borda dos diálogos', () => {
    const notebook = () => newOne();
    const broken = (c, name = 'quebrado.pdf') => ({
      formato: NOTEBOOK_FORMAT,
      id: c.id,
      caderno: null,
      fileName: name,
      arquivo: 'quebrado',
      identificacao: { id: c.id, versaoConteudo: c.versaoConteudo },
      motivo: 'copiaAusente',
    });

    test('Esc fecha o diálogo; showModal e close são usados quando existem', async () => {
      const proto = HTMLDialogElement.prototype;
      const showModal = vi.fn(function () {
        this.setAttribute('open', '');
      });
      const close = vi.fn(function () {
        this.removeAttribute('open');
      });
      Object.assign(proto, { showModal, close });
      try {
        const closed = openCreateNotebook(material());
        const d = last();
        expect(showModal).toHaveBeenCalled();
        d.dispatchEvent(new Event('cancel', { cancelable: true }));
        expect(close).toHaveBeenCalled();
        expect(await closed).toBeNull();
        // Fechar de novo não faz nada.
        d.dispatchEvent(new Event('cancel', { cancelable: true }));
        expect(close).toHaveBeenCalledTimes(1);
      } finally {
        delete proto.showModal;
        delete proto.close;
      }
    });

    test('sem idioma da interface salvo, sem título e com erro inesperado', () => {
      settings.set('idiomaInterface', '');
      openCreateNotebook(material({ titulo: undefined, itens: [] }));
      const d = last();
      expect(d.querySelector('#notebookTitle').value).toBe('');
      d.querySelector('[data-create-notebook]').click();
      expect(d.querySelector('[data-notebook-status]').textContent).not.toBe('');
      expect(toast.erro).toHaveBeenCalled();
    });

    test('erro que não é do Caderno vai para o console', () => {
      openCreateNotebook(
        {
          ...material(),
          get itens() {
            throw new Error('quebrou');
          },
        },
        {}
      );
      last().querySelector('[data-create-notebook]').click();
      expect(console.error).toHaveBeenCalled();
      expect(toast.erro).toHaveBeenCalled();
    });

    test('incrementar sem material não abre nada', () => {
      const div = document.createElement('div');
      div.innerHTML = String(notebookButtonsHtml());
      bindNotebookButtons(div, () => null);
      div.querySelector('#btnAppendNotebook').click();
      expect(dialogs()).toHaveLength(0);
    });

    test('arquivo inválido mostra o erro; vários Cadernos pedem um só', async () => {
      const a = notebook();
      const b = notebook();
      openAppendLesson(material());
      const d = last();
      chooseFiles(d.querySelector('#uploadedNotebook'), [
        jsonFile('{}', 'x.json'),
        jsonFile(a, 'a.json'),
        jsonFile(b, 'b.json'),
      ]);
      await vi.waitFor(() =>
        expect(d.querySelector('[data-upload-state]').textContent).toContain(UPLOAD_MESSAGES.varios)
      );
      expect(d.querySelectorAll('[data-upload-state] li').length).toBe(1);
      expect(d.querySelector('[data-append-lesson]').disabled).toBe(true);
    });

    test('cópia quebrada sozinha: aviso do Prompt 11; com o JSON, o aviso da quebra', async () => {
      const c = notebook();
      const readPdf = vi.fn(async (file) =>
        file.name.endsWith('.json') ? [notebookEntry(c, file.name)] : [broken(c)]
      );
      openAppendLesson(material(), { readers: { readPdf } });
      const d = last();
      const input = d.querySelector('#uploadedNotebook');
      chooseFiles(input, [pdfFile('quebrado.pdf')]);
      await vi.waitFor(() =>
        expect(d.querySelector('[data-waiting-json]').textContent).toContain(
          NOTEBOOK_MESSAGES.brokenCopy
        )
      );
      // "Escolher o JSON" abre o seletor de arquivos.
      const click = vi.spyOn(input, 'click').mockImplementation(() => {});
      d.querySelector('[data-choose-json]').click();
      expect(click).toHaveBeenCalled();
      // Clique fora dos botões não faz nada.
      d.querySelector('[data-waiting-json]').click();
      // Seleção vazia não muda nada.
      chooseFiles(input, []);
      Object.defineProperty(input, 'files', { configurable: true, value: null });
      input.dispatchEvent(new Event('change'));
      expect(d.querySelector('[data-waiting-json]')).not.toBeNull();

      chooseFiles(input, [jsonFile(c)]);
      await vi.waitFor(() => expect(d.querySelector('[data-uploaded-notebook]')).not.toBeNull());
      expect(d.querySelector('[data-upload-state]').textContent).toContain(
        NOTEBOOK_MESSAGES.avisoCopiaQuebrada
      );
    });

    test.each([true, false])(
      'descarta a recuperação ao fechar a janela (erro: %s)',
      async (fail) => {
        const { bytes } = generateNotebookEpub(notebook(), {
          zipSync: fflate.zipSync,
          hoje: TODAY,
        });
        const file = epubFile(bytes, 'leve.epub');
        openAppendLesson(material());
        const d = last();
        chooseFiles(d.querySelector('#uploadedNotebook'), [file]);
        await vi.waitFor(() => expect(d.querySelector('[data-rebuild-json]')).not.toBeNull());
        const button = d.querySelector('[data-rebuild-json]');
        let finish;
        file.arrayBuffer = () =>
          new Promise((resolve) => {
            finish = resolve;
          });
        button.click();
        d.querySelector('[data-close]').click();
        await vi.waitFor(() => expect(d.isConnected).toBe(false));
        finish(fail ? new ArrayBuffer(0) : bytes);
        await vi.waitFor(() => expect(button.disabled).toBe(false));
        expect(dialogs()).toHaveLength(0);
        expect(toast.erro).not.toHaveBeenCalled();
      }
    );

    test('refazer o JSON cancelado ou com falha mantém a espera', async () => {
      const c = notebook();
      const { bytes } = generateNotebookEpub(c, { zipSync: fflate.zipSync, hoje: TODAY });
      openAppendLesson(material());
      const d = last();
      chooseFiles(d.querySelector('#uploadedNotebook'), [epubFile(bytes, 'leve.epub')]);
      await vi.waitFor(() => expect(d.querySelector('[data-rebuild-json]')).not.toBeNull());
      d.querySelector('[data-rebuild-json]').click();
      await vi.waitFor(() => expect(dialogs()).toHaveLength(2));
      answer('nao');
      await vi.waitFor(() => expect(d.querySelector('[data-rebuild-json]').disabled).toBe(false));
      expect(d.querySelector('[data-waiting-json]')).not.toBeNull();

      // Arquivo que não se deixa ler: o erro aparece e a espera continua.
      const readEpub = async () => [
        { ...broken(c, 'ruim.epub'), arquivo: 'leve', motivo: undefined },
      ];
      openAppendLesson(material(), { readers: { readEpub } });
      const d2 = last();
      chooseFiles(d2.querySelector('#uploadedNotebook'), [
        new File(['não é zip'], 'ruim.epub', { type: 'application/epub+zip' }),
      ]);
      await vi.waitFor(() => expect(d2.querySelector('[data-rebuild-json]')).not.toBeNull());
      d2.querySelector('[data-rebuild-json]').click();
      await vi.waitFor(() => expect(toast.erro).toHaveBeenCalled());
      expect(d2.querySelector('[data-waiting-json]')).not.toBeNull();
    });

    test('o botão de incrementar não age sem um Caderno pronto', () => {
      const closed = openAppendLesson(material());
      const button = last().querySelector('[data-append-lesson]');
      button.disabled = false;
      button.click();
      expect(last().querySelector('[data-append-lesson]')).toBe(button);
      last().querySelector('[data-close]').click();
      return expect(closed).resolves.toBeNull();
    });

    test('clique no painel fora dos botões de baixar não baixa nada', () => {
      const download = vi.fn();
      const { dialogo: dialog } = showNewVersion(notebook(), {
        downloadOptions: { baixar: download, ...libs },
      });
      dialog.querySelector('[data-notebook-download] summary, [data-notebook-download]').click();
      expect(download).not.toHaveBeenCalled();
    });
  });
});

describe('valores de borda dos módulos do Caderno', () => {
  // Base64 válido, declarado como PNG, mas sem a assinatura de PNG.
  const CORRUPT_COVER = 'data:image/png;base64,QUJDREVGR0hJSktMTU5PUA==';

  beforeEach(() => {
    settings.set('idiomaInterface', 'pt-BR');
    for (const type of ['info', 'sucesso', 'erro', 'aviso']) {
      vi.spyOn(toast, type).mockImplementation(() => {});
    }
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    document.querySelectorAll('dialog').forEach((d) => d.remove());
    vi.restoreAllMocks();
  });

  test('variante da lição sem material ou com idioma desconhecido', () => {
    expect(lessonVariant(undefined, 'en-GB')).toBe('en-GB');
    expect(lessonVariant({ idioma: 'xx' }, 'xx-YY')).toBeNull();
  });

  test('mensagem de erro sem texto fica vazia', () => {
    expect(notebookErrorMessage(new Error(''), 'pt-BR')).toBe('');
  });

  test('criador só com espaços fica de fora; data de recuperação inválida é recusada', () => {
    const notebook = createNotebook(
      { titulo: 'Inglês', idioma: 'en', criador: '   ' },
      {
        titulo: 'Viagem',
        conteudo: { tipo: TYPES.WORDS, idioma: 'en-US', itens: ['ticket'] },
      }
    );
    expect(notebook).not.toHaveProperty('criador');
    expect(errorOf(() => validateNotebook({ ...notebook, recuperadoEm: 'ontem' })).motivo).toBe(
      'data'
    );
  });

  test('Caderno com mais lições que o limite é recusado', () => {
    const notebook = newOne();
    const lessons = Array.from({ length: MAX_LESSONS + 1 }, () => notebook.sessoes[0]);
    expect(errorOf(() => validateNotebook({ ...notebook, sessoes: lessons })).motivo).toBe(
      'muitasSessoes'
    );
  });

  test('idioma pelo nome: nome desconhecido não dá idioma', () => {
    expect(baseLanguageByName('Klingon', recoveryLabels('pt-BR'))).toBeNull();
  });

  test('data em calendário com era (que o app não gera) não é lida', () => {
    const language = 'ja-JP-u-ca-japanese';
    const text = new Intl.DateTimeFormat(language, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date(2026, 10, 22));
    expect(parseLocalDate(text, language, 'extenso')).toBeNull();
  });

  test('nome do idioma: código desconhecido aparece como está', () => {
    expect(notebookLanguageName('xx', 'pt-BR')).toBe('xx');
    openCreateNotebook(material({ idioma: 'xx' }));
    expect(document.querySelector('[data-notebook-language]').textContent).toBe('xx');
  });

  test('erro sem mensagem na leitura do envio usa a mensagem de outro arquivo', async () => {
    const readPdf = async () => {
      throw new Error('');
    };
    const { errors } = await readUploadedNotebook([pdfFile()], { readPdf });
    expect(errors).toEqual([NOTEBOOK_MESSAGES.outroArquivo]);
  });

  test('incrementar com a data de hoje padrão', async () => {
    const closed = openAppendLesson(material({ titulo: 'Hotel' }));
    const d = document.querySelector('dialog');
    const input = d.querySelector('#uploadedNotebook');
    Object.defineProperty(input, 'files', { configurable: true, value: [jsonFile(newOne())] });
    input.dispatchEvent(new Event('change'));
    const button = d.querySelector('[data-append-lesson]');
    await vi.waitFor(() => expect(button.disabled).toBe(false));
    button.click();
    expect((await closed).sessoes).toHaveLength(2);
  });

  describe('painel de download', () => {
    const dashboardWith = () => {
      const div = document.createElement('div');
      render(div, notebookDownloadHtml('borda', newOne()));
      document.body.append(div);
      return div.querySelector('[data-notebook-download]');
    };

    test('avisos do arquivo viram toasts; erro sem mensagem usa o texto padrão', async () => {
      const notebook = createNotebookFromMaterial(material(), {
        titulo: 'Inglês',
        hoje: YESTERDAY,
      });
      const withCover = validateNotebook({ ...notebook, imagemCapa: CORRUPT_COVER });
      const dashboard = dashboardWith();
      const button = dashboard.querySelector('[data-download="pdf"]');
      const download = vi.fn();
      const ok = await downloadFromPanel(dashboard, button, withCover, {
        hoje: TODAY,
        baixar: download,
        ...libs,
      });
      expect(ok.notices).toEqual([PDF_NOTEBOOK_NOTICES.capa]);
      expect(toast.aviso).toHaveBeenCalledWith(PDF_NOTEBOOK_NOTICES.capa);

      const stale = await downloadFromPanel(
        dashboard,
        button,
        notebook,
        {
          baixar: download,
          loadJsPdf: async () => {
            throw new Error('fora da tela');
          },
        },
        () => false
      );
      expect(stale).toBeNull();
      expect(toast.erro).not.toHaveBeenCalled();
      const failed = await downloadFromPanel(dashboard, button, notebook, {
        baixar: download,
        loadJsPdf: async () => {
          throw new Error('');
        },
      });
      expect(failed).toBeNull();
      expect(toast.erro).toHaveBeenCalledWith('Não foi possível baixar os arquivos do Caderno.');
      dashboard.parentElement.remove();
    });
  });
});

describe('textos nos 8 idiomas', () => {
  const withoutIcon = (text) => text.replace(/^(\p{Extended_Pictographic}|[➕])️?\s+/u, '');
  const texts = [
    ...Object.values(CREATE_NOTEBOOK_TEXTS).map(withoutIcon),
    NOTEBOOK_MESSAGES.idiomaLicao,
    NOTEBOOK_MESSAGES.outroIdioma,
    MATERIAL_MESSAGES.naoConvertivel,
    UPLOAD_MESSAGES.varios,
    ZIP_MISSING_NOTICE,
    'Português',
    'Inglês',
    'Chinês',
  ];
  const languages = Object.keys(UI_LANGUAGES).filter((language) => language !== 'pt-BR');

  test.each(languages)('%s: todos os textos novos traduzidos', (language) => {
    const missing = texts.filter((text) => translate(text, language) === text);
    // "Caderno de Estudos" e "Idioma"/"Italiano" coincidem em alguns idiomas.
    const allowedEqual = new Set(['Idioma', 'Cancelar']);
    expect(missing.filter((t) => !allowedEqual.has(t))).toEqual([]);
  });

  test('a mensagem de outro idioma nos 8 idiomas usa os nomes traduzidos', () => {
    const error = errorOf(() =>
      appendLessonFromMaterial(newOne(), material({ idioma: 'ja-JP', itens: ['ねこ'] }))
    );
    for (const language of Object.keys(UI_LANGUAGES)) {
      const message = notebookErrorMessage(error, language);
      expect(message).not.toContain('{');
      expect(message.toLocaleLowerCase(language)).toContain(
        translate('Japonês', language).toLocaleLowerCase(language)
      );
    }
  });
});
