/**
 * Apoio dos testes de "Refazer o JSON a partir das lições" (Prompt 11). Fica fora dos testes
 * para que o Prompt 16 rode a mesma medição de fidelidade com os arquivos dos aparelhos reais.
 */
import { TIPOS } from '../../js/config.js';
import { criarNovoCaderno, incrementarSessao } from '../../js/study/notebook.js';

export const HOJE_RECUPERAR = new Date(2026, 11, 5);

const FONTE = {
  nome: 'Wikipédia',
  titulo: 'Trem',
  url: 'https://pt.wikipedia.org/wiki/Trem',
  licenca: 'CC BY-SA 4.0',
};

/**
 * Caderno com todos os tipos de lição e os campos que aparecem na página: detalhes,
 * progresso, favoritos, tradução, fonte, texto marcado e texto lado a lado.
 * @param {{idioma?: string, material?: object}} [opcoes] `material`: troca a lição 2 por
 *   outra (ex.: material em japonês)
 */
export function cadernoCompleto({ idioma = 'en-US', material } = {}) {
  let c = criarNovoCaderno(
    { titulo: 'Inglês para viagens', idioma, criador: 'Ana' },
    {
      conteudo: {
        tipo: TIPOS.PALAVRAS,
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
        fonte: FONTE,
      },
    },
    { hoje: new Date(2026, 11, 1) }
  );
  c = incrementarSessao(
    c,
    {
      conteudo: material || {
        tipo: TIPOS.FRASES,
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
  c = incrementarSessao(
    c,
    {
      conteudo: {
        tipo: TIPOS.TEXTO,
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
  c = incrementarSessao(
    c,
    {
      conteudo: {
        tipo: TIPOS.TEXTO,
        idioma: 'en-US',
        titulo: 'Lado a lado',
        texto: 'I like trains. They are fast.',
        traducaoAlinhada: ['Eu gosto de trens.', 'Eles são rápidos.'],
        marcacoesTexto: [0],
      },
    },
    { hoje: new Date(2026, 11, 4) }
  );
  c = incrementarSessao(
    c,
    {
      conteudo: {
        tipo: TIPOS.PALAVRAS,
        idioma: 'en-US',
        itens: ['cat', 'dog', 'bird', 'fish', 'horse'],
      },
    },
    { hoje: HOJE_RECUPERAR }
  );
  return c;
}

const CAMPOS_LICAO = ['titulo', 'modo', 'dataCriacao', 'dataRevisao', 'etapaRevisao'];
const CAMPOS_CONTEUDO = [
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
const CAMPOS_CADERNO = ['titulo', 'idioma', 'criador', 'dataCriacao', 'diasEstudo'];

const igual = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

/**
 * Compara o Caderno original com o recuperado, campo a campo, só nos campos que a página
 * mostra (os da lista de perdas não entram). Uma lição perdida conta todos os seus campos
 * como diferentes.
 * @returns {{iguais: number, total: number, fidelidade: number, diferentes: string[]}}
 */
export function medirFidelidade(original, recuperado) {
  const diferentes = [];
  let total = 0;
  const conferir = (rotulo, a, b) => {
    total++;
    if (!igual(a, b)) diferentes.push(rotulo);
  };
  for (const campo of CAMPOS_CADERNO) {
    conferir(`caderno.${campo}`, original[campo], recuperado[campo]);
  }
  original.sessoes.forEach((licao, i) => {
    const outra = recuperado.sessoes.find(
      (s) =>
        s.dataCriacao === licao.dataCriacao && s.modo === licao.modo && s.titulo === licao.titulo
    );
    for (const campo of CAMPOS_LICAO) {
      conferir(`licao${i + 1}.${campo}`, licao[campo], outra?.[campo]);
    }
    for (const campo of CAMPOS_CONTEUDO) {
      if (licao.conteudo[campo] === undefined && outra?.conteudo[campo] === undefined) continue;
      conferir(`licao${i + 1}.${campo}`, licao.conteudo[campo], outra?.conteudo[campo]);
    }
  });
  const iguais = total - diferentes.length;
  return { iguais, total, fidelidade: Math.round((iguais / total) * 1000) / 10, diferentes };
}
