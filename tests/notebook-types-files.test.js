// @vitest-environment node
/**
 * Tipos de Caderno e de lição nos arquivos (E03 1/2): a linha "Tipo" na capa e no painel, o
 * tipo da lição na etiqueta e no sumário, os campos e as etiquetas no início da lição, a ida
 * e volta pela cópia embutida e a recuperação pelas páginas, com e sem perda. O Caderno de
 * hoje continua igual (só ganha a linha "Tipo: Idiomas").
 */
import * as fflate from 'fflate';
import { JSDOM } from 'jsdom';
import { jsPDF } from 'jspdf';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { describe, expect, test, vi } from 'vitest';
import { TYPES, UI_LANGUAGES } from '../js/config.js';
import { translate } from '../js/services/i18n.js';
import {
  buildNotebookEpubFiles,
  generateNotebookEpub,
  generateNotebookEpubFile,
} from '../js/epub/notebook.js';
import { parseEpub } from '../js/epub/importer.js';
import { recoverNotebookFromEpub } from '../js/epub/notebook-recovery.js';
import {
  generateNotebookDocument,
  generateNotebookPdf,
  notebookPageMap,
} from '../js/pdf/notebook.js';
import { parsePdf } from '../js/pdf/importer.js';
import { recoverNotebookFromPdf } from '../js/pdf/notebook-recovery.js';
import { createNotebook, serializeNotebook, validateNotebook } from '../js/study/notebook.js';
import { NOTEBOOK_MODES } from '../js/study/notebook-copy.js';
import { buildDashboard, buildNotebookContent } from '../js/study/notebook-content.js';
import {
  ALWAYS_LOST,
  LOSSES,
  UI_LANGUAGES_WITHOUT_PDF_RECOVERY,
  readLessonExtra,
  readNotebookType,
  recoveryLabels,
} from '../js/study/notebook-recovery.js';
import { MUSIC_TODAY as TODAY, musicNotebook } from './helpers/music-notebook.js';
import {
  appendLessonFromMaterial,
  createNotebookFromMaterial,
} from '../js/study/notebook-material.js';
import { saveLessonEdit } from '../js/study/lesson-details.js';
import { appendWrittenLesson, createWrittenNotebook } from '../js/study/written-lesson.js';
import { changeNotebookType, turnMixed } from '../js/study/notebook-type-change.js';

globalThis.DOMParser ??= new JSDOM().window.DOMParser;
const nativeStructuredClone = globalThis.structuredClone;
globalThis.structuredClone = (value) => nativeStructuredClone(value);
vi.setConfig({ testTimeout: 30000 });

const LATIN = Object.keys(UI_LANGUAGES).filter(
  (i) => !UI_LANGUAGES_WITHOUT_PDF_RECOVERY.includes(i)
);
const PIXEL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
const fakeRaster = (text, { widthMm }) => ({ imagem: PIXEL, widthMm, heightMm: 5 });

const music = musicNotebook();
const english = createNotebook(
  { titulo: 'Inglês', idioma: 'en' },
  { conteudo: { tipo: TYPES.WORDS, idioma: 'en-US', itens: ['ticket', 'train'] } },
  { hoje: TODAY }
);

/**
 * Caderno de Música criado pelo caminho das telas (E03 2/2): criar com o tipo, acrescentar uma
 * letra em outro idioma com campos e etiquetas e trocar o tipo de uma lição.
 */
function appMusic() {
  const created = createNotebookFromMaterial(
    {
      tipo: TYPES.TEXT,
      titulo: 'Yesterday',
      idioma: 'en-GB',
      texto: 'Yesterday, all my troubles.',
    },
    {
      hoje: TODAY,
      tipo: 'musica',
      licao: { tipo: 'letra', campos: { artista: 'The Beatles', ano: 1965 }, etiquetas: ['rock'] },
    }
  );
  const appended = appendLessonFromMaterial(
    created,
    { tipo: TYPES.TEXT, titulo: 'Clandestino', idioma: 'es-ES', texto: 'Solo voy con mi pena.' },
    {
      hoje: TODAY,
      licao: { tipo: 'letra', campos: { artista: 'Manu Chao' }, etiquetas: ['latina'] },
    }
  );
  return saveLessonEdit(
    appended,
    appended.sessoes[1].id,
    { detalhes: { tipo: 'anotacao' } },
    { hoje: TODAY }
  );
}
const appNotebook = appMusic();

