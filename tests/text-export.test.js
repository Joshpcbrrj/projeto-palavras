import { montarTela } from './helpers/screens.js';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

vi.mock('../js/pdf/exporter.js', async (importOriginal) => ({
  ...(await importOriginal()),
  exportarPdf: vi.fn(async (_pacote, { nomeArquivo } = {}) => nomeArquivo || 'texto-gerado.pdf'),
}));

vi.mock('../js/services/export-epub.js', () => ({
  exportarMaterialEpub: vi.fn(async (dados) => ({ pacote: dados, nome: 'texto.epub', aviso: '' })),
}));

vi.mock('../js/ui/mp3Dialog.js', () => ({ abrirExportacaoMp3: vi.fn() }));

const { TextScreen } = await import('../js/screens/TextScreen.js');
const { abrirExportacaoMp3 } = await import('../js/ui/mp3Dialog.js');
const { exportarMaterialEpub } = await import('../js/services/export-epub.js');
const { settings } = await import('../js/services/settings.js');
const { exportarPdf } = await import('../js/pdf/exporter.js');
const { criarPacote } = await import('../js/pdf/format.js');

let raiz;
let tela;

beforeEach(() => {
  localStorage.clear();
  settings._resetar();
  exportarPdf.mockClear();
  exportarMaterialEpub.mockClear();
  document.body.innerHTML = '<main id="app"></main>';
  raiz = document.getElementById('app');
});

afterEach(() => {
  tela?.desmontar();
  tela = null;
});

describe('fluxo do texto próprio até o PDF revisável', () => {
  test('exporta o texto colado e não grava conteúdo no navegador', async () => {
    tela = new TextScreen();
    montarTela(tela, raiz);

    const botoesExportacao = [...raiz.querySelectorAll('.acoes--exportacao button')];
    expect(botoesExportacao.map((botao) => botao.id)).toEqual([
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
    expect(botoesExportacao.map((botao) => botao.textContent.trim())).toEqual([
      '📦 Exportar kit (PDF + MP3)',
      '📄 Exportar apenas PDF',
      '📦 Exportar kit (EPUB + MP3)',
      '📚 Exportar EPUB',
      '🎵 Exportar apenas áudio MP3',
      '💾 Salvar progresso (JSON)',
      '📓 Criar Caderno',
      '➕ Incrementar ao Caderno',
    ]);

    const titulo = raiz.querySelector('#textoTitulo');
    titulo.value = 'Minha leitura';
    titulo.dispatchEvent(new Event('input'));

    const idioma = raiz.querySelector('#textoIdioma');
    idioma.value = 'pt-BR';
    idioma.dispatchEvent(new Event('change'));

    const conteudo = raiz.querySelector('#textoConteudo');
    conteudo.value = 'Primeiro parágrafo.\n\nSegundo parágrafo.';
    conteudo.dispatchEvent(new Event('input'));

    raiz.querySelector('#textoRevisao').value = '7';
    raiz.querySelector('#btnExportarTexto').click();

    await vi.waitFor(() => expect(exportarPdf).toHaveBeenCalledOnce());

    const [pacote] = exportarPdf.mock.calls[0];
    expect(pacote).toMatchObject({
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
    const material = criarPacote({
      tipo: 'texto',
      titulo: 'Artigo',
      idioma: 'en-US',
      texto: 'A short article.',
      traducao: 'Um artigo curto.',
    });
    tela = new TextScreen({ material });
    montarTela(tela, raiz);
    raiz.querySelector('#btnExportarTexto').click();
    await vi.waitFor(() => expect(exportarPdf).toHaveBeenCalledOnce());
    expect(exportarPdf.mock.calls[0][0].traducao).toBe('Um artigo curto.');

    raiz.querySelector('#abaEditar').click();
    raiz.querySelector('#textoTitulo').value = '';
    raiz.querySelector('#textoTitulo').dispatchEvent(new Event('input'));
    const conteudo = raiz.querySelector('#textoConteudo');
    conteudo.value = 'A changed article.';
    conteudo.dispatchEvent(new Event('input'));
    raiz.querySelector('#textoRevisao').value = '0';
    raiz.querySelector('#btnExportarTexto').click();
    await vi.waitFor(() => expect(exportarPdf).toHaveBeenCalledTimes(2));

    expect(exportarPdf.mock.calls[1][0]).toMatchObject({
      titulo: 'Texto de estudo',
      texto: 'A changed article.',
      revisao: null,
    });
    expect(exportarPdf.mock.calls[1][0]).not.toHaveProperty('traducao');
  });

  test('exporta EPUB com os mesmos dados do PDF e exige texto antes', async () => {
    tela = new TextScreen();
    montarTela(tela, raiz);
    raiz.querySelector('#btnExportarEpub').click();
    expect(exportarMaterialEpub).not.toHaveBeenCalled();

    const conteudo = raiz.querySelector('#textoConteudo');
    conteudo.value = 'Ação e coração.\n\nSegundo parágrafo.';
    conteudo.dispatchEvent(new Event('input'));
    raiz.querySelector('#btnExportarEpub').click();
    await vi.waitFor(() => expect(exportarMaterialEpub).toHaveBeenCalledOnce());
    expect(exportarMaterialEpub.mock.calls[0][0]).toMatchObject({
      tipo: 'texto',
      texto: 'Ação e coração.\n\nSegundo parágrafo.',
    });
    expect(exportarPdf).not.toHaveBeenCalled();
    // Como no PDF, o pacote exportado passa a ser o material da tela.
    await vi.waitFor(() => expect(tela.material).toBe(exportarMaterialEpub.mock.calls[0][0]));
  });

  test('abre o kit EPUB + MP3 só com texto e guarda o pacote gerado', async () => {
    tela = new TextScreen();
    montarTela(tela, raiz);
    abrirExportacaoMp3.mockClear();
    raiz.querySelector('#btnKitEpub').click();
    expect(abrirExportacaoMp3).not.toHaveBeenCalled();

    const conteudo = raiz.querySelector('#textoConteudo');
    conteudo.value = 'Um texto curto.';
    conteudo.dispatchEvent(new Event('input'));
    raiz.querySelector('#btnKitEpub').click();
    expect(abrirExportacaoMp3).toHaveBeenCalledOnce();
    const { kit } = abrirExportacaoMp3.mock.calls[0][1];
    expect(kit.formato).toBe('EPUB');
    await kit.gerarArquivo(vi.fn());
    expect(exportarMaterialEpub.mock.calls[0][1].nomeArquivo).toBe(`${kit.nomeBase}.epub`);
    expect(tela.material).toMatchObject({ texto: 'Um texto curto.' });
  });

  test('Criar Caderno exige texto e abre o diálogo com o texto atual', () => {
    tela = new TextScreen();
    montarTela(tela, raiz);
    raiz.querySelector('#btnCriarCaderno').click();
    expect(document.querySelector('dialog')).toBeNull();

    const conteudo = raiz.querySelector('#textoConteudo');
    conteudo.value = 'Um texto curto.';
    conteudo.dispatchEvent(new Event('input'));
    raiz.querySelector('#btnCriarCaderno').click();
    const dialogo = document.querySelector('dialog');
    expect(dialogo.querySelector('.dialogo__titulo').textContent).toBe('Criar Caderno');
    expect(dialogo.querySelector('[data-idioma-caderno]').textContent).toBe('Inglês');
    dialogo.remove();
  });
});
