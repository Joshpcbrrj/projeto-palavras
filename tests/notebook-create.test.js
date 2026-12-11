/**
 * Criar, converter e incrementar um Caderno (Prompt 12, fases P5a, P5b, P5c, P5g e P7):
 * idioma-base fixo e variante por lição (Decisão 22), leitura do Caderno enviado (JSON, PDF
 * e EPUB), versão nova para download, dia de estudo, aviso de revisões pendentes, falhas
 * de um formato sem perder os outros e os textos nos 8 idiomas.
 */
import { montarTela } from './helpers/screens.js';
import * as fflate from 'fflate';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

vi.mock('../js/epub/libs.js', async (importOriginal) => ({
  ...(await importOriginal()),
  obterFflate: async () => fflate,
}));

// pdf.js de mentira: devolve as propriedades do PDF, onde ficam o pacote do material e o
// marcador do Caderno (a leitura do PDF de verdade tem testes próprios).
const pdfFalso = vi.hoisted(() => ({ keywords: '' }));
vi.mock('../js/pdf/libs.js', async (importOriginal) => ({
  ...(await importOriginal()),
  obterPdfJs: async () => ({
    getDocument: () => ({
      promise: Promise.resolve({
        getMetadata: async () => ({ info: { Keywords: pdfFalso.keywords } }),
      }),
    }),
  }),
}));

const { jsPDF } = await import('jspdf');
const { IDIOMAS_INTERFACE, TIPOS } = await import('../js/config.js');
const {
  ErroCaderno,
  FORMATO_CADERNO,
  MAXIMO_SESSOES,
  MENSAGENS_CADERNO,
  criarNovoCaderno,
  incrementarSessao,
  validarCaderno,
} = await import('../js/study/notebook.js');
const {
  MENSAGENS_MATERIAL,
  converterEmCaderno,
  criarCadernoDoMaterial,
  incrementarComMaterial,
  licaoDoMaterial,
  licoesDoCaderno,
  materialConvertivel,
  mensagemErroCaderno,
  situacaoNovaVersao,
  varianteDaLicao,
  variantesEscolhiveis,
} = await import('../js/study/notebook-material.js');
const { STATUS_CADERNO } = await import('../js/study/notebook-study.js');
const { SITUACOES_ENVIO, MENSAGENS_ENVIO, lerCadernoEnviado, situacaoEnvio } =
  await import('../js/services/uploaded-notebook.js');
const { AVISO_FALTOU_NO_ZIP, FORMATOS_CADERNO, JEITOS_GUARDAR, avisoFaltouNoZip, gerarZipCaderno } =
  await import('../js/services/notebook-files.js');
const { codificarPacote, criarPacote } = await import('../js/pdf/format.js');
const { entradaCaderno, lerArquivo } = await import('../js/pdf/importer.js');
const { gerarEpub } = await import('../js/epub/exporter.js');
const { lerArquivoEpub } = await import('../js/epub/importer.js');
const { gerarEpubCaderno } = await import('../js/epub/notebook.js');
const { copiaCompletaEpub, copiaCompletaPdf } = await import('./helpers/notebook-copy.js');
const { traduzir } = await import('../js/services/i18n.js');
const { settings } = await import('../js/services/settings.js');
const { toast } = await import('../js/ui/toast.js');
const {
  TEXTOS_CRIAR_CADERNO,
  abrirCriarCaderno,
  abrirIncrementarCaderno,
  htmlBotoesCaderno,
  ligarBotoesCaderno,
  mostrarNovaVersao,
} = await import('../js/ui/notebookActions.js');
const { ReviewScreen, _limparMateriaisAbertos } = await import('../js/screens/ReviewScreen.js');
const { ESCOLHA_PADRAO, baixarDoPainel, htmlDownloadCaderno, lerEscolha } =
  await import('../js/ui/notebookDownload.js');
const { idiomaBasePeloNome, lerDataLocal, rotulosRecuperacao } =
  await import('../js/study/notebook-recovery.js');
const { nomeIdiomaCaderno } = await import('../js/study/notebook-content.js');
const { AVISOS_CADERNO_PDF } = await import('../js/pdf/notebook.js');
const { render } = await import('../js/core/dom.js');

const HOJE = new Date(2026, 11, 5, 18, 56);
const ONTEM = new Date(2026, 11, 4, 9, 0);
const libs = { carregarJsPDF: async () => jsPDF, carregarZip: async () => fflate };

/** Material aberto para estudo, com progresso por item. */
const material = (dados = {}) => ({
  tipo: TIPOS.PALAVRAS,
  titulo: 'Viagem',
  idioma: 'en-US',
  itens: ['ticket', 'train'],
  significados: ['bilhete', ''],
  progresso: [{ revisadoEm: '2026-12-01', revisarEm: '2026-12-08', nivel: 'fraca' }, null],
  revisao: { etapa: 2, intervaloDias: 7, revisarEm: '2026-12-12' },
  ...dados,
});

const novo = () => criarCadernoDoMaterial(material(), { titulo: 'Inglês', hoje: ONTEM });

function erroDe(funcao) {
  try {
    funcao();
  } catch (erro) {
    return erro;
  }
  throw new Error('deveria ter falhado');
}

const arquivoJson = (dados, nome = 'caderno.json') =>
  new File([typeof dados === 'string' ? dados : JSON.stringify(dados)], nome, {
    type: 'application/json',
  });
const arquivoEpub = (bytes, nome = 'c.epub') =>
  new File([bytes], nome, { type: 'application/epub+zip' });
const arquivoPdf = (nome = 'c.pdf') =>
  new File([new Uint8Array(8)], nome, { type: 'application/pdf' });

