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
import { createPackage } from '../js/contracts/package.js';
import { createNotebook, appendLesson, validateNotebook } from '../js/study/notebook.js';
import { NOTEBOOK_MODES } from '../js/study/notebook-copy.js';

const TODAY = new Date(Date.UTC(2026, 11, 10, 12));
const FOLDER = resolve(process.argv[2] || 'dist/epubs-exemplo');
const loadZip = async () => fflate;

const WORDS = {
  tipo: TYPES.WORDS,
  titulo: 'Viagem & estação <básico>',
  idioma: 'en-US',
  itens: ['ticket', 'station', 'platform', 'luggage'],
  significados: ['bilhete', 'estação', 'plataforma', 'bagagem'],
  favoritos: [1],
  incluirFavoritos: true,
};
const SENTENCES = {
  tipo: TYPES.SENTENCES,
  titulo: 'No hotel',
  idioma: 'en-US',
  itens: ['Good morning.', 'Where is my room?', 'Can I have the key, please?'],
};
const TEXT = {
  tipo: TYPES.TEXT,
  titulo: 'Uma manhã',
  idioma: 'en-US',
  texto: 'The sun rises early. Birds sing in the garden.\n\nWe drink coffee together.',
  traducaoAlinhada: ['O sol nasce cedo.', 'Os pássaros cantam no jardim.', 'Tomamos café juntos.'],
  marcacoesTexto: [1],
  fonte: { titulo: 'Texto de exemplo', author: 'Aprendendo Palavras' },
};

/** Material avulso: palavras, frases e texto, com a interface no idioma pedido. */
function materials(uiLanguage) {
  return [WORDS, SENTENCES, TEXT].map((data) => ({
    nome: `material-${data.tipo}-${uiLanguage}.epub`,
    bytes: generateEpub(createPackage({ ...data, idiomaInterface: uiLanguage }), {
      zipSync: fflate.zipSync,
      hoje: TODAY,
    }),
  }));
}

/** Conteúdo avulso (Prompt 3, 1b): um Diário com a data, sem checklist, com a dica de abrir. */
function standaloneDiary(uiLanguage, { nome: name = 'conteudo-diario', ...extra } = {}) {
  const pkg = createPackage({
    tipo: TYPES.TEXT,
    titulo: 'Um dia de chuva',
    idioma: 'pt-BR',
    texto: 'Hoje choveu.\nFiquei lendo.',
    revisao: null,
    tipoConteudo: 'diario',
    campos: { data: '2026-12-18' },
    idiomaInterface: uiLanguage,
    ...extra,
  });
  return {
    nome: `${name}-${uiLanguage}.epub`,
    bytes: generateEpub(pkg, { zipSync: fflate.zipSync, hoje: TODAY }),
  };
}

/**
 * Caderno com uma lição de cada modo e duas que repetem itens das primeiras (palavras
 * repetidas, P5f: aviso e link para o capítulo da lição de origem), ou com `extras` lições
 * de palavras a mais, cada uma repetindo "ticket".
 */
function notebook({ extras = 0 } = {}) {
  const meta = { titulo: 'Inglês para viagem', idioma: 'en-US', criador: 'Ana' };
  const lessons = [WORDS, SENTENCES, TEXT].map(({ titulo: title, ...content }) => ({
    titulo: title,
    conteudo: content,
  }));
  lessons.push(
    {
      titulo: 'De novo na estação',
      conteudo: { tipo: TYPES.WORDS, idioma: 'en-GB', itens: ['Ticket', 'bus'] },
    },
    {
      titulo: 'De novo no hotel',
      conteudo: { tipo: TYPES.SENTENCES, idioma: 'en-US', itens: ['Good morning.', 'Thanks.'] },
    }
  );
  for (let i = 1; i <= extras; i++) {
    lessons.push({
      titulo: `Revisão ${i}`,
      conteudo: { tipo: TYPES.WORDS, idioma: 'en-US', itens: [`word${i}`, 'ticket'] },
    });
  }
  let result = createNotebook(meta, lessons[0], { hoje: new Date(2026, 11, 1) });
  for (const lesson of lessons.slice(1)) result = appendLesson(result, lesson);
  return result;
}

