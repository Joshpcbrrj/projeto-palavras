import { describe, expect, test } from 'vitest';
import { APP, ETAPAS_REVISAO, TIPOS } from '../js/config.js';
import {
  ErroCaderno,
  FORMATO_CADERNO,
  MAXIMO_SESSOES,
  MENSAGENS_CADERNO,
  TAMANHO_MAXIMO_CADERNO,
  VERSAO_CADERNO,
  calcularProximaRevisao,
  criarNovoCaderno,
  incrementarSessao,
  serializarCaderno,
  validarCaderno,
} from '../js/study/caderno.js';

const HOJE = new Date(2026, 11, 3, 15, 30);
const AMANHA = new Date(2026, 11, 4, 9, 0);

const metadados = { titulo: 'Inglês básico', idioma: 'en-US' };
const sessaoPalavras = {
  conteudo: {
    tipo: TIPOS.PALAVRAS,
    titulo: 'Viagem',
    idioma: 'en-US',
    itens: ['ticket', 'station', 'train'],
    progresso: [{ nivel: 'forte' }, { nivel: 'fraca' }, null],
  },
};
const sessaoFrases = {
  titulo: 'No hotel',
  conteudo: {
    tipo: TIPOS.FRASES,
    idioma: 'en-US',
    itens: ['Good morning.', 'Where is my room?'],
  },
};
const sessaoTexto = {
  conteudo: {
    tipo: TIPOS.TEXTO,
    idioma: 'en-US',
    texto: 'The train left early. Everyone was surprised.',
  },
};

const novo = () => criarNovoCaderno(metadados, sessaoPalavras, { hoje: HOJE });

function esperarErro(funcao, chave) {
  let erro;
  try {
    funcao();
  } catch (e) {
    erro = e;
  }
  expect(erro).toBeInstanceOf(ErroCaderno);
  expect(erro.message).toBe(MENSAGENS_CADERNO[chave]);
}

function alterado(mudar) {
  const caderno = structuredClone(novo());
  mudar(caderno);
  return caderno;
}

