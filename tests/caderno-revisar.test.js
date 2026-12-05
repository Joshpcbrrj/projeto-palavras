/**
 * Tela "Revisar arquivo": o Caderno aberto pelo JSON, pelo PDF ou pelo EPUB aparece numa
 * lista própria, separada dos materiais avulsos.
 */
import * as fflate from 'fflate';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

vi.mock('../js/epub/libs.js', async (importOriginal) => ({
  ...(await importOriginal()),
  obterFflate: async () => fflate,
}));

const { ReviewScreen, _limparMateriaisAbertos } = await import('../js/screens/ReviewScreen.js');
const { TIPOS } = await import('../js/config.js');
const { MENSAGENS_CADERNO, criarNovoCaderno, incrementarSessao } =
  await import('../js/study/caderno.js');
const { gerarEpubCaderno } = await import('../js/epub/caderno.js');
const { criarPacote } = await import('../js/pdf/format.js');
const { toast } = await import('../js/ui/toast.js');
const { IDIOMAS_INTERFACE } = await import('../js/config.js');
const { aplicarIdiomaInterface, traduzir } = await import('../js/services/i18n.js');
const { PALAVRA_ANTIGA } = await import('./helpers/licao.js');
const { STATUS_CADERNO } = await import('../js/study/caderno-estudo.js');

let raiz;

const caderno = incrementarSessao(
  criarNovoCaderno(
    { titulo: 'Inglês básico', idioma: 'en-US' },
    { conteudo: { tipo: TIPOS.PALAVRAS, idioma: 'en-US', itens: ['ticket', 'train'] } },
    { hoje: new Date(2026, 11, 3) }
  ),
  { conteudo: { tipo: TIPOS.FRASES, idioma: 'en-US', itens: ['Good morning.'] } },
  { hoje: new Date(2026, 11, 4) }
);
const arquivoJson = (dados, nome = 'caderno.json') =>
  new File([JSON.stringify(dados)], nome, { type: 'application/json' });

function escolher(seletor, arquivos) {
  const entrada = raiz.querySelector(seletor);
  Object.defineProperty(entrada, 'files', { configurable: true, value: arquivos });
  entrada.dispatchEvent(new Event('change'));
}

const esperarLista = () =>
  vi.waitFor(() => {
    if (raiz.querySelector('#statusArquivos').textContent) throw new Error('lendo');
  });

beforeEach(() => {
  _limparMateriaisAbertos();
  vi.spyOn(toast, 'info').mockImplementation(() => {});
  vi.spyOn(toast, 'sucesso').mockImplementation(() => {});
  vi.spyOn(toast, 'erro').mockImplementation(() => {});
  raiz = document.createElement('div');
  document.body.append(raiz);
  new ReviewScreen().montar(raiz);
});

afterEach(() => {
  raiz.remove();
  vi.restoreAllMocks();
});

