/**
 * Cópia do JSON quebrada (Prompt 11, P10b): registro `copiaQuebradaEm` no Caderno, aviso
 * reforçado antes do download e dentro do novo Caderno, regra de quando o aviso some e a
 * tela Revisar com o arquivo quebrado, com e sem o JSON. Sem Caderno, nenhum aviso aparece.
 */
import { montarTela } from './helpers/telas.js';
import * as fflate from 'fflate';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

vi.mock('../js/epub/libs.js', async (importOriginal) => ({
  ...(await importOriginal()),
  obterFflate: async () => fflate,
}));

const baixados = vi.hoisted(() => []);
vi.mock('../js/core/dom.js', async (importOriginal) => ({
  ...(await importOriginal()),
  baixarArquivo: (blob, nome) => baixados.push({ blob, nome }),
}));

const { ReviewScreen, _limparMateriaisAbertos } = await import('../js/screens/ReviewScreen.js');
const { SELO_COPIA_QUEBRADA } = await import('../js/ui/cadernosAbertos.js');
const { TIPOS, IDIOMAS_INTERFACE } = await import('../js/config.js');
const {
  AVISOS_COPIA_QUEBRADA,
  MENSAGENS_CADERNO,
  avisoCopiaQuebradaPendente,
  consumirAvisoCopiaQuebrada,
  criarNovoCaderno,
  encerrarAvisoCopiaQuebrada,
  registrarCopiaQuebrada,
  validarCaderno,
} = await import('../js/study/caderno.js');
const { registrarCadernoAberto, estadoCadernosVazio } =
  await import('../js/study/cadernos-abertos.js');
const { TEXTOS_ARQUIVOS_CADERNO, montarPainel } = await import('../js/study/caderno-conteudo.js');
const { montarArquivosEpubCaderno, gerarEpubCaderno, ARQUIVO_COPIA_CADERNO } =
  await import('../js/epub/caderno.js');
const { cadernoParaDownload } = await import('../js/services/caderno-arquivos.js');
const { htmlDownloadCaderno } = await import('../js/ui/cadernoDownload.js');
const { criarPacote } = await import('../js/pdf/format.js');
const { toast } = await import('../js/ui/toast.js');
const { traduzir } = await import('../js/services/i18n.js');
const { copiaCompletaEpub } = await import('./helpers/caderno-copia.js');

const HOJE = new Date(2026, 11, 5, 10, 0);
const caderno = criarNovoCaderno(
  { titulo: 'Inglês', idioma: 'en-US' },
  { conteudo: { tipo: TIPOS.PALAVRAS, idioma: 'en-US', itens: ['ticket', 'train'] } },
  { hoje: new Date(2026, 11, 3) }
);
const AVISO = MENSAGENS_CADERNO.avisoCopiaQuebrada;

