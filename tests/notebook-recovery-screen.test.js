/**
 * "Refazer o JSON a partir das lições" na tela Revisar (Prompt 11): botão no Caderno com a
 * cópia quebrada e no leve sozinho, confirmação com o resumo e a lista das perdas, registro
 * da quebra só para a cópia quebrada, recusa com a mensagem e textos nos oito idiomas.
 */
import { montarTela } from './helpers/screens.js';
import * as fflate from 'fflate';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

vi.mock('../js/epub/libs.js', async (importOriginal) => ({
  ...(await importOriginal()),
  obterFflate: async () => fflate,
}));

const { ReviewScreen, _limparMateriaisAbertos } = await import('../js/screens/ReviewScreen.js');
const { IDIOMAS_INTERFACE } = await import('../js/config.js');
const { AVISOS_COPIA_QUEBRADA, MENSAGENS_CADERNO } = await import('../js/study/notebook.js');
const { montarArquivosEpubCaderno, gerarEpubCaderno, ARQUIVO_COPIA_CADERNO } =
  await import('../js/epub/notebook.js');
const { MENSAGENS_RECUPERACAO, PERDAS, PERDAS_SEMPRE } =
  await import('../js/study/notebook-recovery.js');
const { TEXTOS_RECUPERACAO, formatarTexto } = await import('../js/services/notebook-recovery.js');
const { toast } = await import('../js/ui/toast.js');
const { traduzir } = await import('../js/services/i18n.js');
const { escolher: escolherDialogo } = await import('../js/ui/dialog.js');
const { copiaCompletaEpub } = await import('./helpers/notebook-copy.js');
const { cadernoCompleto } = await import('./helpers/notebook-recovery.js');

const caderno = cadernoCompleto();

describe('tela Revisar: refazer o JSON a partir das lições', () => {
  let raiz;

  async function epubQuebrado(nome = 'convertido.epub') {
    const copia = await copiaCompletaEpub(caderno);
    const { arquivos } = montarArquivosEpubCaderno(caderno, { copia });
    delete arquivos[ARQUIVO_COPIA_CADERNO];
    const bytes = fflate.zipSync(
      Object.fromEntries(
        Object.entries(arquivos).map(([c, v]) => [c, typeof v === 'string' ? fflate.strToU8(v) : v])
      )
    );
    return new File([bytes], nome, { type: 'application/epub+zip' });
  }
  const epubLeve = () =>
    new File([gerarEpubCaderno(caderno, { zipSync: fflate.zipSync }).bytes], 'leve.epub', {
      type: 'application/epub+zip',
    });

  function escolher(seletor, arquivos) {
    const entrada = raiz.querySelector(seletor);
    Object.defineProperty(entrada, 'files', { configurable: true, value: arquivos });
    entrada.dispatchEvent(new Event('change'));
  }
  const abertos = (n = 1) => vi.waitFor(() => expect(toast.sucesso).toHaveBeenCalledTimes(n));
  const dialogo = () => vi.waitFor(() => expect(document.querySelector('dialog')).not.toBeNull());
  const responder = (valor) => {
    const d = document.querySelector('dialog');
    d.returnValue = valor;
    d.dispatchEvent(new Event('close'));
  };

  beforeEach(() => {
    _limparMateriaisAbertos();
    for (const tipo of ['info', 'sucesso', 'erro', 'aviso']) {
      vi.spyOn(toast, tipo).mockImplementation(() => {});
    }
    vi.spyOn(console, 'error').mockImplementation(() => {});
    raiz = document.createElement('div');
    document.body.append(raiz);
    montarTela(new ReviewScreen(), raiz);
  });

  afterEach(() => {
    raiz.remove();
    document.querySelectorAll('dialog').forEach((d) => d.remove());
    vi.restoreAllMocks();
  });

  test('cópia quebrada: mostra o resumo e as perdas, e o JSON refeito registra a quebra', async () => {
    escolher('#entradaEpub', [await epubQuebrado()]);
    await abertos();
    const botao = raiz.querySelector('[data-caderno-quebrado] [data-recuperar-caderno]');
    expect(botao.textContent.trim()).toBe(TEXTOS_RECUPERACAO.botao);
    botao.click();
    await dialogo();
    const caixa = document.querySelector('dialog');
    expect(caixa.querySelector('.dialogo__titulo').textContent).toBe(TEXTOS_RECUPERACAO.titulo);
    expect(caixa.querySelector('.dialogo__mensagem').textContent).toBe(
      formatarTexto(
        TEXTOS_RECUPERACAO.resumo,
        { licoes: 5, total: 5, itens: 10, dias: caderno.diasEstudo.length },
        'pt-BR'
      )
    );
    const perdas = [...caixa.querySelectorAll('[data-perdas-recuperacao] li')].map((li) =>
      li.textContent.trim()
    );
    expect(perdas).toEqual([...PERDAS_SEMPRE, PERDAS.paragrafosMarcados.replace('{n}', '3')]);
    expect(caixa.querySelector('[data-perdas-recuperacao]').textContent).toContain(
      TEXTOS_RECUPERACAO.perdas
    );

    responder('sim');
    await vi.waitFor(() => expect(toast.sucesso).toHaveBeenCalledWith(TEXTOS_RECUPERACAO.sucesso));
    expect(raiz.querySelector('[data-caderno-quebrado]')).toBeNull();
    expect(raiz.querySelector('[data-selo-recuperado]').textContent.trim()).toBe(
      TEXTOS_RECUPERACAO.selo
    );
    // O Caderno refeito leva a quebra: o aviso reforçado aparece antes do download.
    expect(raiz.querySelectorAll('[data-aviso-copia-quebrada]').length).toBeGreaterThan(0);
    expect(raiz.textContent).toContain(`Versão ${caderno.versaoConteudo + 1}`);
    expect(raiz.textContent).toContain('convertido.json');
  });

  test('Caderno leve sozinho: também oferece a recuperação, sem registro de quebra', async () => {
    escolher('#entradaEpub', [epubLeve()]);
    await abertos();
    raiz.querySelector('[data-caderno-leve] [data-recuperar-caderno]').click();
    await dialogo();
    responder('sim');
    await vi.waitFor(() => expect(toast.sucesso).toHaveBeenCalledWith(TEXTOS_RECUPERACAO.sucesso));
    expect(raiz.querySelector('[data-caderno-leve]')).toBeNull();
    expect(raiz.querySelector('[data-selo-recuperado]')).not.toBeNull();
    expect(raiz.querySelector('[data-aviso-copia-quebrada]')).toBeNull();
  });

  test('cancelar não abre nada', async () => {
    escolher('#entradaEpub', [epubLeve()]);
    await abertos();
    raiz.querySelector('[data-recuperar-caderno]').click();
    await dialogo();
    responder('nao');
    await vi.waitFor(() => expect(document.querySelector('dialog')).toBeNull());
    expect(raiz.querySelector('[data-caderno-leve]')).not.toBeNull();
    expect(raiz.querySelector('[data-selo-recuperado]')).toBeNull();
  });

  test('arquivo que não dá para ler: mostra o motivo e continua aguardando o JSON', async () => {
    escolher('#entradaEpub', [epubLeve()]);
    await abertos();
    // O arquivo guardado foi trocado por outro, que não é um Caderno legível.
    const botao = raiz.querySelector('[data-recuperar-caderno]');
    const tela = raiz;
    const original = File.prototype.arrayBuffer;
    File.prototype.arrayBuffer = async () => new TextEncoder().encode('lixo').buffer;
    try {
      botao.click();
      await vi.waitFor(() =>
        expect(toast.erro).toHaveBeenCalledWith(MENSAGENS_RECUPERACAO.naoReconhecido)
      );
    } finally {
      File.prototype.arrayBuffer = original;
    }
    expect(document.querySelector('dialog')).toBeNull();
    expect(tela.querySelector('[data-caderno-leve]')).not.toBeNull();
    expect(botao.disabled).toBe(false);
  });

  test('o aviso da cópia quebrada continua com AVISOS_COPIA_QUEBRADA downloads', async () => {
    escolher('#entradaEpub', [await epubQuebrado()]);
    await abertos();
    raiz.querySelector('[data-recuperar-caderno]').click();
    await dialogo();
    responder('sim');
    await vi.waitFor(() => expect(raiz.querySelector('[data-selo-recuperado]')).not.toBeNull());
    expect(AVISOS_COPIA_QUEBRADA).toBe(3);
    expect(raiz.textContent).toContain(MENSAGENS_CADERNO.avisoCopiaQuebrada);
  });
});