describe('Cadernos abertos', () => {
  test('o JSON do Caderno aparece na lista de cadernos, não na de materiais', async () => {
    const material = criarPacote({ tipo: TIPOS.FRASES, idioma: 'en-US', itens: ['Hi.'] });
    escolher('#entradaArquivos', [arquivoJson(caderno), arquivoJson(material, 'm.json')]);
    await vi.waitFor(() => expect(toast.sucesso).toHaveBeenCalled());
    const texto = raiz.querySelector('#areaMateriais').textContent;
    expect(texto).toContain('Cadernos abertos (1)');
    expect(texto).toContain('Inglês básico');
    expect(texto).toContain('2 lições');
    expect(texto).toContain('Versão 2');
    expect(texto).toContain('Arquivos abertos (1)');
    expect(raiz.querySelectorAll('.material--caderno')).toHaveLength(1);
  });

  test('abrir o mesmo Caderno de novo substitui o anterior', async () => {
    escolher('#entradaArquivos', [arquivoJson(caderno)]);
    await vi.waitFor(() => expect(toast.sucesso).toHaveBeenCalledTimes(1));
    escolher('#entradaArquivos', [arquivoJson(caderno, 'outro.json')]);
    await vi.waitFor(() => expect(toast.sucesso).toHaveBeenCalledTimes(2));
    expect(raiz.querySelectorAll('.material--caderno')).toHaveLength(1);
    expect(raiz.querySelector('#areaMateriais').textContent).toContain('outro.json');
  });

  test('a área de EPUB reconhece o EPUB do Caderno', async () => {
    const { bytes } = gerarEpubCaderno(caderno, { zipSync: fflate.zipSync });
    escolher('#entradaEpub', [new File([bytes], 'c.epub', { type: 'application/epub+zip' })]);
    await vi.waitFor(() => expect(toast.sucesso).toHaveBeenCalled());
    expect(raiz.querySelector('#areaMateriais').textContent).toContain('Cadernos abertos (1)');
  });

  test('Caderno de outra versão é recusado com mensagem', async () => {
    escolher('#entradaArquivos', [arquivoJson({ ...caderno, versao: 2 })]);
    await vi.waitFor(() => expect(toast.erro).toHaveBeenCalledWith(MENSAGENS_CADERNO.versao));
    await esperarLista();
    expect(raiz.querySelector('.material--caderno')).toBeNull();
  });

  test('a lista mostra "lições" nos oito idiomas, sem a palavra antiga', async () => {
    const umaLicao = criarNovoCaderno(
      { titulo: 'Outro', idioma: 'en-US' },
      { conteudo: { tipo: TIPOS.FRASES, idioma: 'en-US', itens: ['Hi.'] } }
    );
    escolher('#entradaArquivos', [arquivoJson(caderno), arquivoJson(umaLicao, 'outro.json')]);
    await vi.waitFor(() => expect(raiz.querySelectorAll('.material--caderno')).toHaveLength(2));
    try {
      for (const idioma of Object.keys(IDIOMAS_INTERFACE)) {
        aplicarIdiomaInterface(idioma);
        const texto = raiz.querySelector('#areaMateriais').textContent;
        expect(texto, idioma).toContain(traduzir('2 lições', idioma));
        expect(texto, idioma).toContain(traduzir('1 lição', idioma));
        expect(texto, idioma).not.toMatch(PALAVRA_ANTIGA[idioma]);
      }
      expect(traduzir('2 lições', 'en-US')).toBe('2 lessons');
      expect(traduzir('1 lição', 'it-IT')).toBe('1 lezione');
    } finally {
      aplicarIdiomaInterface('pt-BR');
    }
  });

  describe('painel ao abrir o Caderno, com a data de hoje', () => {
    // Estudo em 3 e 4 de dezembro; lições com revisão em 4 e 5 de dezembro.
    const abrirEm = async (hoje) => {
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(hoje);
      escolher('#entradaArquivos', [arquivoJson(caderno)]);
      await vi.waitFor(() => expect(raiz.querySelector('[data-painel-caderno]')).not.toBeNull());
      return raiz.querySelector('[data-painel-caderno]').textContent.replace(/\s+/g, ' ');
    };
    afterEach(() => vi.useRealTimers());

    test('sem revisões para hoje', async () => {
      const texto = await abrirEm(new Date(2026, 11, 3, 10));
      expect(texto).toContain('Hoje não tem nada para revisar');
      expect(texto).toContain('Sequência atual: 1 dia');
      expect(texto).toContain('Recorde: 2 dias');
      expect(texto).toContain(STATUS_CADERNO.estudouSemPendentes);
    });

    test('com uma revisão para hoje e a sequência ao vivo', async () => {
      const texto = await abrirEm(new Date(2026, 11, 5, 10));
      expect(texto).toContain('Hoje você precisa revisar 2 lições, 1 delas atrasada');
      expect(texto).toContain('Sequência atual: 2 dias');
      expect(texto).toContain(STATUS_CADERNO.semEstudoComAtrasadas);
    });

    test('com atrasadas e a sequência zerada', async () => {
      const texto = await abrirEm(new Date(2026, 11, 9, 10));
      expect(texto).toContain('Hoje você precisa revisar 2 lições, 2 delas atrasadas');
      expect(texto).toContain('Sequência atual: 0 dias');
      expect(texto).toContain('Recorde: 2 dias');
    });

    test('o painel é traduzido nos oito idiomas', async () => {
      await abrirEm(new Date(2026, 11, 5, 10));
      try {
        for (const idioma of Object.keys(IDIOMAS_INTERFACE)) {
          aplicarIdiomaInterface(idioma);
          const texto = raiz.querySelector('[data-painel-caderno]').textContent;
          for (const original of [
            'Hoje você precisa revisar 2 lições, 1 delas atrasada',
            'Sequência atual: 2 dias',
            'Recorde: 2 dias',
            STATUS_CADERNO.semEstudoComAtrasadas,
          ]) {
            expect(texto, idioma).toContain(traduzir(original, idioma));
          }
        }
      } finally {
        aplicarIdiomaInterface('pt-BR');
      }
    });
  });

  test('limpar cadernos esvazia só a lista de cadernos', async () => {
    escolher('#entradaArquivos', [arquivoJson(caderno)]);
    await vi.waitFor(() => expect(raiz.querySelector('#btnLimparCadernos')).not.toBeNull());
    raiz.querySelector('#btnLimparCadernos').click();
    expect(raiz.querySelector('.material--caderno')).toBeNull();
    expect(raiz.querySelector('#areaMateriais').textContent).toContain('Nenhum arquivo aberto');
  });
});
