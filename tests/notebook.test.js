import { describe, expect, test } from 'vitest';
import { APP, REVIEW_STEPS, TYPES } from '../js/config.js';
import {
  NotebookError,
  NOTEBOOK_FORMAT,
  MAX_STUDY_DAYS,
  MAX_LESSONS,
  NOTEBOOK_MESSAGES,
  MAX_NOTEBOOK_SIZE,
  NOTEBOOK_VERSION,
  computeNextReview,
  createNotebook,
  appendLesson,
  recordStudyDay,
  serializeNotebook,
  validateNotebook,
} from '../js/study/notebook.js';

const HOJE = new Date(2026, 11, 3, 15, 30);
const AMANHA = new Date(2026, 11, 4, 9, 0);

const metadados = { titulo: 'Inglês básico', idioma: 'en-US' };
const sessaoPalavras = {
  conteudo: {
    tipo: TYPES.PALAVRAS,
    titulo: 'Viagem',
    idioma: 'en-US',
    itens: ['ticket', 'station', 'train'],
    progresso: [{ nivel: 'forte' }, { nivel: 'fraca' }, null],
  },
};
const sessaoFrases = {
  titulo: 'No hotel',
  conteudo: {
    tipo: TYPES.FRASES,
    idioma: 'en-US',
    itens: ['Good morning.', 'Where is my room?'],
  },
};
const sessaoTexto = {
  conteudo: {
    tipo: TYPES.TEXTO,
    idioma: 'en-US',
    texto: 'The train left early. Everyone was surprised.',
  },
};

const novo = () => createNotebook(metadados, sessaoPalavras, { hoje: HOJE });

function esperarErro(funcao, chave) {
  let erro;
  try {
    funcao();
  } catch (e) {
    erro = e;
  }
  expect(erro).toBeInstanceOf(NotebookError);
  expect(erro.message).toBe(NOTEBOOK_MESSAGES[chave]);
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
      formato: NOTEBOOK_FORMAT,
      versao: NOTEBOOK_VERSION,
      versaoConteudo: 1,
      titulo: 'Inglês básico',
      idioma: 'en',
      dataCriacao: '2026-12-03',
      dataAtualizacao: '2026-12-03',
      ultimaRevisao: null,
      diasEstudo: ['2026-12-03'],
    });
    expect(caderno.id).toEqual(expect.any(String));
    expect(caderno.sessoes).toHaveLength(1);
    expect(caderno.sessoes[0]).toMatchObject({
      modo: TYPES.PALAVRAS,
      titulo: 'Viagem',
      dataCriacao: '2026-12-03',
      horaCriacao: '15:30',
      dataRevisao: '2026-12-04',
      etapaRevisao: 0,
    });
  });

  test('a hora de criação da lição é a hora local, com dois dígitos', () => {
    const cedo = createNotebook(metadados, sessaoPalavras, { hoje: new Date(2026, 0, 5, 7, 4) });
    expect(cedo.sessoes[0].horaCriacao).toBe('07:04');
    const meiaNoite = createNotebook(metadados, sessaoPalavras, {
      hoje: new Date(2026, 0, 5, 0, 0),
    });
    expect(meiaNoite.sessoes[0].horaCriacao).toBe('00:00');
  });

  test('recusa uma data de hoje inválida', () => {
    esperarErro(() => createNotebook(metadados, sessaoPalavras, { hoje: new Date('x') }), 'data');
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
    const caderno = createNotebook(
      { ...metadados, criador: '  Ana  ', imagemCapa: capa },
      sessaoPalavras
    );
    expect(caderno.criador).toBe('Ana');
    expect(caderno.imagemCapa).toBe(capa);
  });

  test('aceita frases e texto, usando o título da sessão quando informado', () => {
    expect(createNotebook(metadados, sessaoFrases).sessoes[0]).toMatchObject({
      modo: TYPES.FRASES,
      titulo: 'No hotel',
    });
    expect(createNotebook(metadados, sessaoTexto).sessoes[0].modo).toBe(TYPES.TEXTO);
  });

  test('erros claros nos metadados e no conteúdo', () => {
    esperarErro(() => createNotebook(null, sessaoPalavras), 'titulo');
    esperarErro(() => createNotebook({ ...metadados, titulo: '  ' }, sessaoPalavras), 'titulo');
    esperarErro(() => createNotebook({ ...metadados, idioma: 'xx' }, sessaoPalavras), 'idioma');
    esperarErro(() => createNotebook({ ...metadados, criador: 5 }, sessaoPalavras), 'corrompido');
    for (const imagemCapa of [
      'https://exemplo.com/capa.png',
      'data:image/svg+xml;base64,AA==',
      7,
    ]) {
      esperarErro(() => createNotebook({ ...metadados, imagemCapa }, sessaoPalavras), 'capa');
    }
    esperarErro(() => createNotebook(metadados, null), 'conteudo');
    esperarErro(() => createNotebook(metadados, {}), 'conteudo');
    esperarErro(
      () => createNotebook(metadados, { conteudo: { tipo: TYPES.PALAVRAS, itens: [] } }),
      'conteudo'
    );
  });

  test('não modifica os objetos recebidos', () => {
    const meta = structuredClone(metadados);
    const sessao = structuredClone(sessaoPalavras);
    createNotebook(meta, sessao);
    expect(meta).toEqual(metadados);
    expect(sessao).toEqual(sessaoPalavras);
  });
});

