import { describe, expect, test } from 'vitest';
import { APP, TYPES } from '../js/config.js';
import {
  ProgressError,
  MAX_CAPTURED_WORDS,
  PROGRESS_MESSAGES,
  MAX_PROGRESS_SIZE,
  PROGRESS_VERSION,
  createProgress,
  readProgressFile,
  parseProgress,
  progressFileName,
  serializeProgress,
} from '../js/study/progress.js';

const NOW = new Date(2026, 11, 3, 9, 5);

const sentencesData = {
  tipo: TYPES.SENTENCES,
  titulo: 'Viagem',
  idioma: 'en-US',
  itens: ['Good morning.', 'Where is the station?', 'Thank you.'],
  favoritos: [false, true, false],
  preferenciasEstudo: { modo: 'escuta-ativa', velocidade: 0.9 },
};

const sentencesSession = {
  itens: ['Where is the station?', 'Good morning.'],
  indiceAtual: 1,
  vistos: [0, 1],
  segundosAtivos: 42.5,
  concluida: false,
  marcacoesEscuta: [{ indice: 0, marcacao: 'revisar' }],
};

const textData = {
  tipo: TYPES.TEXT,
  titulo: 'Notícia',
  idioma: 'en-US',
  texto: 'The train left early. Everyone was surprised. Nobody complained.',
  marcacoesTexto: [1],
};

const sentencesProgress = () =>
  createProgress({ data: sentencesData, sessao: sentencesSession, now: NOW });
const jsonOf = (obj) => JSON.stringify(obj);

function expectError(text, key) {
  let error;
  try {
    parseProgress(text);
  } catch (e) {
    error = e;
  }
  expect(error).toBeInstanceOf(ProgressError);
  expect(error.message).toBe(PROGRESS_MESSAGES[key]);
}

function changed(change) {
  const progress = structuredClone(sentencesProgress());
  change(progress);
  return jsonOf(progress);
}

describe('createProgress', () => {
  test('gera o arquivo com identificação, material validado e sessão', () => {
    const progress = sentencesProgress();
    expect(progress).toMatchObject({
      app: APP.id,
      formato: 'progresso',
      versao: PROGRESS_VERSION,
      geradoEm: NOW.toISOString(),
      sessao: sentencesSession,
    });
    expect(progress.material.itens).toEqual(sentencesData.itens);
    expect(progress.material.favoritos).toEqual([false, true, false]);
    expect(progress.material.preferenciasEstudo.modo).toBe('escuta-ativa');
  });

  test('omite campos indefinidos da sessão', () => {
    const progress = createProgress({
      data: sentencesData,
      sessao: { itens: ['Thank you.'], indiceAtual: 0, vistos: undefined },
    });
    expect(progress.sessao).toEqual({ itens: ['Thank you.'], indiceAtual: 0 });
  });

  test('recusa material vazio', () => {
    expect(() => createProgress({ data: { ...sentencesData, itens: [] } })).toThrow();
  });

  test('o nome segue o padrão do PDF', () => {
    expect(progressFileName({ titulo: 'Minha Viagem!' }, NOW)).toBe(
      'progresso_minha-viagem_2026-12-03_09h05.json'
    );
  });
});

