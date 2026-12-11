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
const HOJE = new Date(2026, 11, 5);
const { id } = createNotebook(
  { titulo: 'X', idioma: 'en-US' },
  { conteudo: { tipo: TYPES.FRASES, idioma: 'en-US', itens: ['Hi.'] } }
);

describe('rótulos e datas', () => {
  test('etiqueta da lição, rótulos e nomes de idioma', () => {
    expect(readLessonTag('LIÇÃO 12 · FRASES', r)).toEqual({ numero: 12, modo: TYPES.FRASES });
    expect(readLessonTag('Outra coisa', r)).toBeNull();
    expect(labeledValue('criado por: Ana', 'Criado por')).toBe('Ana');
    expect(labeledValue('Idioma: Inglês', 'Criado por')).toBeNull();
    expect(languageByName('Inglês (EUA)', r)).toBe('en-US');
    expect(languageByName('Klingon', r)).toBeNull();
    expect(detectUiLanguage(['nada aqui'], ['pt-BR', 'en-US'])).toBeNull();
    expect(detectUiLanguage(['LESSON 1 · WORDS'])).toBe('en-US');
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
          r.alertaItem,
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
  const item = (texto, extra = {}) => ({
    texto,
    contexto: '',
    significado: '',
    nota: '',
    revisadoEm: '',
    revisarEm: '',
    nivel: '',
    ...extra,
  });
  const extraido = (licoes, extra = {}) => ({
    formato: 'epub',
    idiomaInterface: 'pt-BR',
    identificacao: { id, versaoConteudo: 2, data: '2026-12-01' },
    titulo: '',
    idioma: 'xx-XX',
    criador: null,
    dataCriacao: null,
    ultimaRevisao: null,
    totalDias: 0,
    diasCalendario: [],
    imagemCapa: null,
    licoes,
    perdas: [],
    ...extra,
  });

  test('títulos, itens e traduções em imagem, lição ilegível e idioma desconhecido', () => {
    const { caderno, perdas, resumo } = buildRecoveredNotebook(
      extraido([
        {
          numero: 1,
          modo: TYPES.PALAVRAS,
          titulo: '',
          dataCriacao: '2026-12-01',
          etapa: '9/6',
          itens: [item('tea', { significado: 'chá' })],
          itensPerdidos: 1,
          traducaoPerdida: true,
          favoritos: ['tea'],
          traducao: { idioma: 'pt-BR', itens: ['—'] },
        },
        {
          numero: 2,
          modo: TYPES.TEXTO,
          titulo: 'Lado a lado',
          dataCriacao: '2026-12-02',
          etapa: '2/6',
          alinhado: [
            { original: 'I like tea.', traducao: 'Gosto de chá.', revisar: false },
            { original: 'It is hot.', traducao: 'Está quente.', revisar: true },
          ],
        },
        {
          numero: 3,
          modo: TYPES.TEXTO,
          titulo: 'Vazio',
          dataCriacao: '2026-12-03',
          blocos: [{ texto: '   ', revisar: false }],
        },
        { numero: 4, modo: TYPES.FRASES, perdida: 'imagem', dataCriacao: '2026-12-04' },
        // Sem conteúdo nenhum (nem itens, nem blocos): não entram.
        { numero: 5, modo: TYPES.FRASES, titulo: 'Sem itens', dataCriacao: '2026-12-04' },
        { numero: 6, modo: TYPES.TEXTO, titulo: 'Sem blocos', dataCriacao: '2026-12-04' },
      ]),
      { hoje: HOJE }
    );
    expect(caderno.titulo).toBe('Caderno de Estudos');
    expect(caderno.idioma).toBe('en');
    expect(caderno.versaoConteudo).toBe(3);
    expect(caderno.sessoes.map((s) => s.titulo)).toEqual(['Lição 1', 'Lado a lado']);
    expect(caderno.sessoes[0].etapaRevisao).toBe(0);
    expect(caderno.sessoes[0].dataRevisao).toBe('2026-12-05');
    expect(caderno.sessoes[0].conteudo).toMatchObject({
      favoritos: [true],
      significados: ['chá'],
    });
    // "—" é a tradução vazia; toda vazia, o pacote não guarda a tradução.
    expect(caderno.sessoes[0].conteudo.traducao).toBeUndefined();
    expect(caderno.sessoes[1]).toMatchObject({ etapaRevisao: 1 });
    expect(caderno.sessoes[1].conteudo.marcacoesTexto).toEqual([1]);
    expect(resumo).toEqual({ licoes: 2, total: 6, itens: 1, dias: 2 });
    expect(perdas).toEqual(
      expect.arrayContaining([
        LOSSES.tituloLicao.replace('{n}', '1'),
        LOSSES.tituloCaderno,
        LOSSES.itensImagem.replace('{n}', '1').replace('{itens}', '1'),
        LOSSES.traducaoLicao.replace('{n}', '1'),
        LOSSES.licaoNaoLida.replace('{n}', '3'),
        LOSSES.licaoImagem.replace('{n}', '4'),
        LOSSES.licaoNaoLida.replace('{n}', '5'),
        LOSSES.licaoNaoLida.replace('{n}', '6'),
      ])
    );
  });

  test('datas futuras não viram dia de estudo; a criação fica no máximo hoje', () => {
    const { caderno } = buildRecoveredNotebook(
      extraido(
        [
          {
            numero: 1,
            modo: TYPES.FRASES,
            titulo: 'Futuro',
            dataCriacao: '2027-01-10',
            itens: [item('Hi.')],
          },
        ],
        { titulo: 'Caderno', dataCriacao: '2027-01-10' }
      ),
      { hoje: HOJE }
    );
    expect(caderno.dataCriacao).toBe('2026-12-05');
    expect(caderno.ultimaRevisao).toBeNull();
  });

  test('sem nenhuma lição legível: arquivo não reconhecido', () => {
    expect(() =>
      buildRecoveredNotebook(
        extraido([
          { numero: 1, modo: TYPES.FRASES, perdida: 'imagem', dataCriacao: '2026-12-01' },
          { numero: 2, modo: TYPES.FRASES, perdida: 'naoLida', dataCriacao: '2026-12-01' },
        ]),
        { hoje: HOJE }
      )
    ).toThrow(RecoveryError);
  });
});
