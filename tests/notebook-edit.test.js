/**
 * Editar lições do Caderno (Prompt 13, fases P5d, P5e e P5h): comparação de itens
 * (Decisão 19), editar campos, remover e acrescentar itens, parágrafos novos no Texto com a
 * tradução alinhada, variante da lição (Decisão 22), versão nova e dia de estudo
 * (Decisão 9), aviso "lição editada", lista da tela Revisar com o botão "Editar", diálogo,
 * ida e volta pelo PDF e pelo EPUB e os textos nos 8 idiomas.
 */
import { montarTela } from './helpers/screens.js';
import * as fflate from 'fflate';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

vi.mock('../js/epub/libs.js', async (importOriginal) => ({
  ...(await importOriginal()),
  obterFflate: async () => fflate,
}));

// pdf.js de mentira: devolve as propriedades do PDF, onde fica o JSON do Caderno completo.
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
const { ErroCaderno, MENSAGENS_CADERNO, validarCaderno } = await import('../js/study/notebook.js');
const { criarCadernoDoMaterial, incrementarComMaterial, situacaoNovaVersao } =
  await import('../js/study/notebook-material.js');
const { EVENTOS_ESTUDO, STATUS_CADERNO } = await import('../js/study/notebook-study.js');
const {
  MENSAGENS_EDICAO,
  chaveItem,
  editarLicao,
  itensRepetidos,
  linhasPreenchidas,
  mesmoItem,
  trechosNovos,
} = await import('../js/study/notebook-edit.js');
const { dividirParaLeitura } = await import('../js/text/extract.js');
const { lerCadernoEnviado, situacaoEnvio } = await import('../js/services/uploaded-notebook.js');
const { gerarEpubCaderno } = await import('../js/epub/notebook.js');
const { copiaCompletaEpub, copiaCompletaPdf } = await import('./helpers/notebook-copy.js');
const { aplicarIdiomaInterface, traduzir } = await import('../js/services/i18n.js');
const { settings } = await import('../js/services/settings.js');
const { toast } = await import('../js/ui/toast.js');
const { htmlListaLicoes } = await import('../js/ui/notebookActions.js');
const { TEXTOS_EDITAR_LICAO, abrirEditarLicao } = await import('../js/ui/notebookEdit.js');
const { ReviewScreen, _limparMateriaisAbertos } = await import('../js/screens/ReviewScreen.js');

const HOJE = new Date(2026, 11, 5, 18, 56);
const ONTEM = new Date(2026, 11, 4, 9, 0);
const libs = { carregarJsPDF: async () => jsPDF, carregarZip: async () => fflate };

const PROGRESSO = { revisadoEm: '2026-12-01', revisarEm: '2026-12-08', nivel: 'fraca' };

/** Material de Palavras com progresso, significado, nota e contexto. */
const palavras = (dados = {}) => ({
  tipo: TIPOS.PALAVRAS,
  titulo: 'Viagem',
  idioma: 'en-US',
  itens: ['ticket', 'train', 'lorry'],
  significados: ['bilhete', '', 'caminhão'],
  notas: ['', 'nota do trem', ''],
  contextos: ['Buy a ticket.', '', ''],
  traducao: ['bilhete', 'trem', 'caminhão'],
  progresso: [PROGRESSO, null, null],
  favoritos: [true, false, false],
  ...dados,
});

const frases = () => ({
  tipo: TIPOS.FRASES,
  titulo: 'Frases',
  idioma: 'en-US',
  itens: ['Good morning.', 'See you later.'],
  significados: ['Bom dia.', ''],
});

const TEXTO = 'I like trains. They are fast.';
const texto = (dados = {}) => ({
  tipo: TIPOS.TEXTO,
  titulo: 'Trens',
  idioma: 'en-US',
  texto: TEXTO,
  traducaoAlinhada: ['Eu gosto de trens.', 'Eles são rápidos.'],
  marcacoesTexto: [1],
  ...dados,
});

/** Caderno com uma lição de Palavras (ontem), uma de Frases e uma de Texto. */
function caderno() {
  let c = criarCadernoDoMaterial(palavras(), { titulo: 'Inglês', hoje: ONTEM });
  c = incrementarComMaterial(c, frases(), { hoje: ONTEM });
  return incrementarComMaterial(c, texto(), { hoje: ONTEM });
}
const id = (c, posicao) => c.sessoes[posicao].id;

