import { montarTela } from './helpers/screens.js';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  lerArquivo: vi.fn(),
  confirmar: vi.fn(),
  exportarPdfComBotao: vi.fn(),
  baixarArquivo: vi.fn(),
}));

vi.mock('../js/pdf/importer.js', async (importOriginal) => ({
  ...(await importOriginal()),
  lerArquivo: mocks.lerArquivo,
}));
vi.mock('../js/ui/dialog.js', () => ({ confirmar: mocks.confirmar }));
vi.mock('../js/ui/exportActions.js', async (importOriginal) => ({
  ...(await importOriginal()),
  exportarPdfComBotao: mocks.exportarPdfComBotao,
}));
vi.mock('../js/core/dom.js', async (importOriginal) => ({
  ...(await importOriginal()),
  baixarArquivo: mocks.baixarArquivo,
}));

const { ReviewScreen, _limparMateriaisAbertos } = await import('../js/screens/ReviewScreen.js');
const { definirNavegador } = await import('../js/core/nav.js');
const { criarPacote, criarRevisao } = await import('../js/pdf/format.js');
const { somarDias, dataISO } = await import('../js/core/utils.js');
const { toast } = await import('../js/ui/toast.js');
const { settings } = await import('../js/services/settings.js');

let raiz;
let navegar;
let tela;

beforeEach(() => {
  localStorage.clear();
  _limparMateriaisAbertos();
  mocks.lerArquivo.mockReset();
  mocks.confirmar.mockReset().mockResolvedValue(true);
  mocks.exportarPdfComBotao.mockReset().mockResolvedValue(undefined);
  mocks.baixarArquivo.mockReset();
  vi.spyOn(toast, 'info').mockImplementation(() => {});
  vi.spyOn(toast, 'sucesso').mockImplementation(() => {});
  vi.spyOn(toast, 'erro').mockImplementation(() => {});
  navegar = vi.fn();
  definirNavegador(navegar);
  document.body.innerHTML = '<main id="app"></main>';
  raiz = document.getElementById('app');
});

afterEach(() => {
  tela = null;
});

