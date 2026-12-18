// @vitest-environment node
/**
 * Painel de estudo do Caderno (P9b): a área de metadados antes do sumário, montada uma vez
 * em `buildDashboard` e desenhada no PDF e no EPUB com as mesmas informações na mesma ordem.
 */
import * as fflate from 'fflate';
import { jsPDF } from 'jspdf';
import { JSDOM } from 'jsdom';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { describe, expect, test, vi } from 'vitest';
import { UI_LANGUAGES, TYPES } from '../js/config.js';
import { formatLongDate } from '../js/core/utils.js';
import { generateNotebookEpub, buildNotebookEpubFiles } from '../js/epub/notebook.js';
import { parseEpub } from '../js/epub/importer.js';
import { generateNotebookDocument } from '../js/pdf/notebook.js';
import { parsePdf } from '../js/pdf/importer.js';
import {
  createNotebook,
  appendLesson,
  recordStudyDay,
  validateNotebook,
} from '../js/study/notebook.js';
import { buildNotebookContent, buildDashboard } from '../js/study/notebook-content.js';
import { STUDY_EVENTS, NOTEBOOK_STATUS } from '../js/study/notebook-study.js';
import { OLD_WORD } from './helpers/lesson.js';
import { fullEpubCopy, fullPdfCopy } from './helpers/notebook-copy.js';

const nativeStructuredClone = globalThis.structuredClone;
// Avoid transfer-list incompatibility in PDF.js's loopback worker under Node's test runner.
globalThis.structuredClone = (value) => nativeStructuredClone(value);

const day = (d) => new Date(2026, 11, d, 12, 0);
const words = {
  conteudo: { tipo: TYPES.WORDS, idioma: 'en-US', titulo: 'Viagem', itens: ['ticket'] },
};
const sentences = {
  titulo: 'No hotel',
  conteudo: { tipo: TYPES.SENTENCES, idioma: 'en-US', itens: ['Good morning.'] },
};

/** Estudo em 1, 2 e 3 de dezembro; lições com revisão em 2 e 3 de dezembro. */
function baseNotebook({ ultimaRevisao: lastReview = null, criador: creator = 'Ana' } = {}) {
  let notebook = createNotebook({ titulo: 'Inglês', idioma: 'en-US', criador: creator }, words, {
    hoje: day(1),
  });
  notebook = appendLesson(notebook, sentences, { hoje: day(2) });
  notebook = recordStudyDay(notebook, { hoje: day(3) });
  return validateNotebook({ ...notebook, ultimaRevisao: lastReview });
}

const dashboard = (notebook, options = {}) =>
  buildDashboard(notebook, { hoje: day(3), idiomaInterface: 'pt-BR', ...options });
const lines = (section) => section.lines.map(([name, value]) => `${name}: ${value}`);

/**
 * Todos os textos do painel, na ordem em que aparecem nos arquivos, sem o calendário (que
 * no PDF fica numa página própria e tem testes em `notebook-calendar.test.js`).
 */
const dashboardTexts = (p) => [
  p.titulo,
  p.stateOn,
  p.nota,
  ...p.sections
    .filter((s) => !s.calendario)
    .flatMap((s) => [
      s.titulo.toLocaleUpperCase(),
      ...lines(s),
      ...s.notices,
      ...s.notas,
      ...(s.identificacao ? [s.identificacao] : []),
    ]),
];

function waitInOrder(text, passages) {
  let position = -1;
  for (const passage of passages) {
    const match = text.indexOf(passage, position + 1);
    expect(match, passage).toBeGreaterThan(position);
    position = match;
  }
}

async function pdfPageText(bytes, number) {
  const pdf = await pdfjsLib.getDocument({ data: bytes, verbosity: 0, isEvalSupported: false })
    .promise;
  const { items } = await (await pdf.getPage(number)).getTextContent();
  return items.map((item) => item.str).join(' ');
}

function generatePdf(notebook, options = {}) {
  const { doc } = generateNotebookDocument(notebook, {
    jsPDF,
    rasterize: null,
    hoje: day(3),
    ...options,
  });
  return Uint8Array.from(new Uint8Array(doc.output('arraybuffer')));
}

const xhtmlToText = (xhtml) => xhtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