describe('criar (P5a) e idioma (Decisão 22)', () => {
  test('o material vira a primeira lição, com o progresso e sem a revisão avulsa', () => {
    const caderno = novo();
    expect(caderno).toMatchObject({
      titulo: 'Inglês',
      idioma: 'en',
      versaoConteudo: 1,
      dataCriacao: '2026-12-04',
      dataAtualizacao: '2026-12-04',
      diasEstudo: ['2026-12-04'],
    });
    const [licao] = caderno.sessoes;
    expect(licao).toMatchObject({
      titulo: 'Viagem',
      dataCriacao: '2026-12-04',
      horaCriacao: '09:00',
      dataRevisao: '2026-12-05',
      etapaRevisao: 0,
    });
    expect(licao.conteudo.idioma).toBe('en-US');
    expect(licao.conteudo.idiomaOrigem).toBe('en-US');
    expect(licao.conteudo.progresso[0]).toMatchObject({ nivel: 'fraca', revisarEm: '2026-12-08' });
    expect(licao.conteudo.significados).toEqual(['bilhete', '']);
    expect(licao.conteudo.revisao).toBeNull();
  });

  test('a variante escolhida vale mais que a do material; outra base é ignorada', () => {
    const gb = criarCadernoDoMaterial(material(), { variante: 'en-GB', hoje: HOJE });
    expect(gb.idioma).toBe('en');
    expect(gb.sessoes[0].conteudo.idioma).toBe('en-GB');
    const ignorada = criarCadernoDoMaterial(material(), { variante: 'pt-BR', hoje: HOJE });
    expect(ignorada.sessoes[0].conteudo.idioma).toBe('en-US');
    expect(licaoDoMaterial(material({ idioma: 'pt-PT' })).conteudo.idioma).toBe('pt-PT');
  });

  test('seletor só nos idiomas com mais de uma variante', () => {
    expect(variantesEscolhiveis('en-US')).toEqual(['en-US', 'en-GB']);
    expect(variantesEscolhiveis('pt-PT')).toEqual(['pt-BR', 'pt-PT']);
    expect(variantesEscolhiveis('es-ES')).toEqual([]);
    expect(variantesEscolhiveis('ja-JP')).toEqual([]);
  });

  test('o Caderno guarda só o idioma-base; a validação exige a base em cada lição', () => {
    const caderno = novo();
    expect(() => validarCaderno({ ...caderno, idioma: 'en-US' })).toThrow(MENSAGENS_CADERNO.idioma);
    const outraLicao = structuredClone(caderno);
    outraLicao.sessoes[0].conteudo.idioma = 'es-ES';
    outraLicao.sessoes[0].conteudo.idiomaOrigem = 'es-ES';
    expect(() => validarCaderno(outraLicao)).toThrow(MENSAGENS_CADERNO.idiomaLicao);
  });

  test('título vazio usa o título do material; criador opcional', () => {
    const caderno = criarCadernoDoMaterial(material(), {
      titulo: '  ',
      criador: 'Ana',
      hoje: HOJE,
    });
    expect(caderno.titulo).toBe('Viagem');
    expect(caderno.criador).toBe('Ana');
    expect(criarCadernoDoMaterial(material(), { criador: ' ' })).not.toHaveProperty('criador');
  });

  test('lista de lições do app com a variante de cada uma', () => {
    const caderno = incrementarComMaterial(novo(), material({ titulo: 'Hotel' }), {
      variante: 'en-GB',
      hoje: HOJE,
    });
    const [primeira, segunda] = caderno.sessoes;
    expect(licoesDoCaderno(caderno, 'pt-BR')).toEqual([
      {
        id: primeira.id,
        numero: 1,
        titulo: 'Viagem',
        modo: 'palavras',
        idioma: 'en-US',
        nomeIdioma: 'Inglês (EUA)',
        dataCriacao: primeira.dataCriacao,
        dataRevisao: primeira.dataRevisao,
      },
      {
        id: segunda.id,
        numero: 2,
        titulo: 'Hotel',
        modo: 'palavras',
        idioma: 'en-GB',
        nomeIdioma: 'Inglês (Reino Unido)',
        dataCriacao: segunda.dataCriacao,
        dataRevisao: segunda.dataRevisao,
      },
    ]);
    expect(licoesDoCaderno(caderno, 'en-US')[1].nomeIdioma).toBe('English (UK)');
  });
});

describe('incrementar (P5c)', () => {
  test('soma 1 em versaoConteudo, atualiza a data e registra o dia de hoje uma vez', () => {
    const caderno = novo();
    const mais = incrementarComMaterial(caderno, material({ titulo: 'Hotel' }), { hoje: HOJE });
    expect(mais.versaoConteudo).toBe(2);
    expect(mais.dataAtualizacao).toBe('2026-12-05');
    expect(mais.diasEstudo).toEqual(['2026-12-04', '2026-12-05']);
    expect(mais.sessoes).toHaveLength(2);
    expect(mais.sessoes[1]).toMatchObject({ titulo: 'Hotel', horaCriacao: '18:56' });
    // O original não muda (o arquivo enviado nunca é alterado).
    expect(caderno.sessoes).toHaveLength(1);
    // Outra lição no mesmo dia: o dia não se repete.
    const outra = incrementarComMaterial(mais, material({ titulo: 'Mapa' }), { hoje: HOJE });
    expect(outra.diasEstudo).toEqual(['2026-12-04', '2026-12-05']);
    expect(outra.versaoConteudo).toBe(3);
  });

  test('variante herdada do material ou escolhida, sempre na base do Caderno', () => {
    const caderno = novo();
    expect(
      incrementarComMaterial(caderno, material({ idioma: 'en-GB' }), { hoje: HOJE }).sessoes[1]
        .conteudo.idioma
    ).toBe('en-GB');
    expect(
      incrementarComMaterial(caderno, material(), { variante: 'en-GB', hoje: HOJE }).sessoes[1]
        .conteudo.idioma
    ).toBe('en-GB');
  });

  test('material em outro idioma é recusado com a mensagem', () => {
    const erro = erroDe(() =>
      incrementarComMaterial(novo(), material({ idioma: 'es-ES' }), { hoje: HOJE })
    );
    expect(erro).toBeInstanceOf(ErroCaderno);
    expect(erro.motivo).toBe('outroIdioma');
    expect(erro.message).toBe(
      'Este material está em espanhol; este Caderno é de inglês. Crie outro Caderno para ele.'
    );
    expect(erro.valores).toEqual({ material: 'es', caderno: 'en' });
    expect(mensagemErroCaderno(erro, 'pt-BR')).toBe(erro.message);
    expect(mensagemErroCaderno(erro, 'en-US')).toBe(
      'This material is in Spanish; this notebook is for English. Create another notebook for it.'
    );
    expect(mensagemErroCaderno(erro, 'es-ES')).toBe(
      'Este material está en español; este cuaderno es de inglés. Crea otro cuaderno para él.'
    );
    // incrementarSessao também recusa, direto.
    expect(() =>
      incrementarSessao(novo(), { conteudo: material({ idioma: 'fr-FR' }) }, { hoje: HOJE })
    ).toThrow(ErroCaderno);
  });

  test('outros erros saem traduzidos', () => {
    const erro = new ErroCaderno(MENSAGENS_CADERNO.versao, 'versao');
    expect(mensagemErroCaderno(erro, 'en-US')).toBe(traduzir(MENSAGENS_CADERNO.versao, 'en-US'));
  });
});