describe('Reabrir material para revisão', () => {
  test('lista texto importado e abre a leitura preservando material e revisão', async () => {
    const material = {
      ...criarPacote({
        tipo: 'texto',
        titulo: 'Artigo pessoal',
        idioma: 'en-US',
        texto: 'The first paragraph. The second paragraph.',
        revisao: criarRevisao({ revisarEm: '2026-11-22', intervaloDias: 1 }),
      }),
      nomeArquivo: 'artigo.pdf',
    };
    mocks.lerArquivo.mockResolvedValue([material]);

    tela = new ReviewScreen();
    montarTela(tela, raiz);
    await tela.abrir([{ name: 'artigo.pdf' }]);

    expect(raiz.querySelector('.material__titulo').textContent).toBe('Artigo pessoal');
    expect(raiz.querySelector('.material__meta').textContent).toContain('6 palavras');

    raiz.querySelector('[data-acao="ouvir"]').click();
    expect(navegar).toHaveBeenCalledWith(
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
      ...criarPacote({
        tipo: 'texto',
        titulo: 'Garden',
        idioma: 'en-US',
        texto: 'Lanterns glow softly. Flowers bloom brightly.',
      }),
      nomeArquivo: 'garden.pdf',
    };
    mocks.lerArquivo.mockResolvedValue([material]);

    tela = new ReviewScreen();
    montarTela(tela, raiz);
    await tela.abrir([{ name: 'garden.pdf' }]);

    const previa = raiz.querySelector('#previa0');
    const botaoVer = raiz.querySelector('[data-acao="ver"]');
    botaoVer.click();
    expect(previa.hidden).toBe(false);
    expect(botaoVer.getAttribute('aria-expanded')).toBe('true');
    botaoVer.click();
    expect(previa.hidden).toBe(true);

    raiz.querySelector('[data-acao="palavras"]').click();
    expect(navegar).toHaveBeenLastCalledWith(
      'palavras',
      expect.objectContaining({ idioma: 'en-US', itens: expect.arrayContaining(['Lanterns']) })
    );

    raiz.querySelector('[data-acao="frases"]').click();
    expect(navegar).toHaveBeenLastCalledWith(
      'frases',
      expect.objectContaining({
        idioma: 'en-US',
        itens: ['Lanterns glow softly', 'Flowers bloom brightly'],
      })
    );
  });

  test('filtra itens fracos/vencidos e monta fila temporária sem salvar estado', async () => {
    const material = {
      ...criarPacote({
        tipo: 'frases',
        titulo: 'Revisão por item',
        idioma: 'en-US',
        itens: ['Weak sentence.', 'Strong sentence.'],
        significados: ['fraca', 'forte'],
        notas: ['nota fraca', 'nota forte'],
        progresso: [
          {
            revisadoEm: dataISO(somarDias(new Date(), -2)),
            revisarEm: dataISO(somarDias(new Date(), -1)),
            nivel: 'fraca',
          },
          {
            revisadoEm: dataISO(new Date()),
            revisarEm: dataISO(somarDias(new Date(), 7)),
            nivel: 'forte',
          },
        ],
        revisao: criarRevisao({ revisarEm: dataISO(somarDias(new Date(), 10)) }),
      }),
      nomeArquivo: 'revisao.pdf',
    };
    mocks.lerArquivo.mockResolvedValue([material]);
    tela = new ReviewScreen();
    montarTela(tela, raiz);
    await tela.abrir([{ name: 'revisao.pdf' }]);

    expect(raiz.querySelector('#filaHojeTitulo').textContent).toContain('Para hoje');
    expect(raiz.querySelector('[data-acao="fracas"]').textContent).toContain('(1)');
    expect(raiz.querySelector('[data-acao="vencidas"]').textContent).toContain('(1)');
    raiz.querySelector('[data-acao="fracas"]').click();
    expect(navegar).toHaveBeenLastCalledWith(
      'frases',
      expect.objectContaining({
        itens: ['Weak sentence.'],
        significados: ['fraca'],
        notas: ['nota fraca'],
        progresso: [expect.objectContaining({ nivel: 'fraca' })],
      })
    );

    raiz.querySelector('[data-fila-i="0"]').click();
    expect(navegar).toHaveBeenLastCalledWith(
      'frases',
      expect.objectContaining({ itens: material.itens, material })
    );
    expect(localStorage.length).toBe(0);
  });

  test('exporta um material de frases como TSV para download local', async () => {
    const material = {
      ...criarPacote({
        tipo: 'frases',
        titulo: 'Anki local',
        idioma: 'en-US',
        itens: ['A useful phrase.'],
        traducao: ['Uma frase útil.'],
      }),
      nomeArquivo: 'anki-local.pdf',
    };
    mocks.lerArquivo.mockResolvedValue([material]);
    tela = new ReviewScreen();
    montarTela(tela, raiz);
    await tela.abrir([{ name: 'anki-local.pdf' }]);

    raiz.querySelector('[data-acao="tsv"]').click();

    expect(mocks.baixarArquivo).toHaveBeenCalledOnce();
    const [arquivo, nome] = mocks.baixarArquivo.mock.calls[0];
    expect(arquivo.type).toBe('text/tab-separated-values;charset=utf-8');
    expect(arquivo.size).toBeGreaterThan(0);
    expect(nome).toMatch(/^anki_.*\.tsv$/);
  });

  test('combina listas do mesmo tipo e idioma, remove duplicatas e exporta sob confirmação', async () => {
    const pacote = (id, itens, traducao, contextos, metadados = {}) => ({
      ...criarPacote({
        tipo: 'palavras',
        titulo: id,
        idioma: 'en-US',
        id,
        itens,
        traducao,
        contextos,
        ...metadados,
      }),
      nomeArquivo: `${id}.pdf`,
    });
    const primeira = pacote(
      'one',
      ['apple', 'banana'],
      ['maçã', 'banana'],
      ['An apple fell.', 'A yellow banana.'],
      {
        significados: ['fruta', 'banana amarela'],
        notas: ['boa', 'primeira nota'],
        progresso: [
          {
            revisadoEm: dataISO(new Date()),
            revisarEm: dataISO(somarDias(new Date(), 7)),
            nivel: 'forte',
          },
          {
            revisadoEm: dataISO(new Date()),
            revisarEm: dataISO(somarDias(new Date(), 3)),
            nivel: 'forte',
          },
        ],
      }
    );
    const segunda = pacote(
      'two',
      ['banana', 'orange'],
      ['banana', 'laranja'],
      ['Bananas are tasty.', 'An orange is sweet.'],
      {
        significados: ['banana', 'cítrico'],
        notas: ['segunda nota', 'doce'],
        progresso: [
          {
            revisadoEm: dataISO(somarDias(new Date(), -1)),
            revisarEm: dataISO(new Date()),
            nivel: 'fraca',
          },
          {
            revisadoEm: dataISO(new Date()),
            revisarEm: dataISO(somarDias(new Date(), 5)),
            nivel: 'forte',
          },
        ],
      }
    );
    const outroIdioma = {
      ...criarPacote({
        tipo: 'palavras',
        titulo: 'fr',
        idioma: 'fr-FR',
        id: 'fr',
        itens: ['pomme'],
      }),
      nomeArquivo: 'fr.pdf',
    };
    mocks.lerArquivo
      .mockResolvedValueOnce([primeira])
      .mockResolvedValueOnce([segunda])
      .mockResolvedValueOnce([outroIdioma]);

    tela = new ReviewScreen();
    montarTela(tela, raiz);
    await tela.abrir([{ name: 'one.pdf' }, { name: 'two.pdf' }, { name: 'fr.pdf' }]);

    const estudar = raiz.querySelector('[data-combinar="palavras"][data-idioma="en-US"]');
    expect(estudar.textContent).toContain('Estudar todas');
    estudar.click();
    expect(navegar).toHaveBeenLastCalledWith(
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
        conhecidas: expect.any(Map),
      })
    );

    settings.set('idiomaInterface', 'it-IT');
    const exportar = raiz.querySelector('[data-combinar-pdf="palavras"][data-idioma="en-US"]');
    exportar.click();
    await vi.waitFor(() => expect(mocks.exportarPdfComBotao).toHaveBeenCalledOnce());
    expect(mocks.confirmar).toHaveBeenCalledWith(
      expect.objectContaining({ titulo: 'Exportar PDF combinado', confirmar: 'Gerar PDF' })
    );
    expect(mocks.exportarPdfComBotao.mock.calls[0][1]).toMatchObject({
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
    const erro = vi.spyOn(console, 'error').mockImplementation(() => {});
    const material = {
      ...criarPacote({
        tipo: 'texto',
        titulo: 'Notas',
        idioma: 'en-US',
        texto: 'A readable text.',
        id: 'notes',
      }),
      nomeArquivo: 'notes.pdf',
    };
    mocks.lerArquivo
      .mockResolvedValueOnce([material])
      .mockRejectedValueOnce(new Error('Arquivo inválido.'))
      .mockRejectedValueOnce({});

    tela = new ReviewScreen();
    montarTela(tela, raiz);
    await tela.abrir([
      { name: 'notes.mp3', type: 'audio/mpeg' },
      { name: 'notes.pdf', type: 'application/pdf' },
      { name: 'broken.txt', type: 'text/plain' },
      { name: 'unknown.txt', type: 'text/plain' },
    ]);

    expect(mocks.lerArquivo).toHaveBeenCalledTimes(3);
    expect(toast.info).toHaveBeenCalledWith(
      'O MP3 foi ignorado: o PDF do kit já guarda o conteúdo e a revisão.'
    );
    expect(toast.sucesso).toHaveBeenCalledWith('Arquivo aberto.');
    expect(toast.erro).toHaveBeenCalledWith('Arquivo inválido.');
    expect(toast.erro).toHaveBeenCalledWith('Falha ao ler unknown.txt.');
    expect(erro).toHaveBeenCalledTimes(2);
    expect(raiz.querySelector('.material__titulo').textContent).toBe('Notas');

    raiz.querySelector('#btnLimparLista').click();
    expect(raiz.textContent).toContain('Nenhum arquivo aberto');
  });

  test('não exporta uma lista combinada se a pessoa cancelar a confirmação', async () => {
    const material = {
      ...criarPacote({
        tipo: 'frases',
        titulo: 'A',
        idioma: 'en-US',
        id: 'a',
        itens: ['Good morning.'],
      }),
      nomeArquivo: 'a.pdf',
    };
    const outro = {
      ...criarPacote({
        tipo: 'frases',
        titulo: 'B',
        idioma: 'en-US',
        id: 'b',
        itens: ['Good evening.'],
      }),
      nomeArquivo: 'b.pdf',
    };
    mocks.lerArquivo.mockResolvedValueOnce([material]).mockResolvedValueOnce([outro]);
    mocks.confirmar.mockResolvedValue(false);

    tela = new ReviewScreen();
    montarTela(tela, raiz);
    await tela.abrir([{ name: 'a.pdf' }, { name: 'b.pdf' }]);
    raiz.querySelector('[data-combinar-pdf="frases"]').click();

    await vi.waitFor(() => expect(mocks.confirmar).toHaveBeenCalledOnce());
    expect(mocks.exportarPdfComBotao).not.toHaveBeenCalled();
  });

  test('ignora vários arquivos de áudio sem tentar importar arquivos', async () => {
    tela = new ReviewScreen();
    montarTela(tela, raiz);
    await tela.abrir([
      { name: 'one.mp3', type: 'audio/mpeg' },
      { name: 'two.wav', type: 'audio/wav' },
    ]);

    expect(toast.info).toHaveBeenCalledWith(
      '2 arquivos de áudio ignorados: os PDFs do kit já guardam o conteúdo e a revisão.'
    );
    expect(mocks.lerArquivo).not.toHaveBeenCalled();
    expect(raiz.textContent).toContain('Nenhum arquivo aberto');
  });

  test('abre listas de frases, ignora controles obsoletos e permite remover materiais', async () => {
    const material = {
      ...criarPacote({
        tipo: 'frases',
        titulo: 'Frases',
        idioma: 'en-US',
        id: 'frases',
        itens: ['Good morning.'],
      }),
      nomeArquivo: 'frases.pdf',
    };
    mocks.lerArquivo.mockResolvedValue([material]);
    tela = new ReviewScreen();
    montarTela(tela, raiz);
    await tela.abrir([{ name: 'frases.pdf' }]);

    raiz.querySelector('#areaMateriais').click();
    const obsoleto = document.createElement('button');
    obsoleto.dataset.acao = 'estudar';
    obsoleto.dataset.i = '99';
    raiz.querySelector('#areaMateriais').append(obsoleto);
    obsoleto.click();
    expect(navegar).not.toHaveBeenCalled();

    raiz.querySelector('[data-acao="estudar"]').click();
    expect(navegar).toHaveBeenCalledWith(
      'frases',
      expect.objectContaining({ itens: ['Good morning.'], material: expect.any(Object) })
    );

    raiz.querySelector('[data-acao="remover"]').click();
    expect(raiz.textContent).toContain('Nenhum arquivo aberto');
  });

  test('avisa quando um texto importado não tem palavras nem frases e combina frases sem contexto', async () => {
    const aviso = vi.spyOn(toast, 'aviso').mockImplementation(() => {});
    const textoVazio = {
      ...criarPacote({
        tipo: 'texto',
        titulo: 'Sinais',
        idioma: 'en-US',
        texto: '... !!!',
      }),
      nomeArquivo: 'sinais.pdf',
    };
    const primeira = {
      ...criarPacote({
        tipo: 'frases',
        titulo: 'A',
        idioma: 'en-US',
        id: 'a',
        itens: ['Good morning.'],
      }),
      nomeArquivo: 'a.pdf',
    };
    const segunda = {
      ...criarPacote({
        tipo: 'frases',
        titulo: 'B',
        idioma: 'en-US',
        id: 'b',
        itens: ['Good evening.'],
      }),
      nomeArquivo: 'b.pdf',
    };
    mocks.lerArquivo
      .mockResolvedValueOnce([textoVazio])
      .mockResolvedValueOnce([primeira])
      .mockResolvedValueOnce([segunda]);

    tela = new ReviewScreen();
    montarTela(tela, raiz);
    await tela.abrir([{ name: 'sinais.pdf' }]);
    raiz.querySelector('[data-acao="palavras"]').click();
    raiz.querySelector('[data-acao="frases"]').click();
    expect(aviso).toHaveBeenCalledTimes(2);

    await tela.abrir([{ name: 'a.pdf' }, { name: 'b.pdf' }]);
    raiz.querySelector('[data-combinar="frases"]').click();
    expect(navegar).toHaveBeenLastCalledWith(
      'frases',
      expect.objectContaining({
        itens: ['Good morning.', 'Good evening.'],
        contextos: undefined,
      })
    );
  });

  test('atualiza um material já aberto com a versão mais recente do mesmo ID', async () => {
    const pacote = (titulo) => ({
      ...criarPacote({
        tipo: 'palavras',
        titulo,
        idioma: 'en-US',
        id: 'same-id',
        itens: ['apple'],
      }),
      nomeArquivo: `${titulo}.pdf`,
    });
    mocks.lerArquivo
      .mockResolvedValueOnce([pacote('Original')])
      .mockResolvedValueOnce([pacote('Atualizado')]);

    tela = new ReviewScreen();
    montarTela(tela, raiz);
    await tela.abrir([{ name: 'original.pdf' }]);
    await tela.abrir([{ name: 'atualizado.pdf' }]);

    expect(raiz.querySelectorAll('.material')).toHaveLength(1);
    expect(raiz.querySelector('.material__titulo').textContent).toBe('Atualizado');
  });

  test('combina palavras sem contexto e encaminha uma lista individual para estudar', async () => {
    const pacote = (id, itens) => ({
      ...criarPacote({
        tipo: 'palavras',
        titulo: id,
        idioma: 'en-US',
        id,
        itens,
      }),
      nomeArquivo: `${id}.pdf`,
    });
    const primeiro = pacote('one', ['apple']);
    const segundo = pacote('two', ['pear']);
    mocks.lerArquivo.mockResolvedValueOnce([primeiro]).mockResolvedValueOnce([segundo]);

    tela = new ReviewScreen();
    montarTela(tela, raiz);
    await tela.abrir([{ name: 'one.pdf' }]);
    raiz.querySelector('[data-acao="estudar"]').click();
    expect(navegar).toHaveBeenLastCalledWith(
      'palavras',
      expect.objectContaining({ itens: ['apple'], material: expect.any(Object) })
    );

    await tela.abrir([{ name: 'two.pdf' }]);
    raiz.querySelector('[data-combinar="palavras"]').click();
    expect(navegar).toHaveBeenLastCalledWith(
      'palavras',
      expect.objectContaining({ itens: ['apple', 'pear'], contextos: ['', ''] })
    );
  });
});

