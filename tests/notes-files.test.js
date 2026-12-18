// @vitest-environment node
/**
 * Notas pessoais nos arquivos (E02): a montagem comum, a seção "Notas" no PDF e no EPUB, os
 * links internos, a seção desligada, a ida e volta pela cópia embutida e a recuperação pelas
 * páginas, com e sem perda.
 */
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { jsPDF } from 'jspdf';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { describe, expect, test, vi } from 'vitest';
import { buildNotebookEpubFiles, generateNotebookEpub } from '../js/epub/notebook.js';
import { generateNotebookDocument } from '../js/pdf/notebook.js';
import { validateNotebook } from '../js/study/notebook.js';
import { NOTEBOOK_MODES, prepareNotebookCopy } from '../js/study/notebook-copy.js';
import { NOTES_TEXTS, buildDashboard, buildNotebookContent } from '../js/study/notebook-content.js';
import * as fflate from 'fflate';
import { recoverNotebookFromEpub } from '../js/epub/notebook-recovery.js';
import { recoverNotebookFromPdf } from '../js/pdf/notebook-recovery.js';
import {
  LOSSES,
  buildRecoveredNotebook,
  recoveryLabels,
  splitNoteLink,
} from '../js/study/notebook-recovery.js';
import { translate } from '../js/services/i18n.js';

vi.setConfig({ testTimeout: 30000 });
// A recuperação pelo EPUB lê o XHTML com o DOMParser, que o ambiente node não tem.
globalThis.DOMParser ??= new JSDOM().window.DOMParser;

const TODAY = new Date(2026, 11, 5, 10, 30);
const base = validateNotebook(
  JSON.parse(
    readFileSync(new URL('./fixtures/notebook-review-modes.json', import.meta.url), 'utf8')
  )
);
const [l1, l2] = base.sessoes;
const NOTES = [
  {
    id: 'n1',
    titulo: 'Acordes difíceis',
    markdown: `# Revisar\n\nVer **a letra** em [${l2.titulo}](#licao:${l2.id} "Lição 2 · ${l2.titulo}").\n\n- [ ] treinar\n- [x] ouvir\n\n1. um\n2. dois`,
    dataCriacao: '2026-12-03',
    dataEdicao: '2026-12-04',
    edicoes: 3,
  },
  {
    id: 'n2',
    titulo: 'Diário',
    markdown: `Começo em [início](#licao:${l1.id} "Lição 1 · ${l1.titulo}"), volta para [a nota](#nota:n1 "Nota 1 · Acordes difíceis") e [some](#licao:zz).`,
    dataCriacao: '2026-12-04',
    dataEdicao: '2026-12-04',
    edicoes: 0,
  },
];
const withNotes = (fields = {}) => validateNotebook({ ...base, notas: NOTES, ...fields });

