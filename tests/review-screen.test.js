import { mountScreen } from './helpers/screens.js';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  readFile: vi.fn(),
  confirmDialog: vi.fn(),
  exportPdfFromButton: vi.fn(),
  downloadFile: vi.fn(),
}));

vi.mock('../js/pdf/importer.js', async (importOriginal) => ({
  ...(await importOriginal()),
  readFile: mocks.readFile,
}));
vi.mock('../js/ui/dialog.js', () => ({ confirmDialog: mocks.confirmDialog }));
vi.mock('../js/ui/exportActions.js', async (importOriginal) => ({
  ...(await importOriginal()),
  exportPdfFromButton: mocks.exportPdfFromButton,
}));
vi.mock('../js/core/dom.js', async (importOriginal) => ({
  ...(await importOriginal()),
  downloadFile: mocks.downloadFile,
}));

const { ReviewScreen, _clearOpenMaterials } = await import('../js/screens/ReviewScreen.js');
const { setNavigator } = await import('../js/core/nav.js');
const { createPackage, createReview } = await import('../js/contracts/package.js');
const { addDays, isoDate } = await import('../js/core/utils.js');
const { toast } = await import('../js/ui/toast.js');
const { settings } = await import('../js/services/settings.js');

let root;
let navigate;
let screen;

beforeEach(() => {
  localStorage.clear();
  _clearOpenMaterials();
  mocks.readFile.mockReset();
  mocks.confirmDialog.mockReset().mockResolvedValue(true);
  mocks.exportPdfFromButton.mockReset().mockResolvedValue(undefined);
  mocks.downloadFile.mockReset();
  vi.spyOn(toast, 'info').mockImplementation(() => {});
  vi.spyOn(toast, 'sucesso').mockImplementation(() => {});
  vi.spyOn(toast, 'erro').mockImplementation(() => {});
  navigate = vi.fn();
  setNavigator(navigate);
  document.body.innerHTML = '<main id="app"></main>';
  root = document.getElementById('app');
});

afterEach(() => {
  screen = null;
});