function erroDe(funcao) {
  try {
    funcao();
  } catch (erro) {
    return erro;
  }
  throw new Error('deveria ter falhado');
}

const arquivoJson = (dados, nome = 'caderno.json') =>
  new File([JSON.stringify(dados)], nome, { type: 'application/json' });
const arquivoPdf = () => new File([new Uint8Array(8)], 'c.pdf', { type: 'application/pdf' });
const arquivoEpub = (bytes) => new File([bytes], 'c.epub', { type: 'application/epub+zip' });

describe('comparação de itens (Decisão 19)', () => {
  test('maiúsculas e espaços das pontas não diferenciam; acentos diferenciam', () => {
    expect(mesmoItem('Lorry', ' lorry ')).toBe(true);
    expect(mesmoItem('café', 'CAFÉ')).toBe(true);
    expect(mesmoItem('café', 'cafe')).toBe(false);
    expect(mesmoItem('ice cream', 'ice  cream')).toBe(false);
  });

  test('"é" composto e decomposto são o mesmo item; valor ausente vira texto vazio', () => {
    expect(mesmoItem('café', 'café')).toBe(true);
    expect(chaveItem(undefined)).toBe('');
    expect(chaveItem(null)).toBe('');
  });

  test('repetidos com os existentes e entre os novos, na ordem em que aparecem', () => {
    expect(itensRepetidos(['ticket'], ['Ticket', 'bus', ' BUS', 'car'])).toEqual([
      'Ticket',
      ' BUS',
    ]);
    expect(itensRepetidos([], [])).toEqual([]);
  });

  test('linhas preenchidas: aparadas e sem as vazias, com quebra do Windows', () => {
    expect(linhasPreenchidas(' a \r\n\n b\n  ')).toEqual(['a', 'b']);
    expect(linhasPreenchidas(undefined)).toEqual([]);
  });
});

describe('Palavras e Frases (P5d)', () => {
  test('editar significado, nota e contexto mantém o progresso e os favoritos', () => {
    const c = caderno();
    const editado = editarLicao(
      c,
      id(c, 0),
      { campos: [{ indice: 1, significado: ' trem ', nota: '', contexto: 'Take the train.' }] },
      { hoje: HOJE }
    );
    const conteudo = editado.sessoes[0].conteudo;
    expect(conteudo.significados).toEqual(['bilhete', 'trem', 'caminhão']);
    expect(conteudo.notas).toBeUndefined();
    expect(conteudo.contextos).toEqual(['Buy a ticket.', 'Take the train.', '']);
    expect(conteudo.progresso).toEqual([PROGRESSO, null, null]);
    expect(conteudo.favoritos).toEqual([true, false, false]);
    expect(conteudo.traducao).toEqual(['bilhete', 'trem', 'caminhão']);
  });

  test('remover itens leva os campos e o progresso junto; os que ficam mantêm os seus', () => {
    const c = caderno();
    const editado = editarLicao(c, id(c, 0), { remover: [1] }, { hoje: HOJE });
    const conteudo = editado.sessoes[0].conteudo;
    expect(conteudo.itens).toEqual(['ticket', 'lorry']);
    expect(conteudo.significados).toEqual(['bilhete', 'caminhão']);
    expect(conteudo.progresso).toEqual([PROGRESSO, null]);
    expect(conteudo.favoritos).toEqual([true, false]);
    expect(conteudo.traducao).toEqual(['bilhete', 'caminhão']);
  });

  test('acrescentar itens: entram no fim, sem progresso e sem tradução', () => {
    const c = caderno();
    const editado = editarLicao(c, id(c, 0), { acrescentar: [' bus ', '', 'car'] }, { hoje: HOJE });
    const conteudo = editado.sessoes[0].conteudo;
    expect(conteudo.itens).toEqual(['ticket', 'train', 'lorry', 'bus', 'car']);
    expect(conteudo.progresso).toEqual([PROGRESSO, null, null, null, null]);
    expect(conteudo.traducao).toEqual(['bilhete', 'trem', 'caminhão', '', '']);
  });

  test('item repetido é recusado: com a lição, entre os novos e no plural de Frases', () => {
    const c = caderno();
    const erro = erroDe(() => editarLicao(c, id(c, 0), { acrescentar: [' Lorry '] }));
    expect(erro).toBeInstanceOf(ErroCaderno);
    expect(erro.message).toBe(MENSAGENS_EDICAO.palavraRepetida);
    expect(erro.valores).toEqual({ repetidos: ['Lorry'] });
    expect(erroDe(() => editarLicao(c, id(c, 0), { acrescentar: ['bus', 'BUS'] })).message).toBe(
      MENSAGENS_EDICAO.palavraRepetida
    );
    expect(erroDe(() => editarLicao(c, id(c, 1), { acrescentar: ['good morning.'] })).message).toBe(
      MENSAGENS_EDICAO.fraseRepetida
    );
  });

  test('remover e acrescentar o mesmo item na mesma edição é permitido (volta sem progresso)', () => {
    const c = caderno();
    const editado = editarLicao(c, id(c, 0), { remover: [0], acrescentar: ['Ticket'] });
    const conteudo = editado.sessoes[0].conteudo;
    expect(conteudo.itens).toEqual(['train', 'lorry', 'Ticket']);
    expect(conteudo.progresso).toBeUndefined();
  });

  test('a lição não pode ficar vazia; índice fora da lição é recusado', () => {
    const c = caderno();
    expect(erroDe(() => editarLicao(c, id(c, 0), { remover: [0, 1, 2] })).message).toBe(
      MENSAGENS_EDICAO.licaoVazia
    );
    expect(erroDe(() => editarLicao(c, id(c, 0), { remover: [7] })).message).toBe(
      MENSAGENS_EDICAO.item
    );
    expect(
      erroDe(() => editarLicao(c, id(c, 0), { campos: [{ indice: 9, nota: 'x' }] })).message
    ).toBe(MENSAGENS_EDICAO.item);
  });

  test('contexto só em Palavras; Frases edita significado e nota', () => {
    const c = caderno();
    expect(
      erroDe(() => editarLicao(c, id(c, 1), { campos: [{ indice: 0, contexto: 'x' }] })).message
    ).toBe(MENSAGENS_EDICAO.modo);
    const editado = editarLicao(c, id(c, 1), { campos: [{ indice: 1, nota: 'despedida' }] });
    expect(editado.sessoes[1].conteudo.notas).toEqual(['', 'despedida']);
    expect(editado.sessoes[1].conteudo).not.toHaveProperty('traducao');
  });
});