describe('montagem: seção de notas', () => {
  test('sem notas, a montagem e o painel ficam como antes', () => {
    const content = buildNotebookContent(base, { hoje: TODAY });
    expect(content.notas).toBeNull();
    const lines = buildDashboard(base, { hoje: TODAY, idiomaInterface: 'pt-BR' }).sections[0].lines;
    expect(lines.some(([name]) => name === 'Notas')).toBe(false);
    expect(buildNotebookContent(withNotes({ notas: [] }), { hoje: TODAY }).notas).toBeNull();
  });

  test('com notas, a seção traz cada nota com as datas, as edições e os blocos', () => {
    const { notas: section } = buildNotebookContent(withNotes(), { hoje: TODAY });
    expect(section.titulo).toBe('Notas');
    expect(section.itens.map((n) => [n.number, n.label, n.id, n.titulo])).toEqual([
      [1, 'Nota 1', 'n1', 'Acordes difíceis'],
      [2, 'Nota 2', 'n2', 'Diário'],
    ]);
    expect(section.itens[0].meta).toBe(
      'Criada em: 3 de dez. de 2026 · Última edição: 4 de dez. de 2026 · Edições: 3'
    );
    expect(section.itens[0].blocos.map((b) => b.tipo)).toEqual([
      'titulo',
      'paragrafo',
      'lista',
      'lista',
    ]);
  });

  test('os links saem resolvidos, com o número e o título atuais; o quebrado, sem destino', () => {
    const { notas: section } = buildNotebookContent(withNotes(), {
      hoje: TODAY,
      idiomaInterface: 'en-US',
    });
    const links = section.itens[1].blocos[0].linhas[0].filter((s) => s.link).map((s) => s.link);
    expect(links).toEqual([
      expect.objectContaining({
        estado: 'id',
        destino: 'licao',
        id: l1.id,
        numero: 1,
        rotulo: `Entry 1 · ${l1.titulo}`,
      }),
      expect.objectContaining({
        estado: 'id',
        destino: 'nota',
        id: 'n1',
        numero: 1,
        rotulo: 'Note 1 · Acordes difíceis',
      }),
      expect.objectContaining({ estado: 'quebrado', destino: 'licao', id: 'zz' }),
    ]);
    expect(links[2].rotulo).toBeUndefined();
  });

  test('seção desligada: nada de notas, e o painel diz quantas estão guardadas', () => {
    const notebook = withNotes({ notasAtivas: false });
    expect(buildNotebookContent(notebook, { hoje: TODAY }).notas).toBeNull();
    const lines = buildDashboard(notebook, { hoje: TODAY, idiomaInterface: 'pt-BR' }).sections[0]
      .lines;
    expect(lines).toContainEqual(['Notas', '2 (seção desligada)']);
  });

  test('seção ligada: o painel mostra o total de notas', () => {
    const lines = buildDashboard(withNotes(), { hoje: TODAY, idiomaInterface: 'pt-BR' }).sections[0]
      .lines;
    expect(lines).toContainEqual(['Notas', '2']);
    expect(NOTES_TEXTS.secao).toBe('Notas');
  });
});

// --- PDF -------------------------------------------------------------------------------

function pdfDocument(notebook, options = {}) {
  return generateNotebookDocument(notebook, { jsPDF, rasterize: null, hoje: TODAY, ...options });
}
async function openPdf(doc) {
  const bytes = new Uint8Array(doc.output('arraybuffer'));
  return pdfjsLib.getDocument({ data: bytes, verbosity: 0, isEvalSupported: false }).promise;
}
async function pagesText(pdf) {
  const pages = [];
  for (let n = 1; n <= pdf.numPages; n++) {
    const page = await pdf.getPage(n);
    // As notas desenham cada palavra e cada espaço à parte: junta pelo fim de linha.
    const { items } = await page.getTextContent();
    pages.push(
      items
        .map((item) => item.str + (item.hasEOL ? ' ' : ''))
        .join('')
        .replace(/\s+/g, ' ')
    );
  }
  return pages;
}
/** Links internos de uma página: o número da página de destino de cada um. */
async function pageLinks(pdf, number) {
  const page = await pdf.getPage(number);
  const annotations = await page.getAnnotations();
  const targets = [];
  for (const a of annotations.filter((x) => x.subtype === 'Link' && x.dest)) {
    const dest = typeof a.dest === 'string' ? await pdf.getDestination(a.dest) : a.dest;
    targets.push((await pdf.getPageIndex(dest[0])) + 1);
  }
  return targets;
}