describe('converter (P5b)', () => {
  beforeEach(() => {
    pdfFalso.keywords = '';
  });

  test('PDF de material avulso: o progresso e o idioma vêm do arquivo', async () => {
    const pacote = criarPacote(material({ idioma: 'en-GB' }));
    pdfFalso.keywords = codificarPacote(pacote);
    const [aberto] = await lerArquivo(arquivoPdf('material.pdf'));
    expect(materialConvertivel(aberto)).toBe(true);
    const caderno = converterEmCaderno(aberto, { hoje: HOJE });
    expect(caderno.idioma).toBe('en');
    expect(caderno.sessoes[0].conteudo.idioma).toBe('en-GB');
    expect(caderno.sessoes[0].conteudo.progresso[0]).toMatchObject({ nivel: 'fraca' });
    expect(caderno.titulo).toBe('Viagem');
  });

  test('EPUB de material avulso: o progresso e o idioma vêm do arquivo', async () => {
    const pacote = criarPacote(material({ idioma: 'pt-PT', itens: ['comboio', 'bilhete'] }));
    const bytes = gerarEpub(pacote, { zipSync: fflate.zipSync, hoje: HOJE });
    const [aberto] = await lerArquivoEpub(arquivoEpub(bytes, 'material.epub'));
    const caderno = converterEmCaderno(aberto, { variante: 'pt-BR', hoje: HOJE });
    expect(caderno.idioma).toBe('pt');
    // A escolha da pessoa vale mais que a do arquivo.
    expect(caderno.sessoes[0].conteudo.idioma).toBe('pt-BR');
    expect(caderno.sessoes[0].conteudo.itens).toEqual(['comboio', 'bilhete']);
    expect(caderno.sessoes[0].conteudo.progresso[0]).toMatchObject({ nivel: 'fraca' });
  });

  test('formato antigo, texto simples e Caderno não viram Caderno', () => {
    for (const origem of ['legado', 'texto-livre']) {
      const erro = erroDe(() => converterEmCaderno({ ...criarPacote(material()), origem }));
      expect(erro.message).toBe(MENSAGENS_MATERIAL.naoConvertivel);
    }
    expect(materialConvertivel({ origem: 'pacote', formato: 'caderno' })).toBe(false);
    expect(materialConvertivel(null)).toBe(false);
  });
});

describe('versão nova: dia de estudo, aviso e status (P5g)', () => {
  const comAtraso = () => {
    // Lição de 01/12 com revisão em 02/12: atrasada em 05/12.
    const antigo = criarCadernoDoMaterial(material(), { hoje: new Date(2026, 11, 1) });
    return incrementarComMaterial(antigo, material({ titulo: 'Hotel' }), { hoje: HOJE });
  };

  test('lição nova com revisões em atraso: aviso e status', () => {
    const situacao = situacaoNovaVersao(comAtraso(), { hoje: HOJE });
    expect(situacao.pendentes).toBe(1);
    expect(situacao.aviso).toBe('Lição nova adicionada, mas falta revisar 1 lição');
    expect(situacao.status).toBe(STATUS_CADERNO.estudouComAtrasadas);
    expect(situacao.evento).toBe('licaoNova');
  });

  test('lição nova com revisão para hoje: status "para hoje"', () => {
    const situacao = situacaoNovaVersao(
      incrementarComMaterial(novo(), material({ titulo: 'Hotel' }), { hoje: HOJE }),
      { hoje: HOJE }
    );
    expect(situacao.aviso).toBe('Lição nova adicionada, mas falta revisar 1 lição');
    expect(situacao.status).toBe(STATUS_CADERNO.estudouComHoje);
  });

  test('Caderno recém-criado: dia registrado e sem aviso', () => {
    const caderno = criarCadernoDoMaterial(material(), { hoje: HOJE });
    expect(caderno.diasEstudo).toEqual(['2026-12-05']);
    const situacao = situacaoNovaVersao(caderno, { hoje: HOJE });
    expect(situacao.aviso).toBeNull();
    expect(situacao.status).toBe(STATUS_CADERNO.estudouSemPendentes);
  });
});

describe('Caderno enviado para incrementar (JSON, PDF e EPUB)', () => {
  beforeEach(() => {
    pdfFalso.keywords = '';
  });

  test('JSON: pronto, sem o aviso do completo', async () => {
    const { estado, erros } = await lerCadernoEnviado([arquivoJson(novo())]);
    expect(erros).toEqual([]);
    const envio = situacaoEnvio(estado);
    expect(envio.situacao).toBe(SITUACOES_ENVIO.PRONTO);
    expect(envio.completo).toBe(false);
    expect(envio.aberto.caderno.titulo).toBe('Inglês');
  });

  test('PDF completo: pronto, com o aviso da Decisão 11', async () => {
    pdfFalso.keywords = (await copiaCompletaPdf(novo())).marcador;
    const envio = situacaoEnvio((await lerCadernoEnviado([arquivoPdf()])).estado);
    expect(envio.situacao).toBe(SITUACOES_ENVIO.PRONTO);
    expect(envio.completo).toBe(true);
  });

  test('EPUB completo: pronto, com o aviso da Decisão 11', async () => {
    const caderno = novo();
    const copia = await copiaCompletaEpub(caderno);
    const { bytes } = gerarEpubCaderno(caderno, { zipSync: fflate.zipSync, copia });
    const envio = situacaoEnvio((await lerCadernoEnviado([arquivoEpub(bytes)])).estado);
    expect(envio.situacao).toBe(SITUACOES_ENVIO.PRONTO);
    expect(envio.completo).toBe(true);
  });

  test('Caderno leve sozinho: aguarda o JSON; com o JSON, fica pronto', async () => {
    const caderno = novo();
    const { bytes } = gerarEpubCaderno(caderno, { zipSync: fflate.zipSync });
    const primeiro = await lerCadernoEnviado([arquivoEpub(bytes, 'leve.epub')]);
    const aguardando = situacaoEnvio(primeiro.estado);
    expect(aguardando).toMatchObject({ situacao: SITUACOES_ENVIO.AGUARDANDO, quebrado: false });
    expect(aguardando.leve.arquivoOriginal.name).toBe('leve.epub');
    const segundo = await lerCadernoEnviado([arquivoJson(caderno)], { estado: primeiro.estado });
    expect(situacaoEnvio(segundo.estado)).toMatchObject({
      situacao: SITUACOES_ENVIO.PRONTO,
      completo: false,
    });
  });

  test('arquivo inválido ou de outra versão é recusado antes de qualquer alteração', async () => {
    const { estado, erros } = await lerCadernoEnviado([
      arquivoJson({ ...novo(), versao: 2 }, 'v2.json'),
      arquivoJson('{ quebrado', 'ruim.json'),
      arquivoJson({ app: 'aprendendo-palavras', formato: 'caderno', versao: 1 }, 'vazio.json'),
    ]);
    expect(erros[0]).toBe(MENSAGENS_CADERNO.versao);
    expect(erros).toHaveLength(3);
    expect(situacaoEnvio(estado).situacao).toBe(SITUACOES_ENVIO.VAZIO);
  });

  test('material avulso não é um Caderno', async () => {
    const { erros } = await lerCadernoEnviado([
      arquivoJson(criarPacote(material()), 'material.json'),
    ]);
    expect(erros).toEqual([MENSAGENS_CADERNO.outroArquivo]);
  });

  test('arquivos de Cadernos diferentes: pede um só', async () => {
    const { estado } = await lerCadernoEnviado([
      arquivoJson(novo(), 'a.json'),
      arquivoJson(novo(), 'b.json'),
    ]);
    expect(situacaoEnvio(estado).situacao).toBe(SITUACOES_ENVIO.VARIOS);
  });
});