describe('incrementarSessao', () => {
  test('acrescenta a sessão no fim e preserva as anteriores', () => {
    const original = novo();
    const novoCaderno = appendLesson(original, sessaoFrases, { hoje: AMANHA });
    expect(novoCaderno.sessoes).toHaveLength(2);
    expect(novoCaderno.sessoes[0]).toEqual(original.sessoes[0]);
    expect(novoCaderno.sessoes[1]).toMatchObject({
      modo: TYPES.FRASES,
      dataCriacao: '2026-12-04',
      horaCriacao: '09:00',
      dataRevisao: '2026-12-05',
      etapaRevisao: 0,
    });
    expect(novoCaderno.id).toBe(original.id);
    expect(novoCaderno.dataCriacao).toBe('2026-12-03');
  });

  test('soma 1 em versaoConteudo e atualiza dataAtualizacao', () => {
    let caderno = novo();
    caderno = appendLesson(caderno, sessaoFrases, { hoje: AMANHA });
    caderno = appendLesson(caderno, sessaoTexto, { hoje: new Date(2027, 0, 2) });
    expect(caderno.versaoConteudo).toBe(3);
    expect(caderno.dataAtualizacao).toBe('2027-01-02');
  });

  test('registra o dia como dia de estudo, sem repetir', () => {
    let caderno = appendLesson(novo(), sessaoFrases, { hoje: AMANHA });
    expect(caderno.diasEstudo).toEqual(['2026-12-03', '2026-12-04']);
    caderno = appendLesson(caderno, sessaoTexto, { hoje: new Date(2026, 11, 4, 22, 0) });
    expect(caderno.diasEstudo).toEqual(['2026-12-03', '2026-12-04']);
    expect(caderno.sessoes[2].horaCriacao).toBe('22:00');
    expect(caderno.ultimaRevisao).toBeNull();
  });

  test('identificadores únicos em todas as sessões', () => {
    let caderno = novo();
    for (let i = 0; i < 20; i++) caderno = appendLesson(caderno, sessaoFrases);
    expect(new Set(caderno.sessoes.map((s) => s.id)).size).toBe(21);
  });

  test('não modifica o Caderno nem a sessão recebidos', () => {
    const original = novo();
    const copia = structuredClone(original);
    const sessao = structuredClone(sessaoFrases);
    appendLesson(original, sessao);
    expect(original).toEqual(copia);
    expect(sessao).toEqual(sessaoFrases);
  });

  test('recusa Caderno inválido, conteúdo vazio e limite de sessões', () => {
    esperarErro(() => appendLesson({}, sessaoFrases), 'outroArquivo');
    esperarErro(() => appendLesson(novo(), {}), 'conteudo');
    const cheio = novo();
    cheio.sessoes = Array.from({ length: MAX_LESSONS }, (_, i) => ({
      ...cheio.sessoes[0],
      id: `s${i}`,
    }));
    esperarErro(() => appendLesson(cheio, sessaoFrases), 'muitasSessoes');
  });
});

