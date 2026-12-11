/**
 * Gera, com dados fictícios, os EPUBs de exemplo que a CI valida com o EPUBCheck (Prompt 18):
 * material avulso nos três modos, Caderno leve e completo, interface em japonês e em russo,
 * e um Caderno com muitas lições. Usa as mesmas funções do app, sem navegador.
 *
 * Uso: node scripts/generate-sample-epubs.js [pasta]   (padrão: dist/epubs-exemplo)
 */
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import * as fflate from 'fflate';

import { TYPES } from '../js/config.js';
import { generateNotebookEpubFile } from '../js/epub/notebook.js';
import { generateEpub } from '../js/epub/exporter.js';
import { createPackage } from '../js/pdf/format.js';
import { createNotebook, appendLesson } from '../js/study/notebook.js';
import { NOTEBOOK_MODES } from '../js/study/notebook-copy.js';

const HOJE = new Date(Date.UTC(2026, 11, 10, 12));
const PASTA = resolve(process.argv[2] || 'dist/epubs-exemplo');
const carregarZip = async () => fflate;

const PALAVRAS = {
  tipo: TYPES.PALAVRAS,
  titulo: 'Viagem & estação <básico>',
  idioma: 'en-US',
  itens: ['ticket', 'station', 'platform', 'luggage'],
  significados: ['bilhete', 'estação', 'plataforma', 'bagagem'],
  favoritos: [1],
  incluirFavoritos: true,
};
const FRASES = {
  tipo: TYPES.FRASES,
  titulo: 'No hotel',
  idioma: 'en-US',
  itens: ['Good morning.', 'Where is my room?', 'Can I have the key, please?'],
};
const TEXTO = {
  tipo: TYPES.TEXTO,
  titulo: 'Uma manhã',
  idioma: 'en-US',
  texto: 'The sun rises early. Birds sing in the garden.\n\nWe drink coffee together.',
  traducaoAlinhada: ['O sol nasce cedo.', 'Os pássaros cantam no jardim.', 'Tomamos café juntos.'],
  marcacoesTexto: [1],
  fonte: { titulo: 'Texto de exemplo', autor: 'Aprendendo Palavras' },
};

/** Material avulso: palavras, frases e texto, com a interface no idioma pedido. */
function materiais(idiomaInterface) {
  return [PALAVRAS, FRASES, TEXTO].map((dados) => ({
    nome: `material-${dados.tipo}-${idiomaInterface}.epub`,
    bytes: generateEpub(createPackage({ ...dados, idiomaInterface }), {
      zipSync: fflate.zipSync,
      hoje: HOJE,
    }),
  }));
}

/** Caderno com uma lição de cada modo, ou com `extras` lições de palavras a mais. */
function caderno({ extras = 0 } = {}) {
  const meta = { titulo: 'Inglês para viagem', idioma: 'en-US', criador: 'Ana' };
  const licoes = [PALAVRAS, FRASES, TEXTO].map(({ titulo, ...conteudo }) => ({
    titulo,
    conteudo,
  }));
  for (let i = 1; i <= extras; i++) {
    licoes.push({
      titulo: `Revisão ${i}`,
      conteudo: { tipo: TYPES.PALAVRAS, idioma: 'en-US', itens: [`word${i}`, `term${i}`] },
    });
  }
  let resultado = createNotebook(meta, licoes[0], { hoje: new Date(2026, 11, 1) });
  for (const licao of licoes.slice(1)) resultado = appendLesson(resultado, licao);
  return resultado;
}

async function epubCaderno(nome, dados, opcoes) {
  const { bytes } = await generateNotebookEpubFile(dados, { hoje: HOJE, carregarZip, ...opcoes });
  return { nome, bytes };
}

const exemplos = [
  ...materiais('pt-BR'),
  ...materiais('ja-JP'),
  ...materiais('ru-RU'),
  await epubCaderno('caderno-leve-pt-BR.epub', caderno(), { modo: NOTEBOOK_MODES.LEVE }),
  await epubCaderno('caderno-completo-pt-BR.epub', caderno(), { modo: NOTEBOOK_MODES.COMPLETO }),
  await epubCaderno('caderno-completo-ja-JP.epub', caderno(), {
    modo: NOTEBOOK_MODES.COMPLETO,
    idiomaInterface: 'ja-JP',
  }),
  await epubCaderno('caderno-leve-ru-RU.epub', caderno(), {
    modo: NOTEBOOK_MODES.LEVE,
    idiomaInterface: 'ru-RU',
  }),
  await epubCaderno('caderno-60-licoes.epub', caderno({ extras: 57 }), {
    modo: NOTEBOOK_MODES.COMPLETO,
  }),
];

await rm(PASTA, { recursive: true, force: true });
await mkdir(PASTA, { recursive: true });
for (const { nome, bytes } of exemplos) await writeFile(join(PASTA, nome), bytes);
console.log(`${exemplos.length} EPUBs de exemplo em ${PASTA}`);
