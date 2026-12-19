import { describe, expect, test } from 'vitest';
import {
  MARKER,
  encodePackage,
  createPackage,
  createReview,
  decodePackage,
  nextReview,
  reviewStatus,
  validatePackage,
} from '../js/contracts/package.js';
import { typeName } from '../js/config.js';

const today = new Date(2026, 9, 18); // 18/10/2026

describe('pacote de dados', () => {
  test('usa nomes neutros para tipos desconhecidos', () => {
    expect(typeName('desconhecido')).toBe('itens');
    expect(typeName('desconhecido', { plural: false })).toBe('item');
  });

  test('codifica e decodifica preservando Unicode', () => {
    const pkg = createPackage({
      tipo: 'frases',
      titulo: 'Ação & “aspas” — 日本語',
      idioma: 'ja-JP',
      itens: ['おはよう', 'Привет', 'coração'],
    });
    const encoded = encodePackage(pkg);
    expect(encoded.startsWith(MARKER)).toBe(true);
    expect(encoded).toMatch(/^[\x20-\x7E]+$/); // ASCII puro (seguro para propriedades do PDF)
    expect(decodePackage(`lixo antes ${encoded} lixo depois`)).toEqual(pkg);
  });

  test('rejeita pacotes inválidos', () => {
    expect(validatePackage(null)).toBeNull();
    expect(validatePackage({ app: 'outro', tipo: 'palavras', itens: ['a'] })).toBeNull();
    expect(
      validatePackage({ app: 'aprendendo-palavras', tipo: 'desconhecido', itens: ['a'] })
    ).toBeNull();
    expect(validatePackage({ app: 'aprendendo-palavras', tipo: 'palavras', itens: [] })).toBeNull();
    expect(validatePackage({ app: 'aprendendo-palavras', tipo: 'texto', texto: '   ' })).toBeNull();
    expect(decodePackage(`${MARKER}%%%`)).toBeNull();
    expect(decodePackage('sem marcador')).toBeNull();
    expect(decodePackage(null)).toBeNull();
    expect(decodePackage(`${MARKER}${btoa('{')}`)).toBeNull();
  });

  test('normaliza idioma desconhecido e itens vazios', () => {
    const p = validatePackage({
      app: 'aprendendo-palavras',
      tipo: 'palavras',
      idioma: 'xx-XX',
      itens: [' a ', '', 'b'],
    });
    expect(p.idioma).toBe('en-US');
    expect(p.itens).toEqual(['a', 'b']);
    expect(p.id).toBeTruthy();
  });

  test('mantém idioma de origem e destino separados e lê pacotes antigos', () => {
    const pkg = createPackage({
      tipo: 'frases',
      idioma: 'en-US',
      idiomaDestino: 'es-ES',
      itens: ['Hello.'],
    });
    expect(pkg).toMatchObject({
      idioma: 'en-US',
      idiomaOrigem: 'en-US',
      idiomaDestino: 'es-ES',
    });
    expect(
      validatePackage({
        app: 'aprendendo-palavras',
        tipo: 'texto',
        idioma: 'fr-FR',
        texto: 'Bonjour.',
      })
    ).toMatchObject({
      idioma: 'fr-FR',
      idiomaOrigem: 'fr-FR',
      idiomaDestino: 'pt-BR',
    });
  });

  test('preserva metadados opcionais válidos e ignora os inválidos', () => {
    const pkg = validatePackage({
      app: 'aprendendo-palavras',
      tipo: 'palavras',
      itens: [' casa ', 'sol'],
      traducao: [null, 'sun'],
      contextos: ['A casa é azul.', null],
      fonte: {
        nome: 'Artigo',
        titulo: 'Título',
        url: 'https://example.com/artigo',
        licenca: 'CC BY-SA',
      },
      nivel: 'iniciante',
    });

    expect(pkg).toMatchObject({
      itens: ['casa', 'sol'],
      traducao: ['', 'sun'],
      contextos: ['A casa é azul.', ''],
      fonte: {
        nome: 'Artigo',
        titulo: 'Título',
        url: 'https://example.com/artigo',
        licenca: 'CC BY-SA',
      },
      nivel: 'iniciante',
    });
    expect(
      validatePackage({
        app: 'aprendendo-palavras',
        tipo: 'palavras',
        itens: ['casa'],
        fonte: { nome: 'Fonte insegura', url: 'http://example.com' },
        nivel: 'nível-inválido',
      })
    ).not.toHaveProperty('fonte');
  });

  test('preserva significado, nota e progresso por item com alinhamento e datas válidas', () => {
    const pkg = createPackage({
      tipo: 'frases',
      itens: [' first ', '', 'third'],
      significados: ['primeira', 'ignorado', 'terceira'],
      notas: ['nota 1', '', 'nota 3'],
      progresso: [
        { revisadoEm: '2026-11-30', revisarEm: '2026-12-01', nivel: 'fraca' },
        { revisadoEm: '2026-11-30', revisarEm: '2026-12-01', nivel: 'forte' },
        { revisadoEm: '2026-02-31', revisarEm: 'inválida', nivel: 'desconhecido' },
      ],
    });

    expect(pkg.itens).toEqual(['first', 'third']);
    expect(pkg.significados).toEqual(['primeira', 'terceira']);
    expect(pkg.notas).toEqual(['nota 1', 'nota 3']);
    expect(pkg.progresso).toEqual([
      { revisadoEm: '2026-11-30', revisarEm: '2026-12-01', nivel: 'fraca' },
      null,
    ]);
  });

  test('preserva favoritos e marcações de texto válidas sem perder alinhamento', () => {
    const sentences = createPackage({
      tipo: 'frases',
      itens: ['first', '', 'third'],
      favoritos: [true, false, true],
      incluirFavoritos: true,
    });
    expect(sentences.favoritos).toEqual([true, true]);
    expect(sentences.incluirFavoritos).toBe(true);

    const text = createPackage({
      tipo: 'texto',
      idioma: 'en-US',
      texto: 'First sentence. Second sentence.',
      marcacoesTexto: [1, 1, -1, 2, '0'],
    });
    expect(text.marcacoesTexto).toEqual([1]);
  });

  test('preserva preferências de estudo válidas e descarta opções fora dos limites', () => {
    const pkg = createPackage({
      tipo: 'frases',
      itens: ['Hello.'],
      preferenciasEstudo: {
        modo: 'ditado',
        repeticoes: 3,
        repetitionPauseMs: 1000,
        pauseBetweenItemsSeconds: 2.5,
        velocidade: 1.2,
        audioAutomatico: false,
        ladderSpeeds: [0.7, 1, 1.3],
        repetirFrase: true,
        pauseBetweenSentencesMs: 2500,
        quizDirection: 'modo-inválido',
        extra: 'ignorar',
      },
    });

    expect(pkg.preferenciasEstudo).toEqual({
      modo: 'ditado',
      repeticoes: 3,
      repetitionPauseMs: 1000,
      pauseBetweenItemsSeconds: 2.5,
      velocidade: 1.2,
      audioAutomatico: false,
      ladderSpeeds: [0.7, 1, 1.3],
      repetirFrase: true,
      pauseBetweenSentencesMs: 2500,
    });
    expect(
      validatePackage({
        app: 'aprendendo-palavras',
        tipo: 'palavras',
        itens: ['casa'],
        preferenciasEstudo: { modo: 'invasivo', repeticoes: 0, velocidade: 9 },
      })
    ).not.toHaveProperty('preferenciasEstudo');
  });

  test('preserva apenas traduções alinhadas ao número de trechos do texto', () => {
    const pkg = createPackage({
      tipo: 'texto',
      idioma: 'en-US',
      idiomaDestino: 'es-ES',
      texto: 'The first sentence. The second sentence.',
      traducaoAlinhada: ['La primera frase.', 'La segunda frase.'],
    });

    expect(pkg.traducaoAlinhada).toEqual(['La primera frase.', 'La segunda frase.']);
    expect(
      createPackage({
        tipo: 'texto',
        idioma: 'en-US',
        texto: 'The first sentence. The second sentence.',
        traducaoAlinhada: ['Só uma frase.'],
      })
    ).not.toHaveProperty('traducaoAlinhada');
  });

  test('valida campos ausentes de texto e listas sem assumir tipos inválidos', () => {
    expect(validatePackage({ app: 'aprendendo-palavras', tipo: 'texto' })).toBeNull();
    expect(validatePackage({ app: 'aprendendo-palavras', tipo: 'palavras' })).toBeNull();
    expect(
      validatePackage({
        app: 'aprendendo-palavras',
        tipo: 'palavras',
        itens: ['casa'],
        traducao: [null],
        contextos: [null],
        fonte: 'não é um objeto',
      })
    ).toMatchObject({ itens: ['casa'] });
  });
});