describe('PDF: seção de notas', () => {
  test('sem notas, o PDF não ganha a seção', async () => {
    const { notesPages } = pdfDocument(base);
    expect(notesPages).toEqual([]);
    const text = (await pagesText(await openPdf(pdfDocument(base).doc))).join('\n');
    expect(text).not.toMatch(/NOTA 1/);
  });

  test('a seção vem depois das lições, uma nota por página, com etiqueta, título e datas', async () => {
    const { doc, pages, notesPages } = pdfDocument(withNotes());
    const lastLesson = pages.at(-1).fim;
    expect(notesPages.map((n) => n.id)).toEqual(['n1', 'n2']);
    expect(notesPages[0].inicio).toBe(lastLesson + 1);
    expect(notesPages[1].inicio).toBeGreaterThan(notesPages[0].inicio);
    const text = await pagesText(await openPdf(doc));
    const first = text[notesPages[0].inicio - 1];
    expect(first).toMatch(/^Notas/);
    expect(first).toContain('NOTA 1');
    expect(first).toContain('Acordes difíceis');
    expect(first).toContain('Criada em: 3 de dez. de 2026');
    expect(first).toContain('Edições: 3');
    expect(first).toContain('Revisar');
    expect(first).toContain('[ ]');
    expect(first).toContain('[x]');
    expect(first).toContain('1.');
    expect(first).toContain(`(Conteúdo 2 · ${l2.titulo})`);
    expect(text[notesPages[1].inicio - 1]).toContain('NOTA 2');
  });

  test('os links levam à lição e à nota; o quebrado fica sem link e sem rótulo', async () => {
    const { doc, pages, notesPages } = pdfDocument(withNotes());
    const pdf = await openPdf(doc);
    expect(await pageLinks(pdf, notesPages[0].inicio)).toEqual([pages[1].inicio]);
    expect(await pageLinks(pdf, notesPages[1].inicio)).toEqual([
      pages[0].inicio,
      notesPages[0].inicio,
    ]);
    const text = (await pagesText(pdf))[notesPages[1].inicio - 1];
    expect(text).toContain('some.');
    expect(text).not.toContain('(Conteúdo 9');
  });

  test('o sumário ganha a seção "Notas" e cada nota, com link', async () => {
    const { doc, notesPages } = pdfDocument(withNotes());
    const pdf = await openPdf(doc);
    const text = await pagesText(pdf);
    const toc = text.findIndex((page) => page.startsWith('Sumário'));
    expect(text[toc]).toContain('Notas');
    expect(text[toc]).toContain('Nota 1 · Acordes difíceis');
    const links = await pageLinks(pdf, toc + 1);
    expect(links).toContain(notesPages[0].inicio);
    expect(links).toContain(notesPages[1].inicio);
  });

  test('seção desligada: nada de notas no PDF, e o painel diz quantas estão guardadas', async () => {
    const { doc, notesPages } = pdfDocument(withNotes({ notasAtivas: false }));
    expect(notesPages).toEqual([]);
    const text = (await pagesText(await openPdf(doc))).join('\n');
    expect(text).not.toContain('NOTA 1');
    expect(text).toContain('Notas: 2 (seção desligada)');
  });

  test('negrito e itálico usam as fontes da Helvetica', () => {
    const styles = new Set();
    function SpyPdf(options) {
      const doc = new jsPDF(options);
      const setFont = doc.setFont.bind(doc);
      doc.setFont = (name, style, ...rest) => {
        styles.add(style);
        return setFont(name, style, ...rest);
      };
      return doc;
    }
    pdfDocument(
      withNotes({ notas: [{ ...NOTES[0], markdown: '**negrito** *itálico* ***os dois***' }] }),
      { jsPDF: SpyPdf }
    );
    expect([...styles]).toEqual(expect.arrayContaining(['normal', 'bold', 'italic', 'bolditalic']));
  });

  test('escrita não latina: o bloco vira imagem, e os links vão numa linha latina em cima', () => {
    const calls = [];
    const rasterize = (text, options) => {
      calls.push(text);
      return {
        imagem: 'data:image/png;base64,iVBORw0KGgo=',
        widthMm: options.widthMm,
        textWidthMm: 20,
        heightMm: 6,
      };
    };
    const notebook = withNotes({
      notas: [
        { ...NOTES[0], markdown: `日本語の **文** [歌](#licao:${l2.id} "Lição 2 · ${l2.titulo}")` },
      ],
    });
    const addImage = vi.spyOn(jsPDF.API, 'addImage').mockImplementation(function () {
      return this;
    });
    try {
      const { doc, notesPages, notesLinks } = pdfDocument(notebook, { rasterize });
      expect(calls).toContain('日本語の 文 歌');
      expect(notesLinks).toEqual([
        expect.objectContaining({ page: notesPages[0].inicio, destino: 'licao', id: l2.id }),
      ]);
      expect(doc).toBeDefined();
    } finally {
      addImage.mockRestore();
    }
  });
});