describe('registrarDiaEstudo', () => {
  test('acrescenta o dia sem mudar versão, atualização nem lições', () => {
    const original = novo();
    const caderno = recordStudyDay(original, { hoje: new Date(2026, 11, 6) });
    expect(caderno.diasEstudo).toEqual(['2026-12-03', '2026-12-06']);
    expect(caderno.versaoConteudo).toBe(1);
    expect(caderno.dataAtualizacao).toBe('2026-12-03');
    expect(caderno.sessoes).toEqual(original.sessoes);
  });

  test('o mesmo dia não se repete', () => {
    const caderno = recordStudyDay(novo(), { hoje: new Date(2026, 11, 3, 23, 59) });
    expect(caderno.diasEstudo).toEqual(['2026-12-03']);
  });

  test('um dia anterior ao último entra na ordem', () => {
    let caderno = recordStudyDay(novo(), { hoje: new Date(2026, 11, 10) });
    caderno = recordStudyDay(caderno, { hoje: new Date(2026, 11, 5) });
    expect(caderno.diasEstudo).toEqual(['2026-12-03', '2026-12-05', '2026-12-10']);
  });

  test('virada de mês e de ano', () => {
    let caderno = recordStudyDay(novo(), { hoje: new Date(2026, 11, 31) });
    caderno = recordStudyDay(caderno, { hoje: new Date(2027, 0, 1) });
    expect(caderno.diasEstudo).toEqual(['2026-12-03', '2026-12-31', '2027-01-01']);
  });

  test('no limite, o dia mais antigo sai', () => {
    const cheio = novo();
    const inicio = new Date(2010, 0, 1);
    cheio.diasEstudo = Array.from({ length: MAX_STUDY_DAYS }, (_, i) => {
      const dia = new Date(inicio);
      dia.setDate(dia.getDate() + i);
      return `${dia.getFullYear()}-${String(dia.getMonth() + 1).padStart(2, '0')}-${String(dia.getDate()).padStart(2, '0')}`;
    });
    const caderno = recordStudyDay(cheio, { hoje: new Date(2030, 0, 1) });
    expect(caderno.diasEstudo).toHaveLength(MAX_STUDY_DAYS);
    expect(caderno.diasEstudo[0]).toBe(cheio.diasEstudo[1]);
    expect(caderno.diasEstudo.at(-1)).toBe('2030-01-01');
  });

  test('não modifica o Caderno recebido e recusa entradas inválidas', () => {
    const original = novo();
    const copia = structuredClone(original);
    recordStudyDay(original, { hoje: AMANHA });
    expect(original).toEqual(copia);
    esperarErro(() => recordStudyDay({}, { hoje: AMANHA }), 'outroArquivo');
    esperarErro(() => recordStudyDay(original, { hoje: new Date('x') }), 'data');
  });
});

describe('calcularProximaRevisao', () => {
  test('cada acerto avança uma etapa da escada', () => {
    const esperado = ['2026-12-06', '2026-12-10', '2026-12-17', '2027-01-02', '2027-02-01'];
    for (let etapa = 0; etapa < REVIEW_STEPS.length - 1; etapa++) {
      expect(computeNextReview(etapa, true, '2026-12-03')).toEqual({
        etapaRevisao: etapa + 1,
        dataRevisao: esperado[etapa],
      });
    }
  });

  test('na última etapa, o acerto permanece no último intervalo', () => {
    const ultima = REVIEW_STEPS.length - 1;
    expect(computeNextReview(ultima, true, '2026-12-03')).toEqual({
      etapaRevisao: ultima,
      dataRevisao: '2027-02-01',
    });
  });

  test('erro em qualquer etapa volta para a etapa 0, com revisão em 1 dia', () => {
    REVIEW_STEPS.forEach((_, etapa) => {
      expect(computeNextReview(etapa, false, '2026-12-03')).toEqual({
        etapaRevisao: 0,
        dataRevisao: '2026-12-04',
      });
    });
  });

  test('a data conta a partir da revisão realizada, com mudança de mês e de ano', () => {
    expect(computeNextReview(0, false, '2026-01-31').dataRevisao).toBe('2026-02-01');
    expect(computeNextReview(1, true, '2026-02-25').dataRevisao).toBe('2026-03-04');
    expect(computeNextReview(0, false, '2026-12-31').dataRevisao).toBe('2027-01-01');
    expect(computeNextReview(3, true, '2026-12-20').dataRevisao).toBe('2027-01-19');
    expect(computeNextReview(0, true, '2028-02-27').dataRevisao).toBe('2028-03-01');
    expect(computeNextReview(0, false, '2028-02-28').dataRevisao).toBe('2028-02-29');
  });

  test('aceita Date local sem problema de fuso horário', () => {
    expect(computeNextReview(0, false, new Date(2026, 2, 7, 23, 59)).dataRevisao).toBe(
      '2026-03-08'
    );
    expect(computeNextReview(4, true, new Date(2026, 9, 1, 0, 1)).dataRevisao).toBe('2026-11-30');
  });

  test('datas inválidas', () => {
    for (const data of ['2026-02-30', '2026-13-01', '03/12/2026', '2026-1-1', '', null, 5]) {
      esperarErro(() => computeNextReview(0, true, data), 'data');
    }
    esperarErro(() => computeNextReview(0, true, new Date('x')), 'data');
  });

  test('etapas inválidas e acerto que não é booleano', () => {
    for (const etapa of [-1, REVIEW_STEPS.length, 1.5, '1', null]) {
      esperarErro(() => computeNextReview(etapa, true, '2026-12-03'), 'etapa');
    }
    esperarErro(() => computeNextReview(0, 'sim', '2026-12-03'), 'acertou');
  });
});