/** Caderno com o modo de revisão pedido e as lições 2 e 4 fora do estudo (E01). */
function reviewModes(revisao) {
  const base = notebook();
  return validateNotebook({
    ...base,
    revisao,
    sessoes: base.sessoes.map((s, i) => (i === 1 || i === 3 ? { ...s, estudar: false } : s)),
  });
}

/** Caderno com notas (E02): cada elemento do Markdown, links internos, quebrado e externo. */
function withNotes() {
  const base = notebook();
  const [first, second] = base.sessoes;
  const day = '2026-12-01';
  const note = (id, titulo, markdown) => ({
    id,
    titulo,
    markdown,
    dataCriacao: day,
    dataEdicao: day,
    edicoes: 0,
  });
  return validateNotebook({
    ...base,
    notas: [
      note(
        'n1',
        'Resumo',
        `# Viagem\n\n## O que revisar\n\n### Hoje\n\nVer **a lista** e *as frases* em [a estação](#licao:${first.id} "Lição 1 · ${first.titulo}").\nSegunda linha com <b>HTML</b> & [um site](https://example.com).\n\n- [ ] treinar\n- [x] ouvir\n\n3. três\n4. quatro\n\n- um\n- dois`
      ),
      note(
        'n2',
        'Diário',
        `Volta para [o resumo](#nota:n1 "Nota 1 · Resumo"), [o hotel](#licao:${second.id}) e [sumiu](#licao:zz).\n\n日本語のメモ`
      ),
    ],
  });
}

/** A Nota de cada conteúdo (Prompt 3, parte 2b): cada elemento do Markdown. */
const CONTENT_NOTE =
  '# Levar\n\n**avental** e *toalha* <b>x</b> & [um site](https://example.com).\nOutra linha.\n\n- [ ] barro\n- [x] torno\n\n3. três\n4. quatro';

/** Caderno com a Nota em cada conteúdo, com e sem tradução, e os links para outro e uma nota. */
function withContentNotes() {
  const base = withNotes();
  const [, second] = base.sessoes;
  return validateNotebook({
    ...base,
    sessoes: base.sessoes.map((s) => ({
      ...s,
      notaConteudo: `${CONTENT_NOTE}\n\nVer [o hotel](#licao:${second.id}), [o resumo](#nota:n1) e [sumiu](#licao:zz).`,
    })),
  });
}

/**
 * Caderno de Música (E03): letras em inglês e em coreano no mesmo Caderno (Decisão 64), com
 * campos e etiquetas, e um poema, que torna o Caderno misto.
 */
function music() {
  const text = (titulo, idioma, texto) => ({
    titulo,
    conteudo: { tipo: TYPES.TEXT, idioma, texto },
  });
  let data = createNotebook(
    { titulo: 'Minhas músicas & <letras>', idioma: 'en', tipo: 'musica' },
    text('Yesterday', 'en-GB', 'Yesterday, all my troubles seemed so far away.'),
    { hoje: TODAY }
  );
  data = appendLesson(
    data,
    text('Spring Day', 'ko-KR', '보고 싶다. 이렇게 말하니까 더 보고 싶다.'),
    {
      hoje: TODAY,
    }
  );
  data = appendLesson(
    data,
    text('No meio do caminho', 'pt-BR', 'No meio do caminho tinha uma pedra.'),
    {
      hoje: TODAY,
    }
  );
  const [en, ko, poem] = data.sessoes;
  return validateNotebook({
    ...data,
    sessoes: [
      {
        ...en,
        tipo: 'letra',
        etiquetas: ['violão', 'anos 60'],
        campos: { artista: 'The Beatles', musica: 'Yesterday', album: 'Help!', ano: 1965 },
      },
      {
        ...ko,
        tipo: 'letra',
        etiquetas: ['k-pop', '봄날'],
        campos: { artista: '방탄소년단', ano: 2017 },
      },
      { ...poem, tipo: 'poema', campos: { autor: 'Carlos Drummond de Andrade', ano: 1928 } },
    ],
  });
}