describe('ZIP com falha de um formato (P7)', () => {
  const ambos = [FORMATOS_CADERNO.PDF, FORMATOS_CADERNO.EPUB];
  const zipComFalha = (falha, jeito = JEITOS_GUARDAR.SEPARADOS) =>
    gerarZipCaderno(
      novo(),
      { jeito, formatos: ambos },
      {
        hoje: HOJE,
        ...libs,
        ...(falha === 'pdf'
          ? {
              carregarJsPDF: async () => {
                throw new Error('jsPDF indisponível');
              },
            }
          : {}),
        ...(falha === 'epub' || falha === 'todos'
          ? {
              carregarZip: async () => ({
                ...fflate,
                zipSync: (entradas) => {
                  if (Object.keys(entradas).some((n) => n.startsWith('OEBPS/'))) {
                    throw new Error('EPUB falhou');
                  }
                  return fflate.zipSync(entradas);
                },
              }),
            }
          : {}),
      }
    );
  const nomes = (zip) => Object.keys(fflate.unzipSync(zip.bytes)).map((n) => n.split('.').pop());

  test('falha do PDF: o ZIP sai com o JSON e o EPUB e diz o que faltou', async () => {
    const zip = await zipComFalha('pdf');
    expect(nomes(zip).sort()).toEqual(['epub', 'json']);
    expect(zip.faltaram.map((f) => f.arquivo)).toEqual(['pdf']);
    expect(avisoFaltouNoZip('pdf')).toBe('O PDF não pôde ser gerado e ficou fora do ZIP.');
  });

  test('falha do EPUB: o ZIP sai com o JSON e o PDF', async () => {
    const zip = await zipComFalha('epub');
    expect(nomes(zip).sort()).toEqual(['json', 'pdf']);
    expect(zip.faltaram.map((f) => f.arquivo)).toEqual(['epub']);
  });

  test('só o Caderno, com os dois formatos falhando: recusa com o erro', async () => {
    const opcoes = {
      hoje: HOJE,
      carregarJsPDF: async () => {
        throw new Error('jsPDF indisponível');
      },
      carregarZip: async () => ({
        ...fflate,
        zipSync: (entradas) => {
          if (Object.keys(entradas).some((n) => n.startsWith('OEBPS/'))) throw new Error('x');
          return fflate.zipSync(entradas);
        },
      }),
    };
    await expect(
      gerarZipCaderno(novo(), { jeito: JEITOS_GUARDAR.SO_CADERNO, formatos: ambos }, opcoes)
    ).rejects.toThrow('jsPDF indisponível');
  });

  test('o JSON sempre vai: uma falha nele recusa o ZIP inteiro', async () => {
    const enorme = { ...novo(), titulo: 'x' };
    // Caderno inválido: a serialização do JSON falha.
    enorme.sessoes = [];
    await expect(
      gerarZipCaderno(enorme, { jeito: JEITOS_GUARDAR.SEPARADOS, formatos: ambos }, libs)
    ).rejects.toThrow(MENSAGENS_CADERNO.semSessoes);
  });
});