// --- EPUB ------------------------------------------------------------------------------

const epubFiles = (notebook, options = {}) =>
  buildNotebookEpubFiles(notebook, { hoje: TODAY, ...options }).arquivos;
const xhtml = (content) =>
  new JSDOM(content, { contentType: 'application/xhtml+xml' }).window.document;

describe('EPUB: seção de notas', () => {
  test('sem notas, o EPUB não ganha o capítulo', () => {
    const files = epubFiles(base);
    expect(files['OEBPS/notas.xhtml']).toBeUndefined();
    expect(files['OEBPS/content.opf']).not.toContain('notas.xhtml');
  });

  test('um capítulo para a seção, no manifesto, no spine e na navegação', () => {
    const files = epubFiles(withNotes());
    const opf = files['OEBPS/content.opf'];
    expect(opf).toContain(
      '<item id="notas" href="notas.xhtml" media-type="application/xhtml+xml"/>'
    );
    const spine = opf.slice(opf.indexOf('<spine>'));
    expect(spine.indexOf('idref="notas"')).toBeGreaterThan(
      spine.indexOf(`idref="sessao${base.sessoes.length}"`)
    );
    const nav = files['OEBPS/nav.xhtml'];
    expect(nav).toContain('<a href="notas.xhtml">Notas</a>');
    expect(nav).toContain('<a href="notas.xhtml#nota-1">Nota 1 · Acordes difíceis</a>');
    expect(nav).toContain('<a href="notas.xhtml#nota-2">Nota 2 · Diário</a>');
  });

  test('cada nota com etiqueta, título, datas e o corpo em XHTML válido', () => {
    const doc = xhtml(epubFiles(withNotes())['OEBPS/notas.xhtml']);
    expect(doc.querySelector('parsererror')).toBeNull();
    const [first, second] = doc.querySelectorAll('section[id^="nota-"]');
    expect(first.id).toBe('nota-1');
    expect(first.querySelector('.etiqueta-caderno').textContent).toBe('NOTA 1');
    expect(first.querySelector('h2').textContent).toBe('Acordes difíceis');
    expect(first.querySelector('.nota-meta').textContent).toBe(
      'Criada em: 3 de dez. de 2026 · Última edição: 4 de dez. de 2026 · Edições: 3'
    );
    expect(first.querySelector('h3').textContent).toBe('Revisar');
    expect(first.querySelector('strong').textContent).toBe('a letra');
    expect([...first.querySelectorAll('ul.tarefas li')].map((li) => li.textContent)).toEqual([
      '[ ] treinar',
      '[x] ouvir',
    ]);
    expect(first.querySelectorAll('ol li')).toHaveLength(2);
    expect(second.id).toBe('nota-2');
  });

  test('links: à lição pelo capítulo, à nota pela âncora; o quebrado é texto', () => {
    const doc = xhtml(epubFiles(withNotes())['OEBPS/notas.xhtml']);
    const anchors = [...doc.querySelectorAll('#nota-2 a')];
    expect(anchors.map((a) => [a.getAttribute('href'), a.textContent])).toEqual([
      ['sessao-1.xhtml', `início (Conteúdo 1 · ${l1.titulo})`],
      ['notas.xhtml#nota-1', 'a nota (Nota 1 · Acordes difíceis)'],
    ]);
    expect(doc.querySelector('#nota-2').textContent).toContain('some.');
  });

  test('HTML escrito na nota sai como texto', () => {
    const notebook = withNotes({ notas: [{ ...NOTES[0], markdown: '<script>alert(1)</script>' }] });
    const doc = xhtml(epubFiles(notebook)['OEBPS/notas.xhtml']);
    expect(doc.querySelector('script')).toBeNull();
    expect(doc.querySelector('#nota-1 p:last-child').textContent).toBe('<script>alert(1)</script>');
  });

  test('seção desligada: sem o capítulo; a cópia completa continua levando as notas', async () => {
    const notebook = withNotes({ notasAtivas: false });
    const copy = await prepareNotebookCopy(notebook, {
      modo: NOTEBOOK_MODES.FULL,
      formato: 'epub',
      hoje: TODAY,
    });
    const files = epubFiles(notebook, { copia: copy });
    expect(files['OEBPS/notas.xhtml']).toBeUndefined();
    expect(JSON.parse(files['OEBPS/caderno.json']).notas).toHaveLength(2);
  });
});

