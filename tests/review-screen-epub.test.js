/**
 * Área de EPUB da tela "Revisar arquivo": separada da área de PDF, abre EPUBs do app
 * e de outras fontes com o mesmo resultado do PDF e exporta o EPUB combinado.
 */
import { mountScreen } from './helpers/screens.js';
import * as fflate from 'fflate';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  confirmDialog: vi.fn(),
  exportPdfFromButton: vi.fn(),
  exportEpubFromButton: vi.fn(),
  readFile: vi.fn(),
}));

vi.mock('../js/epub/libs.js', async (importOriginal) => ({
  ...(await importOriginal()),
  getFflate: async () => fflate,
}));
vi.mock('../js/pdf/importer.js', async (importOriginal) => ({
  ...(await importOriginal()),
  readFile: mocks.readFile,
}));
vi.mock('../js/ui/dialog.js', () => ({ confirmDialog: mocks.confirmDialog }));
vi.mock('../js/ui/exportActions.js', async (importOriginal) => ({
  ...(await importOriginal()),
  exportPdfFromButton: mocks.exportPdfFromButton,
  exportEpubFromButton: mocks.exportEpubFromButton,
}));

const { ReviewScreen, _clearOpenMaterials } = await import('../js/screens/ReviewScreen.js');
const { setNavigator } = await import('../js/core/nav.js');
const { createPackage, createReview } = await import('../js/pdf/format.js');
const { generateEpub } = await import('../js/epub/exporter.js');
const { toast } = await import('../js/ui/toast.js');

let raiz;
let navegar;
let tela;

const arquivoEpub = (pacote, nome) =>
  new File([generateEpub(pacote, { zipSync: fflate.zipSync })], nome, {
    type: 'application/epub+zip',
  });

function escolher(seletor, arquivos) {
  const entrada = raiz.querySelector(seletor);
  Object.defineProperty(entrada, 'files', { configurable: true, value: arquivos });
  entrada.dispatchEvent(new Event('change'));
}

beforeEach(() => {
  localStorage.clear();
  _clearOpenMaterials();
  mocks.confirmDialog.mockReset().mockResolvedValue(true);
  mocks.exportPdfFromButton.mockReset().mockResolvedValue(undefined);
  mocks.exportEpubFromButton.mockReset().mockResolvedValue(undefined);
  mocks.readFile.mockReset();
  vi.spyOn(toast, 'info').mockImplementation(() => {});
  vi.spyOn(toast, 'sucesso').mockImplementation(() => {});
  vi.spyOn(toast, 'erro').mockImplementation(() => {});
  vi.spyOn(console, 'error').mockImplementation(() => {});
  navegar = vi.fn();
  setNavigator(navegar);
  document.body.innerHTML = '<main id="app"></main>';
  raiz = document.getElementById('app');
  tela = new ReviewScreen();
  mountScreen(tela, raiz);
});

afterEach(() => {
  tela = null;
});