describe('buildDashboard', () => {
  test('cinco seções na ordem: Caderno, estudo, revisões, arquivos e calendário', () => {
    const p = dashboard(baseNotebook({ ultimaRevisao: '2026-12-03' }));
    expect(p.titulo).toBe('Painel de estudo');
    expect(p.stateOn).toBe('Situação em quinta-feira, 3 de dezembro de 2026');
    expect(p.nota).toBe('O arquivo não se atualiza sozinho: as informações valem para essa data.');
    expect(p.sections.map((s) => s.id)).toEqual([
      'caderno',
      'estudo',
      'revisoes',
      'arquivos',
      'calendario',
    ]);
    expect(p.sections[3].titulo).toBe('Arquivos do Caderno');
    expect(p.sections[4].titulo).toBe('Calendário de estudo');
    const [notebook, study, reviews] = p.sections;
    expect(lines(notebook)).toEqual([
      'Criado em: terça-feira, 1 de dezembro de 2026',
      'Atualizado em: quarta-feira, 2 de dezembro de 2026',
      'Versão do conteúdo: 2',
      'Criado por: Ana',
      'Idioma: Inglês',
      'Tipo: Idiomas',
      'Conteúdos: 2',
    ]);
    expect(lines(study)).toEqual([
      'Última revisão no app: quinta-feira, 3 de dezembro de 2026',
      'Sequência atual: 3 dias',
      'Recorde: 3 dias',
      'Total de dias de estudo: 3',
    ]);
    expect(study.notas).toEqual(['Aberturas do arquivo fora do app não são registradas.']);
    expect(lines(reviews)).toEqual([
      `Status do caderno: ${NOTEBOOK_STATUS.estudouComAtrasadas}`,
      'Atrasadas: 1 conteúdo',
      'Para hoje: 1 conteúdo',
      // Prompt 20: a atrasada mais antiga, e não "Nenhuma revisão futura".
      'Próxima revisão: quarta-feira, 2 de dezembro de 2026',
      'Modo de revisão: Escada',
    ]);
    expect(reviews.notices).toEqual([]);
  });

  test('estudo interrompido, sem revisão no app e sem criador', () => {
    const p = dashboard(baseNotebook({ criador: null }), { hoje: day(8) });
    const [notebook, study, reviews] = p.sections;
    expect(lines(notebook).some((l) => l.startsWith('Criado por'))).toBe(false);
    expect(lines(study)).toEqual([
      'Última revisão no app: Nenhuma revisão concluída no app',
      'Sequência atual: 0 dias',
      'Recorde: 3 dias',
      'Total de dias de estudo: 3',
      'Estudo interrompido em: quinta-feira, 3 de dezembro de 2026',
    ]);
    expect(lines(reviews)[0]).toBe(`Status do caderno: ${NOTEBOOK_STATUS.semEstudoComAtrasadas}`);
    expect(lines(reviews)[1]).toBe('Atrasadas: 2 conteúdos');
  });

  test('próxima revisão futura e sequência de 1 dia', () => {
    const notebook = createNotebook({ titulo: 'X', idioma: 'en-US' }, words, { hoje: day(1) });
    const p = dashboard(notebook, { hoje: day(1) });
    expect(lines(p.sections[1])[1]).toBe('Sequência atual: 1 dia');
    expect(lines(p.sections[2])).toEqual([
      `Status do caderno: ${NOTEBOOK_STATUS.estudouSemPendentes}`,
      'Atrasadas: 0 conteúdos',
      'Para hoje: 0 conteúdos',
      'Próxima revisão: quarta-feira, 2 de dezembro de 2026',
      'Modo de revisão: Escada',
    ]);
  });

  test('o aviso de pendentes aparece só com o evento de lição nova ou editada', () => {
    const notebook = baseNotebook();
    expect(dashboard(notebook, { evento: STUDY_EVENTS.licaoNova }).sections[2].notices).toEqual([
      'Conteúdo novo adicionado, mas falta revisar 2 conteúdos',
    ]);
    expect(dashboard(notebook, { evento: STUDY_EVENTS.licaoEditada }).sections[2].notices).toEqual([
      'Conteúdo editado, mas falta revisar 2 conteúdos',
    ]);
    const withoutPending = createNotebook({ titulo: 'X', idioma: 'en-US' }, words, {
      hoje: day(3),
    });
    expect(
      dashboard(withoutPending, { evento: STUDY_EVENTS.licaoNova }).sections[2].notices
    ).toEqual([]);
  });

  test.each(Object.keys(UI_LANGUAGES))('textos e datas em %s', (language) => {
    const p = dashboard(baseNotebook({ ultimaRevisao: '2026-12-03' }), {
      idiomaInterface: language,
      evento: STUDY_EVENTS.licaoEditada,
    });
    expect(p.stateOn).toContain(formatLongDate(day(3), language));
    expect(p.stateOn).not.toContain('{data}');
    const texts = dashboardTexts(p).join('\n');
    expect(texts).not.toMatch(OLD_WORD[language]);
    if (language !== 'pt-BR') {
      for (const pt of [
        'Painel de estudo',
        'Situação em',
        'Sobre o Caderno',
        'Sequência atual',
        'Total de dias de estudo',
        'Aberturas do arquivo',
        'Status do caderno',
        'Dia de estudo adicionado',
        'Lição editada',
        'lições',
      ]) {
        expect(texts, `${language}: ${pt}`).not.toContain(pt);
      }
    }
  });

  test('buildNotebookContent leva o painel com a data de geração', () => {
    const content = buildNotebookContent(baseNotebook(), { hoje: day(8) });
    expect(content.painel.stateOn).toContain('8 de dezembro de 2026');
  });
});

