import { describe, expect, test } from 'vitest';
import { APP, TIPOS } from '../js/config.js';
import {
  ErroProgresso,
  MAXIMO_PALAVRAS_CAPTURADAS,
  MENSAGENS_PROGRESSO,
  TAMANHO_MAXIMO_PROGRESSO,
  VERSAO_PROGRESSO,
  criarProgresso,
  lerArquivoProgresso,
  lerProgresso,
  nomeArquivoProgresso,
  serializarProgresso,
} from '../js/study/progresso.js';

const AGORA = new Date(2026, 11, 3, 9, 5);

const dadosFrases = {
  tipo: TIPOS.FRASES,
  titulo: 'Viagem',
  idioma: 'en-US',
  itens: ['Good morning.', 'Where is the station?', 'Thank you.'],
  favoritos: [false, true, false],
  preferenciasEstudo: { modo: 'escuta-ativa', velocidade: 0.9 },
};

const sessaoFrases = {
  itens: ['Where is the station?', 'Good morning.'],
  indiceAtual: 1,
  vistos: [0, 1],
  segundosAtivos: 42.5,
  concluida: false,
  marcacoesEscuta: [{ indice: 0, marcacao: 'revisar' }],
};

const dadosTexto = {
  tipo: TIPOS.TEXTO,
  titulo: 'Notícia',
  idioma: 'en-US',
  texto: 'The train left early. Everyone was surprised. Nobody complained.',
  marcacoesTexto: [1],
};

const progressoFrases = () =>
  criarProgresso({ dados: dadosFrases, sessao: sessaoFrases, agora: AGORA });
const jsonDe = (objeto) => JSON.stringify(objeto);

function esperarErro(texto, chave) {
  let erro;
  try {
    lerProgresso(texto);
  } catch (e) {
    erro = e;
  }
  expect(erro).toBeInstanceOf(ErroProgresso);
  expect(erro.message).toBe(MENSAGENS_PROGRESSO[chave]);
}

function alterado(mudar) {
  const progresso = structuredClone(progressoFrases());
  mudar(progresso);
  return jsonDe(progresso);
}

describe('criarProgresso', () => {
  test('gera o arquivo com identificação, material validado e sessão', () => {
    const progresso = progressoFrases();
    expect(progresso).toMatchObject({
      app: APP.id,
      formato: 'progresso',
      versao: VERSAO_PROGRESSO,
      geradoEm: AGORA.toISOString(),
      sessao: sessaoFrases,
    });
    expect(progresso.material.itens).toEqual(dadosFrases.itens);
    expect(progresso.material.favoritos).toEqual([false, true, false]);
    expect(progresso.material.preferenciasEstudo.modo).toBe('escuta-ativa');
  });

  test('omite campos indefinidos da sessão', () => {
    const progresso = criarProgresso({
      dados: dadosFrases,
      sessao: { itens: ['Thank you.'], indiceAtual: 0, vistos: undefined },
    });
    expect(progresso.sessao).toEqual({ itens: ['Thank you.'], indiceAtual: 0 });
  });

  test('recusa material vazio', () => {
    expect(() => criarProgresso({ dados: { ...dadosFrases, itens: [] } })).toThrow();
  });

  test('o nome segue o padrão do PDF', () => {
    expect(nomeArquivoProgresso({ titulo: 'Minha Viagem!' }, AGORA)).toBe(
      'progresso_minha-viagem_2026-12-03_09h05.json'
    );
  });
});