describe('registro da cópia quebrada no Caderno', () => {
  test('grava a data e liga o aviso, sem mudar a versão do conteúdo', () => {
    const quebrado = registrarCopiaQuebrada(caderno, { hoje: HOJE });
    expect(quebrado.copiaQuebradaEm).toBe('2026-12-05');
    expect(quebrado.avisosCopiaQuebrada).toBe(AVISOS_COPIA_QUEBRADA);
    expect(quebrado.versaoConteudo).toBe(caderno.versaoConteudo);
    expect(quebrado.dataAtualizacao).toBe(caderno.dataAtualizacao);
    expect(caderno.copiaQuebradaEm).toBeUndefined();
    expect(validarCaderno(quebrado)).toEqual(quebrado);
  });

  test('o aviso aparece em três downloads e some no quarto; o registro fica', () => {
    let atual = registrarCopiaQuebrada(caderno, { hoje: HOJE });
    const comAviso = [];
    for (let i = 0; i < 5; i++) {
      const pendente = avisoCopiaQuebradaPendente(atual);
      atual = consumirAvisoCopiaQuebrada(atual);
      // O arquivo baixado traz o aviso enquanto tiver o campo.
      comAviso.push([pendente, atual.avisosCopiaQuebrada !== undefined]);
    }
    expect(comAviso).toEqual([
      [true, true],
      [true, true],
      [true, true],
      [false, false],
      [false, false],
    ]);
    expect(atual.copiaQuebradaEm).toBe('2026-12-05');
    expect(consumirAvisoCopiaQuebrada(caderno)).toBe(caderno);
  });

  test('reabrir um Caderno íntegro encerra o aviso e mantém o registro', () => {
    const encerrado = encerrarAvisoCopiaQuebrada(registrarCopiaQuebrada(caderno, { hoje: HOJE }));
    expect(encerrado.avisosCopiaQuebrada).toBeUndefined();
    expect(encerrado.copiaQuebradaEm).toBe('2026-12-05');
    expect(encerrarAvisoCopiaQuebrada(caderno)).toBe(caderno);
  });

  test('a validação recusa campos da cópia quebrada inválidos', () => {
    expect(() => validarCaderno({ ...caderno, copiaQuebradaEm: '05/12/2026' })).toThrow(
      MENSAGENS_CADERNO.data
    );
    expect(() => validarCaderno({ ...caderno, avisosCopiaQuebrada: 2 })).toThrow(
      MENSAGENS_CADERNO.corrompido
    );
    for (const avisos of [-1, 4, 1.5, '2']) {
      expect(() =>
        validarCaderno({ ...caderno, copiaQuebradaEm: '2026-12-05', avisosCopiaQuebrada: avisos })
      ).toThrow(MENSAGENS_CADERNO.corrompido);
    }
    // Sem os campos, o Caderno continua igual (campos opcionais da v1).
    expect(validarCaderno(caderno)).not.toHaveProperty('copiaQuebradaEm');
  });
});

describe('Cadernos abertos com a cópia quebrada', () => {
  const quebrado = {
    formato: 'caderno',
    id: caderno.id,
    caderno: null,
    nomeArquivo: 'convertido.epub',
    arquivo: 'quebrado',
    identificacao: { id: caderno.id, versaoConteudo: 1, data: '2026-12-04' },
    motivo: 'copiaAusente',
  };
  const json = {
    formato: 'caderno',
    id: caderno.id,
    caderno,
    nomeArquivo: 'c.json',
    arquivo: 'json',
  };
  const opcoes = { hoje: HOJE };

  test('o quebrado sozinho espera o JSON', () => {
    const estado = registrarCadernoAberto(estadoCadernosVazio(), quebrado, opcoes);
    expect(estado.cadernos).toEqual([]);
    expect(estado.leves).toEqual([quebrado]);
  });

  test.each([
    ['quebrado e depois o JSON', [quebrado, json]],
    ['JSON e depois o quebrado', [json, quebrado]],
  ])('%s: o Caderno ganha o registro da quebra', (_, entradas) => {
    let estado = estadoCadernosVazio();
    for (const entrada of entradas) estado = registrarCadernoAberto(estado, entrada, opcoes);
    expect(estado.leves).toEqual([]);
    expect(estado.cadernos[0].caderno.copiaQuebradaEm).toBe('2026-12-05');
    expect(estado.cadernos[0].arquivos.map((a) => a.arquivo).sort()).toEqual(['json', 'quebrado']);
    expect(estado.cadernos[0].arquivos.find((a) => a.arquivo === 'quebrado').motivo).toBe(
      'copiaAusente'
    );
  });

  test('o leve sozinho com o JSON não grava a quebra', () => {
    const leve = { ...quebrado, arquivo: 'leve', motivo: undefined };
    let estado = registrarCadernoAberto(estadoCadernosVazio(), leve, opcoes);
    estado = registrarCadernoAberto(estado, json, opcoes);
    expect(estado.cadernos[0].caderno).not.toHaveProperty('copiaQuebradaEm');
  });

  test('um Caderno completo íntegro, sem arquivo quebrado, encerra o aviso', () => {
    const anterior = registrarCopiaQuebrada(caderno, { hoje: new Date(2026, 11, 1) });
    const completo = { ...json, caderno: anterior, nomeArquivo: 'c.pdf', arquivo: 'completo' };
    const estado = registrarCadernoAberto(estadoCadernosVazio(), completo, opcoes);
    expect(estado.cadernos[0].caderno.avisosCopiaQuebrada).toBeUndefined();
    expect(estado.cadernos[0].caderno.copiaQuebradaEm).toBe('2026-12-01');
    // Pelo JSON, o aviso continua.
    const peloJson = registrarCadernoAberto(estadoCadernosVazio(), { ...json, caderno: anterior });
    expect(peloJson.cadernos[0].caderno.avisosCopiaQuebrada).toBe(AVISOS_COPIA_QUEBRADA);
  });
});

