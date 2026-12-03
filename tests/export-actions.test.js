import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  exportarMaterialPdf: vi.fn(),
  exportarMaterialEpub: vi.fn(),
  nomeBaseKit: vi.fn(),
  abrirExportacaoMp3: vi.fn(),
  toast: {
    aviso: vi.fn(),
    sucesso: vi.fn(),
    erro: vi.fn(),
  },
}));

vi.mock('../js/services/export.js', () => ({
  exportarMaterialPdf: mocks.exportarMaterialPdf,
  nomeBaseKit: mocks.nomeBaseKit,
}));
vi.mock('../js/services/export-epub.js', () => ({
  exportarMaterialEpub: mocks.exportarMaterialEpub,
}));
vi.mock('../js/ui/mp3Dialog.js', () => ({
  abrirExportacaoMp3: mocks.abrirExportacaoMp3,
}));
vi.mock('../js/ui/toast.js', () => ({ toast: mocks.toast }));

const {
  abrirKit,
  abrirKitEpub,
  alternadorTraducao,
  atualizarAlternadorTraducao,
  botoesExportacao,
  exportarEpubComBotao,
  exportarPdfComBotao,
  ligarAlternadorTraducao,
} = await import('../js/ui/exportActions.js');
const { settings } = await import('../js/services/settings.js');

beforeEach(() => {
  settings._resetar();
  for (const mock of [
    mocks.exportarMaterialPdf,
    mocks.exportarMaterialEpub,
    mocks.nomeBaseKit,
    mocks.abrirExportacaoMp3,
    mocks.toast.aviso,
    mocks.toast.sucesso,
    mocks.toast.erro,
  ]) {
    mock.mockReset();
  }
});