describe('Texto (P5e)', () => {
  test('parágrafos novos no fim: os trechos antigos, as marcações e a tradução continuam', () => {
    const c = caderno();
    const editado = editarLicao(
      c,
      id(c, 2),
      { paragrafos: '  Buses are slow.  ', traducaoParagrafos: 'Ônibus são lentos.\n' },
      { hoje: HOJE }
    );
    const conteudo = editado.sessoes[2].conteudo;
    expect(conteudo.texto).toBe(`${TEXTO}\n\nBuses are slow.`);
    const trechos = dividirParaLeitura(conteudo.texto, { idioma: 'en-US' });
    expect(trechos.slice(0, 2)).toEqual(dividirParaLeitura(TEXTO, { idioma: 'en-US' }));
    expect(conteudo.marcacoesTexto).toEqual([1]);
    expect(conteudo.traducaoAlinhada).toEqual([
      'Eu gosto de trens.',
      'Eles são rápidos.',
      'Ônibus são lentos.',
    ]);
  });

  test('com tradução alinhada, cada trecho novo pede a sua tradução', () => {
    const c = caderno();
    const conteudo = c.sessoes[2].conteudo;
    expect(trechosNovos(conteudo, 'One. Two.')).toBe(2);
    expect(trechosNovos(conteudo, '   ')).toBe(0);
    expect(trechosNovos(conteudo, undefined)).toBe(0);
    const erro = erroDe(() =>
      editarLicao(c, id(c, 2), { paragrafos: 'One. Two.', traducaoParagrafos: 'Um.' })
    );
    expect(erro.message).toBe(
      'Escreva uma tradução para cada trecho novo: 2 no total, uma por linha.'
    );
    expect(erro.valores).toEqual({ n: 2 });
  });

  test('sem tradução alinhada, os parágrafos entram sem pedir tradução', () => {
    const c = incrementarComMaterial(caderno(), texto({ traducaoAlinhada: undefined }), {
      hoje: ONTEM,
    });
    const editado = editarLicao(c, id(c, 3), { paragrafos: 'Buses are slow.' });
    expect(editado.sessoes[3].conteudo).not.toHaveProperty('traducaoAlinhada');
    expect(editado.sessoes[3].conteudo.texto).toContain('Buses are slow.');
  });

  test('edição de itens no Texto e parágrafos em Palavras são recusados', () => {
    const c = caderno();
    expect(erroDe(() => editarLicao(c, id(c, 2), { remover: [0] })).message).toBe(
      MENSAGENS_EDICAO.modo
    );
    expect(erroDe(() => editarLicao(c, id(c, 0), { paragrafos: 'Oi.' })).message).toBe(
      MENSAGENS_EDICAO.modo
    );
    // Parágrafo só com espaços não conta: sem mudança.
    expect(erroDe(() => editarLicao(c, id(c, 0), { paragrafos: '  ' })).message).toBe(
      MENSAGENS_EDICAO.semMudanca
    );
  });
});