describe('Reabrir material para revisão', () => {
  test('lista texto importado e abre a leitura preservando material e revisão', async () => {
    const material = {
      ...createPackage({
        tipo: 'texto',
        titulo: 'Artigo pessoal',
        idioma: 'en-US',
        texto: 'The first paragraph. The second paragraph.',
        revisao: createReview({ revisarEm: '2026-11-22', intervaloDias: 1 }),
      }),
      fileName: 'artigo.pdf',
    };
    mocks.readFile.mockResolvedValue([material]);

    screen = new ReviewScreen();
    mountScreen(screen, root);
    await screen.open([{ name: 'artigo.pdf' }]);

    expect(root.querySelector('.material__title').textContent).toBe('Artigo pessoal');
    expect(root.querySelector('.material__meta').textContent).toContain('6 palavras');

    root.querySelector('[data-action="ouvir"]').click();
    expect(navigate).toHaveBeenCalledWith(
      'texto',
      expect.objectContaining({
        material: expect.objectContaining({
          texto: 'The first paragraph. The second paragraph.',
          revisao: expect.objectContaining({ revisarEm: '2026-11-22' }),
        }),
      })
    );
  });

  test('mostra prévia e encaminha texto importado para palavras ou frases', async () => {
    const material = {
      ...createPackage({
        tipo: 'texto',
        titulo: 'Garden',
        idioma: 'en-US',
        texto: 'Lanterns glow softly. Flowers bloom brightly.',
      }),
      fileName: 'garden.pdf',
    };
    mocks.readFile.mockResolvedValue([material]);

    screen = new ReviewScreen();
    mountScreen(screen, root);
    await screen.open([{ name: 'garden.pdf' }]);

    const preview = root.querySelector('#previa0');
    const viewButton = root.querySelector('[data-action="ver"]');
    viewButton.click();
    expect(preview.hidden).toBe(false);
    expect(viewButton.getAttribute('aria-expanded')).toBe('true');
    viewButton.click();
    expect(preview.hidden).toBe(true);

    root.querySelector('[data-action="palavras"]').click();
    expect(navigate).toHaveBeenLastCalledWith(
      'palavras',
      expect.objectContaining({ idioma: 'en-US', itens: expect.arrayContaining(['Lanterns']) })
    );

    root.querySelector('[data-action="frases"]').click();
    expect(navigate).toHaveBeenLastCalledWith(
      'frases',
      expect.objectContaining({
        idioma: 'en-US',
        itens: ['Lanterns glow softly', 'Flowers bloom brightly'],
      })
    );
  });

  test('filtra itens fracos/vencidos e monta fila temporária sem salvar estado', async () => {
    const material = {
      ...createPackage({
        tipo: 'frases',
        titulo: 'Revisão por item',
        idioma: 'en-US',
        itens: ['Weak sentence.', 'Strong sentence.'],
        significados: ['fraca', 'forte'],
        notas: ['nota fraca', 'nota forte'],
        progresso: [
          {
            revisadoEm: isoDate(addDays(new Date(), -2)),
            revisarEm: isoDate(addDays(new Date(), -1)),
            nivel: 'fraca',
          },
          {
            revisadoEm: isoDate(new Date()),
            revisarEm: isoDate(addDays(new Date(), 7)),
            nivel: 'forte',
          },
        ],
        revisao: createReview({ revisarEm: isoDate(addDays(new Date(), 10)) }),
      }),
      fileName: 'revisao.pdf',
    };
    mocks.readFile.mockResolvedValue([material]);
    screen = new ReviewScreen();
    mountScreen(screen, root);
    await screen.open([{ name: 'revisao.pdf' }]);

    expect(root.querySelector('#todayQueueTitle').textContent).toContain('Para hoje');
    expect(root.querySelector('[data-action="fracas"]').textContent).toContain('(1)');
    expect(root.querySelector('[data-action="vencidas"]').textContent).toContain('(1)');
    root.querySelector('[data-action="fracas"]').click();
    expect(navigate).toHaveBeenLastCalledWith(
      'frases',
      expect.objectContaining({
        itens: ['Weak sentence.'],
        significados: ['fraca'],
        notas: ['nota fraca'],
        progresso: [expect.objectContaining({ nivel: 'fraca' })],
      })
    );

    root.querySelector('[data-queue-i="0"]').click();
    expect(navigate).toHaveBeenLastCalledWith(
      'frases',
      expect.objectContaining({ itens: material.itens, material })
    );
    expect(localStorage.length).toBe(0);
  });

  test('exporta um material de frases como TSV para download local', async () => {
    const material = {
      ...createPackage({
        tipo: 'frases',
        titulo: 'Anki local',
        idioma: 'en-US',
        itens: ['A useful phrase.'],
        traducao: ['Uma frase útil.'],
      }),
      fileName: 'anki-local.pdf',
    };
    mocks.readFile.mockResolvedValue([material]);
    screen = new ReviewScreen();
    mountScreen(screen, root);
    await screen.open([{ name: 'anki-local.pdf' }]);

    root.querySelector('[data-action="tsv"]').click();

    expect(mocks.downloadFile).toHaveBeenCalledOnce();
    const [file, name] = mocks.downloadFile.mock.calls[0];
    expect(file.type).toBe('text/tab-separated-values;charset=utf-8');
    expect(file.size).toBeGreaterThan(0);
    expect(name).toMatch(/^anki_.*\.tsv$/);
  });

  test('combina listas do mesmo tipo e idioma, remove duplicatas e exporta sob confirmação', async () => {
    const pkg = (id, items, translation, contexts, metadata = {}) => ({
      ...createPackage({
        tipo: 'palavras',
        titulo: id,
        idioma: 'en-US',
        id,
        itens: items,
        traducao: translation,
        contextos: contexts,
        ...metadata,
      }),
      fileName: `${id}.pdf`,
    });
    const first = pkg(
      'one',
      ['apple', 'banana'],
      ['maçã', 'banana'],
      ['An apple fell.', 'A yellow banana.'],
      {
        significados: ['fruta', 'banana amarela'],
        notas: ['boa', 'primeira nota'],
        progresso: [
          {
            revisadoEm: isoDate(new Date()),
            revisarEm: isoDate(addDays(new Date(), 7)),
            nivel: 'forte',
          },
          {
            revisadoEm: isoDate(new Date()),
            revisarEm: isoDate(addDays(new Date(), 3)),
            nivel: 'forte',
          },
        ],
      }
    );
    const second = pkg(
      'two',
      ['banana', 'orange'],
      ['banana', 'laranja'],
      ['Bananas are tasty.', 'An orange is sweet.'],
      {
        significados: ['banana', 'cítrico'],
        notas: ['segunda nota', 'doce'],
        progresso: [
          {
            revisadoEm: isoDate(addDays(new Date(), -1)),
            revisarEm: isoDate(new Date()),
            nivel: 'fraca',
          },
          {
            revisadoEm: isoDate(new Date()),
            revisarEm: isoDate(addDays(new Date(), 5)),
            nivel: 'forte',
          },
        ],
      }
    );
    const otherLanguage = {
      ...createPackage({
        tipo: 'palavras',
        titulo: 'fr',
        idioma: 'fr-FR',
        id: 'fr',
        itens: ['pomme'],
      }),
      fileName: 'fr.pdf',
    };
    mocks.readFile
      .mockResolvedValueOnce([first])
      .mockResolvedValueOnce([second])
      .mockResolvedValueOnce([otherLanguage]);

    screen = new ReviewScreen();
    mountScreen(screen, root);
    await screen.open([{ name: 'one.pdf' }, { name: 'two.pdf' }, { name: 'fr.pdf' }]);

    const study = root.querySelector('[data-combine="palavras"][data-language="en-US"]');
    expect(study.textContent).toContain('Estudar todas');
    study.click();
    expect(navigate).toHaveBeenLastCalledWith(
      'palavras',
      expect.objectContaining({
        itens: ['apple', 'banana', 'orange'],
        contextos: ['An apple fell.', 'A yellow banana.', 'An orange is sweet.'],
        significados: ['fruta', 'banana amarela', 'cítrico'],
        notas: ['boa', 'primeira nota', 'doce'],
        progresso: [
          expect.objectContaining({ nivel: 'forte' }),
          expect.objectContaining({ nivel: 'fraca' }),
          expect.objectContaining({ nivel: 'forte' }),
        ],
        idioma: 'en-US',
        known: expect.any(Map),
      })
    );

    settings.set('idiomaInterface', 'it-IT');
    const exportFile = root.querySelector('[data-combine-pdf="palavras"][data-language="en-US"]');
    exportFile.click();
    await vi.waitFor(() => expect(mocks.exportPdfFromButton).toHaveBeenCalledOnce());
    expect(mocks.confirmDialog).toHaveBeenCalledWith(
      expect.objectContaining({ titulo: 'Exportar PDF combinado', confirmDialog: 'Gerar PDF' })
    );
    expect(mocks.exportPdfFromButton.mock.calls[0][1]).toMatchObject({
      tipo: 'palavras',
      idioma: 'en-US',
      itens: ['apple', 'banana', 'orange'],
      contextos: ['An apple fell.', 'A yellow banana.', 'An orange is sweet.'],
      significados: ['fruta', 'banana amarela', 'cítrico'],
      notas: ['boa', 'primeira nota', 'doce'],
      idiomaInterface: 'it-IT',
    });
  });

  test('ignora MP3, informa erros de leitura e limpa a lista', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const material = {
      ...createPackage({
        tipo: 'texto',
        titulo: 'Notas',
        idioma: 'en-US',
        texto: 'A readable text.',
        id: 'notes',
      }),
      fileName: 'notes.pdf',
    };
    mocks.readFile
      .mockResolvedValueOnce([material])
      .mockRejectedValueOnce(new Error('Arquivo inválido.'))
      .mockRejectedValueOnce({});

    screen = new ReviewScreen();
    mountScreen(screen, root);
    await screen.open([
      { name: 'notes.mp3', type: 'audio/mpeg' },
      { name: 'notes.pdf', type: 'application/pdf' },
      { name: 'broken.txt', type: 'text/plain' },
      { name: 'unknown.txt', type: 'text/plain' },
    ]);

    expect(mocks.readFile).toHaveBeenCalledTimes(3);
    expect(toast.info).toHaveBeenCalledWith(
      'O MP3 foi ignorado: o arquivo do kit já guarda o conteúdo e a revisão.'
    );
    expect(toast.sucesso).toHaveBeenCalledWith('Arquivo aberto.');
    expect(toast.erro).toHaveBeenCalledWith('Arquivo inválido.');
    expect(toast.erro).toHaveBeenCalledWith('Falha ao ler unknown.txt.');
    expect(error).toHaveBeenCalledTimes(2);
    expect(root.querySelector('.material__title').textContent).toBe('Notas');

    root.querySelector('#btnClearList').click();
    expect(document.activeElement.id).toBe('fileArea');
    expect(root.querySelector('#materialsArea').textContent.trim()).toBe('');
  });

  test('não exporta uma lista combinada se a pessoa cancelar a confirmação', async () => {
    const material = {
      ...createPackage({
        tipo: 'frases',
        titulo: 'A',
        idioma: 'en-US',
        id: 'a',
        itens: ['Good morning.'],
      }),
      fileName: 'a.pdf',
    };
    const other = {
      ...createPackage({
        tipo: 'frases',
        titulo: 'B',
        idioma: 'en-US',
        id: 'b',
        itens: ['Good evening.'],
      }),
      fileName: 'b.pdf',
    };
    mocks.readFile.mockResolvedValueOnce([material]).mockResolvedValueOnce([other]);
    mocks.confirmDialog.mockResolvedValue(false);

    screen = new ReviewScreen();
    mountScreen(screen, root);
    await screen.open([{ name: 'a.pdf' }, { name: 'b.pdf' }]);
    root.querySelector('[data-combine-pdf="frases"]').click();

    await vi.waitFor(() => expect(mocks.confirmDialog).toHaveBeenCalledOnce());
    expect(mocks.exportPdfFromButton).not.toHaveBeenCalled();
  });

  test('ignora vários arquivos de áudio sem tentar importar arquivos', async () => {
    screen = new ReviewScreen();
    mountScreen(screen, root);
    await screen.open([
      { name: 'one.mp3', type: 'audio/mpeg' },
      { name: 'two.wav', type: 'audio/wav' },
    ]);

    expect(toast.info).toHaveBeenCalledWith(
      '2 arquivos de áudio ignorados: os arquivos do kit já guardam o conteúdo e a revisão.'
    );
    expect(mocks.readFile).not.toHaveBeenCalled();
    expect(root.querySelector('#materialsArea').textContent.trim()).toBe('');
  });

  test('abre listas de frases, ignora controles obsoletos e permite remover materiais', async () => {
    const material = {
      ...createPackage({
        tipo: 'frases',
        titulo: 'Frases',
        idioma: 'en-US',
        id: 'frases',
        itens: ['Good morning.'],
      }),
      fileName: 'frases.pdf',
    };
    mocks.readFile.mockResolvedValue([material]);
    screen = new ReviewScreen();
    mountScreen(screen, root);
    await screen.open([{ name: 'frases.pdf' }]);

    root.querySelector('#materialsArea').click();
    const obsolete = document.createElement('button');
    obsolete.dataset.action = 'estudar';
    obsolete.dataset.i = '99';
    root.querySelector('#materialsArea').append(obsolete);
    obsolete.click();
    expect(navigate).not.toHaveBeenCalled();

    root.querySelector('[data-action="estudar"]').click();
    expect(navigate).toHaveBeenCalledWith(
      'frases',
      expect.objectContaining({ itens: ['Good morning.'], material: expect.any(Object) })
    );

    root.querySelector('[data-action="remover"]').click();
    expect(root.querySelector('#materialsArea').textContent.trim()).toBe('');
  });

  test('avisa quando um texto importado não tem palavras nem frases e combina frases sem contexto', async () => {
    const notice = vi.spyOn(toast, 'aviso').mockImplementation(() => {});
    const emptyText = {
      ...createPackage({
        tipo: 'texto',
        titulo: 'Sinais',
        idioma: 'en-US',
        texto: '... !!!',
      }),
      fileName: 'sinais.pdf',
    };
    const first = {
      ...createPackage({
        tipo: 'frases',
        titulo: 'A',
        idioma: 'en-US',
        id: 'a',
        itens: ['Good morning.'],
      }),
      fileName: 'a.pdf',
    };
    const second = {
      ...createPackage({
        tipo: 'frases',
        titulo: 'B',
        idioma: 'en-US',
        id: 'b',
        itens: ['Good evening.'],
      }),
      fileName: 'b.pdf',
    };
    mocks.readFile
      .mockResolvedValueOnce([emptyText])
      .mockResolvedValueOnce([first])
      .mockResolvedValueOnce([second]);

    screen = new ReviewScreen();
    mountScreen(screen, root);
    await screen.open([{ name: 'sinais.pdf' }]);
    root.querySelector('[data-action="palavras"]').click();
    root.querySelector('[data-action="frases"]').click();
    expect(notice).toHaveBeenCalledTimes(2);

    await screen.open([{ name: 'a.pdf' }, { name: 'b.pdf' }]);
    root.querySelector('[data-combine="frases"]').click();
    expect(navigate).toHaveBeenLastCalledWith(
      'frases',
      expect.objectContaining({
        itens: ['Good morning.', 'Good evening.'],
        contextos: undefined,
      })
    );
  });

  test('atualiza um material já aberto com a versão mais recente do mesmo ID', async () => {
    const pkg = (title) => ({
      ...createPackage({
        tipo: 'palavras',
        titulo: title,
        idioma: 'en-US',
        id: 'same-id',
        itens: ['apple'],
      }),
      fileName: `${title}.pdf`,
    });
    mocks.readFile
      .mockResolvedValueOnce([pkg('Original')])
      .mockResolvedValueOnce([pkg('Atualizado')]);

    screen = new ReviewScreen();
    mountScreen(screen, root);
    await screen.open([{ name: 'original.pdf' }]);
    await screen.open([{ name: 'atualizado.pdf' }]);

    expect(root.querySelectorAll('.material')).toHaveLength(1);
    expect(root.querySelector('.material__title').textContent).toBe('Atualizado');
  });

  test('combina palavras sem contexto e encaminha uma lista individual para estudar', async () => {
    const pkg = (id, items) => ({
      ...createPackage({
        tipo: 'palavras',
        titulo: id,
        idioma: 'en-US',
        id,
        itens: items,
      }),
      fileName: `${id}.pdf`,
    });
    const first = pkg('one', ['apple']);
    const second = pkg('two', ['pear']);
    mocks.readFile.mockResolvedValueOnce([first]).mockResolvedValueOnce([second]);

    screen = new ReviewScreen();
    mountScreen(screen, root);
    await screen.open([{ name: 'one.pdf' }]);
    root.querySelector('[data-action="estudar"]').click();
    expect(navigate).toHaveBeenLastCalledWith(
      'palavras',
      expect.objectContaining({ itens: ['apple'], material: expect.any(Object) })
    );

    await screen.open([{ name: 'two.pdf' }]);
    root.querySelector('[data-combine="palavras"]').click();
    expect(navigate).toHaveBeenLastCalledWith(
      'palavras',
      expect.objectContaining({ itens: ['apple', 'pear'], contextos: ['', ''] })
    );
  });
});