afterEach(() => {
  settings._resetar();
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

describe('ações compartilhadas de exportação', () => {
  test('apresenta as seis opções e oculta tradução para português', () => {
    const raiz = document.createElement('main');
    raiz.innerHTML = String(botoesExportacao('pdfPersonalizado'));
    expect([...raiz.querySelectorAll('button')].map((botao) => botao.id)).toEqual([
      'btnKit',
      'pdfPersonalizado',
      'btnKitEpub',
      'btnExportarEpub',
      'btnExportarMp3',
      'btnSalvarProgresso',
    ]);

    const pt = document.createElement('div');
    pt.innerHTML = String(alternadorTraducao('pt-BR'));
    expect(pt.querySelector('.area-traducao').hidden).toBe(true);

    const en = document.createElement('div');
    en.innerHTML = String(alternadorTraducao('en-US'));
    expect(en.querySelector('.area-traducao').hidden).toBe(false);
    expect(en.querySelector('#incluirTraducao').checked).toBe(true);
  });

  test('salva e atualiza a visibilidade da preferência de tradução', () => {
    const raiz = document.createElement('div');
    raiz.innerHTML = String(alternadorTraducao('en-US'));
    ligarAlternadorTraducao(raiz);
    const traducao = raiz.querySelector('#incluirTraducao');
    traducao.checked = false;
    traducao.dispatchEvent(new Event('change'));
    expect(settings.get('incluirTraducao')).toBe(false);

    atualizarAlternadorTraducao(raiz, 'pt-PT');
    expect(raiz.querySelector('.area-traducao').hidden).toBe(true);
    atualizarAlternadorTraducao(raiz, 'fr-FR');
    expect(raiz.querySelector('.area-traducao').hidden).toBe(false);
    atualizarAlternadorTraducao(document.createElement('div'), 'fr-FR');
  });

  test('restaura o botão depois do PDF e informa aviso e sucesso', async () => {
    const botao = document.createElement('button');
    botao.innerHTML = 'Exportar';
    const dados = { tipo: 'texto', texto: 'Hello.' };
    const resultado = { pacote: { tipo: 'texto' }, nome: 'texto_hello.pdf', aviso: 'Sem tradutor' };
    mocks.exportarMaterialPdf.mockImplementation(async (_dados, { aoEtapa }) => {
      aoEtapa('Gerando PDF…');
      return resultado;
    });

    await expect(exportarPdfComBotao(botao, dados, { signal: 'signal' })).resolves.toBe(resultado);
    expect(mocks.exportarMaterialPdf).toHaveBeenCalledWith(
      dados,
      expect.objectContaining({ signal: 'signal', aoEtapa: expect.any(Function) })
    );
    expect(botao.disabled).toBe(false);
    expect(botao.innerHTML).toBe('Exportar');
    expect(mocks.toast.aviso).toHaveBeenCalledWith('Sem tradutor');
    expect(mocks.toast.sucesso).toHaveBeenCalledWith('PDF gerado: texto_hello.pdf');
  });

  test('informa falha de PDF e ainda reabilita o botão', async () => {
    const erro = new Error('disco cheio');
    const botao = document.createElement('button');
    botao.innerHTML = 'Baixar';
    mocks.exportarMaterialPdf.mockRejectedValue(erro);
    const logErro = vi.spyOn(console, 'error').mockImplementation(() => {});

    await expect(exportarPdfComBotao(botao, {})).resolves.toBeNull();
    expect(logErro).toHaveBeenCalledWith(erro);
    expect(mocks.toast.erro).toHaveBeenCalledWith('Não foi possível gerar o PDF. disco cheio');
    expect(botao.disabled).toBe(false);
    expect(botao.innerHTML).toBe('Baixar');
  });

  test('gera o EPUB mostrando o progresso no botão e informa aviso e sucesso', async () => {
    const botao = document.createElement('button');
    botao.innerHTML = '📚 Exportar EPUB';
    const dados = { tipo: 'frases', itens: ['Hello.'] };
    const resultado = {
      pacote: { tipo: 'frases' },
      nome: 'frases_aula.epub',
      aviso: 'Sem tradutor',
    };
    let rotuloDuranteGeracao;
    mocks.exportarMaterialEpub.mockImplementation(async (_dados, { aoEtapa }) => {
      aoEtapa('Gerando EPUB…');
      rotuloDuranteGeracao = botao.textContent.trim();
      expect(botao.disabled).toBe(true);
      return resultado;
    });

    await expect(exportarEpubComBotao(botao, dados, { conhecidas: 'mapa' })).resolves.toBe(
      resultado
    );
    expect(mocks.exportarMaterialEpub).toHaveBeenCalledWith(
      dados,
      expect.objectContaining({ conhecidas: 'mapa', aoEtapa: expect.any(Function) })
    );
    expect(rotuloDuranteGeracao).toBe('Gerando EPUB…');
    expect(botao.disabled).toBe(false);
    expect(botao.innerHTML).toBe('📚 Exportar EPUB');
    expect(mocks.toast.aviso).toHaveBeenCalledWith('Sem tradutor');
    expect(mocks.toast.sucesso).toHaveBeenCalledWith('EPUB gerado: frases_aula.epub');
    expect(mocks.exportarMaterialPdf).not.toHaveBeenCalled();
  });

  test('informa falha do EPUB sem aviso de sucesso e reabilita o botão', async () => {
    const erro = new Error('Não foi possível baixar o EPUB.');
    const botao = document.createElement('button');
    botao.innerHTML = 'EPUB';
    mocks.exportarMaterialEpub.mockRejectedValue(erro);
    vi.spyOn(console, 'error').mockImplementation(() => {});

    await expect(exportarEpubComBotao(botao, {})).resolves.toBeNull();
    expect(mocks.toast.erro).toHaveBeenCalledWith(
      'Não foi possível gerar o EPUB. Não foi possível baixar o EPUB.'
    );
    expect(mocks.toast.sucesso).not.toHaveBeenCalled();
    expect(botao.disabled).toBe(false);
    expect(botao.innerHTML).toBe('EPUB');

    mocks.exportarMaterialEpub.mockRejectedValue({});
    await exportarEpubComBotao(botao, {});
    expect(mocks.toast.erro).toHaveBeenLastCalledWith('Não foi possível gerar o EPUB. ');
  });

  test('abre o kit EPUB + MP3 com o mesmo nome-base e devolve o resultado', async () => {
    const dados = { tipo: 'frases', titulo: 'Aula', itens: ['Hello.'] };
    const resultado = { pacote: dados, nome: 'frases_aula.epub', aviso: '' };
    const aoGerarEpub = vi.fn();
    const conhecidas = new Map([['Hello.', 'Olá.']]);
    mocks.nomeBaseKit.mockReturnValue('frases_aula_2026-12-03_10h00');
    mocks.exportarMaterialEpub.mockResolvedValue(resultado);

    abrirKitEpub(dados, { aoGerarEpub, conhecidas });
    const kit = mocks.abrirExportacaoMp3.mock.calls[0][1].kit;
    expect(kit).toMatchObject({ nomeBase: 'frases_aula_2026-12-03_10h00', formato: 'EPUB' });

    const aoEtapa = vi.fn();
    await expect(kit.gerarArquivo(aoEtapa)).resolves.toBe(resultado);
    expect(mocks.exportarMaterialEpub).toHaveBeenCalledWith(dados, {
      nomeArquivo: 'frases_aula_2026-12-03_10h00.epub',
      conhecidas,
      aoEtapa,
    });
    expect(mocks.exportarMaterialPdf).not.toHaveBeenCalled();
    expect(aoGerarEpub).toHaveBeenCalledWith(resultado);
    expect(mocks.toast.sucesso).toHaveBeenCalledWith('EPUB gerado: frases_aula.epub');

    abrirKitEpub(dados);
    await mocks.abrirExportacaoMp3.mock.calls[1][1].kit.gerarArquivo(vi.fn());
    expect(mocks.exportarMaterialEpub).toHaveBeenCalledTimes(2);
  });

  test('abre o kit com nome comum e devolve o pacote gerado à tela chamadora', async () => {
    const dados = { tipo: 'texto', titulo: 'Lesson', texto: 'Hello.' };
    const resultado = { pacote: { ...dados, traducao: 'Olá.' }, nome: 'texto_lesson.pdf' };
    const aoGerarPdf = vi.fn();
    mocks.nomeBaseKit.mockReturnValue('texto_lesson_2026-11-22_00h00');
    mocks.exportarMaterialPdf.mockResolvedValue(resultado);

    abrirKit(dados, { aoGerarPdf, conhecidas: new Map([['Hello.', 'Olá.']]) });
    expect(mocks.abrirExportacaoMp3).toHaveBeenCalledOnce();
    const opcoes = mocks.abrirExportacaoMp3.mock.calls[0][1].kit;
    expect(opcoes.nomeBase).toBe('texto_lesson_2026-11-22_00h00');

    await expect(opcoes.gerarArquivo(vi.fn())).resolves.toBe(resultado);
    expect(mocks.exportarMaterialPdf).toHaveBeenCalledWith(
      dados,
      expect.objectContaining({
        nomeArquivo: `${opcoes.nomeBase}.pdf`,
        conhecidas: expect.any(Map),
      })
    );
    expect(aoGerarPdf).toHaveBeenCalledWith(resultado);
    expect(mocks.toast.sucesso).toHaveBeenCalledWith('PDF gerado: texto_lesson.pdf');
  });
});