describe('interface: criar, incrementar e baixar', () => {
  const dialogos = () => [...document.querySelectorAll('dialog')];
  const ultimo = () => dialogos().at(-1);
  const responder = (valor) => {
    const d = ultimo();
    d.returnValue = valor;
    d.dispatchEvent(new Event('close'));
  };
  function escolherArquivos(entrada, arquivos) {
    Object.defineProperty(entrada, 'files', { configurable: true, value: arquivos });
    entrada.dispatchEvent(new Event('change'));
  }

  beforeEach(() => {
    settings.set('idiomaInterface', 'pt-BR');
    pdfFalso.keywords = '';
    for (const tipo of ['info', 'sucesso', 'erro', 'aviso']) {
      vi.spyOn(toast, tipo).mockImplementation(() => {});
    }
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    dialogos().forEach((d) => d.remove());
    vi.restoreAllMocks();
  });

  test('botões na área de exportação', () => {
    const div = document.createElement('div');
    div.innerHTML = String(htmlBotoesCaderno());
    expect([...div.querySelectorAll('button')].map((b) => b.id)).toEqual([
      'btnCriarCaderno',
      'btnIncrementarCaderno',
    ]);
  });

  test('criar: título, criador e variante; a versão nova mostra as lições com a variante', async () => {
    const fechado = abrirCriarCaderno(material(), { hoje: () => HOJE });
    const d = ultimo();
    expect(d.querySelector('[data-idioma-caderno]').textContent).toBe('Inglês');
    d.querySelector('#cadernoTitulo').value = 'Meu inglês';
    d.querySelector('#cadernoCriador').value = 'Bia';
    d.querySelector('#cadernoVariante').value = 'en-GB';
    d.querySelector('[data-criar-caderno]').click();
    const caderno = await fechado;
    expect(caderno).toMatchObject({ titulo: 'Meu inglês', criador: 'Bia', idioma: 'en' });
    expect(caderno.sessoes[0].conteudo.idioma).toBe('en-GB');
    const versao = ultimo();
    expect(versao.querySelector('[data-nova-versao]')).not.toBeNull();
    expect(versao.querySelector('[data-lista-licoes]').textContent).toContain(
      'Idioma: Inglês (Reino Unido)'
    );
    expect(versao.querySelector('[data-download-caderno]').open).toBe(true);
    expect(versao.querySelector('[data-aviso-pendentes]')).toBeNull();
  });

  test('os botões abrem os diálogos com o material atual; sem material, nada abre', () => {
    const div = document.createElement('div');
    div.innerHTML = String(htmlBotoesCaderno());
    let atual = null;
    ligarBotoesCaderno(div, () => atual);
    div.querySelector('#btnCriarCaderno').click();
    expect(dialogos()).toHaveLength(0);
    atual = material();
    div.querySelector('#btnCriarCaderno').click();
    expect(ultimo().querySelector('.dialogo__titulo').textContent).toBe('Criar Caderno');
    div.querySelector('#btnIncrementarCaderno').click();
    expect(ultimo().querySelector('.dialogo__titulo').textContent).toBe('Incrementar ao Caderno');
  });

  test('tela Revisar: o material avulso aberto oferece "Converter em Caderno"', async () => {
    _limparMateriaisAbertos();
    pdfFalso.keywords = codificarPacote(criarPacote(material()));
    const raiz = document.createElement('div');
    document.body.append(raiz);
    montarTela(new ReviewScreen(), raiz);
    const entrada = raiz.querySelector('#entradaArquivos');
    Object.defineProperty(entrada, 'files', { configurable: true, value: [arquivoPdf()] });
    entrada.dispatchEvent(new Event('change'));
    await vi.waitFor(() => expect(raiz.querySelector('[data-acao="converter"]')).not.toBeNull());
    raiz.querySelector('[data-acao="converter"]').click();
    const d = ultimo();
    expect(d.querySelector('.dialogo__titulo').textContent).toBe('Converter em Caderno');
    d.querySelector('[data-criar-caderno]').click();
    expect(ultimo().querySelector('[data-lista-licoes]').textContent).toContain('Viagem');
    raiz.remove();
    _limparMateriaisAbertos();
  });

  test('sem seletor de variante num idioma com uma variante só', () => {
    abrirCriarCaderno(material({ idioma: 'es-ES', itens: ['hola'] }));
    expect(ultimo().querySelector('#cadernoVariante')).toBeNull();
  });

  test('converter: mesmo diálogo, título próprio e recusa de material que não converte', async () => {
    const fechado = abrirCriarCaderno(
      { ...criarPacote(material()), origem: 'legado' },
      {
        converter: true,
      }
    );
    const d = ultimo();
    expect(d.querySelector('.dialogo__titulo').textContent).toBe('Converter em Caderno');
    d.querySelector('[data-criar-caderno]').click();
    expect(d.querySelector('[data-status-caderno]').textContent).toBe(
      MENSAGENS_MATERIAL.naoConvertivel
    );
    d.querySelector('[data-fechar]').click();
    expect(await fechado).toBeNull();
  });

  test('incrementar enviando o JSON: lição nova e aviso de revisões pendentes', async () => {
    const caderno = criarCadernoDoMaterial(material(), { titulo: 'Inglês', hoje: ONTEM });
    const fechado = abrirIncrementarCaderno(material({ titulo: 'Hotel' }), { hoje: () => HOJE });
    const d = ultimo();
    const botao = d.querySelector('[data-incrementar-caderno]');
    expect(botao.disabled).toBe(true);
    escolherArquivos(d.querySelector('#cadernoEnviado'), [arquivoJson(caderno)]);
    await vi.waitFor(() => expect(botao.disabled).toBe(false));
    expect(d.querySelector('[data-caderno-enviado]').textContent).toContain('Inglês');
    expect(d.querySelector('[data-aviso-completo]')).toBeNull();
    botao.click();
    const resultado = await fechado;
    expect(resultado.sessoes.map((s) => s.titulo)).toEqual(['Viagem', 'Hotel']);
    expect(resultado.versaoConteudo).toBe(2);
    const versao = ultimo();
    expect(versao.querySelector('[data-aviso-pendentes]').textContent).toContain(
      'Lição nova adicionada, mas falta revisar 1 lição'
    );
    expect(versao.querySelector('[data-status-novo]').textContent).toContain(
      STATUS_CADERNO.estudouComHoje
    );
  });

  test('incrementar enviando o PDF completo: aviso de passar para o JSON separado', async () => {
    pdfFalso.keywords = (await copiaCompletaPdf(novo())).marcador;
    abrirIncrementarCaderno(material(), { hoje: () => HOJE });
    const d = ultimo();
    escolherArquivos(d.querySelector('#cadernoEnviado'), [arquivoPdf()]);
    await vi.waitFor(() => expect(d.querySelector('[data-aviso-completo]')).not.toBeNull());
    expect(d.querySelector('[data-incrementar-caderno]').disabled).toBe(false);
  });

  test('incrementar enviando o EPUB: material em outro idioma é recusado', async () => {
    const caderno = novo();
    const copia = await copiaCompletaEpub(caderno);
    const { bytes } = gerarEpubCaderno(caderno, { zipSync: fflate.zipSync, copia });
    const fechado = abrirIncrementarCaderno(material({ idioma: 'es-ES', itens: ['hola'] }), {
      hoje: () => HOJE,
    });
    const d = ultimo();
    const botao = d.querySelector('[data-incrementar-caderno]');
    escolherArquivos(d.querySelector('#cadernoEnviado'), [arquivoEpub(bytes)]);
    await vi.waitFor(() => expect(botao.disabled).toBe(false));
    botao.click();
    expect(d.querySelector('[data-status-caderno]').textContent).toBe(
      'Este material está em espanhol; este Caderno é de inglês. Crie outro Caderno para ele.'
    );
    expect(d.isConnected).toBe(true);
    d.querySelector('[data-fechar]').click();
    expect(await fechado).toBeNull();
  });

  test('Caderno leve sozinho: pede o JSON e oferece refazer o JSON a partir das lições', async () => {
    const caderno = novo();
    const { bytes } = gerarEpubCaderno(caderno, { zipSync: fflate.zipSync, hoje: HOJE });
    const fechado = abrirIncrementarCaderno(material({ titulo: 'Hotel' }), { hoje: () => HOJE });
    const d = ultimo();
    escolherArquivos(d.querySelector('#cadernoEnviado'), [arquivoEpub(bytes, 'leve.epub')]);
    await vi.waitFor(() => expect(d.querySelector('[data-aguardando-json]')).not.toBeNull());
    expect(d.querySelector('[data-aguardando-json]').textContent).toContain(
      MENSAGENS_CADERNO.dependeDoJson
    );
    expect(d.querySelector('[data-escolher-json]')).not.toBeNull();
    expect(d.querySelector('[data-incrementar-caderno]').disabled).toBe(true);

    d.querySelector('[data-refazer-json]').click();
    await vi.waitFor(() => expect(dialogos()).toHaveLength(2));
    expect(ultimo().querySelector('[data-perdas-recuperacao]')).not.toBeNull();
    responder('sim');
    const botao = d.querySelector('[data-incrementar-caderno]');
    await vi.waitFor(() => expect(botao.disabled).toBe(false));
    botao.click();
    const resultado = await fechado;
    expect(resultado.recuperadoEm).toBe('2026-12-05');
    expect(resultado.sessoes.map((s) => s.titulo)).toEqual(['Viagem', 'Hotel']);
  });

  test('download da versão nova: o aviso da cópia quebrada é consumido uma vez', async () => {
    const caderno = { ...novo(), copiaQuebradaEm: '2026-12-04', avisosCopiaQuebrada: 3 };
    const baixados = [];
    const baixar = (blob, nome) => baixados.push({ blob, nome });
    const { dialogo } = mostrarNovaVersao(caderno, {
      hoje: HOJE,
      opcoesDownload: { baixar, ...libs },
    });
    expect(dialogo.querySelector('[data-aviso-copia-quebrada]')).not.toBeNull();
    dialogo.querySelector('[data-baixar="json"]').click();
    await vi.waitFor(() => expect(baixados).toHaveLength(1));
    dialogo.querySelector('[data-baixar="json"]').click();
    await vi.waitFor(() => expect(baixados).toHaveLength(2));
    for (const { blob, nome } of baixados) {
      expect(nome).toBe('caderno_ingles_2026-12-05_18h56.json');
      expect(JSON.parse(await blob.text()).avisosCopiaQuebrada).toBe(2);
    }
  });

  test('o EPUB da versão nova leva o aviso de revisões pendentes no painel', async () => {
    const antigo = criarCadernoDoMaterial(material(), { hoje: new Date(2026, 11, 1) });
    const caderno = incrementarComMaterial(antigo, material({ titulo: 'Hotel' }), { hoje: HOJE });
    const baixados = [];
    const { dialogo } = mostrarNovaVersao(caderno, {
      hoje: HOJE,
      opcoesDownload: { baixar: (blob, nome) => baixados.push({ blob, nome }), ...libs },
    });
    const painel = dialogo.querySelector('[data-download-caderno]');
    painel.querySelector('input[value="epub"]').checked = true;
    painel.dispatchEvent(new Event('change', { bubbles: true }));
    dialogo.querySelector('[data-baixar="epub"]').click();
    await vi.waitFor(() => expect(baixados).toHaveLength(1));
    const arquivos = fflate.unzipSync(new Uint8Array(await baixados[0].blob.arrayBuffer()));
    const xhtml = fflate.strFromU8(arquivos['OEBPS/painel.xhtml']);
    expect(xhtml).toContain('Lição nova adicionada, mas falta revisar 1 lição');
    expect(xhtml).toContain(STATUS_CADERNO.estudouComAtrasadas);
  });

  test('falha do PDF: o JSON e o EPUB continuam disponíveis e o erro é informado', async () => {
    const baixados = [];
    const { dialogo } = mostrarNovaVersao(novo(), {
      hoje: HOJE,
      opcoesDownload: {
        baixar: (blob, nome) => baixados.push(nome),
        ...libs,
        carregarJsPDF: async () => {
          throw new Error('jsPDF indisponível');
        },
      },
    });
    const painel = dialogo.querySelector('[data-download-caderno]');
    painel.querySelector('input[value="epub"]').checked = true;
    painel.dispatchEvent(new Event('change', { bubbles: true }));
    dialogo.querySelector('[data-baixar="pdf"]').click();
    await vi.waitFor(() => expect(toast.erro).toHaveBeenCalledWith('jsPDF indisponível'));
    dialogo.querySelector('[data-baixar="json"]').click();
    await vi.waitFor(() => expect(baixados).toHaveLength(1));
    dialogo.querySelector('[data-baixar="epub"]').click();
    await vi.waitFor(() => expect(baixados).toHaveLength(2));
    dialogo.querySelector('[data-baixar="zip"]').click();
    await vi.waitFor(() => expect(baixados).toHaveLength(3));
    expect(baixados.at(-1)).toMatch(/\.zip$/);
    expect(toast.erro).toHaveBeenCalledWith(avisoFaltouNoZip('pdf'));
  });

  test('falha do EPUB: o JSON e o PDF continuam disponíveis', async () => {
    const baixados = [];
    const { dialogo } = mostrarNovaVersao(novo(), {
      hoje: HOJE,
      opcoesDownload: {
        baixar: (blob, nome) => baixados.push(nome),
        carregarJsPDF: libs.carregarJsPDF,
        carregarZip: async () => ({
          ...fflate,
          zipSync: (entradas) => {
            if (Object.keys(entradas).some((n) => n.startsWith('OEBPS/'))) {
              throw new Error('EPUB falhou');
            }
            return fflate.zipSync(entradas);
          },
        }),
      },
    });
    const painel = dialogo.querySelector('[data-download-caderno]');
    painel.querySelector('input[value="epub"]').checked = true;
    painel.dispatchEvent(new Event('change', { bubbles: true }));
    dialogo.querySelector('[data-baixar="epub"]').click();
    await vi.waitFor(() => expect(toast.erro).toHaveBeenCalledWith('EPUB falhou'));
    dialogo.querySelector('[data-baixar="pdf"]').click();
    await vi.waitFor(() => expect(baixados).toHaveLength(1));
    dialogo.querySelector('[data-baixar="json"]').click();
    await vi.waitFor(() => expect(baixados).toHaveLength(2));
    expect(baixados.map((n) => n.split('.').pop())).toEqual(['pdf', 'json']);
  });

  describe('casos de borda dos diálogos', () => {
    const caderno = () => novo();
    const quebrada = (c, nome = 'quebrado.pdf') => ({
      formato: FORMATO_CADERNO,
      id: c.id,
      caderno: null,
      nomeArquivo: nome,
      arquivo: 'quebrado',
      identificacao: { id: c.id, versaoConteudo: c.versaoConteudo },
      motivo: 'copiaAusente',
    });

    test('Esc fecha o diálogo; showModal e close são usados quando existem', async () => {
      const proto = HTMLDialogElement.prototype;
      const showModal = vi.fn(function () {
        this.setAttribute('open', '');
      });
      const close = vi.fn(function () {
        this.removeAttribute('open');
      });
      Object.assign(proto, { showModal, close });
      try {
        const fechado = abrirCriarCaderno(material());
        const d = ultimo();
        expect(showModal).toHaveBeenCalled();
        d.dispatchEvent(new Event('cancel', { cancelable: true }));
        expect(close).toHaveBeenCalled();
        expect(await fechado).toBeNull();
        // Fechar de novo não faz nada.
        d.dispatchEvent(new Event('cancel', { cancelable: true }));
        expect(close).toHaveBeenCalledTimes(1);
      } finally {
        delete proto.showModal;
        delete proto.close;
      }
    });

    test('sem idioma da interface salvo, sem título e com erro inesperado', () => {
      settings.set('idiomaInterface', '');
      abrirCriarCaderno(material({ titulo: undefined, itens: [] }));
      const d = ultimo();
      expect(d.querySelector('#cadernoTitulo').value).toBe('');
      d.querySelector('[data-criar-caderno]').click();
      expect(d.querySelector('[data-status-caderno]').textContent).not.toBe('');
      expect(toast.erro).toHaveBeenCalled();
    });

    test('erro que não é do Caderno vai para o console', () => {
      abrirCriarCaderno(
        {
          ...material(),
          get itens() {
            throw new Error('quebrou');
          },
        },
        {}
      );
      ultimo().querySelector('[data-criar-caderno]').click();
      expect(console.error).toHaveBeenCalled();
      expect(toast.erro).toHaveBeenCalled();
    });

    test('incrementar sem material não abre nada', () => {
      const div = document.createElement('div');
      div.innerHTML = String(htmlBotoesCaderno());
      ligarBotoesCaderno(div, () => null);
      div.querySelector('#btnIncrementarCaderno').click();
      expect(dialogos()).toHaveLength(0);
    });

    test('arquivo inválido mostra o erro; vários Cadernos pedem um só', async () => {
      const a = caderno();
      const b = caderno();
      abrirIncrementarCaderno(material());
      const d = ultimo();
      escolherArquivos(d.querySelector('#cadernoEnviado'), [
        arquivoJson('{}', 'x.json'),
        arquivoJson(a, 'a.json'),
        arquivoJson(b, 'b.json'),
      ]);
      await vi.waitFor(() =>
        expect(d.querySelector('[data-situacao-envio]').textContent).toContain(
          MENSAGENS_ENVIO.varios
        )
      );
      expect(d.querySelectorAll('[data-situacao-envio] li').length).toBe(1);
      expect(d.querySelector('[data-incrementar-caderno]').disabled).toBe(true);
    });

    test('cópia quebrada sozinha: aviso do Prompt 11; com o JSON, o aviso da quebra', async () => {
      const c = caderno();
      const lerPdf = vi.fn(async (arquivo) =>
        arquivo.name.endsWith('.json') ? [entradaCaderno(c, arquivo.name)] : [quebrada(c)]
      );
      abrirIncrementarCaderno(material(), { leitores: { lerPdf } });
      const d = ultimo();
      const entrada = d.querySelector('#cadernoEnviado');
      escolherArquivos(entrada, [arquivoPdf('quebrado.pdf')]);
      await vi.waitFor(() =>
        expect(d.querySelector('[data-aguardando-json]').textContent).toContain(
          MENSAGENS_CADERNO.copiaQuebrada
        )
      );
      // "Escolher o JSON" abre o seletor de arquivos.
      const clique = vi.spyOn(entrada, 'click').mockImplementation(() => {});
      d.querySelector('[data-escolher-json]').click();
      expect(clique).toHaveBeenCalled();
      // Clique fora dos botões não faz nada.
      d.querySelector('[data-aguardando-json]').click();
      // Seleção vazia não muda nada.
      escolherArquivos(entrada, []);
      Object.defineProperty(entrada, 'files', { configurable: true, value: null });
      entrada.dispatchEvent(new Event('change'));
      expect(d.querySelector('[data-aguardando-json]')).not.toBeNull();

      escolherArquivos(entrada, [arquivoJson(c)]);
      await vi.waitFor(() => expect(d.querySelector('[data-caderno-enviado]')).not.toBeNull());
      expect(d.querySelector('[data-situacao-envio]').textContent).toContain(
        MENSAGENS_CADERNO.avisoCopiaQuebrada
      );
    });

    test('refazer o JSON cancelado ou com falha mantém a espera', async () => {
      const c = caderno();
      const { bytes } = gerarEpubCaderno(c, { zipSync: fflate.zipSync, hoje: HOJE });
      abrirIncrementarCaderno(material());
      const d = ultimo();
      escolherArquivos(d.querySelector('#cadernoEnviado'), [arquivoEpub(bytes, 'leve.epub')]);
      await vi.waitFor(() => expect(d.querySelector('[data-refazer-json]')).not.toBeNull());
      d.querySelector('[data-refazer-json]').click();
      await vi.waitFor(() => expect(dialogos()).toHaveLength(2));
      responder('nao');
      await vi.waitFor(() => expect(d.querySelector('[data-refazer-json]').disabled).toBe(false));
      expect(d.querySelector('[data-aguardando-json]')).not.toBeNull();

      // Arquivo que não se deixa ler: o erro aparece e a espera continua.
      const lerEpub = async () => [
        { ...quebrada(c, 'ruim.epub'), arquivo: 'leve', motivo: undefined },
      ];
      abrirIncrementarCaderno(material(), { leitores: { lerEpub } });
      const d2 = ultimo();
      escolherArquivos(d2.querySelector('#cadernoEnviado'), [
        new File(['não é zip'], 'ruim.epub', { type: 'application/epub+zip' }),
      ]);
      await vi.waitFor(() => expect(d2.querySelector('[data-refazer-json]')).not.toBeNull());
      d2.querySelector('[data-refazer-json]').click();
      await vi.waitFor(() => expect(toast.erro).toHaveBeenCalled());
      expect(d2.querySelector('[data-aguardando-json]')).not.toBeNull();
    });

    test('o botão de incrementar não age sem um Caderno pronto', () => {
      const fechado = abrirIncrementarCaderno(material());
      const botao = ultimo().querySelector('[data-incrementar-caderno]');
      botao.disabled = false;
      botao.click();
      expect(ultimo().querySelector('[data-incrementar-caderno]')).toBe(botao);
      ultimo().querySelector('[data-fechar]').click();
      return expect(fechado).resolves.toBeNull();
    });

    test('clique no painel fora dos botões de baixar não baixa nada', () => {
      const baixar = vi.fn();
      const { dialogo } = mostrarNovaVersao(caderno(), { opcoesDownload: { baixar, ...libs } });
      dialogo.querySelector('[data-download-caderno] summary, [data-download-caderno]').click();
      expect(baixar).not.toHaveBeenCalled();
    });
  });
});