describe('criarNovoCaderno', () => {
  test('cria metadados e a primeira sessão com revisão em 1 dia', () => {
    const caderno = novo();
    expect(caderno).toMatchObject({
      app: APP.id,
      formato: FORMATO_CADERNO,
      versao: VERSAO_CADERNO,
      versaoConteudo: 1,
      titulo: 'Inglês básico',
      idioma: 'en-US',
      dataCriacao: '2026-12-03',
      dataAtualizacao: '2026-12-03',
    });
    expect(caderno.id).toEqual(expect.any(String));
    expect(caderno.sessoes).toHaveLength(1);
    expect(caderno.sessoes[0]).toMatchObject({
      modo: TIPOS.PALAVRAS,
      titulo: 'Viagem',
      dataCriacao: '2026-12-03',
      dataRevisao: '2026-12-04',
      etapaRevisao: 0,
    });
  });

  test('o conteúdo usa o pacote do PDF, com progresso por item e sem revisão própria', () => {
    const { conteudo } = novo().sessoes[0];
    expect(conteudo.app).toBe(APP.id);
    expect(conteudo.itens).toEqual(['ticket', 'station', 'train']);
    expect(conteudo.progresso.map((p) => p?.nivel ?? null)).toEqual(['forte', 'fraca', null]);
    expect(conteudo.revisao).toBeNull();
  });

  test('criador e imagem de capa são opcionais', () => {
    expect(novo()).not.toHaveProperty('criador');
    expect(novo()).not.toHaveProperty('imagemCapa');
    const capa = 'data:image/png;base64,iVBORw0KGgo=';
    const caderno = criarNovoCaderno(
      { ...metadados, criador: '  Ana  ', imagemCapa: capa },
      sessaoPalavras
    );
    expect(caderno.criador).toBe('Ana');
    expect(caderno.imagemCapa).toBe(capa);
  });

  test('aceita frases e texto, usando o título da sessão quando informado', () => {
    expect(criarNovoCaderno(metadados, sessaoFrases).sessoes[0]).toMatchObject({
      modo: TIPOS.FRASES,
      titulo: 'No hotel',
    });
    expect(criarNovoCaderno(metadados, sessaoTexto).sessoes[0].modo).toBe(TIPOS.TEXTO);
  });

  test('erros claros nos metadados e no conteúdo', () => {
    esperarErro(() => criarNovoCaderno(null, sessaoPalavras), 'titulo');
    esperarErro(() => criarNovoCaderno({ ...metadados, titulo: '  ' }, sessaoPalavras), 'titulo');
    esperarErro(() => criarNovoCaderno({ ...metadados, idioma: 'xx' }, sessaoPalavras), 'idioma');
    esperarErro(() => criarNovoCaderno({ ...metadados, criador: 5 }, sessaoPalavras), 'corrompido');
    for (const imagemCapa of [
      'https://exemplo.com/capa.png',
      'data:image/svg+xml;base64,AA==',
      7,
    ]) {
      esperarErro(() => criarNovoCaderno({ ...metadados, imagemCapa }, sessaoPalavras), 'capa');
    }
    esperarErro(() => criarNovoCaderno(metadados, null), 'conteudo');
    esperarErro(() => criarNovoCaderno(metadados, {}), 'conteudo');
    esperarErro(
      () => criarNovoCaderno(metadados, { conteudo: { tipo: TIPOS.PALAVRAS, itens: [] } }),
      'conteudo'
    );
  });

  test('não modifica os objetos recebidos', () => {
    const meta = structuredClone(metadados);
    const sessao = structuredClone(sessaoPalavras);
    criarNovoCaderno(meta, sessao);
    expect(meta).toEqual(metadados);
    expect(sessao).toEqual(sessaoPalavras);
  });
});

describe('incrementarSessao', () => {
  test('acrescenta a sessão no fim e preserva as anteriores', () => {
    const original = novo();
    const novoCaderno = incrementarSessao(original, sessaoFrases, { hoje: AMANHA });
    expect(novoCaderno.sessoes).toHaveLength(2);
    expect(novoCaderno.sessoes[0]).toEqual(original.sessoes[0]);
    expect(novoCaderno.sessoes[1]).toMatchObject({
      modo: TIPOS.FRASES,
      dataCriacao: '2026-12-04',
      dataRevisao: '2026-12-05',
      etapaRevisao: 0,
    });
    expect(novoCaderno.id).toBe(original.id);
    expect(novoCaderno.dataCriacao).toBe('2026-12-03');
  });

  test('soma 1 em versaoConteudo e atualiza dataAtualizacao', () => {
    let caderno = novo();
    caderno = incrementarSessao(caderno, sessaoFrases, { hoje: AMANHA });
    caderno = incrementarSessao(caderno, sessaoTexto, { hoje: new Date(2027, 0, 2) });
    expect(caderno.versaoConteudo).toBe(3);
    expect(caderno.dataAtualizacao).toBe('2027-01-02');
  });

  test('identificadores únicos em todas as sessões', () => {
    let caderno = novo();
    for (let i = 0; i < 20; i++) caderno = incrementarSessao(caderno, sessaoFrases);
    expect(new Set(caderno.sessoes.map((s) => s.id)).size).toBe(21);
  });

  test('não modifica o Caderno nem a sessão recebidos', () => {
    const original = novo();
    const copia = structuredClone(original);
    const sessao = structuredClone(sessaoFrases);
    incrementarSessao(original, sessao);
    expect(original).toEqual(copia);
    expect(sessao).toEqual(sessaoFrases);
  });

  test('recusa Caderno inválido, conteúdo vazio e limite de sessões', () => {
    esperarErro(() => incrementarSessao({}, sessaoFrases), 'outroArquivo');
    esperarErro(() => incrementarSessao(novo(), {}), 'conteudo');
    const cheio = novo();
    cheio.sessoes = Array.from({ length: MAXIMO_SESSOES }, (_, i) => ({
      ...cheio.sessoes[0],
      id: `s${i}`,
    }));
    esperarErro(() => incrementarSessao(cheio, sessaoFrases), 'muitasSessoes');
  });
});