describe('área de EPUB', () => {
  test('fica logo abaixo da área de PDF e aceita somente EPUB', () => {
    const areas = [...raiz.querySelectorAll('.area-arquivos')].map((area) => area.id);
    expect(areas).toEqual(['areaArquivos', 'areaEpub']);
    expect(raiz.querySelector('#entradaEpub').getAttribute('accept')).toBe(
      '.epub,application/epub+zip'
    );
    expect(raiz.querySelector('#areaEpub').textContent).toContain(
      'Arraste arquivos EPUB aqui ou clique para escolher'
    );
  });

  test('reabre um EPUB do app com progresso e revisão, como o PDF', async () => {
    const pacote = createPackage({
      tipo: 'palavras',
      titulo: 'Vocabulário',
      idioma: 'en-US',
      itens: ['apple', 'pear'],
      contextos: ['I ate an apple.', ''],
      progresso: [{ revisadoEm: '2026-12-01', revisarEm: '2000-01-01', nivel: 'fraca' }, null],
      revisao: createReview({ etapa: 1, revisarEm: '2000-01-01' }),
    });
    escolher('#entradaEpub', [arquivoEpub(pacote, 'vocabulario.epub')]);
    await vi.waitFor(() => expect(toast.sucesso).toHaveBeenCalledWith('Arquivo aberto.'));
    expect(raiz.querySelector('.material__titulo').textContent).toBe('Vocabulário');
    expect(raiz.textContent).toContain('Para hoje nesta visita');
    expect(mocks.readFile).not.toHaveBeenCalled();

    raiz.querySelector('[data-acao="fracas"]').click();
    expect(navegar).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        itens: ['apple'],
        contextos: ['I ate an apple.'],
        material: expect.objectContaining({ id: pacote.id, origem: 'pacote' }),
      })
    );
  });

  test('abre EPUB de outra fonte como texto para ouvir, estudar frases ou palavras', async () => {
    const enc = (texto) => fflate.strToU8(texto);
    const bytes = fflate.zipSync({
      mimetype: [enc('application/epub+zip'), { level: 0 }],
      'META-INF/container.xml': enc(
        '<container xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="book.opf"/></rootfiles></container>'
      ),
      'book.opf': enc(
        '<package xmlns="http://www.idpf.org/2007/opf"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>A Tale</dc:title><dc:language>en</dc:language></metadata><manifest><item id="c" href="c.xhtml"/></manifest><spine><itemref idref="c"/></spine></package>'
      ),
      'c.xhtml': enc(
        '<html xmlns="http://www.w3.org/1999/xhtml"><body><p>Once upon a time. The end.</p></body></html>'
      ),
    });
    escolher('#entradaEpub', [new File([bytes], 'tale.epub')]);
    await vi.waitFor(() => expect(toast.sucesso).toHaveBeenCalledWith('Arquivo aberto.'));
    expect(raiz.querySelector('.material__titulo').textContent).toBe('A Tale');

    raiz.querySelector('[data-acao="frases"]').click();
    expect(navegar).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({ itens: ['Once upon a time', 'The end'], idioma: 'en-US' })
    );
  });

  test('ignora o MP3 do kit EPUB e informa arquivos que não são EPUB', async () => {
    escolher('#entradaEpub', [
      new File(['mp3'], 'aula.mp3', { type: 'audio/mpeg' }),
      new File(['pdf'], 'aula.pdf', { type: 'application/pdf' }),
    ]);
    await vi.waitFor(() => expect(toast.erro).toHaveBeenCalled());
    expect(toast.info).toHaveBeenCalledWith(
      'O MP3 foi ignorado: o EPUB do kit já guarda o conteúdo e a revisão.'
    );
    expect(toast.erro).toHaveBeenCalledWith(
      '"aula.pdf" não é um arquivo EPUB. Use a área de PDF e outros arquivos para este formato.'
    );

    await tela.abrir(
      [new File(['a'], 'a.mp3', { type: 'audio/mpeg' }), new File(['b'], 'b.mp3')],
      'EPUB'
    );
    expect(toast.info).toHaveBeenLastCalledWith(
      '2 arquivos de áudio ignorados: os EPUBs do kit já guardam o conteúdo e a revisão.'
    );
  });

  test('EPUB solto na área de PDF é encaminhado com uma mensagem clara', async () => {
    const pacote = createPackage({ tipo: 'frases', titulo: 'F', idioma: 'en-US', itens: ['A.'] });
    escolher('#entradaArquivos', [arquivoEpub(pacote, 'aula.epub')]);
    await vi.waitFor(() =>
      expect(toast.erro).toHaveBeenCalledWith(
        '"aula.epub" é um EPUB. Use a área de EPUB logo abaixo para abri-lo.'
      )
    );
    expect(mocks.readFile).not.toHaveBeenCalled();
  });

  test('arrastar e soltar e o teclado também funcionam na área de EPUB', async () => {
    const area = raiz.querySelector('#areaEpub');
    const entrada = raiz.querySelector('#entradaEpub');
    const clique = vi.spyOn(entrada, 'click').mockImplementation(() => {});
    area.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', cancelable: true }));
    expect(clique).toHaveBeenCalledOnce();

    area.dispatchEvent(new Event('dragenter', { cancelable: true }));
    expect(area.classList).toContain('area-arquivos--ativa');
    const soltar = new Event('drop', { cancelable: true });
    const pacote = createPackage({
      tipo: 'frases',
      titulo: 'Solta',
      idioma: 'en-US',
      itens: ['A.'],
    });
    soltar.dataTransfer = { files: [arquivoEpub(pacote, 'solta.epub')] };
    area.dispatchEvent(soltar);
    expect(area.classList).not.toContain('area-arquivos--ativa');
    await vi.waitFor(() => expect(toast.sucesso).toHaveBeenCalledWith('Arquivo aberto.'));
  });

  test('combina EPUBs e PDFs abertos e exporta um EPUB combinado sob confirmação', async () => {
    const dados = (id, itens) =>
      createPackage({ id, tipo: 'palavras', titulo: id, idioma: 'en-US', itens });
    escolher('#entradaEpub', [
      arquivoEpub(dados('um', ['apple', 'pear']), 'um.epub'),
      arquivoEpub(dados('dois', ['pear', 'plum']), 'dois.epub'),
    ]);
    await vi.waitFor(() => expect(toast.sucesso).toHaveBeenCalledWith('2 arquivos abertos.'));

    const botao = raiz.querySelector('[data-combinar-epub="palavras"][data-idioma="en-US"]');
    expect(botao.textContent.trim()).toBe('📚 Exportar EPUB combinado');
    botao.click();
    await vi.waitFor(() => expect(mocks.exportEpubFromButton).toHaveBeenCalledOnce());
    expect(mocks.confirmDialog).toHaveBeenCalledWith({
      titulo: 'Exportar EPUB combinado',
      mensagem: 'Gerar um único EPUB com 3 palavras de 2 arquivos?',
      confirmar: 'Gerar EPUB',
    });
    const [botaoUsado, combinado, opcoes] = mocks.exportEpubFromButton.mock.calls[0];
    expect(botaoUsado).toBe(botao);
    expect(combinado).toMatchObject({ tipo: 'palavras', itens: ['apple', 'pear', 'plum'] });
    expect(opcoes.conhecidas).toBeInstanceOf(Map);
    expect(mocks.exportPdfFromButton).not.toHaveBeenCalled();
  });
});