describe('valores de borda dos módulos do Caderno', () => {
  // Base64 válido, declarado como PNG, mas sem a assinatura de PNG.
  const CAPA_CORROMPIDA = 'data:image/png;base64,QUJDREVGR0hJSktMTU5PUA==';

  beforeEach(() => {
    settings.set('idiomaInterface', 'pt-BR');
    for (const tipo of ['info', 'sucesso', 'erro', 'aviso']) {
      vi.spyOn(toast, tipo).mockImplementation(() => {});
    }
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    document.querySelectorAll('dialog').forEach((d) => d.remove());
    vi.restoreAllMocks();
  });

  test('variante da lição sem material ou com idioma desconhecido', () => {
    expect(varianteDaLicao(undefined, 'en-GB')).toBe('en-GB');
    expect(varianteDaLicao({ idioma: 'xx' }, 'xx-YY')).toBeNull();
  });

  test('mensagem de erro sem texto fica vazia', () => {
    expect(mensagemErroCaderno(new Error(''), 'pt-BR')).toBe('');
  });

  test('criador só com espaços fica de fora; data de recuperação inválida é recusada', () => {
    const caderno = criarNovoCaderno(
      { titulo: 'Inglês', idioma: 'en', criador: '   ' },
      {
        titulo: 'Viagem',
        conteudo: { tipo: TIPOS.PALAVRAS, idioma: 'en-US', itens: ['ticket'] },
      }
    );
    expect(caderno).not.toHaveProperty('criador');
    expect(erroDe(() => validarCaderno({ ...caderno, recuperadoEm: 'ontem' })).motivo).toBe('data');
  });

  test('Caderno com mais lições que o limite é recusado', () => {
    const caderno = novo();
    const sessoes = Array.from({ length: MAXIMO_SESSOES + 1 }, () => caderno.sessoes[0]);
    expect(erroDe(() => validarCaderno({ ...caderno, sessoes })).motivo).toBe('muitasSessoes');
  });

  test('idioma pelo nome: nome desconhecido não dá idioma', () => {
    expect(idiomaBasePeloNome('Klingon', rotulosRecuperacao('pt-BR'))).toBeNull();
  });

  test('data em calendário com era (que o app não gera) não é lida', () => {
    const idioma = 'ja-JP-u-ca-japanese';
    const texto = new Intl.DateTimeFormat(idioma, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date(2026, 10, 22));
    expect(lerDataLocal(texto, idioma, 'extenso')).toBeNull();
  });

  test('nome do idioma: código desconhecido aparece como está', () => {
    expect(nomeIdiomaCaderno('xx', 'pt-BR')).toBe('xx');
    abrirCriarCaderno(material({ idioma: 'xx' }));
    expect(document.querySelector('[data-idioma-caderno]').textContent).toBe('xx');
  });

  test('erro sem mensagem na leitura do envio usa a mensagem de outro arquivo', async () => {
    const lerPdf = async () => {
      throw new Error('');
    };
    const { erros } = await lerCadernoEnviado([arquivoPdf()], { lerPdf });
    expect(erros).toEqual([MENSAGENS_CADERNO.outroArquivo]);
  });

  test('incrementar com a data de hoje padrão', async () => {
    const fechado = abrirIncrementarCaderno(material({ titulo: 'Hotel' }));
    const d = document.querySelector('dialog');
    const entrada = d.querySelector('#cadernoEnviado');
    Object.defineProperty(entrada, 'files', { configurable: true, value: [arquivoJson(novo())] });
    entrada.dispatchEvent(new Event('change'));
    const botao = d.querySelector('[data-incrementar-caderno]');
    await vi.waitFor(() => expect(botao.disabled).toBe(false));
    botao.click();
    expect((await fechado).sessoes).toHaveLength(2);
  });

  describe('painel de download', () => {
    const painelCom = (escolha) => {
      const div = document.createElement('div');
      render(div, htmlDownloadCaderno('borda', escolha));
      document.body.append(div);
      return div.querySelector('[data-download-caderno]');
    };

    test('"só o Caderno" já começa com o aviso; sem jeito marcado vale o padrão', () => {
      const painel = painelCom({ jeito: JEITOS_GUARDAR.SO_CADERNO, formatos: ['pdf'] });
      expect(painel.querySelector('[data-aviso-separados]').hidden).toBe(false);
      painel.querySelectorAll('input[type="radio"]').forEach((r) => (r.checked = false));
      expect(lerEscolha(painel).jeito).toBe(ESCOLHA_PADRAO.jeito);
      painel.parentElement.remove();
    });

    test('avisos do arquivo viram toasts; erro sem mensagem usa o texto padrão', async () => {
      const caderno = criarCadernoDoMaterial(material(), { titulo: 'Inglês', hoje: ONTEM });
      const comCapa = validarCaderno({ ...caderno, imagemCapa: CAPA_CORROMPIDA });
      const painel = painelCom(ESCOLHA_PADRAO);
      const botao = painel.querySelector('[data-baixar="pdf"]');
      const baixar = vi.fn();
      const ok = await baixarDoPainel(painel, botao, comCapa, { hoje: HOJE, baixar, ...libs });
      expect(ok.avisos).toEqual([AVISOS_CADERNO_PDF.capa]);
      expect(toast.aviso).toHaveBeenCalledWith(AVISOS_CADERNO_PDF.capa);

      const falhou = await baixarDoPainel(painel, botao, caderno, {
        baixar,
        carregarJsPDF: async () => {
          throw new Error('');
        },
      });
      expect(falhou).toBeNull();
      expect(toast.erro).toHaveBeenCalledWith('Não foi possível baixar os arquivos do Caderno.');
      painel.parentElement.remove();
    });
  });
});