describe('calcularProximaRevisao', () => {
  test('cada acerto avança uma etapa da escada', () => {
    const esperado = ['2026-12-06', '2026-12-10', '2026-12-17', '2027-01-02', '2027-02-01'];
    for (let etapa = 0; etapa < ETAPAS_REVISAO.length - 1; etapa++) {
      expect(calcularProximaRevisao(etapa, true, '2026-12-03')).toEqual({
        etapaRevisao: etapa + 1,
        dataRevisao: esperado[etapa],
      });
    }
  });

  test('na última etapa, o acerto permanece no último intervalo', () => {
    const ultima = ETAPAS_REVISAO.length - 1;
    expect(calcularProximaRevisao(ultima, true, '2026-12-03')).toEqual({
      etapaRevisao: ultima,
      dataRevisao: '2027-02-01',
    });
  });

  test('erro em qualquer etapa volta para a etapa 0, com revisão em 1 dia', () => {
    ETAPAS_REVISAO.forEach((_, etapa) => {
      expect(calcularProximaRevisao(etapa, false, '2026-12-03')).toEqual({
        etapaRevisao: 0,
        dataRevisao: '2026-12-04',
      });
    });
  });

  test('a data conta a partir da revisão realizada, com mudança de mês e de ano', () => {
    expect(calcularProximaRevisao(0, false, '2026-01-31').dataRevisao).toBe('2026-02-01');
    expect(calcularProximaRevisao(1, true, '2026-02-25').dataRevisao).toBe('2026-03-04');
    expect(calcularProximaRevisao(0, false, '2026-12-31').dataRevisao).toBe('2027-01-01');
    expect(calcularProximaRevisao(3, true, '2026-12-20').dataRevisao).toBe('2027-01-19');
    expect(calcularProximaRevisao(0, true, '2028-02-27').dataRevisao).toBe('2028-03-01');
    expect(calcularProximaRevisao(0, false, '2028-02-28').dataRevisao).toBe('2028-02-29');
  });

  test('aceita Date local sem problema de fuso horário', () => {
    expect(calcularProximaRevisao(0, false, new Date(2026, 2, 7, 23, 59)).dataRevisao).toBe(
      '2026-03-08'
    );
    expect(calcularProximaRevisao(4, true, new Date(2026, 9, 1, 0, 1)).dataRevisao).toBe(
      '2026-11-30'
    );
  });

  test('datas inválidas', () => {
    for (const data of ['2026-02-30', '2026-13-01', '03/12/2026', '2026-1-1', '', null, 5]) {
      esperarErro(() => calcularProximaRevisao(0, true, data), 'data');
    }
    esperarErro(() => calcularProximaRevisao(0, true, new Date('x')), 'data');
  });

  test('etapas inválidas e acerto que não é booleano', () => {
    for (const etapa of [-1, ETAPAS_REVISAO.length, 1.5, '1', null]) {
      esperarErro(() => calcularProximaRevisao(etapa, true, '2026-12-03'), 'etapa');
    }
    esperarErro(() => calcularProximaRevisao(0, 'sim', '2026-12-03'), 'acertou');
  });
});

