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
} from '../js/pdf/format.js';
import { typeName } from '../js/config.js';

const hoje = new Date(2026, 9, 18); // 18/10/2026

describe('pacote de dados', () => {
  test('usa nomes neutros para tipos desconhecidos', () => {
    expect(typeName('desconhecido')).toBe('itens');
    expect(typeName('desconhecido', { plural: false })).toBe('item');
  });

  test('codifica e decodifica preservando Unicode', () => {
    const pacote = createPackage({
      tipo: 'frases',
      titulo: 'Ação & “aspas” — 日本語',
      idioma: 'ja-JP',
      itens: ['おはよう', 'Привет', 'coração'],
    });
    const codificado = encodePackage(pacote);
    expect(codificado.startsWith(MARKER)).toBe(true);
    expect(codificado).toMatch(/^[\x20-\x7E]+$/); // ASCII puro (seguro para propriedades do PDF)
    expect(decodePackage(`lixo antes ${codificado} lixo depois`)).toEqual(pacote);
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
    const pacote = createPackage({
      tipo: 'frases',
      idioma: 'en-US',
      idiomaDestino: 'es-ES',
      itens: ['Hello.'],
    });
    expect(pacote).toMatchObject({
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
    const pacote = validatePackage({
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

    expect(pacote).toMatchObject({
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
    const pacote = createPackage({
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

    expect(pacote.itens).toEqual(['first', 'third']);
    expect(pacote.significados).toEqual(['primeira', 'terceira']);
    expect(pacote.notas).toEqual(['nota 1', 'nota 3']);
    expect(pacote.progresso).toEqual([
      { revisadoEm: '2026-11-30', revisarEm: '2026-12-01', nivel: 'fraca' },
      null,
    ]);
  });

  test('preserva favoritos e marcações de texto válidas sem perder alinhamento', () => {
    const frases = createPackage({
      tipo: 'frases',
      itens: ['first', '', 'third'],
      favoritos: [true, false, true],
      incluirFavoritos: true,
    });
    expect(frases.favoritos).toEqual([true, true]);
    expect(frases.incluirFavoritos).toBe(true);

    const texto = createPackage({
      tipo: 'texto',
      idioma: 'en-US',
      texto: 'First sentence. Second sentence.',
      marcacoesTexto: [1, 1, -1, 2, '0'],
    });
    expect(texto.marcacoesTexto).toEqual([1]);
  });

  test('preserva preferências de estudo válidas e descarta opções fora dos limites', () => {
    const pacote = createPackage({
      tipo: 'frases',
      itens: ['Hello.'],
      preferenciasEstudo: {
        modo: 'ditado',
        repeticoes: 3,
        pausaRepeticaoMs: 1000,
        pausaEntreItensSegundos: 2.5,
        velocidade: 1.2,
        audioAutomatico: false,
        velocidadesEscada: [0.7, 1, 1.3],
        repetirFrase: true,
        pausaEntreFrasesMs: 2500,
        direcaoQuiz: 'modo-inválido',
        extra: 'ignorar',
      },
    });

    expect(pacote.preferenciasEstudo).toEqual({
      modo: 'ditado',
      repeticoes: 3,
      pausaRepeticaoMs: 1000,
      pausaEntreItensSegundos: 2.5,
      velocidade: 1.2,
      audioAutomatico: false,
      velocidadesEscada: [0.7, 1, 1.3],
      repetirFrase: true,
      pausaEntreFrasesMs: 2500,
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
    const pacote = createPackage({
      tipo: 'texto',
      idioma: 'en-US',
      idiomaDestino: 'es-ES',
      texto: 'The first sentence. The second sentence.',
      traducaoAlinhada: ['La primera frase.', 'La segunda frase.'],
    });

    expect(pacote.traducaoAlinhada).toEqual(['La primera frase.', 'La segunda frase.']);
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
    expect(createReview({ hoje })).toEqual({
      etapa: 0,
      intervaloDias: 1,
      revisarEm: '2026-10-19',
      historico: [],
    });
  });

  test('cada revisão concluída avança uma etapa (1 → 3 → 7 → 14 → 30 → 60 dias)', () => {
    let revisao = createReview({ hoje });
    const intervalos = [];
    for (let i = 0; i < 7; i++) {
      revisao = nextReview(revisao, hoje);
      intervalos.push(revisao.intervaloDias);
    }
    expect(intervalos).toEqual([3, 7, 14, 30, 60, 60, 60]);
    expect(revisao.historico).toHaveLength(7);
  });

  test('inicia uma revisão quando ainda não existe e aceita campos opcionais ausentes', () => {
    expect(nextReview(null, hoje)).toMatchObject({
      etapa: 0,
      revisarEm: '2026-10-19',
      historico: [],
    });
    expect(nextReview({}, hoje)).toMatchObject({
      etapa: 1,
      revisarEm: '2026-10-21',
      historico: ['2026-10-18'],
    });
  });

  test('aceita intervalo personalizado e data em formato brasileiro', () => {
    expect(createReview({ intervaloDias: 10, hoje }).revisarEm).toBe('2026-10-28');
    expect(createReview({ revisarEm: '25/12/2026', hoje }).revisarEm).toBe('2026-12-25');
  });

  test('status indica se a revisão está atrasada, é hoje ou futura', () => {
    expect(reviewStatus({ revisarEm: '2026-10-15' }, hoje)).toMatchObject({
      situacao: 'atrasada',
      dias: 3,
    });
    expect(reviewStatus({ revisarEm: '2026-10-18' }, hoje)).toMatchObject({ situacao: 'hoje' });
    expect(reviewStatus({ revisarEm: '2026-10-19' }, hoje)).toMatchObject({
      situacao: 'futura',
      texto: 'Revisar amanhã',
    });
    expect(reviewStatus({ revisarEm: '2026-10-20' }, hoje).texto).toBe('Revisar em 2 dias');
    expect(reviewStatus({ revisarEm: '2026-10-17' }, hoje).texto).toBe('Revisão atrasada há 1 dia');
    expect(reviewStatus(null, hoje).situacao).toBe('sem-data');
  });
});

describe('validação de campos opcionais', () => {
  test('guarda só direções de quiz conhecidas e fontes com nome ou endereço seguro', () => {
    const base = { tipo: 'palavras', idioma: 'en-US', itens: ['apple'], revisao: null };

    expect(
      createPackage({ ...base, preferenciasEstudo: { direcaoQuiz: 'significado-palavra' } })
        .preferenciasEstudo
    ).toEqual({ direcaoQuiz: 'significado-palavra' });
    expect(
      createPackage({ ...base, preferenciasEstudo: { direcaoQuiz: 'ao-contrario' } })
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

describe('validarPacote: listas com buracos', () => {
  const base = { app: 'aprendendo-palavras', versao: 2, idioma: 'en-US' };

  test('tradução alinhada com uma linha nula não vale', () => {
    const pacote = validatePackage({
      ...base,
      tipo: 'texto',
      texto: 'One. Two.',
      traducaoAlinhada: ['Um.', null],
    });
    expect(pacote.texto).toBe('One. Two.');
    expect(pacote.traducaoAlinhada).toBeUndefined();
  });

  test('contextos de tamanho diferente são ignorados; significado nulo fica vazio', () => {
    const pacote = validatePackage({
      ...base,
      tipo: 'palavras',
      itens: ['ticket', 'train'],
      contextos: ['Buy a ticket.'],
      significados: ['bilhete', null],
      notas: [undefined, 'nota'],
    });
    expect(pacote.contextos).toBeUndefined();
    expect(pacote.significados).toEqual(['bilhete', '']);
    expect(pacote.notas).toEqual(['', 'nota']);
  });
});
