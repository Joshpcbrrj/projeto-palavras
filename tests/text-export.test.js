import { mountScreen } from './helpers/screens.js';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

vi.mock('../js/pdf/exporter.js', async (importOriginal) => ({
  ...(await importOriginal()),
  exportPdf: vi.fn(async (_package, { fileName } = {}) => fileName || 'texto-gerado.pdf'),
}));

vi.mock('../js/services/export-epub.js', () => ({
  exportMaterialEpub: vi.fn(async (data) => ({ pacote: data, nome: 'texto.epub', aviso: '' })),
}));

vi.mock('../js/ui/mp3Dialog.js', () => ({ openMp3Export: vi.fn() }));

const { TextScreen } = await import('../js/screens/TextScreen.js');
const { openMp3Export } = await import('../js/ui/mp3Dialog.js');
const { exportMaterialEpub } = await import('../js/services/export-epub.js');
const { settings } = await import('../js/services/settings.js');
const { exportPdf } = await import('../js/pdf/exporter.js');
const { createPackage } = await import('../js/pdf/format.js');

let root;
let screen;

beforeEach(() => {
  localStorage.clear();
  settings._reset();
  exportPdf.mockClear();
  exportMaterialEpub.mockClear();
  document.body.innerHTML = '<main id="app"></main>';
  root = document.getElementById('app');
});

afterEach(() => {
  screen?.unmount();
  screen = null;
});