describe('revisão espaçada', () => {
  test('primeira revisão é no dia seguinte', () => {
    expect(createReview({ hoje: today })).toEqual({
      etapa: 0,
      intervaloDias: 1,
      revisarEm: '2026-10-19',
      historico: [],
    });
  });

  test('cada revisão concluída avança uma etapa (1 → 3 → 7 → 14 → 30 → 60 dias)', () => {
    let review = createReview({ hoje: today });
    const intervals = [];
    for (let i = 0; i < 7; i++) {
      review = nextReview(review, today);
      intervals.push(review.intervaloDias);
    }
    expect(intervals).toEqual([3, 7, 14, 30, 60, 60, 60]);
    expect(review.historico).toHaveLength(7);
  });

  test('inicia uma revisão quando ainda não existe e aceita campos opcionais ausentes', () => {
    expect(nextReview(null, today)).toMatchObject({
      etapa: 0,
      revisarEm: '2026-10-19',
      historico: [],
    });
    expect(nextReview({}, today)).toMatchObject({
      etapa: 1,
      revisarEm: '2026-10-21',
      historico: ['2026-10-18'],
    });
  });

  test('aceita intervalo personalizado e data em formato brasileiro', () => {
    expect(createReview({ intervaloDias: 10, hoje: today }).revisarEm).toBe('2026-10-28');
    expect(createReview({ revisarEm: '25/12/2026', hoje: today }).revisarEm).toBe('2026-12-25');
  });

  test('status indica se a revisão está atrasada, é hoje ou futura', () => {
    expect(reviewStatus({ revisarEm: '2026-10-15' }, today)).toMatchObject({
      state: 'atrasada',
      dias: 3,
    });
    expect(reviewStatus({ revisarEm: '2026-10-18' }, today)).toMatchObject({ state: 'hoje' });
    expect(reviewStatus({ revisarEm: '2026-10-19' }, today)).toMatchObject({
      state: 'futura',
      texto: 'Revisar amanhã',
    });
    expect(reviewStatus({ revisarEm: '2026-10-20' }, today).texto).toBe('Revisar em 2 dias');
    expect(reviewStatus({ revisarEm: '2026-10-17' }, today).texto).toBe(
      'Revisão atrasada há 1 dia'
    );
    expect(reviewStatus(null, today).state).toBe('sem-data');
  });
});

