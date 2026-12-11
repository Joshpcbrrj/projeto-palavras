import { describe, expect, test } from 'vitest';
import { IDIOMAS_INTERFACE, TIPOS } from '../js/config.js';
import { formatarDataCurta, formatarDataExtenso } from '../js/core/utils.js';
import { traduzir } from '../js/services/i18n.js';
import {
  MENSAGENS_CADERNO,
  criarNovoCaderno,
  incrementarSessao,
  registrarDiaEstudo,
} from '../js/study/notebook.js';
import {
  EVENTOS_ESTUDO,
  STATUS_CADERNO,
  avisoRevisoesPendentes,
  classificarRevisao,
  estudoInterrompidoEm,
  estudouHoje,
  mensagemRevisoesHoje,
  recordeSequencia,
  revisoesPendentes,
  sequenciaAtual,
  situacaoRevisoes,
  statusCaderno,
  totalDiasEstudo,
} from '../js/study/notebook-study.js';

const dia = (ano, mes, d) => new Date(ano, mes - 1, d, 12, 0);
const HOJE = dia(2026, 12, 10);

/** Caderno mínimo para os cálculos: histórico e datas de revisão das lições. */
const caderno = (diasEstudo, revisoes = []) => ({
  diasEstudo,
  sessoes: revisoes.map((dataRevisao, i) => ({ id: `s${i + 1}`, dataRevisao })),
});

describe('sequenciaAtual', () => {
  test('termina hoje', () => {
    const c = caderno(['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10']);
    expect(sequenciaAtual(c, { hoje: HOJE })).toBe(4);
  });

  test('termina ontem e continua valendo', () => {
    const c = caderno(['2026-12-05', '2026-12-08', '2026-12-09']);
    expect(sequenciaAtual(c, { hoje: HOJE })).toBe(2);
  });

  test('um dia inteiro sem estudo zera', () => {
    expect(sequenciaAtual(caderno(['2026-12-07', '2026-12-08']), { hoje: HOJE })).toBe(0);
  });

  test('um dia de estudo isolado hoje conta 1', () => {
    expect(sequenciaAtual(caderno(['2026-12-01', '2026-12-10']), { hoje: HOJE })).toBe(1);
  });

  test('virada de mês e de ano', () => {
    const c = caderno(['2026-11-29', '2026-11-30', '2026-12-01']);
    expect(sequenciaAtual(c, { hoje: dia(2026, 12, 1) })).toBe(3);
    const ano = caderno(['2026-12-30', '2026-12-31', '2027-01-01']);
    expect(sequenciaAtual(ano, { hoje: dia(2027, 1, 2) })).toBe(3);
    const bissexto = caderno(['2028-02-28', '2028-02-29', '2028-03-01']);
    expect(sequenciaAtual(bissexto, { hoje: dia(2028, 3, 1) })).toBe(3);
  });

  test('dias depois de hoje (relógio adiantado) não contam', () => {
    const c = caderno(['2026-12-09', '2026-12-10', '2026-12-12']);
    expect(sequenciaAtual(c, { hoje: HOJE })).toBe(2);
  });
});

describe('recorde, total e estudo interrompido', () => {
  const c = caderno([
    '2026-11-01',
    '2026-11-02',
    '2026-11-03',
    '2026-11-20',
    '2026-12-07',
    '2026-12-08',
  ]);

  test('recorde é a maior sequência do histórico', () => {
    expect(recordeSequencia(c)).toBe(3);
    expect(recordeSequencia(caderno(['2026-12-31', '2027-01-01']))).toBe(2);
    expect(recordeSequencia(caderno(['2026-12-01']))).toBe(1);
  });

  test('total de dias de estudo', () => {
    expect(totalDiasEstudo(c)).toBe(6);
  });

  test('com a sequência zerada, devolve o último dia de estudo', () => {
    expect(sequenciaAtual(c, { hoje: HOJE })).toBe(0);
    expect(estudoInterrompidoEm(c, { hoje: HOJE })).toBe('2026-12-08');
  });

  test('com a sequência ativa, não há interrupção', () => {
    expect(estudoInterrompidoEm(c, { hoje: dia(2026, 12, 9) })).toBeNull();
    expect(estudoInterrompidoEm(c, { hoje: dia(2026, 12, 8) })).toBeNull();
  });

  test('ignora dias depois de hoje', () => {
    const futuro = caderno(['2026-12-01', '2026-12-20']);
    expect(estudoInterrompidoEm(futuro, { hoje: HOJE })).toBe('2026-12-01');
  });
});