describe('Revisar arquivo: formas de abrir', () => {
  function materialDeFrases(id, progresso) {
    return {
      ...criarPacote({
        id,
        tipo: 'frases',
        titulo: `Lista ${id}`,
        idioma: 'en-US',
        itens: ['Late sentence.', 'Future sentence.'],
        progresso,
        revisao: null,
      }),
      nomeArquivo: `${id}.pdf`,
    };
  }

  test('abre pelo seletor, pelo teclado e arrastando arquivos para a área', async () => {
    mocks.lerArquivo.mockImplementation(async (arquivo) => [materialDeFrases(arquivo.name)]);
    tela = new ReviewScreen();
    montarTela(tela, raiz);
    const area = raiz.querySelector('#areaArquivos');
    const entrada = raiz.querySelector('#entradaArquivos');
    const escolher = vi.spyOn(entrada, 'click').mockImplementation(() => {});

    area.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', cancelable: true }));
    area.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', cancelable: true }));
    area.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }));
    expect(escolher).toHaveBeenCalledTimes(2);

    Object.defineProperty(entrada, 'files', {
      configurable: true,
      value: [{ name: 'a' }, { name: 'b' }],
    });
    entrada.dispatchEvent(new Event('change'));
    await vi.waitFor(() => expect(toast.sucesso).toHaveBeenCalledWith('2 arquivos abertos.'));

    area.dispatchEvent(new Event('dragover', { cancelable: true }));
    expect(area.classList).toContain('area-arquivos--ativa');
    area.dispatchEvent(new Event('dragleave'));
    expect(area.classList).not.toContain('area-arquivos--ativa');

    const soltar = new Event('drop', { cancelable: true });
    soltar.dataTransfer = { files: [{ name: 'c' }] };
    area.dispatchEvent(soltar);
    await vi.waitFor(() => expect(toast.sucesso).toHaveBeenLastCalledWith('Arquivo aberto.'));
    expect(raiz.querySelectorAll('.material__titulo')).toHaveLength(3);

    // Sem arquivos no evento (ou no seletor), nada é lido.
    area.dispatchEvent(new Event('drop', { cancelable: true }));
    Object.defineProperty(entrada, 'files', { configurable: true, value: null });
    entrada.dispatchEvent(new Event('change'));
    await Promise.resolve();
    expect(mocks.lerArquivo).toHaveBeenCalledTimes(3);
  });

  test('o atalho de itens vencidos estuda só o que já devia ter sido revisado', async () => {
    const material = materialDeFrases('vencidas', [
      { revisadoEm: '', revisarEm: dataISO(somarDias(new Date(), -3)), nivel: '' },
      { revisadoEm: '', revisarEm: dataISO(somarDias(new Date(), 5)), nivel: '' },
    ]);
    mocks.lerArquivo.mockResolvedValue([material]);
    tela = new ReviewScreen();
    montarTela(tela, raiz);
    await tela.abrir([{ name: 'vencidas.pdf' }]);

    expect(raiz.textContent).toMatch(/Nível:\s*—/);
    raiz.querySelector('[data-acao="vencidas"]').click();

    expect(navegar).toHaveBeenLastCalledWith(
      'frases',
      expect.objectContaining({ itens: ['Late sentence.'] })
    );
  });

  test('listas de arquivos antigos sem idioma: combina, mostra o código e exporta TSV', async () => {
    // O leitor de formato antigo deixa o idioma vazio quando não o reconhece.
    const antiga = (titulo, itens, extra = {}) => ({
      id: titulo,
      tipo: 'palavras',
      titulo,
      idioma: undefined,
      itens,
      origem: 'legado',
      nomeArquivo: `${titulo}.pdf`,
      ...extra,
    });
    mocks.lerArquivo.mockResolvedValue([
      antiga('a', ['one'], { progresso: [{ revisadoEm: '2026-12-01', nivel: 'forte' }] }),
      antiga('b', ['two']),
    ]);
    tela = new ReviewScreen();
    montarTela(tela, raiz);
    await tela.abrir([{ name: 'antigas.pdf' }]);

    expect(raiz.querySelector('[data-combinar]')).not.toBeNull();
    expect(raiz.textContent).toMatch(/Revisar:\s*—/);
    raiz.querySelector('[data-acao="tsv"]').click();
    expect(mocks.baixarArquivo).toHaveBeenCalledOnce();
  });
});
