/**
 * Apoio dos testes de "Refazer o Caderno a partir das lições" (Prompt 11). Fica fora dos testes
 * para que o Prompt 16 rode a mesma medição de fidelidade com os arquivos dos aparelhos reais.
 */
import { TYPES } from '../../js/config.js';
import { createNotebook, appendLesson } from '../../js/study/notebook.js';

export const RECOVERY_TODAY = new Date(2026, 11, 5);

const SOURCE = {
  nome: 'Wikipédia',
  titulo: 'Trem',
  url: 'https://pt.wikipedia.org/wiki/Trem',
  licenca: 'CC BY-SA 4.0',
};

/**
 * Caderno com todos os tipos de lição e os campos que aparecem na página: detalhes,
 * progresso, favoritos, tradução, fonte, texto marcado e texto lado a lado.
 * @param {{idioma?: string, material?: object}} [options] `material`: troca a lição 2 por
 *   outra (ex.: material em japonês)
 */
export function fullNotebook({ idioma: language = 'en-US', material } = {}) {
  let c = createNotebook(
    { titulo: 'Inglês para viagens', idioma: language, criador: 'Ana' },
    {
      conteudo: {
        tipo: TYPES.WORDS,
        idioma: 'en-US',
        titulo: 'Na estação',
        itens: ['ticket', 'train', 'station'],
        significados: ['bilhete', '', 'estação'],
        contextos: ['A ticket to London.', '', ''],
        notas: ['', 'Também "comboio" em Portugal.', ''],
        progresso: [
          { revisadoEm: '2026-12-01', revisarEm: '2026-12-08', nivel: 'fraca' },
          null,
          { revisadoEm: '2026-12-01', revisarEm: '2026-12-15', nivel: 'forte' },
        ],
        favoritos: [true, false, true],
        incluirFavoritos: true,
        traducao: ['bilhete', 'trem', 'estação'],
        fonte: SOURCE,
      },
    },
    { hoje: new Date(2026, 11, 1) }
  );
  c = appendLesson(
    c,
    {
      conteudo: material || {
        tipo: TYPES.SENTENCES,
        idioma: 'en-US',
        titulo: 'Cumprimentos',
        itens: ['Good morning.', 'See you tomorrow.'],
        significados: ['Bom dia.', ''],
        notas: ['', 'Informal.'],
        progresso: [null, { revisadoEm: '2026-12-03', revisarEm: '2026-12-06', nivel: 'fraca' }],
      },
    },
    { hoje: new Date(2026, 11, 3) }
  );
  c = appendLesson(
    c,
    {
      conteudo: {
        tipo: TYPES.TEXT,
        idioma: 'en-US',
        titulo: 'Uma viagem',
        texto: 'We took the train at noon. The station was full.\nThe trip was long but nice.',
        marcacoesTexto: [1],
        traducao:
          'Pegamos o trem ao meio-dia. A estação estava cheia.\nA viagem foi longa, mas boa.',
      },
    },
    { hoje: new Date(2026, 11, 4) }
  );
  c = appendLesson(
    c,
    {
      conteudo: {
        tipo: TYPES.TEXT,
        idioma: 'en-US',
        titulo: 'Lado a lado',
        texto: 'I like trains. They are fast.',
        traducaoAlinhada: ['Eu gosto de trens.', 'Eles são rápidos.'],
        marcacoesTexto: [0],
      },
    },
    { hoje: new Date(2026, 11, 4) }
  );
  c = appendLesson(
    c,
    {
      conteudo: {
        tipo: TYPES.WORDS,
        idioma: 'en-US',
        itens: ['cat', 'dog', 'bird', 'fish', 'horse'],
      },
    },
    { hoje: RECOVERY_TODAY }
  );
  return c;
}

/**
 * Caderno Misto dos arquivos de referência da troca de "Lição" por "Conteúdo" (Prompt 3, 2a):
 * Palavras, uma Letra com campos e etiquetas, um Diário com a data, um Conteúdo livre e uma
 * nota com links internos (o rótulo "Lição N · título" vai no link). Os arquivos em
 * `tests/fixtures/recovery/label-*` foram gerados deste Caderno antes da troca, e o teste
 * confere que eles e os gerados depois voltam iguais.
 */