describe('variante, versão nova e dia de estudo (Decisão 22, Decisão 9)', () => {
  test('trocar a variante mantém o progresso; o idioma do Caderno não muda', () => {
    const c = caderno();
    const editado = editarLicao(c, id(c, 0), { variante: 'en-GB' }, { hoje: HOJE });
    expect(editado.idioma).toBe('en');
    expect(editado.sessoes[0].conteudo).toMatchObject({ idioma: 'en-GB', idiomaOrigem: 'en-GB' });
    expect(editado.sessoes[0].conteudo.progresso).toEqual([PROGRESSO, null, null]);
  });

  test('variante de outro idioma ou desconhecida é recusada', () => {
    const c = caderno();
    for (const variante of ['es-ES', 'xx-XX']) {
      expect(erroDe(() => editarLicao(c, id(c, 0), { variante })).message).toBe(
        MENSAGENS_CADERNO.idiomaLicao
      );
    }
  });

  test('versão +1, data de hoje e o dia de estudo uma vez só; etapa e datas da lição ficam', () => {
    const c = caderno();
    const antes = c.sessoes[0];
    const editado = editarLicao(c, id(c, 0), { acrescentar: ['bus'] }, { hoje: HOJE });
    expect(editado.versaoConteudo).toBe(c.versaoConteudo + 1);
    expect(editado.dataAtualizacao).toBe('2026-12-05');
    expect(editado.diasEstudo).toEqual(['2026-12-04', '2026-12-05']);
    const depois = editado.sessoes[0];
    expect(depois).toMatchObject({
      id: antes.id,
      titulo: antes.titulo,
      dataCriacao: antes.dataCriacao,
      dataRevisao: antes.dataRevisao,
      etapaRevisao: antes.etapaRevisao,
    });
    expect(depois.conteudo.revisao).toBeNull();
    // Outra edição no mesmo dia: versão nova, sem repetir o dia.
    const deNovo = editarLicao(editado, id(c, 0), { acrescentar: ['car'] }, { hoje: HOJE });
    expect(deNovo.versaoConteudo).toBe(c.versaoConteudo + 2);
    expect(deNovo.diasEstudo).toEqual(['2026-12-04', '2026-12-05']);
    expect(validarCaderno(deNovo)).toEqual(deNovo);
  });

  test('o Caderno recebido não muda; as outras lições ficam iguais', () => {
    const c = caderno();
    const copia = structuredClone(c);
    const editado = editarLicao(c, id(c, 0), { acrescentar: ['bus'] });
    expect(c).toEqual(copia);
    expect(editado.sessoes.slice(1)).toEqual(c.sessoes.slice(1));
  });

  test('lição desconhecida, nada alterado e Caderno inválido são recusados', () => {
    const c = caderno();
    expect(erroDe(() => editarLicao(c, 'nao-existe')).message).toBe(MENSAGENS_EDICAO.semLicao);
    expect(erroDe(() => editarLicao(c, id(c, 0))).message).toBe(MENSAGENS_EDICAO.semMudanca);
    expect(erroDe(() => editarLicao(c, id(c, 0), { variante: 'en-US', campos: [] })).message).toBe(
      MENSAGENS_EDICAO.semMudanca
    );
    expect(erroDe(() => editarLicao({ formato: 'outro' }, 'x'))).toBeInstanceOf(ErroCaderno);
  });

  test('aviso "lição editada" com as revisões pendentes e o status', () => {
    const c = caderno(); // lições de ontem, com revisão para hoje
    const editado = editarLicao(c, id(c, 0), { acrescentar: ['bus'] }, { hoje: HOJE });
    const situacao = situacaoNovaVersao(editado, {
      hoje: HOJE,
      evento: EVENTOS_ESTUDO.licaoEditada,
    });
    expect(situacao.evento).toBe('licaoEditada');
    expect(situacao.aviso).toBe('Lição editada, mas falta revisar 3 lições');
    expect(situacao.status).toBe(STATUS_CADERNO.estudouComHoje);
  });
});