describe('aviso reforçado dentro do novo Caderno', () => {
  const secao = (c) =>
    montarPainel(validarCaderno(c), { hoje: HOJE, idiomaInterface: 'pt-BR' }).secoes.find(
      (s) => s.id === 'arquivos'
    );

  test('aparece na área de metadados enquanto o Caderno tiver o aviso', () => {
    const baixado = cadernoParaDownload(registrarCopiaQuebrada(caderno, { hoje: HOJE }));
    expect(secao(baixado).avisos).toEqual([AVISO]);
    expect(secao(caderno).avisos).toEqual([]);
    // Depois de três downloads, o quarto arquivo já não traz o aviso.
    let atual = baixado;
    for (let i = 0; i < 3; i++) atual = cadernoParaDownload(atual);
    expect(secao(atual).avisos).toEqual([]);
  });

  // O PDF é conferido com o pdf.js em caderno-copia.test.js.
  test('o EPUB leva o aviso no painel', () => {
    const baixado = cadernoParaDownload(registrarCopiaQuebrada(caderno, { hoje: HOJE }));
    const { arquivos } = montarArquivosEpubCaderno(baixado, { hoje: HOJE });
    expect(arquivos['OEBPS/painel.xhtml']).toContain(`<p class="painel-aviso">${AVISO}</p>`);
    const { arquivos: semAviso } = montarArquivosEpubCaderno(caderno, { hoje: HOJE });
    expect(semAviso['OEBPS/painel.xhtml']).not.toContain(AVISO);
  });

  test('o painel de download repete o aviso só quando pedido', () => {
    const div = document.createElement('div');
    div.innerHTML = String(htmlDownloadCaderno(0, undefined, { avisoCopiaQuebrada: true }));
    expect(div.querySelector('[data-aviso-copia-quebrada]').textContent).toContain(AVISO);
    div.innerHTML = String(htmlDownloadCaderno(0));
    expect(div.querySelector('[data-aviso-copia-quebrada]')).toBeNull();
  });
});