// --- Recuperação pelas páginas ----------------------------------------------------------

async function recoverPdf(notebook) {
  const copy = await prepareNotebookCopy(notebook, {
    modo: NOTEBOOK_MODES.LIGHT,
    formato: 'pdf',
    hoje: TODAY,
  });
  const { doc } = pdfDocument(notebook, { copia: copy });
  return recoverNotebookFromPdf(new Uint8Array(doc.output('arraybuffer')), {
    pdfjsLib,
    hoje: TODAY,
  });
}
function recoverEpub(notebook) {
  const { bytes } = generateNotebookEpub(notebook, { zipSync: fflate.zipSync, hoje: TODAY });
  return recoverNotebookFromEpub(bytes, { unzipSync: fflate.unzipSync, hoje: TODAY });
}
const lessonIds = (recovered) => recovered.caderno.sessoes.map((s) => s.id);

describe('recuperação: notas', () => {
  test.each([
    ['PDF', recoverPdf],
    ['EPUB', recoverEpub],
  ])('sem notas, nada muda na recuperação pelo %s', async (_, recover) => {
    const { caderno: notebook, losses } = await recover(base);
    expect(notebook).not.toHaveProperty('notas');
    expect(losses.join('\n')).not.toMatch(/nota/i);
  });

  test.each([
    ['PDF', recoverPdf],
    ['EPUB', recoverEpub],
  ])('%s: título, datas, edições, blocos, ênfase e links voltam', async (_, recover) => {
    const recovered = await recover(withNotes());
    const [s1, s2] = lessonIds(recovered);
    const [n1, n2] = recovered.caderno.notas;
    expect(recovered.caderno.sessoes).toHaveLength(base.sessoes.length);
    // A última lição não absorve as páginas das notas.
    const content = ({ id: _id, criadoEm: _created, ...rest }) => rest;
    expect(content(recovered.caderno.sessoes.at(-1).conteudo)).toEqual(
      content((await recover(base)).caderno.sessoes.at(-1).conteudo)
    );
    expect(n1).toMatchObject({
      titulo: 'Acordes difíceis',
      dataCriacao: '2026-12-03',
      dataEdicao: '2026-12-04',
      edicoes: 3,
    });
    expect(n1.markdown).toBe(
      `# Revisar\n\nVer **a letra** em [${l2.titulo}](#licao:${s2} "Conteúdo 2 · ${l2.titulo}").\n\n- [ ] treinar\n- [x] ouvir\n\n1. um\n2. dois`
    );
    expect(n2.markdown).toBe(
      `Começo em [início](#licao:${s1} "Conteúdo 1 · ${l1.titulo}"), volta para [a nota](#nota:${n1.id} "Nota 1 · Acordes difíceis") e some.`
    );
    expect(recovered.losses.join('\n')).not.toMatch(/^Nota /m);
  });

  test('PDF: bloco desenhado como imagem vira perda; o resto da nota volta', async () => {
    const rasterize = (text, options) => ({
      imagem: 'data:image/png;base64,iVBORw0KGgo=',
      widthMm: options.widthMm,
      textWidthMm: 20,
      heightMm: 6,
    });
    const addImage = vi.spyOn(jsPDF.API, 'addImage').mockImplementation(function () {
      return this;
    });
    try {
      const notebook = withNotes({
        notas: [
          {
            ...NOTES[1],
            markdown: `Antes.\n\n日本語の文 ${Array.from({ length: 10 }, (__, i) => `[${i}](#licao:${l1.id})`).join(' ')}\n\n한국어\n\n- 中文\n\nDepois *disso*.`,
          },
        ],
      });
      const copy = await prepareNotebookCopy(notebook, {
        modo: NOTEBOOK_MODES.LIGHT,
        formato: 'pdf',
        hoje: TODAY,
      });
      const { doc } = pdfDocument(notebook, { copia: copy, rasterize });
      const recovered = await recoverNotebookFromPdf(new Uint8Array(doc.output('arraybuffer')), {
        pdfjsLib,
        hoje: TODAY,
      });
      // O item da lista volta vazio: o marcador é texto; o conteúdo era imagem.
      expect(recovered.caderno.notas[0].markdown).toBe('Antes.\n\n- \n\nDepois *disso*.');
      expect(recovered.losses).toContain(
        translate(LOSSES.noteImages, 'pt-BR').replace('{n}', '1').replace('{blocos}', '3')
      );
    } finally {
      addImage.mockRestore();
    }
  });
  test.each([
    ['PDF', recoverPdf],
    ['EPUB', recoverEpub],
  ])('%s: as quebras de linha e os títulos de um diário voltam', async (_, recover) => {
    const markdown =
      '## Segunda\n\nAcordei cedo.\nFui à *praia* com **muito *sol***.\n\nUm parágrafo bem longo que precisa quebrar a linha porque passa da largura da página do PDF, e continua mais um pouco até o fim.';
    const recovered = await recover(withNotes({ notas: [{ ...NOTES[1], markdown }] }));
    expect(recovered.caderno.notas[0].markdown).toBe(markdown);
  });

  test.each([
    ['PDF', recoverPdf],
    ['EPUB', recoverEpub],
  ])(
    '%s: títulos e itens longos, links vizinhos, item vazio e nota de várias páginas',
    async (_, recover) => {
      const longText = Array.from({ length: 700 }, (__, i) => `palavra${i}`).join(' ');
      const item =
        'um item de lista bem comprido que também passa da largura da página do PDF e por isso quebra numa segunda linha recuada';
      const markdown = (s1, s2) =>
        `# Um título bem comprido que não cabe numa linha só da página do PDF e por isso precisa quebrar\n\n- um\n- ${item}\n\nTarefas:\n\n- [ ] \n- [x] b\n\nLinks vizinhos: [a](#licao:${s1} "Conteúdo 1 · ${l1.titulo}") [b](#licao:${s2} "Conteúdo 2 · ${l2.titulo}").\n\n${longText}`;
      const recovered = await recover(
        withNotes({ notas: [{ ...NOTES[1], markdown: markdown(l1.id, l2.id) }] })
      );
      const [s1, s2] = lessonIds(recovered);
      expect(recovered.caderno.notas[0].markdown).toBe(markdown(s1, s2));
    }
  );
  test.each([
    ['PDF', recoverPdf],
    ['EPUB', recoverEpub],
  ])('%s: seção desligada vira perda, e a escolha de desligar volta', async (_, recover) => {
    const recovered = await recover(withNotes({ notasAtivas: false }));
    expect(recovered.caderno.notasAtivas).toBe(false);
    expect(recovered.caderno).not.toHaveProperty('notas');
    expect(recovered.losses).toContain(translate(LOSSES.notesHidden, 'pt-BR').replace('{n}', '2'));
  });

  test('link para uma lição que não voltou vira texto, com perda', () => {
    const extracted = {
      ...minimalExtracted(),
      notas: [
        {
          number: 1,
          titulo: 'A',
          dataCriacao: '2026-12-03',
          dataEdicao: '2026-12-03',
          edicoes: 0,
          blocos: [
            {
              tipo: 'paragrafo',
              linhas: [[{ texto: 'ver', link: { destino: 'licao', numero: 7, titulo: 'X' } }]],
            },
          ],
        },
        { number: 2, titulo: '', dataCriacao: null, blocos: [] },
        {
          number: 3,
          titulo: 'B',
          dataCriacao: '2026-12-03',
          dataEdicao: null,
          edicoes: null,
          blocos: [],
        },
        // Datas depois de hoje (relógio errado de quem gerou): ficam em hoje.
        {
          number: 4,
          titulo: 'C',
          dataCriacao: '2027-01-02',
          dataEdicao: '2027-01-03',
          edicoes: 1,
          blocos: [],
        },
      ],
    };
    const result = buildRecoveredNotebook(extracted, { hoje: TODAY });
    expect(result.caderno.notas.map((n) => n.markdown)).toEqual(['ver', '', '']);
    expect(result.caderno.notas[2]).toMatchObject({
      dataCriacao: '2026-12-05',
      dataEdicao: '2026-12-05',
    });
    expect(result.caderno.notas[1]).toMatchObject({ dataEdicao: '2026-12-03', edicoes: 0 });
    expect(result.losses).toEqual(
      expect.arrayContaining([
        translate(LOSSES.noteLink, 'pt-BR')
          .replace('{n}', '1')
          .replace('{destino}', 'Conteúdo 7 · X'),
        translate(LOSSES.noteUnread, 'pt-BR').replace('{n}', '2'),
        translate(LOSSES.noteEdits, 'pt-BR').replace('{n}', '3'),
      ])
    );
  });
});

function minimalExtracted() {
  return {
    formato: 'epub',
    idiomaInterface: 'pt-BR',
    identificacao: { id: base.id, versaoConteudo: base.versaoConteudo },
    titulo: base.titulo,
    idioma: 'en',
    criador: null,
    dataCriacao: base.dataCriacao,
    ultimaRevisao: null,
    totalDias: 0,
    calendarDays: [],
    reviewMode: { modo: 'escada' },
    outOfStudy: [],
    imagemCapa: null,
    licoes: [
      {
        number: 1,
        modo: 'frases',
        titulo: 'L',
        dataCriacao: '2026-12-01',
        dataRevisao: '2026-12-02',
        etapa: '1/6',
        idiomaOrigem: 'en-US',
        itens: [{ texto: 'Hello.' }],
      },
    ],
    losses: [],
  };
}

test('rótulos de link: só "Lição N · título" e "Nota N · título" contam', () => {
  const labels = recoveryLabels('pt-BR');
  expect(splitNoteLink('a (b)', labels)).toBeNull();
  expect(splitNoteLink('sem rótulo', labels)).toBeNull();
  expect(splitNoteLink('x (Nota 2 · Diário)', labels)).toEqual({
    texto: 'x',
    link: { destino: 'nota', numero: 2, titulo: 'Diário' },
  });
});

test('PDF: espaços no começo da linha não atrapalham o desenho', () => {
  const { notesPages } = pdfDocument(
    withNotes({ notas: [{ ...NOTES[1], markdown: '  recuado' }] })
  );
  expect(notesPages).toHaveLength(1);
});

test('EPUB alterado por outro programa: b, i, comentários, scripts e parágrafos vazios', () => {
  const { bytes } = generateNotebookEpub(withNotes(), { zipSync: fflate.zipSync, hoje: TODAY });
  const files = fflate.unzipSync(bytes);
  const path = Object.keys(files).find((name) => name.endsWith('notas.xhtml'));
  const altered = fflate
    .strFromU8(files[path])
    .replace(/<strong>/g, '<b>')
    .replace(/<\/strong>/g, '</b>')
    .replace('<p>Ver', '<p><!-- convertido --><script>x()</script>Ver')
    .replace('<h1>', '<style>p{}</style><h1>')
    .replace('<p>Ver', '<p></p><p>Ver')
    .replace('treinar</li>', 'treinar<br/>e cantar</li>');
  files[path] = fflate.strToU8(altered);
  const recovered = recoverNotebookFromEpub(fflate.zipSync(files), {
    unzipSync: fflate.unzipSync,
    hoje: TODAY,
  });
  const [n1] = recovered.caderno.notas;
  expect(n1.markdown).toContain('Ver **a letra** em');
  expect(n1.markdown).toContain('- [ ] treinar e cantar');
});