describe('validarCaderno', () => {
  test('ida e volta pelo JSON preserva o Caderno', () => {
    const caderno = incrementarSessao(novo(), sessaoTexto);
    expect(validarCaderno(serializarCaderno(caderno))).toEqual(caderno);
  });

  test('devolve uma cópia e não modifica a entrada', () => {
    const caderno = novo();
    const copia = structuredClone(caderno);
    const validado = validarCaderno(caderno);
    validado.sessoes[0].titulo = 'Outro';
    expect(caderno).toEqual(copia);
  });

  test('JSON inválido e arquivo grande', () => {
    esperarErro(() => validarCaderno('{ não é json'), 'json');
    esperarErro(() => validarCaderno(' '.repeat(TAMANHO_MAXIMO_CADERNO + 1)), 'grande');
  });

  test('arquivo de outro app ou de outro formato', () => {
    esperarErro(() => validarCaderno(null), 'outroArquivo');
    esperarErro(() => validarCaderno([]), 'outroArquivo');
    esperarErro(() => validarCaderno(alterado((c) => (c.app = 'outro'))), 'outroArquivo');
    esperarErro(() => validarCaderno(alterado((c) => (c.formato = 'progresso'))), 'outroArquivo');
  });

  test('versão de formato diferente é recusada, sem migração', () => {
    for (const versao of [0, VERSAO_CADERNO + 1, '1', undefined]) {
      esperarErro(() => validarCaderno(alterado((c) => (c.versao = versao))), 'versao');
    }
    esperarErro(
      () => validarCaderno(alterado((c) => (c.sessoes[0].conteudo.versao = 2))),
      'versao'
    );
  });

  test('metadados e datas inválidos', () => {
    const casos = [
      [(c) => (c.versaoConteudo = 0), 'corrompido'],
      [(c) => (c.versaoConteudo = '2'), 'corrompido'],
      [(c) => delete c.id, 'corrompido'],
      [(c) => (c.titulo = ''), 'titulo'],
      [(c) => (c.idioma = 'xx'), 'idioma'],
      [(c) => (c.imagemCapa = 'javascript:alert(1)'), 'capa'],
      [(c) => (c.dataCriacao = '2026-12-32'), 'data'],
      [(c) => (c.dataAtualizacao = '03/12/2026'), 'data'],
      [(c) => (c.sessoes = {}), 'corrompido'],
      [(c) => (c.sessoes = []), 'semSessoes'],
    ];
    for (const [mudar, chave] of casos) esperarErro(() => validarCaderno(alterado(mudar)), chave);
  });

  test('sessões inválidas', () => {
    const casos = [
      [(c) => (c.sessoes[0] = 'x'), 'sessao'],
      [(c) => delete c.sessoes[0].id, 'sessao'],
      [(c) => c.sessoes.push(structuredClone(c.sessoes[0])), 'sessao'],
      [(c) => (c.sessoes[0].modo = 'caderno'), 'sessao'],
      [(c) => (c.sessoes[0].titulo = ' '), 'sessao'],
      [(c) => (c.sessoes[0].dataRevisao = '2026-02-29'), 'data'],
      [(c) => (c.sessoes[0].dataCriacao = null), 'data'],
      [(c) => (c.sessoes[0].etapaRevisao = ETAPAS_REVISAO.length), 'etapa'],
      [(c) => (c.sessoes[0].etapaRevisao = -1), 'etapa'],
      [(c) => (c.sessoes[0].modo = TIPOS.FRASES), 'conteudo'],
      [(c) => (c.sessoes[0].conteudo = null), 'conteudo'],
      [(c) => (c.sessoes[0].conteudo.app = 'outro'), 'conteudo'],
      [(c) => (c.sessoes[0].conteudo.itens = []), 'conteudo'],
    ];
    for (const [mudar, chave] of casos) esperarErro(() => validarCaderno(alterado(mudar)), chave);
  });

  test('a ordem das sessões é a ordem do array', () => {
    const caderno = incrementarSessao(novo(), sessaoFrases);
    const invertido = { ...caderno, sessoes: [...caderno.sessoes].reverse() };
    expect(validarCaderno(invertido).sessoes.map((s) => s.modo)).toEqual([
      TIPOS.FRASES,
      TIPOS.PALAVRAS,
    ]);
  });
});
