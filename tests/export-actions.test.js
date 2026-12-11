import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  exportMaterialPdf: vi.fn(),
  exportMaterialEpub: vi.fn(),
  kitBaseName: vi.fn(),
  openMp3Export: vi.fn(),
  toast: {
    aviso: vi.fn(),
    sucesso: vi.fn(),
    erro: vi.fn(),
  },
}));

vi.mock('../js/services/export.js', () => ({
  exportMaterialPdf: mocks.exportMaterialPdf,
  kitBaseName: mocks.kitBaseName,
}));
vi.mock('../js/services/export-epub.js', () => ({
  exportMaterialEpub: mocks.exportMaterialEpub,
}));
vi.mock('../js/ui/mp3Dialog.js', () => ({
  openMp3Export: mocks.openMp3Export,
}));
vi.mock('../js/ui/toast.js', () => ({ toast: mocks.toast }));

const {
  openKit,
  openEpubKit,
  translationToggle,
  updateTranslationToggle,
  exportButtons,
  exportEpubFromButton,
  exportPdfFromButton,
  bindTranslationToggle,
} = await import('../js/ui/exportActions.js');
const { settings } = await import('../js/services/settings.js');

beforeEach(() => {
  settings._resetar();
  for (const mock of [
    mocks.exportMaterialPdf,
    mocks.exportMaterialEpub,
    mocks.kitBaseName,
    mocks.openMp3Export,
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
    raiz.innerHTML = String(exportButtons('pdfPersonalizado'));
    expect([...raiz.querySelectorAll('button')].map((botao) => botao.id)).toEqual([
      'btnKit',
      'pdfPersonalizado',
      'btnKitEpub',
      'btnExportarEpub',
      'btnExportarMp3',
      'btnSalvarProgresso',
    ]);

    const pt = document.createElement('div');
    pt.innerHTML = String(translationToggle('pt-BR'));
    expect(pt.querySelector('.area-traducao').hidden).toBe(true);

    const en = document.createElement('div');
    en.innerHTML = String(translationToggle('en-US'));
    expect(en.querySelector('.area-traducao').hidden).toBe(false);
    expect(en.querySelector('#incluirTraducao').checked).toBe(true);
  });

  test('salva e atualiza a visibilidade da preferência de tradução', () => {
    const raiz = document.createElement('div');
    raiz.innerHTML = String(translationToggle('en-US'));
    bindTranslationToggle(raiz);
    const traducao = raiz.querySelector('#incluirTraducao');
    traducao.checked = false;
    traducao.dispatchEvent(new Event('change'));
    expect(settings.get('incluirTraducao')).toBe(false);

    updateTranslationToggle(raiz, 'pt-PT');
    expect(raiz.querySelector('.area-traducao').hidden).toBe(true);
    updateTranslationToggle(raiz, 'fr-FR');
    expect(raiz.querySelector('.area-traducao').hidden).toBe(false);
    updateTranslationToggle(document.createElement('div'), 'fr-FR');
  });

  test('restaura o botão depois do PDF e informa aviso e sucesso', async () => {
    const botao = document.createElement('button');
    botao.innerHTML = 'Exportar';
    const dados = { tipo: 'texto', texto: 'Hello.' };
    const resultado = { pacote: { tipo: 'texto' }, nome: 'texto_hello.pdf', aviso: 'Sem tradutor' };
    mocks.exportMaterialPdf.mockImplementation(async (_dados, { aoEtapa }) => {
      aoEtapa('Gerando PDF…');
      return resultado;
    });

    await expect(exportPdfFromButton(botao, dados, { signal: 'signal' })).resolves.toBe(resultado);
    expect(mocks.exportMaterialPdf).toHaveBeenCalledWith(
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
    mocks.exportMaterialPdf.mockRejectedValue(erro);
    const logErro = vi.spyOn(console, 'error').mockImplementation(() => {});

    await expect(exportPdfFromButton(botao, {})).resolves.toBeNull();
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
    mocks.exportMaterialEpub.mockImplementation(async (_dados, { aoEtapa }) => {
      aoEtapa('Gerando EPUB…');
      rotuloDuranteGeracao = botao.textContent.trim();
      expect(botao.disabled).toBe(true);
      return resultado;
    });

    await expect(exportEpubFromButton(botao, dados, { conhecidas: 'mapa' })).resolves.toBe(
      resultado
    );
    expect(mocks.exportMaterialEpub).toHaveBeenCalledWith(
      dados,
      expect.objectContaining({ conhecidas: 'mapa', aoEtapa: expect.any(Function) })
    );
    expect(rotuloDuranteGeracao).toBe('Gerando EPUB…');
    expect(botao.disabled).toBe(false);
    expect(botao.innerHTML).toBe('📚 Exportar EPUB');
    expect(mocks.toast.aviso).toHaveBeenCalledWith('Sem tradutor');
    expect(mocks.toast.sucesso).toHaveBeenCalledWith('EPUB gerado: frases_aula.epub');
    expect(mocks.exportMaterialPdf).not.toHaveBeenCalled();
  });

  test('informa falha do EPUB sem aviso de sucesso e reabilita o botão', async () => {
    const erro = new Error('Não foi possível baixar o EPUB.');
    const botao = document.createElement('button');
    botao.innerHTML = 'EPUB';
    mocks.exportMaterialEpub.mockRejectedValue(erro);
    vi.spyOn(console, 'error').mockImplementation(() => {});

    await expect(exportEpubFromButton(botao, {})).resolves.toBeNull();
    expect(mocks.toast.erro).toHaveBeenCalledWith(
      'Não foi possível gerar o EPUB. Não foi possível baixar o EPUB.'
    );
    expect(mocks.toast.sucesso).not.toHaveBeenCalled();
    expect(botao.disabled).toBe(false);
    expect(botao.innerHTML).toBe('EPUB');

    mocks.exportMaterialEpub.mockRejectedValue({});
    await exportEpubFromButton(botao, {});
    expect(mocks.toast.erro).toHaveBeenLastCalledWith('Não foi possível gerar o EPUB. ');
  });

  test('abre o kit EPUB + MP3 com o mesmo nome-base e devolve o resultado', async () => {
    const dados = { tipo: 'frases', titulo: 'Aula', itens: ['Hello.'] };
    const resultado = { pacote: dados, nome: 'frases_aula.epub', aviso: '' };
    const aoGerarEpub = vi.fn();
    const conhecidas = new Map([['Hello.', 'Olá.']]);
    mocks.kitBaseName.mockReturnValue('frases_aula_2026-12-03_10h00');
    mocks.exportMaterialEpub.mockResolvedValue(resultado);

    openEpubKit(dados, { aoGerarEpub, conhecidas });
    const kit = mocks.openMp3Export.mock.calls[0][1].kit;
    expect(kit).toMatchObject({ nomeBase: 'frases_aula_2026-12-03_10h00', formato: 'EPUB' });

    const aoEtapa = vi.fn();
    await expect(kit.gerarArquivo(aoEtapa)).resolves.toBe(resultado);
    expect(mocks.exportMaterialEpub).toHaveBeenCalledWith(dados, {
      nomeArquivo: 'frases_aula_2026-12-03_10h00.epub',
      conhecidas,
      aoEtapa,
    });
    expect(mocks.exportMaterialPdf).not.toHaveBeenCalled();
    expect(aoGerarEpub).toHaveBeenCalledWith(resultado);
    expect(mocks.toast.sucesso).toHaveBeenCalledWith('EPUB gerado: frases_aula.epub');

    openEpubKit(dados);
    await mocks.openMp3Export.mock.calls[1][1].kit.gerarArquivo(vi.fn());
    expect(mocks.exportMaterialEpub).toHaveBeenCalledTimes(2);
  });

  test('abre o kit com nome comum e devolve o pacote gerado à tela chamadora', async () => {
    const dados = { tipo: 'texto', titulo: 'Lesson', texto: 'Hello.' };
    const resultado = { pacote: { ...dados, traducao: 'Olá.' }, nome: 'texto_lesson.pdf' };
    const aoGerarPdf = vi.fn();
    mocks.kitBaseName.mockReturnValue('texto_lesson_2026-11-22_00h00');
    mocks.exportMaterialPdf.mockResolvedValue(resultado);

    openKit(dados, { aoGerarPdf, conhecidas: new Map([['Hello.', 'Olá.']]) });
    expect(mocks.openMp3Export).toHaveBeenCalledOnce();
    const opcoes = mocks.openMp3Export.mock.calls[0][1].kit;
    expect(opcoes.nomeBase).toBe('texto_lesson_2026-11-22_00h00');

    await expect(opcoes.gerarArquivo(vi.fn())).resolves.toBe(resultado);
    expect(mocks.exportMaterialPdf).toHaveBeenCalledWith(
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