describe('textos nos 8 idiomas', () => {
  const semIcone = (texto) => texto.replace(/^(\p{Extended_Pictographic}|[➕])️?\s+/u, '');
  const textos = [
    ...Object.values(TEXTOS_CRIAR_CADERNO).map(semIcone),
    MENSAGENS_CADERNO.idiomaLicao,
    MENSAGENS_CADERNO.outroIdioma,
    MENSAGENS_MATERIAL.naoConvertivel,
    MENSAGENS_ENVIO.varios,
    AVISO_FALTOU_NO_ZIP,
    'Português',
    'Inglês',
    'Chinês',
  ];
  const idiomas = Object.keys(IDIOMAS_INTERFACE).filter((idioma) => idioma !== 'pt-BR');

  test.each(idiomas)('%s: todos os textos novos traduzidos', (idioma) => {
    const faltando = textos.filter((texto) => traduzir(texto, idioma) === texto);
    // "Caderno de Estudos" e "Idioma"/"Italiano" coincidem em alguns idiomas.
    const iguaisPermitidos = new Set(['Idioma', 'Cancelar']);
    expect(faltando.filter((t) => !iguaisPermitidos.has(t))).toEqual([]);
  });

  test('a mensagem de outro idioma nos 8 idiomas usa os nomes traduzidos', () => {
    const erro = erroDe(() =>
      incrementarComMaterial(novo(), material({ idioma: 'ja-JP', itens: ['ねこ'] }))
    );
    for (const idioma of Object.keys(IDIOMAS_INTERFACE)) {
      const mensagem = mensagemErroCaderno(erro, idioma);
      expect(mensagem).not.toContain('{');
      expect(mensagem.toLocaleLowerCase(idioma)).toContain(
        traduzir('Japonês', idioma).toLocaleLowerCase(idioma)
      );
    }
  });
});