describe('lerProgresso', () => {
  test('ida e volta preserva o material e a sessão', () => {
    const original = progressoFrases();
    const lido = lerProgresso(serializarProgresso(original));
    expect(lido).toEqual(original);
  });

  test('progresso de texto com trecho atual e palavras capturadas', () => {
    const original = criarProgresso({
      dados: dadosTexto,
      sessao: {
        trechoAtual: 2,
        palavrasCapturadas: [{ palavra: 'surprised', contexto: 'Everyone was surprised.' }],
      },
    });
    const lido = lerProgresso(serializarProgresso(original));
    expect(lido.material.texto).toBe(dadosTexto.texto);
    expect(lido.material.marcacoesTexto).toEqual([1]);
    expect(lido.sessao).toEqual(original.sessao);
  });

  test('sessão vazia é aceita (material sem sessão iniciada)', () => {
    const lido = lerProgresso(jsonDe(criarProgresso({ dados: dadosFrases })));
    expect(lido.sessao).toEqual({});
  });

  test('JSON inválido', () => {
    esperarErro('{ isto não é json', 'json');
  });

  test('arquivo de outro app ou de outro formato', () => {
    esperarErro('[]', 'outroArquivo');
    esperarErro(
      alterado((p) => (p.app = 'outro-app')),
      'outroArquivo'
    );
    esperarErro(
      alterado((p) => (p.formato = 'caderno')),
      'outroArquivo'
    );
  });

  test('versão diferente é recusada, sem migração', () => {
    esperarErro(
      alterado((p) => (p.versao = 0)),
      'versao'
    );
    esperarErro(
      alterado((p) => (p.versao = VERSAO_PROGRESSO + 1)),
      'versao'
    );
    esperarErro(
      alterado((p) => delete p.versao),
      'versao'
    );
    esperarErro(
      alterado((p) => (p.material.versao = 2)),
      'versao'
    );
  });

  test('campos obrigatórios ausentes', () => {
    for (const campo of ['geradoEm', 'material', 'sessao']) {
      esperarErro(
        alterado((p) => delete p[campo]),
        'corrompido'
      );
    }
    esperarErro(
      alterado((p) => delete p.material.itens),
      'corrompido'
    );
  });

  test('tipos errados', () => {
    const casos = [
      (p) => (p.geradoEm = 123),
      (p) => (p.geradoEm = 'ontem'),
      (p) => (p.material = []),
      (p) => (p.sessao = 'x'),
      (p) => (p.material.tipo = 'caderno'),
      (p) => (p.sessao.itens = 'Good morning.'),
      (p) => (p.sessao.itens = ['Frase que não está no material.']),
      (p) => (p.sessao.itens = []),
      (p) => (p.sessao.indiceAtual = '1'),
      (p) => (p.sessao.indiceAtual = 5),
      (p) => (p.sessao.vistos = [0, 9]),
      (p) => (p.sessao.vistos = '0,1'),
      (p) => (p.sessao.segundosAtivos = -1),
      (p) => (p.sessao.concluida = 'sim'),
      (p) => (p.sessao.marcacoesEscuta = [{ indice: 0, marcacao: 'talvez' }]),
      (p) => (p.sessao.marcacoesEscuta = {}),
    ];
    for (const mudar of casos) esperarErro(alterado(mudar), 'corrompido');
  });

  test('marcações de escuta só valem para frases', () => {
    const palavras = criarProgresso({
      dados: { ...dadosFrases, tipo: TIPOS.PALAVRAS, preferenciasEstudo: undefined },
      sessao: { itens: ['Thank you.'], indiceAtual: 0 },
    });
    palavras.sessao.marcacoesEscuta = [{ indice: 0, marcacao: 'entendi' }];
    esperarErro(jsonDe(palavras), 'corrompido');
  });

  test('tipos errados no progresso de texto', () => {
    const base = criarProgresso({ dados: dadosTexto });
    const casos = [
      (s) => (s.trechoAtual = 99),
      (s) => (s.trechoAtual = 1.5),
      (s) => (s.palavrasCapturadas = [{ palavra: '', contexto: '' }]),
      (s) => (s.palavrasCapturadas = [{ palavra: 'x', contexto: 3 }]),
      (s) => (s.palavrasCapturadas = [{ palavra: 'x'.repeat(501), contexto: '' }]),
      (s) =>
        (s.palavrasCapturadas = Array.from({ length: MAXIMO_PALAVRAS_CAPTURADAS + 1 }, () => ({
          palavra: 'x',
          contexto: '',
        }))),
    ];
    for (const mudar of casos) {
      const progresso = structuredClone(base);
      mudar(progresso.sessao);
      esperarErro(jsonDe(progresso), 'corrompido');
    }
  });

  test('arquivo muito grande', () => {
    esperarErro(' '.repeat(TAMANHO_MAXIMO_PROGRESSO + 1), 'grande');
  });

  test('entrada que não é texto', () => {
    esperarErro(null, 'corrompido');
  });
});

describe('lerArquivoProgresso', () => {
  test('lê o arquivo escolhido', async () => {
    const arquivo = new File([serializarProgresso(progressoFrases())], 'p.json');
    expect((await lerArquivoProgresso(arquivo)).sessao).toEqual(sessaoFrases);
  });

  test('recusa arquivo grande antes de ler o conteúdo', async () => {
    const arquivo = { size: TAMANHO_MAXIMO_PROGRESSO + 1, text: () => Promise.reject() };
    await expect(lerArquivoProgresso(arquivo)).rejects.toThrow(MENSAGENS_PROGRESSO.grande);
  });

  test('recusa algo que não é arquivo', async () => {
    await expect(lerArquivoProgresso(null)).rejects.toThrow(MENSAGENS_PROGRESSO.corrompido);
  });
});

describe('progresso: casos-limite', () => {
  test('sem sessão (null), o progresso sai com a sessão vazia', () => {
    const progresso = criarProgresso({ dados: dadosFrases, sessao: null, agora: AGORA });
    expect(progresso.sessao).toEqual(criarProgresso({ dados: dadosFrases, agora: AGORA }).sessao);
  });

  test('sessão que não é objeto recusa o arquivo', () => {
    esperarErro(
      alterado((p) => (p.sessao = 'x')),
      'corrompido'
    );
  });
});
