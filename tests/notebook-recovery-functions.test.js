// @vitest-environment node
/**
 * Funções puras da recuperação do JSON (Prompt 11): rótulos, datas, detalhes dos itens,
 * fonte e a montagem do Caderno com casos que os arquivos gerados pelo app não produzem
 * (títulos e traduções em imagem, lições ilegíveis, idioma desconhecido).
 */
import { describe, expect, test } from 'vitest';
import { TYPES } from '../js/config.js';
import { createNotebook } from '../js/study/notebook.js';
import {
  RecoveryError,
  LOSSES,
  detectUiLanguage,
  languageByName,
  parseLocalDate,
  readItemDetails,
  readLessonTag,
  readSource,
  buildRecoveredNotebook,
  recoveryLabels,
  labeledValue,
} from '../js/study/notebook-recovery.js';

const r = recoveryLabels('pt-BR');
const TODAY = new Date(2026, 11, 5);
const { id } = createNotebook(
  { titulo: 'X', idioma: 'en-US' },
  { conteudo: { tipo: TYPES.SENTENCES, idioma: 'en-US', itens: ['Hi.'] } }
);

describe('rótulos e datas', () => {
  test('etiqueta da lição, rótulos e nomes de idioma', () => {
    expect(readLessonTag('LIÇÃO 12 · FRASES', r)).toEqual({
      number: 12,
      modo: TYPES.SENTENCES,
      tipo: 'frases',
    });
    expect(readLessonTag('LIÇÃO 2 · LETRA', r)).toEqual({
      number: 2,
      modo: TYPES.TEXT,
      tipo: 'letra',
    });
    expect(readLessonTag('Outra coisa', r)).toBeNull();
    expect(labeledValue('criado por: Ana', 'Criado por')).toBe('Ana');
    expect(labeledValue('Idioma: Inglês', 'Criado por')).toBeNull();
    expect(languageByName('Inglês (EUA)', r)).toBe('en-US');
    expect(languageByName('Klingon', r)).toBeNull();
    expect(detectUiLanguage(['nada aqui'], ['pt-BR', 'en-US'])).toBeNull();
    expect(detectUiLanguage(['LESSON 1 · WORDS'])).toBe('en-US');
    expect(detectUiLanguage(['ENTRY 1'])).toBe('en-US');
    expect(readLessonTag('CONTEÚDO 7', r)).toEqual({
      number: 7,
      modo: null,
      tipo: null,
      novo: true,
    });
  });

  test('datas curtas e por extenso, com mês por nome ou por número', () => {
    expect(parseLocalDate('1 de dez. de 2026', 'pt-BR')).toBe('2026-12-01');
    expect(parseLocalDate('sábado, 5 de dezembro de 2026', 'pt-BR', 'extenso')).toBe('2026-12-05');
    expect(parseLocalDate('2026年12月5日', 'ja-JP')).toBe('2026-12-05');
    expect(parseLocalDate('31 de fev. de 2026', 'pt-BR')).toBeNull();
    expect(parseLocalDate('sem data', 'pt-BR')).toBeNull();
  });
});

describe('detalhes dos itens e fonte', () => {
  test('linhas quebradas continuam o campo anterior; níveis e datas inválidas', () => {
    expect(
      readItemDetails(
        [
          'Contexto: uma frase',
          'que continua',
          '',
          r.itemAlert,
          'linha solta sem campo',
          'Nota: curta',
          'Última revisão: 99 de xyz de 2026 · Nível de dificuldade: Forte',
        ],
        r
      )
    ).toEqual({
      contexto: 'uma frase que continua',
      significado: '',
      nota: 'curta',
      revisadoEm: '',
      revisarEm: '',
      nivel: 'forte',
    });
    expect(readItemDetails(['Nível de dificuldade: Outro'], r).nivel).toBe('');
    expect(readItemDetails(['Revisar em: amanhã'], r).revisarEm).toBe('');
  });

  test('fonte com travessão ou hífen, com e sem título e licença', () => {
    expect(
      readSource(
        ['Fonte: Wikipédia - "Trem" - Licença CC BY-SA 4.0', 'https://pt.', 'wikipedia.org/x'],
        r
      )
    ).toEqual({
      nome: 'Wikipédia',
      titulo: 'Trem',
      licenca: 'CC BY-SA 4.0',
      url: 'https://pt.wikipedia.org/x',
    });
    expect(readSource(['Fonte: Só o nome'], r)).toEqual({
      nome: 'Só o nome',
      titulo: '',
      licenca: '',
      url: '',
    });
    expect(readSource(['Fonte: Blog', 'http://inseguro.example'], r).url).toBe('');
    expect(readSource(['Outra linha'], r)).toBeNull();
    expect(readSource([], r)).toBeNull();
  });
});