describe('situacaoRevisoes', () => {
  test('separa atrasadas, para hoje e futuras, com a próxima revisão futura', () => {
    const c = caderno([], ['2026-12-12', '2026-12-09', '2026-12-10', '2026-11-30', '2026-12-11']);
    const situacao = situacaoRevisoes(c, { hoje: HOJE });
    expect(situacao.atrasadas.map((s) => s.id)).toEqual(['s2', 's4']);
    expect(situacao.paraHoje.map((s) => s.id)).toEqual(['s3']);
    expect(situacao.futuras.map((s) => s.id)).toEqual(['s1', 's5']);
    expect(situacao.proximaRevisao).toBe('2026-12-11');
  });

  test('sem lições futuras, não há próxima revisão', () => {
    const situacao = situacaoRevisoes(caderno([], ['2026-12-10']), { hoje: HOJE });
    expect(situacao.proximaRevisao).toBeNull();
  });

  test('classificação de uma data (anterior, igual e posterior a hoje)', () => {
    expect(classificarRevisao('2026-12-09', { hoje: HOJE })).toBe('atrasada');
    expect(classificarRevisao('2026-12-10', { hoje: HOJE })).toBe('hoje');
    expect(classificarRevisao('2026-12-11', { hoje: HOJE })).toBe('futura');
    expect(classificarRevisao('2026-12-31', { hoje: dia(2027, 1, 1) })).toBe('atrasada');
  });

  test('revisões pendentes somam atrasadas e de hoje', () => {
    const c = caderno([], ['2026-12-01', '2026-12-10', '2026-12-10', '2026-12-20']);
    expect(revisoesPendentes(c, { hoje: HOJE })).toBe(3);
    expect(revisoesPendentes(caderno([], ['2026-12-20']), { hoje: HOJE })).toBe(0);
  });
});

describe('statusCaderno', () => {
  const estudou = ['2026-12-10'];
  const naoEstudou = ['2026-12-09'];
  const casos = [
    [estudou, ['2026-12-01', '2026-12-10'], 'estudouComAtrasadas'],
    [estudou, ['2026-12-10', '2026-12-20'], 'estudouComHoje'],
    [estudou, ['2026-12-20'], 'estudouSemPendentes'],
    [naoEstudou, ['2026-12-01'], 'semEstudoComAtrasadas'],
    [naoEstudou, ['2026-12-10'], 'semEstudoComHoje'],
    [naoEstudou, ['2026-12-11'], 'semEstudoSemPendentes'],
  ];

  test.each(casos)('dias %j, revisões %j → %s', (dias, revisoes, chave) => {
    expect(statusCaderno(caderno(dias, revisoes), { hoje: HOJE })).toBe(STATUS_CADERNO[chave]);
  });

  test('textos definidos', () => {
    expect(STATUS_CADERNO).toEqual({
      estudouComAtrasadas: 'Dia de estudo adicionado, mas revisões em atraso',
      estudouComHoje: 'Dia de estudo adicionado, mas revisões para hoje',
      estudouSemPendentes: 'Dia de estudo adicionado e zero lições para revisar',
      semEstudoComAtrasadas: 'Sem estudo hoje e com revisões em atraso',
      semEstudoComHoje: 'Sem estudo hoje e com revisões para hoje',
      semEstudoSemPendentes: 'Sem estudo hoje e zero lições para revisar',
    });
  });

  test('estudouHoje confere o dia no histórico', () => {
    expect(estudouHoje(caderno(estudou), { hoje: HOJE })).toBe(true);
    expect(estudouHoje(caderno(naoEstudou), { hoje: HOJE })).toBe(false);
  });
});