describe('ida e volta: JSON, PDF e EPUB (P5h)', () => {
  beforeEach(() => {
    pdfFalso.keywords = '';
  });

  const editado = () => {
    const c = caderno();
    let e = editarLicao(c, id(c, 0), { remover: [2], acrescentar: ['bus'] }, { hoje: HOJE });
    e = editarLicao(e, id(c, 2), { paragrafos: 'Buses are slow.', traducaoParagrafos: 'Lentos.' });
    return editarLicao(e, id(c, 1), { variante: 'en-GB' }, { hoje: HOJE });
  };
  const reaberto = async (arquivo) =>
    situacaoEnvio((await lerCadernoEnviado([arquivo])).estado).aberto.caderno;

  test('JSON reaberto igual ao editado', async () => {
    const c = editado();
    expect(await reaberto(arquivoJson(c))).toEqual(c);
  });

  test('PDF completo reaberto igual ao editado', async () => {
    const c = editado();
    pdfFalso.keywords = (await copiaCompletaPdf(c, HOJE)).marcador;
    expect(await reaberto(arquivoPdf())).toEqual(c);
  });

  test('EPUB completo reaberto igual ao editado', async () => {
    const c = editado();
    const copia = await copiaCompletaEpub(c, HOJE);
    const { bytes } = gerarEpubCaderno(c, { zipSync: fflate.zipSync, copia, hoje: HOJE });
    expect(await reaberto(arquivoEpub(bytes))).toEqual(c);
  });
});

