// @vitest-environment node
/**
 * Funções puras da recuperação do JSON (Prompt 11): rótulos, datas, detalhes dos itens,
 * fonte e a montagem do Caderno com casos que os arquivos gerados pelo app não produzem
 * (títulos e traduções em imagem, lições ilegíveis, idioma desconhecido).
 */
import { describe, expect, test } from 'vitest';
import { TIPOS } from '../js/config.js';
import { criarNovoCaderno } from '../js/study/caderno.js';
import {
  ErroRecuperacao,
  PERDAS,
  detectarIdiomaInterface,
  idiomaPeloNome,
  lerDataLocal,
  lerDetalhesItem,
  lerEtiquetaLicao,
  lerFonte,
  montarCadernoRecuperado,
  rotulosRecuperacao,
  valorRotulado,
} from '../js/study/caderno-recuperar.js';

const r = rotulosRecuperacao('pt-BR');
const HOJE = new Date(2026, 11, 5);
const { id } = criarNovoCaderno(
  { titulo: 'X', idioma: 'en-US' },
  { conteudo: { tipo: TIPOS.FRASES, idioma: 'en-US', itens: ['Hi.'] } }
);

describe('rótulos e datas', () => {
  test('etiqueta da lição, rótulos e nomes de idioma', () => {
    expect(lerEtiquetaLicao('LIÇÃO 12 · FRASES', r)).toEqual({ numero: 12, modo: TIPOS.FRASES });
    expect(lerEtiquetaLicao('Outra coisa', r)).toBeNull();
    expect(valorRotulado('criado por: Ana', 'Criado por')).toBe('Ana');
    expect(valorRotulado('Idioma: Inglês', 'Criado por')).toBeNull();
    expect(idiomaPeloNome('Inglês (EUA)', r)).toBe('en-US');
    expect(idiomaPeloNome('Klingon', r)).toBeNull();
    expect(detectarIdiomaInterface(['nada aqui'], ['pt-BR', 'en-US'])).toBeNull();
    expect(detectarIdiomaInterface(['LESSON 1 · WORDS'])).toBe('en-US');
  });

  test('datas curtas e por extenso, com mês por nome ou por número', () => {
    expect(lerDataLocal('1 de dez. de 2026', 'pt-BR')).toBe('2026-12-01');
    expect(lerDataLocal('sábado, 5 de dezembro de 2026', 'pt-BR', 'extenso')).toBe('2026-12-05');
    expect(lerDataLocal('2026年12月5日', 'ja-JP')).toBe('2026-12-05');
    expect(lerDataLocal('31 de fev. de 2026', 'pt-BR')).toBeNull();
    expect(lerDataLocal('sem data', 'pt-BR')).toBeNull();
  });
});

describe('detalhes dos itens e fonte', () => {
  test('linhas quebradas continuam o campo anterior; níveis e datas inválidas', () => {
    expect(
      lerDetalhesItem(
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
    expect(lerDetalhesItem(['Nível de dificuldade: Outro'], r).nivel).toBe('');
    expect(lerDetalhesItem(['Revisar em: amanhã'], r).revisarEm).toBe('');
  });

  test('fonte com travessão ou hífen, com e sem título e licença', () => {
    expect(
      lerFonte(
        ['Fonte: Wikipédia - "Trem" - Licença CC BY-SA 4.0', 'https://pt.', 'wikipedia.org/x'],
        r
      )
    ).toEqual({
      nome: 'Wikipédia',
      titulo: 'Trem',
      licenca: 'CC BY-SA 4.0',
      url: 'https://pt.wikipedia.org/x',
    });
    expect(lerFonte(['Fonte: Só o nome'], r)).toEqual({
      nome: 'Só o nome',
      titulo: '',
      licenca: '',
      url: '',
    });
    expect(lerFonte(['Fonte: Blog', 'http://inseguro.example'], r).url).toBe('');
    expect(lerFonte(['Outra linha'], r)).toBeNull();
    expect(lerFonte([], r)).toBeNull();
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
    const { caderno, perdas, resumo } = montarCadernoRecuperado(
      extraido([
        {
          numero: 1,
          modo: TIPOS.PALAVRAS,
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
          modo: TIPOS.TEXTO,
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
          modo: TIPOS.TEXTO,
          titulo: 'Vazio',
          dataCriacao: '2026-12-03',
          blocos: [{ texto: '   ', revisar: false }],
        },
        { numero: 4, modo: TIPOS.FRASES, perdida: 'imagem', dataCriacao: '2026-12-04' },
        // Sem conteúdo nenhum (nem itens, nem blocos): não entram.
        { numero: 5, modo: TIPOS.FRASES, titulo: 'Sem itens', dataCriacao: '2026-12-04' },
        { numero: 6, modo: TIPOS.TEXTO, titulo: 'Sem blocos', dataCriacao: '2026-12-04' },
      ]),
      { hoje: HOJE }
    );
    expect(caderno.titulo).toBe('Caderno de Estudos');
    expect(caderno.idioma).toBe('en-US');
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
        PERDAS.tituloLicao.replace('{n}', '1'),
        PERDAS.tituloCaderno,
        PERDAS.itensImagem.replace('{n}', '1').replace('{itens}', '1'),
        PERDAS.traducaoLicao.replace('{n}', '1'),
        PERDAS.licaoNaoLida.replace('{n}', '3'),
        PERDAS.licaoImagem.replace('{n}', '4'),
        PERDAS.licaoNaoLida.replace('{n}', '5'),
        PERDAS.licaoNaoLida.replace('{n}', '6'),
      ])
    );
  });

  test('datas futuras não viram dia de estudo; a criação fica no máximo hoje', () => {
    const { caderno } = montarCadernoRecuperado(
      extraido(
        [
          {
            numero: 1,
            modo: TIPOS.FRASES,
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
      montarCadernoRecuperado(
        extraido([
          { numero: 1, modo: TIPOS.FRASES, perdida: 'imagem', dataCriacao: '2026-12-01' },
          { numero: 2, modo: TIPOS.FRASES, perdida: 'naoLida', dataCriacao: '2026-12-01' },
        ]),
        { hoje: HOJE }
      )
    ).toThrow(ErroRecuperacao);
  });
});