describe('fluxo com o Caderno real', () => {
  const palavras = {
    conteudo: { tipo: TIPOS.PALAVRAS, titulo: 'Viagem', idioma: 'en-US', itens: ['ticket'] },
  };
  const frases = {
    titulo: 'Hotel',
    conteudo: { tipo: TIPOS.FRASES, idioma: 'en-US', itens: ['Good morning.'] },
  };
  const meta = { titulo: 'Inglês', idioma: 'en-US' };

  test('o Caderno nasce com o dia da criação e sequência 1', () => {
    const c = criarNovoCaderno(meta, palavras, { hoje: dia(2026, 12, 3) });
    expect(sequenciaAtual(c, { hoje: dia(2026, 12, 3) })).toBe(1);
    expect(totalDiasEstudo(c)).toBe(1);
    expect(statusCaderno(c, { hoje: dia(2026, 12, 3) })).toBe(STATUS_CADERNO.estudouSemPendentes);
  });

  test('pendentes ao acrescentar uma lição nova', () => {
    const c = incrementarSessao(
      criarNovoCaderno(meta, palavras, { hoje: dia(2026, 12, 3) }),
      frases,
      {
        hoje: dia(2026, 12, 6),
      }
    );
    const hoje = dia(2026, 12, 6);
    expect(sequenciaAtual(c, { hoje })).toBe(1);
    expect(estudoInterrompidoEm(c, { hoje })).toBeNull();
    expect(revisoesPendentes(c, { hoje })).toBe(1);
    expect(statusCaderno(c, { hoje })).toBe(STATUS_CADERNO.estudouComAtrasadas);
    expect(avisoRevisoesPendentes(c, EVENTOS_ESTUDO.licaoNova, { hoje })).toBe(
      'Lição nova adicionada, mas falta revisar 1 lição'
    );
  });

  test('pendentes ao editar uma lição', () => {
    let c = criarNovoCaderno(meta, palavras, { hoje: dia(2026, 12, 1) });
    c = incrementarSessao(c, frases, { hoje: dia(2026, 12, 2) });
    const hoje = dia(2026, 12, 8);
    c = registrarDiaEstudo(c, { hoje });
    expect(avisoRevisoesPendentes(c, EVENTOS_ESTUDO.licaoEditada, { hoje })).toBe(
      'Lição editada, mas falta revisar 2 lições'
    );
    expect(avisoRevisoesPendentes(c, EVENTOS_ESTUDO.licaoNova, { hoje })).toBe(
      'Lição nova adicionada, mas falta revisar 2 lições'
    );
  });

  test('sem pendentes, não há aviso; evento desconhecido é erro', () => {
    const c = criarNovoCaderno(meta, palavras, { hoje: dia(2026, 12, 3) });
    expect(
      avisoRevisoesPendentes(c, EVENTOS_ESTUDO.licaoEditada, { hoje: dia(2026, 12, 3) })
    ).toBeNull();
    expect(() => avisoRevisoesPendentes(c, 'gerenciar')).toThrow(TypeError);
  });
});