/** Caderno Misto criado na tela inicial, com lições escritas no app (E11). */
function homeMixed() {
  let notebook = createWrittenNotebook(
    {
      titulo: 'Meu misto',
      idioma: 'pt-BR',
      tipo: 'misto',
      revisao: { modo: 'nenhum' },
      licao: { tipo: 'anotacao', texto: 'Ideias do dia\n\nSegunda linha', etiquetas: ['diário'] },
    },
    { hoje: TODAY }
  );
  notebook = appendWrittenLesson(
    notebook,
    { tipo: 'palavras', idioma: 'en-US', texto: 'apple\nbanana' },
    { hoje: TODAY }
  );
  return appendWrittenLesson(
    notebook,
    {
      tipo: 'receita',
      idioma: 'it-IT',
      texto: 'Pasta al pomodoro',
      campos: { cozinha: 'Italiana' },
    },
    { hoje: TODAY }
  );
}
const homeNotebook = homeMixed();

/**
 * Caderno de Música que virou Misto para receber uma Receita e voltou a Música pelo "Desfazer"
 * (E12): a Receita fica, com a marca " · Misto" calculada.
 */
function undoneMixed() {
  const notebook = createWrittenNotebook(
    {
      titulo: 'Minhas músicas',
      idioma: 'en-US',
      tipo: 'musica',
      licao: { tipo: 'letra', texto: 'Yesterday, all my troubles' },
    },
    { hoje: TODAY }
  );
  const mixed = appendWrittenLesson(
    turnMixed(notebook),
    { tipo: 'receita', idioma: 'pt-BR', texto: 'Bolo de fubá', campos: { cozinha: 'Mineira' } },
    { hoje: TODAY }
  );
  return changeNotebookType(mixed, 'musica');
}

const epubFiles = (c, options = {}) =>
  buildNotebookEpubFiles(c, { hoje: TODAY, ...options }).arquivos;
const epubBytes = (c, options = {}) =>
  generateNotebookEpub(c, { zipSync: fflate.zipSync, hoje: TODAY, ...options }).bytes;
function pdfBytes(c, options = {}) {
  const { doc } = generateNotebookDocument(c, { jsPDF, rasterize: null, hoje: TODAY, ...options });
  return new Uint8Array(doc.output('arraybuffer'));
}
async function pdfText(bytes) {
  const pdf = await pdfjsLib.getDocument({ data: bytes, verbosity: 0, isEvalSupported: false })
    .promise;
  const pages = [];
  for (let n = 1; n <= pdf.numPages; n++) {
    const page = await pdf.getPage(n);
    pages.push((await page.getTextContent()).items.map((item) => item.str).join(' '));
  }
  return pages.join('\n');
}
const fromEpub = (bytes, options = {}) =>
  recoverNotebookFromEpub(bytes, { unzipSync: fflate.unzipSync, hoje: TODAY, ...options });
const fromPdf = (bytes, options = {}) =>
  recoverNotebookFromPdf(bytes, { pdfjsLib, hoje: TODAY, ...options });
const extras = (c) => c.sessoes.map(({ tipo, campos, etiquetas }) => ({ tipo, campos, etiquetas }));
/** O que volta pela página: o tipo (sem o campo quando igual ao modo) e os campos do tipo atual. */
const EXPECTED = [
  {
    tipo: 'letra',
    campos: { artista: 'The Beatles', musica: 'Yesterday', album: 'Help!', ano: 1965 },
    etiquetas: ['violão', 'anos 60'],
  },
  {
    tipo: 'letra',
    campos: { artista: 'BTS', musica: 'Spring Day', ano: 2017 },
    etiquetas: ['k-pop'],
  },
  {
    tipo: 'poema',
    campos: { autor: 'Carlos Drummond de Andrade', ano: 1928 },
    etiquetas: undefined,
  },
  { tipo: undefined, campos: undefined, etiquetas: undefined },
];