export function labelNotebook() {
  let c = createNotebook(
    { titulo: 'Caderno de tudo', idioma: 'pt-BR', tipo: 'misto' },
    {
      tipo: TYPES.WORDS,
      conteudo: { tipo: TYPES.WORDS, idioma: 'en-US', titulo: 'Bichos', itens: ['cat', 'dog'] },
    },
    { hoje: new Date(2026, 11, 1) }
  );
  const lessons = [
    {
      tipo: 'letra',
      campos: { artista: 'The Beatles', ano: 1965 },
      etiquetas: ['rock', 'anos 60'],
      conteudo: { tipo: TYPES.TEXT, idioma: 'en-US', titulo: 'Help', texto: 'Help me if you can.' },
    },
    {
      tipo: 'diario',
      campos: { data: '2026-12-02' },
      etiquetas: ['viagem'],
      conteudo: { tipo: TYPES.TEXT, idioma: 'pt-BR', titulo: 'Na serra', texto: 'Dia de chuva.' },
    },
    {
      tipo: 'livre',
      conteudo: { tipo: TYPES.TEXT, idioma: 'pt-BR', titulo: 'Ideias', texto: 'Uma linha só.' },
    },
  ];
  lessons.forEach((lesson, i) => {
    c = appendLesson(c, lesson, { hoje: new Date(2026, 11, 2 + i) });
  });
  const [first, second] = c.sessoes;
  return {
    ...c,
    notas: [
      {
        id: 'n1',
        titulo: 'Para lembrar',
        markdown: `Ver [a letra](#licao:${second.id} "Lição 2 · ${second.titulo}") e [o começo](#licao:${first.id} "Lição 1 · ${first.titulo}").`,
        dataCriacao: '2026-12-04',
        dataEdicao: '2026-12-04',
        edicoes: 0,
      },
    ],
  };
}

const LESSON_FIELDS = ['titulo', 'modo', 'dataCriacao', 'dataRevisao', 'etapaRevisao'];
const CONTENT_FIELDS = [
  'itens',
  'significados',
  'contextos',
  'notas',
  'progresso',
  'favoritos',
  'traducao',
  'traducaoAlinhada',
  'texto',
  'marcacoesTexto',
  'fonte',
];
const NOTEBOOK_FIELDS = ['titulo', 'idioma', 'criador', 'dataCriacao', 'diasEstudo'];

const equal = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

/**
 * Compara o Caderno original com o recuperado, campo a campo, só nos campos que a página
 * mostra (os da lista de perdas não entram). Uma lição perdida conta todos os seus campos
 * como diferentes.
 * @returns {{iguais: number, total: number, fidelidade: number, diferentes: string[]}}
 */
export function measureFidelity(original, recovered) {
  const different = [];
  let total = 0;
  const check = (label, a, b) => {
    total++;
    if (!equal(a, b)) different.push(label);
  };
  for (const field of NOTEBOOK_FIELDS) {
    check(`caderno.${field}`, original[field], recovered[field]);
  }
  original.sessoes.forEach((lesson, i) => {
    const other = recovered.sessoes.find(
      (s) =>
        s.dataCriacao === lesson.dataCriacao && s.modo === lesson.modo && s.titulo === lesson.titulo
    );
    for (const field of LESSON_FIELDS) {
      check(`licao${i + 1}.${field}`, lesson[field], other?.[field]);
    }
    for (const field of CONTENT_FIELDS) {
      if (lesson.conteudo[field] === undefined && other?.conteudo[field] === undefined) continue;
      check(`licao${i + 1}.${field}`, lesson.conteudo[field], other?.conteudo[field]);
    }
  });
  const equalCount = total - different.length;
  return { equalCount, total, fidelity: Math.round((equalCount / total) * 1000) / 10, different };
}