describe('interface: lista de lições e diálogo "Editar lição"', () => {
  const dialogos = () => [...document.querySelectorAll('dialog')];
  const ultimo = () => dialogos().at(-1);
  const responder = (valor) => {
    const d = ultimo();
    d.returnValue = valor;
    d.dispatchEvent(new Event('close'));
  };
  const lista = (c, opcoes) => {
    const div = document.createElement('div');
    div.innerHTML = String(htmlListaLicoes(c, 'pt-BR', opcoes));
    return div;
  };
  const digitar = (elemento, valor) => {
    elemento.value = valor;
    elemento.dispatchEvent(new Event('input', { bubbles: true }));
  };

  beforeEach(() => {
    settings.set('idiomaInterface', 'pt-BR');
    for (const tipo of ['info', 'sucesso', 'erro', 'aviso']) {
      vi.spyOn(toast, tipo).mockImplementation(() => {});
    }
  });

  afterEach(() => {
    dialogos().forEach((d) => d.remove());
    vi.restoreAllMocks();
  });

  test('lista com as datas de cada lição; botão "Editar" só quando pedido', () => {
    const c = caderno();
    const sem = lista(c);
    expect(sem.querySelector('[data-datas-licao]').textContent).toBe(
      'Criado em: 4 de dez. de 2026 · Revisar em: 5 de dez. de 2026'
    );
    expect(sem.querySelector('[data-editar-licao]')).toBeNull();
    const com = lista(c, { editar: { caderno: 2 } });
    const botoes = [...com.querySelectorAll('[data-editar-licao]')];
    expect(botoes.map((b) => b.dataset.editarLicao)).toEqual(c.sessoes.map((s) => s.id));
    expect(botoes.every((b) => b.dataset.caderno === '2')).toBe(true);
    expect(botoes[0].textContent.trim()).toBe('✏️ Editar');
    expect(botoes[0].getAttribute('aria-label')).toBe('Editar · Lição 1');
    const ingles = document.createElement('div');
    ingles.innerHTML = String(htmlListaLicoes(c, 'en-US', { editar: { caderno: 0 } }));
    expect(ingles.querySelector('[data-editar-licao]').getAttribute('aria-label')).toBe(
      `${traduzir('✏️ Editar', 'en-US').replace(/^\S+\s+/, '')} · ${traduzir('Lição 1', 'en-US')}`
    );
  });

  test('Palavras: campos, remover com confirmação e acrescentar; a versão nova é a editada', async () => {
    const c = caderno();
    const aoSalvar = vi.fn();
    const fechado = abrirEditarLicao(c, id(c, 0), { hoje: () => HOJE, aoSalvar });
    const d = ultimo();
    expect(d.querySelector('.dialogo__titulo').textContent).toBe('Editar lição');
    expect(d.querySelector('#cadernoVariante').value).toBe('en-US');
    const linhas = [...d.querySelectorAll('[data-item-licao]')];
    expect(linhas.map((l) => l.querySelector('.licao-item__texto').textContent)).toEqual([
      'ticket',
      'train',
      'lorry',
    ]);
    expect(linhas[0].querySelector('[data-campo="significado"]').value).toBe('bilhete');
    expect(linhas[0].querySelector('[data-campo="contexto"]').value).toBe('Buy a ticket.');

    linhas[1].querySelector('[data-campo="significado"]').value = 'trem';
    linhas[2].querySelector('[data-remover]').checked = true;
    d.querySelector('[data-novos-itens]').value = 'bus\n\n car ';
    d.querySelector('[data-salvar-edicao]').click();
    await vi.waitFor(() => expect(dialogos()).toHaveLength(2));
    expect(ultimo().querySelector('.dialogo__titulo').textContent).toBe('Remover itens?');
    expect(ultimo().textContent).toContain(TEXTOS_EDITAR_LICAO.removerUm);
    responder('sim');

    const resultado = await fechado;
    expect(resultado.sessoes[0].conteudo.itens).toEqual(['ticket', 'train', 'bus', 'car']);
    expect(resultado.sessoes[0].conteudo.significados).toEqual(['bilhete', 'trem', '', '']);
    expect(aoSalvar).toHaveBeenCalledWith(resultado);
    expect(toast.sucesso).toHaveBeenCalledWith('Lição editada.');
    const versao = ultimo();
    expect(versao.querySelector('[data-nova-versao]')).not.toBeNull();
    expect(versao.querySelector('[data-aviso-pendentes]').textContent).toContain(
      'Lição editada, mas falta revisar 3 lições'
    );
  });

  test('cancelar a remoção não salva; o erro aparece no diálogo, que continua aberto', async () => {
    const c = caderno();
    const fechado = abrirEditarLicao(c, id(c, 0), { hoje: () => HOJE });
    const d = ultimo();
    for (const caixa of d.querySelectorAll('[data-remover]')) caixa.checked = true;
    d.querySelector('[data-salvar-edicao]').click();
    await vi.waitFor(() => expect(dialogos()).toHaveLength(2));
    expect(ultimo().textContent).toContain(
      'Os 3 itens marcados serão apagados desta lição na versão nova.'
    );
    responder('');
    await vi.waitFor(() => expect(dialogos()).toHaveLength(1));
    expect(d.querySelector('[data-status-caderno]').textContent).toBe('');

    d.querySelector('[data-salvar-edicao]').click();
    await vi.waitFor(() => expect(dialogos()).toHaveLength(2));
    responder('sim');
    await vi.waitFor(() =>
      expect(d.querySelector('[data-status-caderno]').textContent).toBe(MENSAGENS_EDICAO.licaoVazia)
    );
    expect(d.isConnected).toBe(true);
    d.querySelector('[data-fechar]').click();
    expect(await fechado).toBeNull();
  });

  test('salvar sem mudar nada mostra o aviso; campo com espaços nas pontas não conta', async () => {
    const c = caderno();
    abrirEditarLicao(c, id(c, 0));
    const d = ultimo();
    d.querySelector('[data-campo="significado"]').value = ' bilhete ';
    d.querySelector('[data-salvar-edicao]').click();
    await vi.waitFor(() =>
      expect(d.querySelector('[data-status-caderno]').textContent).toBe(MENSAGENS_EDICAO.semMudanca)
    );
  });

  test('Frases: sem o campo contexto; variante trocada pelo seletor', async () => {
    const c = caderno();
    const fechado = abrirEditarLicao(c, id(c, 1), { hoje: () => HOJE });
    const d = ultimo();
    expect(d.querySelector('[data-campo="contexto"]')).toBeNull();
    expect(d.querySelectorAll('[data-campo]')).toHaveLength(4);
    d.querySelector('#cadernoVariante').value = 'en-GB';
    d.querySelector('[data-salvar-edicao]').click();
    expect((await fechado).sessoes[1].conteudo.idioma).toBe('en-GB');
  });

  test('Texto: contagem dos trechos novos e tradução de cada um', async () => {
    const c = caderno();
    const fechado = abrirEditarLicao(c, id(c, 2), { hoje: () => HOJE });
    const d = ultimo();
    expect(d.querySelector('[data-novos-itens]')).toBeNull();
    const contagem = d.querySelector('[data-contagem-trechos]');
    expect(contagem.textContent).toBe('Trechos novos: 0');
    digitar(d.querySelector('[data-novos-paragrafos]'), 'One. Two.');
    expect(contagem.textContent).toBe('Trechos novos: 2');
    d.querySelector('[data-traducao-novos]').value = 'Um.';
    d.querySelector('[data-salvar-edicao]').click();
    expect(d.querySelector('[data-status-caderno]').textContent).toBe(
      'Escreva uma tradução para cada trecho novo: 2 no total, uma por linha.'
    );
    d.querySelector('[data-traducao-novos]').value = 'Um.\nDois.';
    d.querySelector('[data-salvar-edicao]').click();
    const resultado = await fechado;
    expect(resultado.sessoes[2].conteudo.traducaoAlinhada).toHaveLength(4);
    expect(resultado.sessoes[2].conteudo.marcacoesTexto).toEqual([1]);
  });

  test('Texto sem tradução alinhada e idioma de uma variante: sem tradução e sem seletor', async () => {
    const c = validarCaderno(
      criarCadernoDoMaterial(texto({ idioma: 'es-ES', traducaoAlinhada: undefined }), {
        hoje: ONTEM,
      })
    );
    const fechado = abrirEditarLicao(c, id(c, 0), { hoje: () => HOJE });
    const d = ultimo();
    expect(d.querySelector('[data-traducao-novos]')).toBeNull();
    expect(d.querySelector('[data-contagem-trechos]')).toBeNull();
    expect(d.querySelector('#cadernoVariante')).toBeNull();
    expect(d.textContent).not.toContain(TEXTOS_EDITAR_LICAO.ajudaVariante);
    d.querySelector('[data-novos-paragrafos]').value = 'Los autobuses son lentos.';
    d.querySelector('[data-salvar-edicao]').click();
    const resultado = await fechado;
    expect(resultado.sessoes[0].conteudo.texto).toBe(`${TEXTO}\n\nLos autobuses son lentos.`);
    expect(resultado.sessoes[0].conteudo.idioma).toBe('es-ES');
  });

  test('lição que não está no Caderno: erro e nada abre', async () => {
    expect(await abrirEditarLicao(caderno(), 'nao-existe')).toBeNull();
    expect(toast.erro).toHaveBeenCalledWith(MENSAGENS_EDICAO.semLicao);
    expect(dialogos()).toHaveLength(0);
  });

  test('o EPUB da versão editada leva o aviso "lição editada" no painel', async () => {
    const c = caderno();
    const baixados = [];
    abrirEditarLicao(c, id(c, 0), {
      hoje: () => HOJE,
      opcoesDownload: { baixar: (blob, nome) => baixados.push({ blob, nome }), ...libs },
    });
    ultimo().querySelector('[data-novos-itens]').value = 'bus';
    ultimo().querySelector('[data-salvar-edicao]').click();
    const versao = ultimo();
    const painel = versao.querySelector('[data-download-caderno]');
    painel.querySelector('input[value="epub"]').checked = true;
    painel.dispatchEvent(new Event('change', { bubbles: true }));
    versao.querySelector('[data-baixar="epub"]').click();
    await vi.waitFor(() => expect(baixados).toHaveLength(1));
    const arquivos = fflate.unzipSync(new Uint8Array(await baixados[0].blob.arrayBuffer()));
    expect(fflate.strFromU8(arquivos['OEBPS/painel.xhtml'])).toContain(
      'Lição editada, mas falta revisar 3 lições'
    );
  });

  test('tela Revisar: editar troca o Caderno da lista e mostra o selo', async () => {
    _limparMateriaisAbertos();
    const raiz = document.createElement('div');
    document.body.append(raiz);
    montarTela(new ReviewScreen(), raiz);
    const entrada = raiz.querySelector('#entradaArquivos');
    Object.defineProperty(entrada, 'files', {
      configurable: true,
      value: [arquivoJson(caderno())],
    });
    entrada.dispatchEvent(new Event('change'));
    await vi.waitFor(() => expect(raiz.querySelector('[data-editar-licao]')).not.toBeNull());
    expect(raiz.querySelectorAll('[data-editar-licao]')).toHaveLength(3);
    expect(raiz.querySelector('[data-selo-editado]')).toBeNull();
    expect(raiz.querySelector('[data-licoes-caderno]').open).toBe(false);

    raiz.querySelector('[data-editar-licao]').click();
    ultimo().querySelector('[data-novos-itens]').value = 'bus';
    ultimo().querySelector('[data-salvar-edicao]').click();
    await vi.waitFor(() => expect(raiz.querySelector('[data-selo-editado]')).not.toBeNull());
    expect(raiz.querySelector('[data-selo-editado]').textContent).toBe(
      TEXTOS_EDITAR_LICAO.seloEditado
    );
    // A lista redesenhada continua com as lições à mostra, para seguir editando.
    expect(raiz.querySelector('[data-licoes-caderno]').open).toBe(true);

    // Trocar o idioma da interface redesenha a lista (datas e botões no idioma novo).
    try {
      settings.set('idiomaInterface', 'en-US');
      aplicarIdiomaInterface('en-US');
      const listaEn = raiz.querySelector('[data-lista-licoes]');
      expect(listaEn.textContent).toContain(traduzir('Criado em', 'en-US'));
      expect(listaEn.querySelector('[data-editar-licao]').textContent.trim()).toBe(
        traduzir('✏️ Editar', 'en-US')
      );
    } finally {
      settings.set('idiomaInterface', 'pt-BR');
      aplicarIdiomaInterface('pt-BR');
    }

    // A próxima edição parte da versão editada: "bus" já está na lição.
    responder('');
    raiz.querySelector('[data-editar-licao]').click();
    const d = ultimo();
    expect(d.querySelectorAll('[data-item-licao]')).toHaveLength(4);
    d.querySelector('[data-novos-itens]').value = 'BUS';
    d.querySelector('[data-salvar-edicao]').click();
    expect(d.querySelector('[data-status-caderno]').textContent).toBe(
      MENSAGENS_EDICAO.palavraRepetida
    );
    raiz.remove();
    _limparMateriaisAbertos();
  });
});