describe('tela Revisar com a cópia quebrada', () => {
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
  const arquivoJson = (dados, nome = 'caderno.json') =>
    new File([JSON.stringify(dados)], nome, { type: 'application/json' });

  function escolher(seletor, arquivos) {
    const entrada = raiz.querySelector(seletor);
    Object.defineProperty(entrada, 'files', { configurable: true, value: arquivos });
    entrada.dispatchEvent(new Event('change'));
  }
  const abertos = (n = 1) => vi.waitFor(() => expect(toast.sucesso).toHaveBeenCalledTimes(n));
  const texto = () => raiz.textContent.replace(/\s+/g, ' ');

  beforeEach(() => {
    _limparMateriaisAbertos();
    baixados.length = 0;
    for (const tipo of ['info', 'sucesso', 'erro', 'aviso']) {
      vi.spyOn(toast, tipo).mockImplementation(() => {});
    }
    raiz = document.createElement('div');
    document.body.append(raiz);
    montarTela(new ReviewScreen(), raiz);
  });

  afterEach(() => {
    raiz.remove();
    vi.restoreAllMocks();
  });

  test('avisa na hora e pede o JSON ou outro Caderno íntegro', async () => {
    escolher('#entradaEpub', [await epubQuebrado()]);
    await abertos();
    expect(toast.aviso).toHaveBeenCalledWith(MENSAGENS_CADERNO.copiaQuebrada);
    expect(toast.aviso).not.toHaveBeenCalledWith(MENSAGENS_CADERNO.dependeDoJson);
    const cartao = raiz.querySelector('[data-caderno-quebrado]');
    expect(cartao.textContent).toContain(SELO_COPIA_QUEBRADA);
    expect(cartao.textContent).toContain('convertido.epub');
  });

  test('com o JSON: registra a quebra, avisa antes do download e grava no JSON baixado', async () => {
    escolher('#entradaEpub', [await epubQuebrado()]);
    await abertos();
    escolher('#entradaArquivos', [arquivoJson(caderno)]);
    await abertos(2);
    expect(raiz.querySelector('[data-caderno-quebrado]')).toBeNull();
    expect(raiz.querySelectorAll('[data-aviso-copia-quebrada]')).toHaveLength(2);
    expect(texto()).toContain(AVISO);

    const painel = raiz.querySelector('[data-download-caderno]');
    painel.querySelector('[data-baixar="json"]').click();
    await vi.waitFor(() => expect(baixados).toHaveLength(1));
    const baixado = JSON.parse(await baixados[0].blob.text());
    expect(baixado.copiaQuebradaEm).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(baixado.avisosCopiaQuebrada).toBe(AVISOS_COPIA_QUEBRADA - 1);

    // Outro arquivo da mesma versão leva o mesmo contador (um download por versão).
    painel.querySelector('[data-baixar="json"]').click();
    await vi.waitFor(() => expect(baixados).toHaveLength(2));
    expect(JSON.parse(await baixados[1].blob.text()).avisosCopiaQuebrada).toBe(
      AVISOS_COPIA_QUEBRADA - 1
    );
    expect(baixados[1].nome).toBe(baixados[0].nome);
  });

  test('Caderno leve sozinho continua "Aguardando o JSON", sem registro de quebra', async () => {
    const { bytes } = gerarEpubCaderno(caderno, { zipSync: fflate.zipSync });
    escolher('#entradaEpub', [new File([bytes], 'leve.epub', { type: 'application/epub+zip' })]);
    await abertos();
    expect(toast.aviso).not.toHaveBeenCalledWith(MENSAGENS_CADERNO.copiaQuebrada);
    escolher('#entradaArquivos', [arquivoJson(caderno)]);
    await abertos(2);
    expect(raiz.querySelector('[data-aviso-copia-quebrada]')).toBeNull();
  });

  test('sem Caderno, nenhum aviso de cópia quebrada aparece', async () => {
    const material = criarPacote({ tipo: TIPOS.FRASES, idioma: 'en-US', itens: ['Hi.'] });
    escolher('#entradaArquivos', [arquivoJson(material, 'm.json')]);
    await abertos();
    expect(raiz.querySelector('[data-aviso-copia-quebrada]')).toBeNull();
    expect(texto()).not.toContain(AVISO);
    expect(toast.aviso).not.toHaveBeenCalledWith(MENSAGENS_CADERNO.copiaQuebrada);
  });
});

test('os textos da cópia quebrada estão nos oito idiomas', () => {
  const textos = [
    MENSAGENS_CADERNO.copiaQuebrada,
    MENSAGENS_CADERNO.avisoCopiaQuebrada,
    TEXTOS_ARQUIVOS_CADERNO.copiaQuebrada,
    SELO_COPIA_QUEBRADA,
  ];
  for (const idioma of Object.keys(IDIOMAS_INTERFACE).filter((i) => i !== 'pt-BR')) {
    for (const t of textos) expect(traduzir(t, idioma), `${idioma}: ${t}`).not.toBe(t);
  }
});