test('o diálogo mostra o conteúdo extra abaixo da mensagem', async () => {
  const resposta = escolherDialogo({
    titulo: 'T',
    mensagem: 'M',
    detalhes: 'Detalhe',
    botoes: [{ valor: 'ok', rotulo: 'OK' }],
  });
  const d = document.querySelector('dialog');
  expect(d.querySelector('.dialogo__detalhes').textContent).toBe('Detalhe');
  d.returnValue = 'ok';
  d.dispatchEvent(new Event('close'));
  expect(await resposta).toBe('ok');
});

test('os textos da recuperação estão nos oito idiomas, com os mesmos marcadores', () => {
  const textos = [
    ...Object.values(MENSAGENS_RECUPERACAO),
    ...PERDAS_SEMPRE,
    ...Object.values(PERDAS),
    ...Object.values(TEXTOS_RECUPERACAO),
  ];
  const marcadores = (t) => (t.match(/\{\w+\}/g) || []).sort();
  for (const idioma of Object.keys(IDIOMAS_INTERFACE).filter((i) => i !== 'pt-BR')) {
    for (const texto of textos) {
      const traduzido = traduzir(texto, idioma);
      expect(traduzido, `${idioma}: ${texto}`).not.toBe(texto);
      expect(marcadores(traduzido), `${idioma}: ${texto}`).toEqual(marcadores(texto));
    }
  }
});

test('clicar fora do diálogo fecha sem escolher', async () => {
  const resposta = escolherDialogo({ titulo: 'T', botoes: [{ valor: 'ok', rotulo: 'OK' }] });
  const d = document.querySelector('dialog');
  if (typeof d.close !== 'function') {
    d.close = (valor) => {
      d.returnValue = valor;
      d.dispatchEvent(new Event('close'));
    };
  }
  d.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  expect(await resposta).toBeNull();
});