describe('montagem (a mesma para o PDF e o EPUB)', () => {
  test('painel e capa: a linha "Tipo", com "Misto" quando calculado', () => {
    const lines = (c) =>
      buildDashboard(c, { hoje: TODAY, idiomaInterface: 'pt-BR' }).sections[0].lines;
    expect(lines(music)).toContainEqual(['Tipo', 'Música · Misto']);
    expect(lines(english)).toContainEqual(['Tipo', 'Idiomas']);
    expect(buildNotebookContent(music, { hoje: TODAY }).typeLine).toBe('Tipo: Música · Misto');
  });

  test('lição: o nome do tipo, os campos do tipo atual e as etiquetas', () => {
    const [en, , poem, words] = buildNotebookContent(music, { hoje: TODAY }).sessoes;
    expect(en.typeName).toBe('Letra');
    expect(en.fieldLines).toEqual([
      ['Artista', 'The Beatles'],
      ['Título da música', 'Yesterday'],
      ['Álbum', 'Help!'],
      ['Ano', '1965'],
    ]);
    expect(en.tagsLine.etiquetas).toEqual(['violão', 'anos 60']);
    // O campo "artista" guardado de outro tipo não aparece no poema.
    expect(poem.fieldLines).toEqual([
      ['Autor', 'Carlos Drummond de Andrade'],
      ['Ano', '1928'],
    ]);
    expect(poem.tagsLine).toBeNull();
    expect(words.typeName).toBe('Palavras');
  });
});

describe('EPUB', () => {
  test('capa, painel, sumário e início da lição, em texto', () => {
    const files = epubFiles(music);
    expect(files['OEBPS/capa.xhtml']).toContain('<li>Tipo: Música · Misto</li>');
    expect(files['OEBPS/painel.xhtml']).toContain('<li>Tipo: Música · Misto</li>');
    expect(files['OEBPS/nav.xhtml']).toContain('Lição 3 · Poema · No meio do caminho');
    const first = files['OEBPS/sessao-1.xhtml'];
    expect(first).toContain('LIÇÃO 1 · LETRA');
    expect(first).toContain('<p class="campo-licao">Artista: The Beatles</p>');
    expect(first).toContain('<p class="campo-licao">Ano: 1965</p>');
    expect(first).toContain('<p class="etiquetas-licao">Etiquetas: violão · anos 60</p>');
    expect(files['OEBPS/sessao-3.xhtml']).not.toContain('guardado');
  });

  test('Caderno de hoje: só a linha "Tipo: Idiomas" a mais; lição sem campos nem etiquetas', () => {
    const files = epubFiles(english);
    expect(files['OEBPS/painel.xhtml']).toContain('<li>Tipo: Idiomas</li>');
    expect(files['OEBPS/sessao-1.xhtml']).toContain('LIÇÃO 1 · PALAVRAS');
    expect(files['OEBPS/sessao-1.xhtml']).not.toContain('campo-licao');
    expect(files['OEBPS/sessao-1.xhtml']).not.toContain('etiquetas-licao');
  });
});