describe('validação de campos opcionais', () => {
  test('guarda só direções de quiz conhecidas e fontes com nome ou endereço seguro', () => {
    const base = { tipo: 'palavras', idioma: 'en-US', itens: ['apple'], revisao: null };

    expect(
      createPackage({ ...base, preferenciasEstudo: { quizDirection: 'significado-palavra' } })
        .preferenciasEstudo
    ).toEqual({ quizDirection: 'significado-palavra' });
    expect(
      createPackage({ ...base, preferenciasEstudo: { quizDirection: 'ao-contrario' } })
        .preferenciasEstudo
    ).toBeUndefined();

    expect(createPackage({ ...base, fonte: { url: 'https://example.com/a' } }).fonte).toMatchObject(
      {
        nome: '',
        url: 'https://example.com/a',
      }
    );
    expect(createPackage({ ...base, fonte: { licenca: 'CC0' } }).fonte).toBeUndefined();
    expect(createPackage({ ...base, fonte: { nome: 'X', url: 'http://inseguro' } }).fonte).toBe(
      undefined
    );
  });
});

describe('validatePackage: listas com buracos', () => {
  const base = { app: 'aprendendo-palavras', versao: 2, idioma: 'en-US' };

  test('tradução alinhada com uma linha nula não vale', () => {
    const pkg = validatePackage({
      ...base,
      tipo: 'texto',
      texto: 'One. Two.',
      traducaoAlinhada: ['Um.', null],
    });
    expect(pkg.texto).toBe('One. Two.');
    expect(pkg.traducaoAlinhada).toBeUndefined();
  });

  test('contextos de tamanho diferente são ignorados; significado nulo fica vazio', () => {
    const pkg = validatePackage({
      ...base,
      tipo: 'palavras',
      itens: ['ticket', 'train'],
      contextos: ['Buy a ticket.'],
      significados: ['bilhete', null],
      notas: [undefined, 'nota'],
    });
    expect(pkg.contextos).toBeUndefined();
    expect(pkg.significados).toEqual(['bilhete', '']);
    expect(pkg.notas).toEqual(['', 'nota']);
  });
});