describe('validarCaderno', () => {
  test('ida e volta pelo JSON preserva o Caderno', () => {
    const caderno = appendLesson(novo(), sessaoTexto);
    expect(validateNotebook(serializeNotebook(caderno))).toEqual(caderno);
  });

  test('aceita a última revisão como data e o histórico de estudo válido', () => {
    const caderno = alterado((c) => {
      c.ultimaRevisao = '2026-12-05';
      c.diasEstudo = ['2026-12-03', '2026-12-05'];
      c.sessoes[0].horaCriacao = '23:59';
    });
    expect(validateNotebook(serializeNotebook(caderno))).toEqual(caderno);
  });

  test('devolve uma cópia e não modifica a entrada', () => {
    const caderno = novo();
    const copia = structuredClone(caderno);
    const validado = validateNotebook(caderno);
    validado.sessoes[0].titulo = 'Outro';
    expect(caderno).toEqual(copia);
  });

  test('JSON inválido e arquivo grande', () => {
    esperarErro(() => validateNotebook('{ não é json'), 'json');
    esperarErro(() => validateNotebook(' '.repeat(MAX_NOTEBOOK_SIZE + 1)), 'grande');
  });

  test('arquivo de outro app ou de outro formato', () => {
    esperarErro(() => validateNotebook(null), 'outroArquivo');
    esperarErro(() => validateNotebook([]), 'outroArquivo');
    esperarErro(() => validateNotebook(alterado((c) => (c.app = 'outro'))), 'outroArquivo');
    esperarErro(() => validateNotebook(alterado((c) => (c.formato = 'progresso'))), 'outroArquivo');
  });

  test('versão de formato diferente é recusada, sem migração', () => {
    for (const versao of [0, NOTEBOOK_VERSION + 1, '1', undefined]) {
      esperarErro(() => validateNotebook(alterado((c) => (c.versao = versao))), 'versao');
    }
    esperarErro(
      () => validateNotebook(alterado((c) => (c.sessoes[0].conteudo.versao = 2))),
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
      [(c) => delete c.ultimaRevisao, 'data'],
      [(c) => (c.ultimaRevisao = '2026-12-32'), 'data'],
      [(c) => (c.ultimaRevisao = 20261203), 'data'],
      [(c) => delete c.diasEstudo, 'diasEstudo'],
      [(c) => (c.diasEstudo = '2026-12-03'), 'diasEstudo'],
      [(c) => (c.diasEstudo = []), 'diasEstudo'],
      [(c) => (c.diasEstudo = ['2026-12-3']), 'diasEstudo'],
      [(c) => (c.diasEstudo = ['2026-02-30']), 'diasEstudo'],
      [(c) => (c.diasEstudo = ['2026-12-03', '2026-12-03']), 'diasEstudo'],
      [(c) => (c.diasEstudo = ['2026-12-04', '2026-12-03']), 'diasEstudo'],
      [(c) => (c.diasEstudo = Array(MAX_STUDY_DAYS + 1).fill('2026-12-03')), 'diasEstudo'],
      [(c) => (c.sessoes = {}), 'corrompido'],
      [(c) => (c.sessoes = []), 'semSessoes'],
    ];
    for (const [mudar, chave] of casos) esperarErro(() => validateNotebook(alterado(mudar)), chave);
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
      [(c) => delete c.sessoes[0].horaCriacao, 'hora'],
      [(c) => (c.sessoes[0].horaCriacao = '24:00'), 'hora'],
      [(c) => (c.sessoes[0].horaCriacao = '9:30'), 'hora'],
      [(c) => (c.sessoes[0].horaCriacao = '09:60'), 'hora'],
      [(c) => (c.sessoes[0].horaCriacao = 930), 'hora'],
      [(c) => (c.sessoes[0].etapaRevisao = REVIEW_STEPS.length), 'etapa'],
      [(c) => (c.sessoes[0].etapaRevisao = -1), 'etapa'],
      [(c) => (c.sessoes[0].modo = TYPES.FRASES), 'conteudo'],
      [(c) => (c.sessoes[0].conteudo = null), 'conteudo'],
      [(c) => (c.sessoes[0].conteudo.app = 'outro'), 'conteudo'],
      [(c) => (c.sessoes[0].conteudo.itens = []), 'conteudo'],
    ];
    for (const [mudar, chave] of casos) esperarErro(() => validateNotebook(alterado(mudar)), chave);
  });

  test('a ordem das sessões é a ordem do array', () => {
    const caderno = appendLesson(novo(), sessaoFrases);
    const invertido = { ...caderno, sessoes: [...caderno.sessoes].reverse() };
    expect(validateNotebook(invertido).sessoes.map((s) => s.modo)).toEqual([
      TYPES.FRASES,
      TYPES.PALAVRAS,
    ]);
  });
});