describe('PDF', () => {
  test('capa, sumário e início da lição, em texto', async () => {
    const text = await pdfText(pdfBytes(music));
    expect(text).toContain('Tipo: Música · Misto');
    expect(text).toContain('LIÇÃO 1 · LETRA');
    expect(text).toContain('Lição 3 · Poema · No meio do caminho');
    expect(text).toContain('Artista: The Beatles');
    expect(text).toContain('Etiquetas: violão · anos 60');
    expect(text).not.toContain('guardado');
  });

  test('mapa de páginas: os itens continuam nas páginas certas com as linhas novas', () => {
    const many = Array.from(
      { length: 30 },
      (_, i) => `Sentence number ${i} is long enough to take more than one line in the PDF page.`
    );
    const base = createNotebook(
      { titulo: 'Mapa', idioma: 'en', tipo: 'misto' },
      { conteudo: { tipo: TYPES.SENTENCES, idioma: 'en-US', itens: many } },
      { hoje: TODAY }
    );
    const withExtras = validateNotebook({
      ...base,
      sessoes: [
        {
          ...base.sessoes[0],
          etiquetas: Array.from({ length: 20 }, (_, i) => `etiqueta ${i}`.padEnd(40, '.')),
        },
      ],
    });
    const map = (c) => notebookPageMap(c, { jsPDF, rasterize: null })[0].paginas;
    const plain = map(base);
    const tagged = map(withExtras);
    const items = (pages) => pages.flatMap((p) => p.itens);
    expect(items(tagged)).toEqual(items(plain));
    expect(items(tagged)).toEqual([...Array(30).keys()]);
    // As etiquetas empurram itens para a página seguinte: o mapa acompanha o desenho.
    expect(tagged[0].itens.length).toBeLessThan(plain[0].itens.length);
  });
});

describe('ida e volta pela cópia embutida (Caderno completo)', () => {
  test.each([
    ['Música', music],
    ['de hoje', english],
    ['de Música criado no app (E03 2/2)', appNotebook],
    ['Misto criado na tela inicial (E11)', homeNotebook],
    ['de Música que virou Misto e voltou (E12)', undoneMixed()],
  ])('Caderno %s: JSON → PDF/EPUB → JSON idêntico', async (_, c) => {
    const json = serializeNotebook(c);
    const pdf = await generateNotebookPdf(c, {
      modo: NOTEBOOK_MODES.FULL,
      hoje: TODAY,
      rasterize: null,
      loadJsPdf: async () => jsPDF,
      loadZip: async () => fflate,
    });
    const fromPdfFile = await parsePdf(pdf.bytes, 'c.pdf', pdfjsLib, {
      loadZip: async () => fflate,
    });
    expect(serializeNotebook(fromPdfFile.caderno)).toBe(json);
    const epub = await generateNotebookEpubFile(c, {
      modo: NOTEBOOK_MODES.FULL,
      hoje: TODAY,
      loadZip: async () => fflate,
    });
    const fromEpubFile = await parseEpub(epub.bytes, 'c.epub', { unzipSync: fflate.unzipSync });
    expect(serializeNotebook(fromEpubFile.caderno)).toBe(json);
  });
});

describe('Caderno de Música criado no app (E03 2/2)', () => {
  test('uma letra e uma anotação, campos guardados na troca e lições sem "Estudar"', () => {
    expect(appNotebook.tipo).toBe('musica');
    expect(appNotebook.sessoes.map((s) => [s.tipo, s.estudar, s.conteudo.idioma])).toEqual([
      ['letra', false, 'en-GB'],
      ['anotacao', false, 'es-ES'],
    ]);
    // A troca para Anotação guarda o artista, que a Anotação não usa (Decisão 55d).
    expect(appNotebook.sessoes[1].campos).toEqual({ artista: 'Manu Chao' });
    expect(appNotebook.versaoConteudo).toBe(3);
  });
});