describe('textos nos 8 idiomas', () => {
  const textos = [
    ...Object.values(TEXTOS_EDITAR_LICAO),
    ...Object.values(MENSAGENS_EDICAO),
    'Criado em',
    'Revisar em',
    '✏️ Editar',
    'Lição editada, mas falta revisar 1 lição',
  ];
  const idiomas = Object.keys(IDIOMAS_INTERFACE).filter((idioma) => idioma !== 'pt-BR');

  test.each(idiomas)('%s: todos os textos traduzidos, com {n} preservado', (idioma) => {
    // "Significado", "Nota", "Contexto" e "Editar" coincidem em espanhol e italiano.
    const iguaisPermitidos = new Set(['Significado', 'Nota', 'Contexto', '✏️ Editar']);
    const faltando = textos.filter((texto) => traduzir(texto, idioma) === texto);
    expect(faltando.filter((t) => !iguaisPermitidos.has(t))).toEqual([]);
    for (const texto of textos.filter((t) => t.includes('{n}'))) {
      expect(traduzir(texto, idioma)).toContain('{n}');
    }
  });

  test('os modelos com {n} são traduzidos com o número', () => {
    for (const idioma of idiomas) {
      expect(traduzir('Trechos novos: 2', idioma)).toBe(
        traduzir('Trechos novos: {n}', idioma).replace('{n}', '2')
      );
    }
  });
});

describe('editarLicao: lição sem significados', () => {
  test('sem a lista de significados, a edição não cria uma lista vazia', () => {
    const c = criarCadernoDoMaterial(palavras({ significados: undefined }), {
      titulo: 'Inglês',
      hoje: ONTEM,
    });
    expect(c.sessoes[0].conteudo.significados).toBeUndefined();
    const editado = editarLicao(c, id(c, 0), { acrescentar: ['bus'] }, { hoje: HOJE });
    expect(editado.sessoes[0].conteudo.itens).toContain('bus');
    // Todos vazios: a lição continua sem a lista de significados.
    expect(editado.sessoes[0].conteudo.significados).toBeUndefined();
  });
});