async function notebookEpub(name, data, options) {
  const { bytes } = await generateNotebookEpubFile(data, { hoje: TODAY, loadZip, ...options });
  return { nome: name, bytes };
}

const examples = [
  ...materials('pt-BR'),
  ...materials('ja-JP'),
  ...materials('ru-RU'),
  standaloneDiary('pt-BR'),
  standaloneDiary('ja-JP'),
  // A Nota do conteúdo avulso, sem tradução e com ela (Prompt 3, parte 2b).
  standaloneDiary('pt-BR', { nome: 'conteudo-nota', notaConteudo: CONTENT_NOTE }),
  standaloneDiary('ja-JP', {
    nome: 'conteudo-nota-traducao',
    notaConteudo: CONTENT_NOTE,
    traducao: 'It rained today.\nI stayed in reading.',
  }),
  await notebookEpub('caderno-leve-pt-BR.epub', notebook(), { modo: NOTEBOOK_MODES.LIGHT }),
  await notebookEpub('caderno-completo-pt-BR.epub', notebook(), { modo: NOTEBOOK_MODES.FULL }),
  await notebookEpub('caderno-completo-ja-JP.epub', notebook(), {
    modo: NOTEBOOK_MODES.FULL,
    idiomaInterface: 'ja-JP',
  }),
  await notebookEpub('caderno-leve-ru-RU.epub', notebook(), {
    modo: NOTEBOOK_MODES.LIGHT,
    idiomaInterface: 'ru-RU',
  }),
  await notebookEpub('caderno-60-licoes.epub', notebook({ extras: 55 }), {
    modo: NOTEBOOK_MODES.FULL,
  }),
  // Modo de revisão e "Estudar esta lição" (E01): linha do modo e marca "Fora do estudo".
  await notebookEpub(
    'caderno-intervalo-fora-do-estudo.epub',
    reviewModes({ modo: 'intervalo', dias: 7 }),
    {
      modo: NOTEBOOK_MODES.FULL,
    }
  ),
  await notebookEpub('caderno-recordacao.epub', reviewModes({ modo: 'nenhum' }), {
    modo: NOTEBOOK_MODES.FULL,
  }), // Notas pessoais (E02): capítulo notas.xhtml, links internos e entradas no nav.
  await notebookEpub('caderno-notas.epub', withNotes(), { modo: NOTEBOOK_MODES.FULL }),
  await notebookEpub('caderno-notas-ja-JP.epub', withNotes(), {
    modo: NOTEBOOK_MODES.LIGHT,
    idiomaInterface: 'ja-JP',
  }),
  // A Nota de cada conteúdo (Prompt 3, parte 2b), com a seção "Notas" ligada e desligada.
  await notebookEpub('caderno-nota-conteudo.epub', withContentNotes(), {
    modo: NOTEBOOK_MODES.FULL,
  }),
  await notebookEpub(
    'caderno-nota-conteudo-sem-notas.epub',
    { ...withContentNotes(), notasAtivas: false },
    { modo: NOTEBOOK_MODES.LIGHT, idiomaInterface: 'ja-JP' }
  ),
  // Tipos de Caderno e de lição (E03): linha "Tipo", tipo das lições, campos e etiquetas.
  await notebookEpub('caderno-musica.epub', music(), { modo: NOTEBOOK_MODES.FULL }),
];

await rm(FOLDER, { recursive: true, force: true });
await mkdir(FOLDER, { recursive: true });
for (const { nome: name, bytes } of examples) await writeFile(join(FOLDER, name), bytes);
console.log(`${examples.length} EPUBs de exemplo em ${FOLDER}`);