describe('recuperação pelas páginas', () => {
  test('EPUB: tipo do Caderno, tipos, campos, etiquetas e o idioma de cada lição voltam', () => {
    const { caderno: rebuilt, losses } = fromEpub(epubBytes(music));
    expect(rebuilt.tipo).toBe('musica');
    expect(extras(rebuilt)).toEqual(EXPECTED);
    expect(rebuilt.sessoes.map((s) => s.conteudo.idioma)).toEqual([
      'en-GB',
      'ko-KR',
      'pt-BR',
      'en-US',
    ]);
    expect(rebuilt.sessoes.map((s) => s.estudar)).toEqual([false, false, false, false]);
    expect(losses).not.toContain(LOSSES.notebookType);
    expect(losses).toContain(ALWAYS_LOST.at(-1));
  });

  test('PDF: o mesmo, menos a letra em coreano (desenhada como imagem)', async () => {
    const { caderno: rebuilt, losses } = await fromPdf(pdfBytes(music, { rasterize: fakeRaster }));
    expect(rebuilt.tipo).toBe('musica');
    expect(extras(rebuilt)).toEqual([EXPECTED[0], EXPECTED[2], EXPECTED[3]]);
    expect(rebuilt.sessoes.map((s) => s.conteudo.idioma)).toEqual(['en-GB', 'pt-BR', 'en-US']);
    expect(losses).not.toContain(LOSSES.notebookType);
  });

  test('Caderno de hoje: volta sem os campos novos e sem perda nova', async () => {
    for (const { caderno: rebuilt, losses } of [
      fromEpub(epubBytes(english)),
      await fromPdf(pdfBytes(english)),
    ]) {
      expect(rebuilt).not.toHaveProperty('tipo');
      expect(extras(rebuilt)).toEqual([
        { tipo: undefined, campos: undefined, etiquetas: undefined },
      ]);
      expect(losses).not.toContain(LOSSES.notebookType);
    }
  });

  test.each(Object.keys(UI_LANGUAGES))('EPUB com a interface em %s', (language) => {
    const { caderno: rebuilt } = fromEpub(epubBytes(music, { idiomaInterface: language }));
    expect(rebuilt.tipo).toBe('musica');
    expect(extras(rebuilt)).toEqual(EXPECTED);
  });

  test.each(LATIN)('PDF com a interface em %s', async (language) => {
    const { caderno: rebuilt } = await fromPdf(
      pdfBytes(music, { idiomaInterface: language, rasterize: fakeRaster })
    );
    expect(rebuilt.tipo).toBe('musica');
    expect(extras(rebuilt)).toEqual([EXPECTED[0], EXPECTED[2], EXPECTED[3]]);
  });

  test('EPUB sem a linha "Tipo": a perda, e o Caderno fica Idiomas', () => {
    const files = fflate.unzipSync(epubBytes(english));
    const decode = (path) => new TextDecoder().decode(files[path]);
    for (const path of ['OEBPS/painel.xhtml', 'OEBPS/capa.xhtml']) {
      files[path] = fflate.strToU8(decode(path).replace(/<li>Tipo: [^<]*<\/li>/, ''));
    }
    const { caderno: rebuilt, losses } = fromEpub(fflate.zipSync(files), { idioma: 'en-US' });
    expect(rebuilt).not.toHaveProperty('tipo');
    expect(losses).toContain(translate(LOSSES.notebookType, 'en-US'));
  });

  test('PDF: campo longo quebrado em linhas volta inteiro; a legenda "Revisar" não entra nele', async () => {
    const long = Array.from({ length: 30 }, (_, k) => `palavra${k}`)
      .join(' ')
      .slice(0, 200)
      .trim();
    const weak = { revisadoEm: '2026-12-01', revisarEm: '2026-12-02', nivel: 'fraca' };
    const c = validateNotebook({
      ...music,
      sessoes: music.sessoes.map((s, i) => {
        if (i === 0) return { ...s, campos: { ...s.campos, album: long } };
        if (i !== 3) return s;
        // Palavras com item a revisar: a legenda (9 pt) vem logo depois da linha do idioma.
        return { ...s, conteudo: { ...s.conteudo, progresso: [weak, weak] } };
      }),
    });
    const withLegend = validateNotebook({
      ...c,
      sessoes: c.sessoes.map((s, i) => (i === 3 ? { ...s, etiquetas: ['revisão'] } : s)),
    });
    const { caderno: rebuilt } = await fromPdf(pdfBytes(c, { rasterize: fakeRaster }));
    expect(rebuilt.sessoes[0].campos.album).toBe(long);
    expect(rebuilt.sessoes.at(-1)).not.toHaveProperty('etiquetas');
    const { caderno: tagged } = await fromPdf(pdfBytes(withLegend, { rasterize: fakeRaster }));
    expect(tagged.sessoes.at(-1).etiquetas).toEqual(['revisão']);
  });

  test('PDF: campo e etiqueta fora do alfabeto latino viram imagem e entram nas perdas', async () => {
    const c = validateNotebook({
      ...music,
      sessoes: music.sessoes.map((s, i) =>
        i === 0
          ? { ...s, campos: { ...s.campos, artista: 'ビートルズ' }, etiquetas: ['ギター'] }
          : s
      ),
    });
    const { caderno: rebuilt, losses } = await fromPdf(pdfBytes(c, { rasterize: fakeRaster }));
    expect(rebuilt.sessoes[0].campos).toEqual({ musica: 'Yesterday', album: 'Help!', ano: 1965 });
    expect(rebuilt.sessoes[0]).not.toHaveProperty('etiquetas');
    expect(losses).toContain(LOSSES.lessonFieldsImage.replace('{n}', '1'));
  });
});