describe('montagem com casos raros', () => {
  const item = (text, extra = {}) => ({
    texto: text,
    contexto: '',
    significado: '',
    nota: '',
    revisadoEm: '',
    revisarEm: '',
    nivel: '',
    ...extra,
  });
  const extracted = (lessons, extra = {}) => ({
    formato: 'epub',
    idiomaInterface: 'pt-BR',
    identificacao: { id, versaoConteudo: 2, data: '2026-12-01' },
    titulo: '',
    idioma: 'xx-XX',
    criador: null,
    dataCriacao: null,
    ultimaRevisao: null,
    totalDias: 0,
    calendarDays: [],
    imagemCapa: null,
    licoes: lessons,
    losses: [],
    ...extra,
  });

  test('títulos, itens e traduções em imagem, lição ilegível e idioma desconhecido', () => {
    const {
      caderno: notebook,
      losses,
      summary,
    } = buildRecoveredNotebook(
      extracted([
        {
          number: 1,
          modo: TYPES.WORDS,
          titulo: '',
          dataCriacao: '2026-12-01',
          etapa: '9/6',
          itens: [item('tea', { significado: 'chá' })],
          lostItems: 1,
          lostTranslation: true,
          favoritos: ['tea'],
          traducao: { idioma: 'pt-BR', itens: ['—'] },
        },
        {
          number: 2,
          modo: TYPES.TEXT,
          titulo: 'Lado a lado',
          dataCriacao: '2026-12-02',
          etapa: '2/6',
          aligned: [
            { original: 'I like tea.', traducao: 'Gosto de chá.', revisar: false },
            { original: 'It is hot.', traducao: 'Está quente.', revisar: true },
          ],
        },
        {
          number: 3,
          modo: TYPES.TEXT,
          titulo: 'Vazio',
          dataCriacao: '2026-12-03',
          blocks: [{ texto: '   ', revisar: false }],
        },
        { number: 4, modo: TYPES.SENTENCES, lost: 'imagem', dataCriacao: '2026-12-04' },
        // Sem conteúdo nenhum (nem itens, nem blocos): não entram.
        { number: 5, modo: TYPES.SENTENCES, titulo: 'Sem itens', dataCriacao: '2026-12-04' },
        { number: 6, modo: TYPES.TEXT, titulo: 'Sem blocos', dataCriacao: '2026-12-04' },
      ]),
      { hoje: TODAY }
    );
    expect(notebook.titulo).toBe('Caderno de Estudos');
    expect(notebook.idioma).toBe('en');
    expect(notebook.versaoConteudo).toBe(3);
    expect(notebook.sessoes.map((s) => s.titulo)).toEqual(['Conteúdo 1', 'Lado a lado']);
    expect(notebook.sessoes[0].etapaRevisao).toBe(0);
    expect(notebook.sessoes[0].dataRevisao).toBe('2026-12-05');
    expect(notebook.sessoes[0].conteudo).toMatchObject({
      favoritos: [true],
      significados: ['chá'],
    });
    // "—" é a tradução vazia; toda vazia, o pacote não guarda a tradução.
    expect(notebook.sessoes[0].conteudo.traducao).toBeUndefined();
    expect(notebook.sessoes[1]).toMatchObject({ etapaRevisao: 1 });
    expect(notebook.sessoes[1].conteudo.marcacoesTexto).toEqual([1]);
    expect(summary).toEqual({ licoes: 2, total: 6, itens: 1, dias: 2, versao: 3 });
    expect(losses).toEqual(
      expect.arrayContaining([
        LOSSES.lessonTitle.replace('{n}', '1'),
        LOSSES.notebookTitle,
        LOSSES.imageItems.replace('{n}', '1').replace('{itens}', '1'),
        LOSSES.lessonTranslation.replace('{n}', '1'),
        LOSSES.unreadLesson.replace('{n}', '3'),
        LOSSES.imageLesson.replace('{n}', '4'),
        LOSSES.unreadLesson.replace('{n}', '5'),
        LOSSES.unreadLesson.replace('{n}', '6'),
      ])
    );
  });

  test('data e etapa de revisão ilegíveis entram na lista de perdas, por conteúdo', () => {
    const lesson = (number, extra) => ({
      number,
      modo: TYPES.SENTENCES,
      titulo: `Conteúdo ${number}`,
      dataCriacao: '2026-12-01',
      itens: [item('Hi.')],
      ...extra,
    });
    const { caderno: notebook, losses } = buildRecoveredNotebook(
      extracted([
        lesson(1, { dataRevisao: '2026-12-09', etapa: '3/6' }),
        lesson(2, { dataRevisao: null, etapa: '2/6' }),
        lesson(3, { dataRevisao: '2026-12-10', etapa: '9/6' }),
        lesson(4, { dataRevisao: null, etapa: '' }),
      ]),
      { hoje: TODAY }
    );
    expect(notebook.sessoes.map((s) => [s.dataRevisao, s.etapaRevisao])).toEqual([
      ['2026-12-09', 2],
      ['2026-12-05', 1],
      ['2026-12-10', 0],
      ['2026-12-05', 0],
    ]);
    const reviewLosses = [1, 2, 3, 4].flatMap((n) =>
      [LOSSES.reviewDate, LOSSES.reviewStep].map((p) => p.replace('{n}', String(n)))
    );
    expect(losses.filter((p) => reviewLosses.includes(p))).toEqual([
      LOSSES.reviewDate.replace('{n}', '2'),
      LOSSES.reviewStep.replace('{n}', '3'),
      LOSSES.reviewDate.replace('{n}', '4'),
      LOSSES.reviewStep.replace('{n}', '4'),
    ]);
  });

  test('datas futuras não viram dia de estudo; a criação fica no máximo hoje', () => {
    const { caderno: notebook } = buildRecoveredNotebook(
      extracted(
        [
          {
            number: 1,
            modo: TYPES.SENTENCES,
            titulo: 'Futuro',
            dataCriacao: '2027-01-10',
            itens: [item('Hi.')],
          },
        ],
        { titulo: 'Caderno', dataCriacao: '2027-01-10' }
      ),
      { hoje: TODAY }
    );
    expect(notebook.dataCriacao).toBe('2026-12-05');
    expect(notebook.ultimaRevisao).toBeNull();
  });

  test('sem nenhuma lição legível: arquivo não reconhecido', () => {
    expect(() =>
      buildRecoveredNotebook(
        extracted([
          { number: 1, modo: TYPES.SENTENCES, lost: 'imagem', dataCriacao: '2026-12-01' },
          { number: 2, modo: TYPES.SENTENCES, lost: 'naoLida', dataCriacao: '2026-12-01' },
        ]),
        { hoje: TODAY }
      )
    ).toThrow(RecoveryError);
  });
});