describe('painel no PDF e no EPUB', () => {
  const notebook = baseNotebook({ ultimaRevisao: '2026-12-03' });
  const options = { evento: STUDY_EVENTS.licaoNova };
  const expected = dashboardTexts(dashboard(notebook, options));

  test('PDF: página do painel logo depois da capa e antes do sumário, na ordem montada', async () => {
    const bytes = generatePdf(notebook, options);
    const page = await pdfPageText(bytes, 2);
    waitInOrder(page, expected);
    expect(page).not.toContain('Sumário');
    expect(await pdfPageText(bytes, 3)).toContain('CALENDÁRIO DE ESTUDO');
    expect(await pdfPageText(bytes, 4)).toContain('Sumário');
  });

  test('EPUB: capítulo do painel com as mesmas informações na mesma ordem', () => {
    const { arquivos: files } = buildNotebookEpubFiles(notebook, { hoje: day(3), ...options });
    waitInOrder(xhtmlToText(files['OEBPS/painel.xhtml']), expected);
    const nav = files['OEBPS/nav.xhtml'];
    waitInOrder(nav, ['href="capa.xhtml"', 'href="painel.xhtml"', 'href="sessao-1.xhtml"']);
    expect(nav).toContain('<a href="painel.xhtml">Painel de estudo</a>');
    const opf = files['OEBPS/content.opf'];
    waitInOrder(opf, ['idref="capa"', 'idref="painel"', 'idref="nav"', 'idref="sessao1"']);
  });

  // Prompt 20: a próxima revisão é a mais próxima entre todas as lições na revisão.
  test.each([
    ['atrasada', 3, 'quarta-feira, 2 de dezembro de 2026'],
    ['de hoje', 2, 'quarta-feira, 2 de dezembro de 2026'],
    ['só futuras', 1, 'quarta-feira, 2 de dezembro de 2026'],
  ])('PDF e EPUB: próxima revisão %s', async (_, today, date) => {
    const line = `Próxima revisão: ${date}`;
    expect(lines(dashboard(notebook, { hoje: day(today) }).sections[2])).toContain(line);
    const pdf = await pdfPageText(generatePdf(notebook, { hoje: day(today) }), 2);
    expect(pdf.replace(/\s+/g, ' ')).toContain(line);
    const { arquivos: files } = buildNotebookEpubFiles(notebook, { hoje: day(today) });
    expect(xhtmlToText(files['OEBPS/painel.xhtml'])).toContain(line);
    expect(xhtmlToText(files['OEBPS/painel.xhtml'])).not.toContain('Nenhuma revisão futura');
  });

  test('PDF e EPUB em inglês mostram as mesmas linhas', async () => {
    const english = { idiomaInterface: 'en-US', ...options };
    const englishLines = dashboardTexts(dashboard(notebook, english));
    expect(englishLines[0]).toBe('Study panel');
    waitInOrder(await pdfPageText(generatePdf(notebook, english), 2), englishLines);
    const { arquivos: files } = buildNotebookEpubFiles(notebook, { hoje: day(3), ...english });
    waitInOrder(xhtmlToText(files['OEBPS/painel.xhtml']).replaceAll('&#39;', "'"), englishLines);
  });

  test('PDF em japonês desenha o painel pelo rasterizador', () => {
    const rasterize = vi.fn(() => ({
      imagem:
        'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
      widthMm: 20,
      heightMm: 5,
    }));
    generateNotebookDocument(notebook, {
      jsPDF,
      rasterize,
      hoje: day(3),
      idiomaInterface: 'ja-JP',
    });
    expect(rasterize.mock.calls.map(([text]) => text)).toContain('学習パネル');
  });

  test('ida e volta: JSON → PDF e EPUB → reabrir com o Caderno idêntico', async () => {
    const pdfCopy = await fullPdfCopy(notebook, day(3));
    const pdf = await parsePdf(
      generatePdf(notebook, { ...options, copia: pdfCopy }),
      'c.pdf',
      pdfjsLib,
      { loadZip: async () => fflate }
    );
    expect(pdf.caderno).toEqual(notebook);
    const { bytes } = generateNotebookEpub(notebook, {
      zipSync: fflate.zipSync,
      hoje: day(3),
      copia: await fullEpubCopy(notebook, day(3)),
      ...options,
    });
    // O importador de EPUB lê o OPF com o DOMParser, que o ambiente node não tem.
    globalThis.DOMParser ??= new JSDOM().window.DOMParser;
    const epub = await parseEpub(bytes, 'c.epub', { unzipSync: fflate.unzipSync });
    expect(epub.caderno).toEqual(notebook);
    expect(epub.caderno.diasEstudo).toEqual(['2026-12-01', '2026-12-02', '2026-12-03']);
    expect(epub.caderno.ultimaRevisao).toBe('2026-12-03');
  });
});