describe('leitura das linhas', () => {
  const r = recoveryLabels('pt-BR');

  test('readNotebookType: o nome, com ou sem "Misto"; desconhecido, null', () => {
    expect(readNotebookType('Música', r)).toBe('musica');
    expect(readNotebookType('Música · Misto', r)).toBe('musica');
    expect(readNotebookType('Misto', r)).toBe('misto');
    expect(readNotebookType('Idiomas', r)).toBe('idiomas');
    expect(readNotebookType('Outro', r)).toBeNull();
  });

  test('readLessonExtra: campo do tipo, ano, etiquetas; o resto é null', () => {
    expect(readLessonExtra('Artista: The Beatles', 'letra', r)).toEqual({
      campo: 'artista',
      valor: 'The Beatles',
    });
    expect(readLessonExtra('Ano: 1965', 'letra', r)).toEqual({ campo: 'ano', valor: 1965 });
    expect(readLessonExtra('Ano: 65 d.C.', 'letra', r)).toEqual({ campo: 'ano', valor: null });
    expect(readLessonExtra('Artista:', 'letra', r)).toEqual({ campo: 'artista', valor: null });
    expect(readLessonExtra('Autor: Fulano', 'letra', r)).toBeNull();
    expect(readLessonExtra('Etiquetas: a · b', 'palavras', r)).toEqual({ etiquetas: ['a', 'b'] });
    expect(readLessonExtra('Etiquetas:', 'palavras', r)).toEqual({ etiquetas: null });
    expect(readLessonExtra('Outra linha', 'letra', r)).toBeNull();
    // Tipo desconhecido: só a linha das etiquetas é lida.
    expect(readLessonExtra('Artista: X', 'discografia', r)).toBeNull();
    // Etiquetas que o validador recusaria (repetida, longa demais) ficam de fora.
    const long = 'x'.repeat(41);
    expect(readLessonExtra(`Etiquetas: Rock · rock · ${long} · b`, 'palavras', r)).toEqual({
      etiquetas: ['Rock', 'b'],
    });
    expect(readLessonExtra(`Etiquetas: ${long}`, 'palavras', r)).toEqual({ etiquetas: null });
    const many = Array.from({ length: 25 }, (_, i) => `t${i}`).join(' · ');
    expect(readLessonExtra(`Etiquetas: ${many}`, 'palavras', r).etiquetas).toHaveLength(20);
  });

  test('readLessonExtra: a data do Diário em AAAA-MM-DD (D5); outra forma ou data falsa é perda', () => {
    expect(readLessonExtra('Data: 2026-12-17', 'diario', r)).toEqual({
      campo: 'data',
      valor: '2026-12-17',
    });
    for (const value of ['17/12/2026', '2026-02-30', '2026-13-01', '']) {
      expect(readLessonExtra(`Data: ${value}`, 'diario', r), value).toEqual({
        campo: 'data',
        valor: null,
      });
    }
  });
});