describe('datas por extenso', () => {
  const esperado = {
    'pt-BR': 'quinta-feira, 3 de dezembro de 2026',
    'en-US': 'Thursday, December 3, 2026',
    'es-ES': 'jueves, 3 de diciembre de 2026',
    'fr-FR': 'jeudi 3 décembre 2026',
    'ja-JP': '2026年12月3日木曜日',
    'zh-CN': '2026年12月3日星期四',
    'ru-RU': 'четверг, 3 декабря 2026 г.',
    'it-IT': 'giovedì 3 dicembre 2026',
  };

  test('cobre os 8 idiomas da interface', () => {
    expect(Object.keys(esperado).sort()).toEqual(Object.keys(IDIOMAS_INTERFACE).sort());
  });

  test.each(Object.entries(esperado))('%s', (idioma, texto) => {
    expect(formatarDataExtenso('2026-12-03', idioma)).toBe(texto);
    expect(formatarDataExtenso(new Date(2026, 11, 3), idioma)).toBe(texto);
  });

  test('aceita DD/MM/AAAA e trata vazio e inválido como a data curta', () => {
    expect(formatarDataExtenso('03/12/2026')).toBe(esperado['pt-BR']);
    expect(formatarDataExtenso('')).toBe('—');
    expect(formatarDataExtenso('—')).toBe('—');
    expect(formatarDataExtenso('xyz')).toBe('xyz');
    expect(formatarDataCurta('2026-12-03', 'en-US')).toBe('Dec 3, 2026');
  });
});

describe('textos do painel nos 8 idiomas', () => {
  const idiomas = Object.keys(IDIOMAS_INTERFACE).filter((idioma) => idioma !== 'pt-BR');
  const textos = [
    ...Object.values(STATUS_CADERNO),
    MENSAGENS_CADERNO.hora,
    MENSAGENS_CADERNO.diasEstudo,
    'Lição nova adicionada, mas falta revisar 1 lição',
    'Lição editada, mas falta revisar 1 lição',
  ];

  test.each(idiomas)('%s traduz o status, as mensagens e os avisos', (idioma) => {
    for (const texto of textos) expect(traduzir(texto, idioma)).not.toBe(texto);
  });

  test.each(idiomas)('%s mantém o número dos avisos com várias lições', (idioma) => {
    for (const texto of [
      'Lição nova adicionada, mas falta revisar 7 lições',
      'Lição editada, mas falta revisar 7 lições',
    ]) {
      const traduzido = traduzir(texto, idioma);
      expect(traduzido).not.toBe(texto);
      expect(traduzido).toContain('7');
    }
  });
});

describe('mensagemRevisoesHoje', () => {
  const casos = [
    [['2026-12-11'], 'Hoje não tem nada para revisar'],
    [['2026-12-10'], 'Hoje você precisa revisar 1 lição'],
    [['2026-12-01'], 'Hoje você precisa revisar 1 lição, e ela está atrasada'],
    [['2026-12-10', '2026-12-10', '2026-12-20'], 'Hoje você precisa revisar 2 lições'],
    [
      ['2026-12-01', '2026-12-10', '2026-12-10'],
      'Hoje você precisa revisar 3 lições, 1 delas atrasada',
    ],
    [
      ['2026-12-01', '2026-12-09', '2026-12-10'],
      'Hoje você precisa revisar 3 lições, 2 delas atrasadas',
    ],
    [['2026-12-01', '2026-12-09'], 'Hoje você precisa revisar 2 lições, 2 delas atrasadas'],
  ];

  test.each(casos)('revisões %j → %s', (revisoes, mensagem) => {
    expect(mensagemRevisoesHoje(caderno([], revisoes), { hoje: HOJE })).toBe(mensagem);
  });

  const idiomas = Object.keys(IDIOMAS_INTERFACE).filter((idioma) => idioma !== 'pt-BR');
  test.each(idiomas)('%s traduz as mensagens e mantém os números', (idioma) => {
    for (const [, mensagem] of casos) {
      const traduzida = traduzir(mensagem, idioma);
      expect(traduzida, mensagem).not.toBe(mensagem);
      for (const numero of mensagem.match(/\d+/g) || []) expect(traduzida).toContain(numero);
    }
    for (const texto of [
      'Sequência atual: 1 dia',
      'Sequência atual: 12 dias',
      'Recorde: 1 dia',
      'Recorde: 40 dias',
    ]) {
      const traduzido = traduzir(texto, idioma);
      expect(traduzido, texto).not.toBe(texto);
      expect(traduzido).toContain(texto.match(/\d+/)[0]);
    }
  });
});