describe('fluxo do texto próprio até o PDF revisável', () => {
  test('exporta o texto colado e não grava conteúdo no navegador', async () => {
    screen = new TextScreen();
    mountScreen(screen, root);

    const exportButtons = [...root.querySelectorAll('.acoes--exportacao button')];
    expect(exportButtons.map((button) => button.id)).toEqual([
      'btnKit',
      'btnExportarTexto',
      'btnKitEpub',
      'btnExportarEpub',
      'btnExportarMp3',
      'btnSalvarProgresso',
      // Caderno (Prompt 12), junto das opções PDF e EPUB.
      'btnCriarCaderno',
      'btnIncrementarCaderno',
    ]);
    expect(exportButtons.map((button) => button.textContent.trim())).toEqual([
      '📦 Exportar kit (PDF + MP3)',
      '📄 Exportar apenas PDF',
      '📦 Exportar kit (EPUB + MP3)',
      '📚 Exportar EPUB',
      '🎵 Exportar apenas áudio MP3',
      '💾 Salvar progresso (JSON)',
      '📓 Criar Caderno',
      '➕ Incrementar ao Caderno',
    ]);

    const title = root.querySelector('#textoTitulo');
    title.value = 'Minha leitura';
    title.dispatchEvent(new Event('input'));

    const language = root.querySelector('#textoIdioma');
    language.value = 'pt-BR';
    language.dispatchEvent(new Event('change'));

    const content = root.querySelector('#textoConteudo');
    content.value = 'Primeiro parágrafo.\n\nSegundo parágrafo.';
    content.dispatchEvent(new Event('input'));

    root.querySelector('#textoRevisao').value = '7';
    root.querySelector('#btnExportarTexto').click();

    await vi.waitFor(() => expect(exportPdf).toHaveBeenCalledOnce());

    const [pkg] = exportPdf.mock.calls[0];
    expect(pkg).toMatchObject({
      tipo: 'texto',
      titulo: 'Minha leitura',
      idioma: 'pt-BR',
      texto: 'Primeiro parágrafo.\n\nSegundo parágrafo.',
      revisao: { intervaloDias: 7 },
    });
    expect(localStorage.getItem('progresso_estudo')).toBeNull();
    expect(localStorage.getItem('ap_rascunho_texto')).toBeNull();
  });

  test('reaproveita a tradução do PDF reaberto e invalida quando o texto muda', async () => {
    const material = createPackage({
      tipo: 'texto',
      titulo: 'Artigo',
      idioma: 'en-US',
      texto: 'A short article.',
      traducao: 'Um artigo curto.',
    });
    screen = new TextScreen({ material });
    mountScreen(screen, root);
    root.querySelector('#btnExportarTexto').click();
    await vi.waitFor(() => expect(exportPdf).toHaveBeenCalledOnce());
    expect(exportPdf.mock.calls[0][0].traducao).toBe('Um artigo curto.');

    root.querySelector('#abaEditar').click();
    root.querySelector('#textoTitulo').value = '';
    root.querySelector('#textoTitulo').dispatchEvent(new Event('input'));
    const content = root.querySelector('#textoConteudo');
    content.value = 'A changed article.';
    content.dispatchEvent(new Event('input'));
    root.querySelector('#textoRevisao').value = '0';
    root.querySelector('#btnExportarTexto').click();
    await vi.waitFor(() => expect(exportPdf).toHaveBeenCalledTimes(2));

    expect(exportPdf.mock.calls[1][0]).toMatchObject({
      titulo: 'Texto de estudo',
      texto: 'A changed article.',
      revisao: null,
    });
    expect(exportPdf.mock.calls[1][0]).not.toHaveProperty('traducao');
  });

  test('exporta EPUB com os mesmos dados do PDF e exige texto antes', async () => {
    screen = new TextScreen();
    mountScreen(screen, root);
    root.querySelector('#btnExportarEpub').click();
    expect(exportMaterialEpub).not.toHaveBeenCalled();

    const content = root.querySelector('#textoConteudo');
    content.value = 'Ação e coração.\n\nSegundo parágrafo.';
    content.dispatchEvent(new Event('input'));
    root.querySelector('#btnExportarEpub').click();
    await vi.waitFor(() => expect(exportMaterialEpub).toHaveBeenCalledOnce());
    expect(exportMaterialEpub.mock.calls[0][0]).toMatchObject({
      tipo: 'texto',
      texto: 'Ação e coração.\n\nSegundo parágrafo.',
    });
    expect(exportPdf).not.toHaveBeenCalled();
    // Como no PDF, o pacote exportado passa a ser o material da tela.
    await vi.waitFor(() => expect(screen.material).toBe(exportMaterialEpub.mock.calls[0][0]));
  });

  test('abre o kit EPUB + MP3 só com texto e guarda o pacote gerado', async () => {
    screen = new TextScreen();
    mountScreen(screen, root);
    openMp3Export.mockClear();
    root.querySelector('#btnKitEpub').click();
    expect(openMp3Export).not.toHaveBeenCalled();

    const content = root.querySelector('#textoConteudo');
    content.value = 'Um texto curto.';
    content.dispatchEvent(new Event('input'));
    root.querySelector('#btnKitEpub').click();
    expect(openMp3Export).toHaveBeenCalledOnce();
    const { kit } = openMp3Export.mock.calls[0][1];
    expect(kit.formato).toBe('EPUB');
    await kit.generateFile(vi.fn());
    expect(exportMaterialEpub.mock.calls[0][1].fileName).toBe(`${kit.baseName}.epub`);
    expect(screen.material).toMatchObject({ texto: 'Um texto curto.' });
  });

  test('Criar Caderno exige texto e abre o diálogo com o texto atual', () => {
    screen = new TextScreen();
    mountScreen(screen, root);
    root.querySelector('#btnCriarCaderno').click();
    expect(document.querySelector('dialog')).toBeNull();

    const content = root.querySelector('#textoConteudo');
    content.value = 'Um texto curto.';
    content.dispatchEvent(new Event('input'));
    root.querySelector('#btnCriarCaderno').click();
    const dialog = document.querySelector('dialog');
    expect(dialog.querySelector('.dialogo__titulo').textContent).toBe('Criar Caderno');
    expect(dialog.querySelector('[data-idioma-caderno]').textContent).toBe('Inglês');
    dialog.remove();
  });
});