describe('parseProgress', () => {
  test('ida e volta preserva o material e a sessão', () => {
    const original = sentencesProgress();
    const read = parseProgress(serializeProgress(original));
    expect(read).toEqual(original);
  });

  test('progresso de texto com trecho atual e palavras capturadas', () => {
    const original = createProgress({
      data: textData,
      sessao: {
        trechoAtual: 2,
        palavrasCapturadas: [{ palavra: 'surprised', contexto: 'Everyone was surprised.' }],
      },
    });
    const read = parseProgress(serializeProgress(original));
    expect(read.material.texto).toBe(textData.texto);
    expect(read.material.marcacoesTexto).toEqual([1]);
    expect(read.sessao).toEqual(original.sessao);
  });

  test('sessão vazia é aceita (material sem sessão iniciada)', () => {
    const read = parseProgress(jsonOf(createProgress({ data: sentencesData })));
    expect(read.sessao).toEqual({});
  });

  test('JSON inválido', () => {
    expectError('{ isto não é json', 'json');
  });

  test('arquivo de outro app ou de outro formato', () => {
    expectError('[]', 'outroArquivo');
    expectError(
      changed((p) => (p.app = 'outro-app')),
      'outroArquivo'
    );
    expectError(
      changed((p) => (p.formato = 'caderno')),
      'outroArquivo'
    );
  });

  test('versão diferente é recusada, sem migração', () => {
    expectError(
      changed((p) => (p.versao = 0)),
      'versao'
    );
    expectError(
      changed((p) => (p.versao = PROGRESS_VERSION + 1)),
      'versao'
    );
    expectError(
      changed((p) => delete p.versao),
      'versao'
    );
    expectError(
      changed((p) => (p.material.versao = 2)),
      'versao'
    );
  });

  test('campos obrigatórios ausentes', () => {
    for (const field of ['geradoEm', 'material', 'sessao']) {
      expectError(
        changed((p) => delete p[field]),
        'corrompido'
      );
    }
    expectError(
      changed((p) => delete p.material.itens),
      'corrompido'
    );
  });

  test('tipos errados', () => {
    const cases = [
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
    for (const change of cases) expectError(changed(change), 'corrompido');
  });

  test('marcações de escuta só valem para frases', () => {
    const words = createProgress({
      data: { ...sentencesData, tipo: TYPES.WORDS, preferenciasEstudo: undefined },
      sessao: { itens: ['Thank you.'], indiceAtual: 0 },
    });
    words.sessao.marcacoesEscuta = [{ indice: 0, marcacao: 'entendi' }];
    expectError(jsonOf(words), 'corrompido');
  });

  test('tipos errados no progresso de texto', () => {
    const base = createProgress({ data: textData });
    const cases = [
      (s) => (s.trechoAtual = 99),
      (s) => (s.trechoAtual = 1.5),
      (s) => (s.palavrasCapturadas = [{ palavra: '', contexto: '' }]),
      (s) => (s.palavrasCapturadas = [{ palavra: 'x', contexto: 3 }]),
      (s) => (s.palavrasCapturadas = [{ palavra: 'x'.repeat(501), contexto: '' }]),
      (s) =>
        (s.palavrasCapturadas = Array.from({ length: MAX_CAPTURED_WORDS + 1 }, () => ({
          palavra: 'x',
          contexto: '',
        }))),
    ];
    for (const change of cases) {
      const progress = structuredClone(base);
      change(progress.sessao);
      expectError(jsonOf(progress), 'corrompido');
    }
  });

  test('arquivo muito grande', () => {
    expectError(' '.repeat(MAX_PROGRESS_SIZE + 1), 'grande');
  });

  test('entrada que não é texto', () => {
    expectError(null, 'corrompido');
  });
});

describe('readProgressFile', () => {
  test('lê o arquivo escolhido', async () => {
    const file = new File([serializeProgress(sentencesProgress())], 'p.json');
    expect((await readProgressFile(file)).sessao).toEqual(sentencesSession);
  });

  test('recusa arquivo grande antes de ler o conteúdo', async () => {
    const file = { size: MAX_PROGRESS_SIZE + 1, text: () => Promise.reject() };
    await expect(readProgressFile(file)).rejects.toThrow(PROGRESS_MESSAGES.grande);
  });

  test('recusa algo que não é arquivo', async () => {
    await expect(readProgressFile(null)).rejects.toThrow(PROGRESS_MESSAGES.corrompido);
  });
});

describe('progresso: casos-limite', () => {
  test('sem sessão (null), o progresso sai com a sessão vazia', () => {
    const progress = createProgress({ data: sentencesData, sessao: null, now: NOW });
    expect(progress.sessao).toEqual(createProgress({ data: sentencesData, now: NOW }).sessao);
  });

  test('sessão que não é objeto recusa o arquivo', () => {
    expectError(
      changed((p) => (p.sessao = 'x')),
      'corrompido'
    );
  });
});