describe('Revisar arquivo: formas de abrir', () => {
  function sentencesMaterial(id, progress) {
    return {
      ...createPackage({
        id,
        tipo: 'frases',
        titulo: `Lista ${id}`,
        idioma: 'en-US',
        itens: ['Late sentence.', 'Future sentence.'],
        progresso: progress,
        revisao: null,
      }),
      fileName: `${id}.pdf`,
    };
  }

  test('abre pelo seletor, pelo teclado e arrastando arquivos para a área', async () => {
    mocks.readFile.mockImplementation(async (file) => [sentencesMaterial(file.name)]);
    screen = new ReviewScreen();
    mountScreen(screen, root);
    const area = root.querySelector('#fileArea');
    const input = root.querySelector('#filesInput');
    const choose = vi.spyOn(input, 'click').mockImplementation(() => {});

    area.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', cancelable: true }));
    area.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', cancelable: true }));
    area.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }));
    expect(choose).toHaveBeenCalledTimes(2);

    Object.defineProperty(input, 'files', {
      configurable: true,
      value: [{ name: 'a' }, { name: 'b' }],
    });
    input.dispatchEvent(new Event('change'));
    await vi.waitFor(() => expect(toast.sucesso).toHaveBeenCalledWith('2 arquivos abertos.'));

    area.dispatchEvent(new Event('dragover', { cancelable: true }));
    expect(area.classList).toContain('file-area--active');
    area.dispatchEvent(new Event('dragleave'));
    expect(area.classList).not.toContain('file-area--active');

    const release = new Event('drop', { cancelable: true });
    release.dataTransfer = { files: [{ name: 'c' }] };
    area.dispatchEvent(release);
    await vi.waitFor(() => expect(toast.sucesso).toHaveBeenLastCalledWith('Arquivo aberto.'));
    expect(root.querySelectorAll('.material__title')).toHaveLength(3);

    // Sem arquivos no evento (ou no seletor), nada é lido.
    area.dispatchEvent(new Event('drop', { cancelable: true }));
    Object.defineProperty(input, 'files', { configurable: true, value: null });
    input.dispatchEvent(new Event('change'));
    await Promise.resolve();
    expect(mocks.readFile).toHaveBeenCalledTimes(3);
  });

  test('o atalho de itens vencidos estuda só o que já devia ter sido revisado', async () => {
    const material = sentencesMaterial('vencidas', [
      { revisadoEm: '', revisarEm: isoDate(addDays(new Date(), -3)), nivel: '' },
      { revisadoEm: '', revisarEm: isoDate(addDays(new Date(), 5)), nivel: '' },
    ]);
    mocks.readFile.mockResolvedValue([material]);
    screen = new ReviewScreen();
    mountScreen(screen, root);
    await screen.open([{ name: 'vencidas.pdf' }]);

    expect(root.textContent).toMatch(/Nível:\s*—/);
    root.querySelector('[data-action="vencidas"]').click();

    expect(navigate).toHaveBeenLastCalledWith(
      'frases',
      expect.objectContaining({ itens: ['Late sentence.'] })
    );
  });

  test('listas de arquivos antigos sem idioma: combina, mostra o código e exporta TSV', async () => {
    // O leitor de formato antigo deixa o idioma vazio quando não o reconhece.
    const oldKey = (title, items, extra = {}) => ({
      id: title,
      tipo: 'palavras',
      titulo: title,
      idioma: undefined,
      itens: items,
      origin: 'legado',
      fileName: `${title}.pdf`,
      ...extra,
    });
    mocks.readFile.mockResolvedValue([
      oldKey('a', ['one'], { progresso: [{ revisadoEm: '2026-12-01', nivel: 'forte' }] }),
      oldKey('b', ['two']),
    ]);
    screen = new ReviewScreen();
    mountScreen(screen, root);
    await screen.open([{ name: 'antigas.pdf' }]);

    expect(root.querySelector('[data-combine]')).not.toBeNull();
    expect(root.textContent).toMatch(/Revisar:\s*—/);
    root.querySelector('[data-action="tsv"]').click();
    expect(mocks.downloadFile).toHaveBeenCalledOnce();
  });
});
