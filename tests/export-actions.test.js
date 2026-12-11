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
  settings._reset();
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
  settings._reset();
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

describe('ações compartilhadas de exportação', () => {
  test('apresenta as seis opções e oculta tradução para português', () => {
    const root = document.createElement('main');
    root.innerHTML = String(exportButtons('pdfPersonalizado'));
    expect([...root.querySelectorAll('button')].map((button) => button.id)).toEqual([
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
    const root = document.createElement('div');
    root.innerHTML = String(translationToggle('en-US'));
    bindTranslationToggle(root);
    const translation = root.querySelector('#incluirTraducao');
    translation.checked = false;
    translation.dispatchEvent(new Event('change'));
    expect(settings.get('incluirTraducao')).toBe(false);

    updateTranslationToggle(root, 'pt-PT');
    expect(root.querySelector('.area-traducao').hidden).toBe(true);
    updateTranslationToggle(root, 'fr-FR');
    expect(root.querySelector('.area-traducao').hidden).toBe(false);
    updateTranslationToggle(document.createElement('div'), 'fr-FR');
  });

  test('restaura o botão depois do PDF e informa aviso e sucesso', async () => {
    const button = document.createElement('button');
    button.innerHTML = 'Exportar';
    const data = { tipo: 'texto', texto: 'Hello.' };
    const result = { pacote: { tipo: 'texto' }, nome: 'texto_hello.pdf', aviso: 'Sem tradutor' };
    mocks.exportMaterialPdf.mockImplementation(async (_data, { onStep }) => {
      onStep('Gerando PDF…');
      return result;
    });

    await expect(exportPdfFromButton(button, data, { signal: 'signal' })).resolves.toBe(result);
    expect(mocks.exportMaterialPdf).toHaveBeenCalledWith(
      data,
      expect.objectContaining({ signal: 'signal', onStep: expect.any(Function) })
    );
    expect(button.disabled).toBe(false);
    expect(button.innerHTML).toBe('Exportar');
    expect(mocks.toast.aviso).toHaveBeenCalledWith('Sem tradutor');
    expect(mocks.toast.sucesso).toHaveBeenCalledWith('PDF gerado: texto_hello.pdf');
  });

  test('informa falha de PDF e ainda reabilita o botão', async () => {
    const error = new Error('disco cheio');
    const button = document.createElement('button');
    button.innerHTML = 'Baixar';
    mocks.exportMaterialPdf.mockRejectedValue(error);
    const logError = vi.spyOn(console, 'error').mockImplementation(() => {});

    await expect(exportPdfFromButton(button, {})).resolves.toBeNull();
    expect(logError).toHaveBeenCalledWith(error);
    expect(mocks.toast.erro).toHaveBeenCalledWith('Não foi possível gerar o PDF. disco cheio');
    expect(button.disabled).toBe(false);
    expect(button.innerHTML).toBe('Baixar');
  });

  test('gera o EPUB mostrando o progresso no botão e informa aviso e sucesso', async () => {
    const button = document.createElement('button');
    button.innerHTML = '📚 Exportar EPUB';
    const data = { tipo: 'frases', itens: ['Hello.'] };
    const result = {
      pacote: { tipo: 'frases' },
      nome: 'frases_aula.epub',
      aviso: 'Sem tradutor',
    };
    let labelWhileGenerating;
    mocks.exportMaterialEpub.mockImplementation(async (_data, { onStep }) => {
      onStep('Gerando EPUB…');
      labelWhileGenerating = button.textContent.trim();
      expect(button.disabled).toBe(true);
      return result;
    });

    await expect(exportEpubFromButton(button, data, { known: 'mapa' })).resolves.toBe(result);
    expect(mocks.exportMaterialEpub).toHaveBeenCalledWith(
      data,
      expect.objectContaining({ known: 'mapa', onStep: expect.any(Function) })
    );
    expect(labelWhileGenerating).toBe('Gerando EPUB…');
    expect(button.disabled).toBe(false);
    expect(button.innerHTML).toBe('📚 Exportar EPUB');
    expect(mocks.toast.aviso).toHaveBeenCalledWith('Sem tradutor');
    expect(mocks.toast.sucesso).toHaveBeenCalledWith('EPUB gerado: frases_aula.epub');
    expect(mocks.exportMaterialPdf).not.toHaveBeenCalled();
  });

  test('informa falha do EPUB sem aviso de sucesso e reabilita o botão', async () => {
    const error = new Error('Não foi possível baixar o EPUB.');
    const button = document.createElement('button');
    button.innerHTML = 'EPUB';
    mocks.exportMaterialEpub.mockRejectedValue(error);
    vi.spyOn(console, 'error').mockImplementation(() => {});

    await expect(exportEpubFromButton(button, {})).resolves.toBeNull();
    expect(mocks.toast.erro).toHaveBeenCalledWith(
      'Não foi possível gerar o EPUB. Não foi possível baixar o EPUB.'
    );
    expect(mocks.toast.sucesso).not.toHaveBeenCalled();
    expect(button.disabled).toBe(false);
    expect(button.innerHTML).toBe('EPUB');

    mocks.exportMaterialEpub.mockRejectedValue({});
    await exportEpubFromButton(button, {});
    expect(mocks.toast.erro).toHaveBeenLastCalledWith('Não foi possível gerar o EPUB. ');
  });

  test('abre o kit EPUB + MP3 com o mesmo nome-base e devolve o resultado', async () => {
    const data = { tipo: 'frases', titulo: 'Aula', itens: ['Hello.'] };
    const result = { pacote: data, nome: 'frases_aula.epub', aviso: '' };
    const onGenerateEpub = vi.fn();
    const known = new Map([['Hello.', 'Olá.']]);
    mocks.kitBaseName.mockReturnValue('frases_aula_2026-12-03_10h00');
    mocks.exportMaterialEpub.mockResolvedValue(result);

    openEpubKit(data, { onGenerateEpub, known });
    const kit = mocks.openMp3Export.mock.calls[0][1].kit;
    expect(kit).toMatchObject({ baseName: 'frases_aula_2026-12-03_10h00', formato: 'EPUB' });

    const onStep = vi.fn();
    await expect(kit.generateFile(onStep)).resolves.toBe(result);
    expect(mocks.exportMaterialEpub).toHaveBeenCalledWith(data, {
      fileName: 'frases_aula_2026-12-03_10h00.epub',
      known,
      onStep,
    });
    expect(mocks.exportMaterialPdf).not.toHaveBeenCalled();
    expect(onGenerateEpub).toHaveBeenCalledWith(result);
    expect(mocks.toast.sucesso).toHaveBeenCalledWith('EPUB gerado: frases_aula.epub');

    openEpubKit(data);
    await mocks.openMp3Export.mock.calls[1][1].kit.generateFile(vi.fn());
    expect(mocks.exportMaterialEpub).toHaveBeenCalledTimes(2);
  });

  test('abre o kit com nome comum e devolve o pacote gerado à tela chamadora', async () => {
    const data = { tipo: 'texto', titulo: 'Lesson', texto: 'Hello.' };
    const result = { pacote: { ...data, traducao: 'Olá.' }, nome: 'texto_lesson.pdf' };
    const onGeneratePdf = vi.fn();
    mocks.kitBaseName.mockReturnValue('texto_lesson_2026-11-22_00h00');
    mocks.exportMaterialPdf.mockResolvedValue(result);

    openKit(data, { onGeneratePdf, known: new Map([['Hello.', 'Olá.']]) });
    expect(mocks.openMp3Export).toHaveBeenCalledOnce();
    const options = mocks.openMp3Export.mock.calls[0][1].kit;
    expect(options.baseName).toBe('texto_lesson_2026-11-22_00h00');

    await expect(options.generateFile(vi.fn())).resolves.toBe(result);
    expect(mocks.exportMaterialPdf).toHaveBeenCalledWith(
      data,
      expect.objectContaining({
        fileName: `${options.baseName}.pdf`,
        known: expect.any(Map),
      })
    );
    expect(onGeneratePdf).toHaveBeenCalledWith(result);
    expect(mocks.toast.sucesso).toHaveBeenCalledWith('PDF gerado: texto_lesson.pdf');
  });
});
