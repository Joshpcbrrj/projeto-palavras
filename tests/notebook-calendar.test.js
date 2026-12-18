// @vitest-environment node
/**
 * Sumário com datas e calendário de estudo do Caderno (P9c): dados puros, montagem
 * traduzida e o mesmo conteúdo no PDF e no EPUB.
 */
import { jsPDF } from 'jspdf';
import { JSDOM } from 'jsdom';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { describe, expect, test } from 'vitest';
import { UI_LANGUAGES, TYPES } from '../js/config.js';
import { formatShortDate, formatLongDate } from '../js/core/utils.js';
import { buildNotebookEpubFiles } from '../js/epub/notebook.js';
import { generateNotebookDocument } from '../js/pdf/notebook.js';
import { translate } from '../js/services/i18n.js';
import { stylesheetsText } from './helpers/stylesheets.js';
import { createNotebook, appendLesson, validateNotebook } from '../js/study/notebook.js';
import { STUDY_MARK, buildCalendar, buildNotebookContent } from '../js/study/notebook-content.js';
import {
  REVIEW_MARKS,
  FIRST_WEEKDAY,
  CALENDAR_WEEKS,
  studyCalendar,
  reviewMarks,
} from '../js/study/notebook-study.js';

const nativeStructuredClone = globalThis.structuredClone;
// Avoid transfer-list incompatibility in PDF.js's loopback worker under Node's test runner.
globalThis.structuredClone = (value) => nativeStructuredClone(value);

const day = (year, month, d) => new Date(year, month - 1, d, 12, 0);
const TODAY = day(2026, 12, 3);

const words = {
  conteudo: { tipo: TYPES.WORDS, idioma: 'en-US', titulo: 'Viagem', itens: ['ticket'] },
};
const sentences = {
  titulo: 'No hotel',
  conteudo: { tipo: TYPES.SENTENCES, idioma: 'en-US', itens: ['Good morning.'] },
};
const text = {
  titulo: 'Notícia',
  conteudo: { tipo: TYPES.TEXT, idioma: 'en-US', texto: 'The train left early.' },
};

/**
 * Estudo em 1, 2 e 3 de dezembro. Conteúdo 1 revisa em 2/12 (atrasada em 3/12), lição 2 em
 * 3/12 (para hoje) e lição 3, criada em 3/12, em 4/12 (futura).
 */
function baseNotebook({ ultimaRevisao: lastReview = null } = {}) {
  let notebook = createNotebook({ titulo: 'Inglês', idioma: 'en-US' }, words, {
    hoje: day(2026, 12, 1),
  });
  notebook = appendLesson(notebook, sentences, { hoje: day(2026, 12, 2) });
  notebook = appendLesson(notebook, text, { hoje: TODAY });
  return validateNotebook({ ...notebook, ultimaRevisao: lastReview });
}

/** Caderno mínimo para os cálculos puros. */
const min = (studyDays, reviews = [], lastReview = null) => ({
  diasEstudo: studyDays,
  ultimaRevisao: lastReview,
  sessoes: reviews.map((dataRevisao, i) => ({ id: `s${i + 1}`, dataRevisao })),
});

describe('reviewMarks', () => {
  test('atrasada, para hoje e futura, com pendente quando hoje tem estudo sem revisão', () => {
    const marks = reviewMarks(baseNotebook(), { hoje: TODAY });
    expect([...marks.values()]).toEqual([
      [REVIEW_MARKS.atrasada, REVIEW_MARKS.pendente],
      [REVIEW_MARKS.hoje, REVIEW_MARKS.pendente],
      [],
    ]);
  });

  test('sem pendente quando a última revisão no app é de hoje', () => {
    const marks = reviewMarks(baseNotebook({ ultimaRevisao: '2026-12-03' }), { hoje: TODAY });
    expect([...marks.values()]).toEqual([['atrasada'], ['hoje'], []]);
  });

  test('sem pendente quando hoje não tem dia de estudo', () => {
    const c = min(['2026-12-01'], ['2026-12-02', '2026-12-10', '2026-12-20']);
    expect([...reviewMarks(c, { hoje: day(2026, 12, 10) }).values()]).toEqual([
      ['atrasada'],
      ['hoje'],
      [],
    ]);
  });

  test('lições futuras nunca levam pendente', () => {
    const c = min(['2026-12-10'], ['2026-12-11']);
    expect([...reviewMarks(c, { hoje: day(2026, 12, 10) }).values()]).toEqual([[]]);
  });
});

describe('studyCalendar', () => {
  test('12 semanas completas, a última com hoje e os dias seguintes como futuros', () => {
    const c = min(['2026-12-01', '2026-12-03', '2026-12-05']);
    const cal = studyCalendar(c, { hoje: TODAY, idiomaInterface: 'pt-BR' });
    expect(CALENDAR_WEEKS).toBe(12);
    expect(cal.weeks).toHaveLength(12);
    expect(cal.weeks.every((week) => week.length === 7)).toBe(true);
    // 3/12/2026 é quinta-feira; em português a semana vai de domingo a sábado.
    expect(cal.fim).toBe('2026-12-05');
    expect(cal.inicio).toBe('2026-09-13');
    expect(cal.hoje).toBe('2026-12-03');
    const last = cal.weeks.at(-1);
    expect(last.map((d) => d.data)).toEqual([
      '2026-11-29',
      '2026-11-30',
      '2026-12-01',
      '2026-12-02',
      '2026-12-03',
      '2026-12-04',
      '2026-12-05',
    ]);
    expect(last.map((d) => d.estudou)).toEqual([false, false, true, false, true, false, false]);
    expect(last.filter((d) => d.hoje).map((d) => d.data)).toEqual(['2026-12-03']);
    expect(last.map((d) => d.futuro)).toEqual([false, false, false, false, false, true, true]);
    // Um dia futuro no histórico (relógio adiantado) não aparece como estudado.
    expect(last[6].estudou).toBe(false);
    expect(cal.weeks.flat().filter((d) => d.hoje)).toHaveLength(1);
  });

  test('dias seguidos, sem repetir nem pular datas', () => {
    const cal = studyCalendar(min([]), { hoje: TODAY });
    const dates = cal.weeks.flat().map((d) => d.data);
    expect(new Set(dates).size).toBe(84);
    for (let i = 1; i < dates.length; i++) {
      const previous = new Date(`${dates[i - 1]}T12:00`);
      const current = new Date(`${dates[i]}T12:00`);
      expect(Math.round((current - previous) / 86400000), dates[i]).toBe(1);
    }
  });

  test.each(Object.entries(FIRST_WEEKDAY))('primeiro dia da semana em %s', (language, first) => {
    const cal = studyCalendar(min([]), { hoje: TODAY, idiomaInterface: language });
    expect(cal.firstWeekday).toBe(first);
    for (const week of cal.weeks) {
      expect(new Date(`${week[0].data}T12:00`).getDay()).toBe(first);
    }
    expect(cal.fim).toBe(first === 1 ? '2026-12-06' : '2026-12-05');
  });

  test('domingo e segunda conforme o idioma, e todos os idiomas da interface na tabela', () => {
    expect(Object.keys(FIRST_WEEKDAY).sort()).toEqual(Object.keys(UI_LANGUAGES).sort());
    expect(FIRST_WEEKDAY['pt-BR']).toBe(0);
    expect(FIRST_WEEKDAY['fr-FR']).toBe(1);
  });

  test('hoje no primeiro dia da semana: a última semana tem seis dias futuros', () => {
    const sunday = day(2026, 12, 6);
    const last = studyCalendar(min([]), {
      hoje: sunday,
      idiomaInterface: 'pt-BR',
    }).weeks.at(-1);
    expect(last[0]).toMatchObject({ data: '2026-12-06', hoje: true, futuro: false });
    expect(last.filter((d) => d.futuro)).toHaveLength(6);
  });

  test('virada de mês e de ano', () => {
    const c = min(['2026-12-31', '2027-01-01', '2027-01-02']);
    const cal = studyCalendar(c, { hoje: day(2027, 1, 6), idiomaInterface: 'pt-BR' });
    expect(cal.inicio).toBe('2026-10-18');
    expect(cal.fim).toBe('2027-01-09');
    const turnOfYear = cal.weeks.find((week) => week.some((d) => d.data === '2027-01-01'));
    expect(turnOfYear.map((d) => d.data)).toEqual([
      '2026-12-27',
      '2026-12-28',
      '2026-12-29',
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
    ]);
    expect(turnOfYear.filter((d) => d.estudou).map((d) => d.data)).toEqual([
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
    ]);
  });

  test('número de semanas configurável', () => {
    expect(studyCalendar(min([]), { hoje: TODAY, weeks: 4 }).weeks).toHaveLength(4);
  });
});

describe('buildCalendar', () => {
  test('textos, cabeçalho, marca de estudo e rótulos completos em português', () => {
    const c = min(['2026-12-01', '2026-12-03']);
    const cal = buildCalendar(c, { hoje: TODAY, idiomaInterface: 'pt-BR' });
    expect(cal.titulo).toBe('Calendário de estudo');
    expect(cal.period).toBe(
      `Período: de ${formatShortDate('2026-09-13', 'pt-BR')} a ${formatShortDate('2026-12-05', 'pt-BR')}`
    );
    expect(cal.caption).toBe('x = dia de estudo · em destaque = hoje');
    expect(cal.cabecalho).toHaveLength(7);
    expect(cal.cabecalho[0]).toMatch(/^dom/);
    const last = cal.weeks.at(-1).dias;
    expect(last.map((d) => d.number)).toEqual(['29', '30', '1', '2', '3', '4', '5']);
    expect(last.map((d) => d.mark)).toEqual(['', '', STUDY_MARK, '', 'x', '', '']);
    expect(last[2].label).toBe('terça-feira, 1 de dezembro de 2026: estudou');
    expect(last[3].label).toBe('quarta-feira, 2 de dezembro de 2026: não estudou');
    expect(last[4].label).toBe('Hoje, quinta-feira, 3 de dezembro de 2026: estudou');
    expect(last[5].label).toBe('sexta-feira, 4 de dezembro de 2026: dia que ainda não chegou');
  });

  test('mês na primeira linha e onde um mês começa, com o ano na primeira linha e em janeiro', () => {
    const cal = buildCalendar(min([]), { hoje: day(2027, 1, 6), idiomaInterface: 'pt-BR' });
    const months = cal.weeks.map((s) => s.month);
    const withName = months.map((month, i) => [i, month]).filter(([, month]) => month);
    // Começa em 18/10/2026; 1/11 abre a linha 2, 1/12 cai na linha 6 e 1/1/2027 na 10.
    expect(withName.map(([i]) => i)).toEqual([0, 2, 6, 10]);
    expect(withName[0][1]).toMatch(/out.*2026/);
    expect(withName[1][1]).toMatch(/^nov/);
    expect(withName[1][1]).not.toMatch(/\d/);
    expect(withName[2][1]).toMatch(/^dez/);
    expect(withName[3][1]).toMatch(/jan.*2027/);
  });

  test.each(Object.keys(UI_LANGUAGES))('textos traduzidos em %s', (language) => {
    const cal = buildCalendar(min(['2026-12-01']), { hoje: TODAY, idiomaInterface: language });
    const { inicio: start, fim: end } = studyCalendar(min([]), {
      hoje: TODAY,
      idiomaInterface: language,
    });
    expect(cal.caption.startsWith('x = ')).toBe(true);
    expect(cal.period).toContain(formatShortDate(start, language));
    expect(cal.period).toContain(formatShortDate(end, language));
    expect(cal.period).not.toMatch(/\{(inicio|fim)\}/);
    const labels = cal.weeks.flatMap((s) => s.dias.map((d) => d.label)).join('\n');
    expect(labels).toContain(formatLongDate('2026-12-01', language));
    if (language !== 'pt-BR') {
      for (const pt of ['Calendário', 'Período: de ', 'dia de estudo', 'estudou', 'Hoje,']) {
        expect(
          `${cal.titulo} ${cal.period} ${cal.caption} ${labels}`,
          `${language}: ${pt}`
        ).not.toContain(pt);
      }
    }
  });
});

describe('sumário com datas', () => {
  const LESSON_1 = {
    'pt-BR': 'Conteúdo 1',
    'en-US': 'Entry 1',
    'es-ES': 'Contenido 1',
    'fr-FR': 'Contenu 1',
    'ja-JP': 'コンテンツ 1',
    'zh-CN': '内容 1',
    'ru-RU': 'Запись 1',
    'it-IT': 'Contenuto 1',
  };

  test.each(Object.keys(UI_LANGUAGES))('rótulo, data por extenso e marcas em %s', (language) => {
    const { sessoes: lessons } = buildNotebookContent(baseNotebook(), {
      hoje: TODAY,
      idiomaInterface: language,
    });
    expect(lessons[0].label).toBe(LESSON_1[language]);
    expect(lessons[2].label).toBe(translate('Conteúdo 3', language));
    expect(lessons[0].revisarEm).toContain(formatLongDate('2026-12-02', language));
    expect(lessons[0].revisarEm).not.toContain('{data}');
    expect(lessons[0].marks.map((m) => m.texto)).toEqual([
      translate('Atrasada', language),
      translate('Pendente', language),
    ]);
    expect(lessons[1].marks.map((m) => m.texto)).toEqual([
      translate('Para hoje', language),
      translate('Pendente', language),
    ]);
    expect(lessons[2].marks).toEqual([]);
    if (language !== 'pt-BR') {
      expect(lessons[0].revisarEm).not.toContain('Revisar');
      expect(translate('Pendente', language)).not.toBe('Pendente');
      expect(translate('Hoje', language)).not.toBe('Hoje');
    }
  });

  test('a data de revisão leva o dia da semana', () => {
    const { sessoes: lessons } = buildNotebookContent(baseNotebook(), { hoje: TODAY });
    expect(lessons.map((s) => s.revisarEm)).toEqual([
      'Revisar em quarta-feira, 2 de dezembro de 2026',
      'Revisar em quinta-feira, 3 de dezembro de 2026',
      'Revisar em sexta-feira, 4 de dezembro de 2026',
    ]);
  });
});

async function openPdf(notebook, options = {}) {
  const { doc } = generateNotebookDocument(notebook, {
    jsPDF,
    rasterize: null,
    hoje: TODAY,
    ...options,
  });
  const bytes = Uint8Array.from(new Uint8Array(doc.output('arraybuffer')));
  return pdfjsLib.getDocument({ data: bytes, verbosity: 0, isEvalSupported: false }).promise;
}

const pageItems = async (pdf, number) =>
  (await (await pdf.getPage(number)).getTextContent()).items
    .map((item) => item.str.trim())
    .filter(Boolean);

/** Sequência de textos da grade: cabeçalho e, em cada semana, o mês, os números e os "x". */
const gridTokens = (cal) => [
  ...cal.cabecalho,
  ...cal.weeks.flatMap((s) => [
    ...(s.month ? [s.month] : []),
    ...s.dias.flatMap((d) => (d.mark ? [d.number, d.mark] : [d.number])),
  ]),
];

function epubDocument(notebook, file, options = {}) {
  const { arquivos: files } = buildNotebookEpubFiles(notebook, { hoje: TODAY, ...options });
  return new JSDOM(files[`OEBPS/${file}`], { contentType: 'application/xhtml+xml' }).window
    .document;
}

describe('calendário e sumário no PDF e no EPUB', () => {
  const notebook = baseNotebook();
  const calendar = buildCalendar(notebook, { hoje: TODAY, idiomaInterface: 'pt-BR' });

  test('PDF: calendário em página própria, antes do sumário, com o "x" nos dias de estudo', async () => {
    const pdf = await openPdf(notebook);
    const items = await pageItems(pdf, 3);
    expect(items[0]).toBe('CALENDÁRIO DE ESTUDO');
    expect(items[1]).toBe(calendar.period);
    const gridEnd = items.indexOf(calendar.caption);
    expect(gridEnd).toBeGreaterThan(2);
    expect(items.slice(2, gridEnd)).toEqual(gridTokens(calendar));
    expect(items.filter((t) => t === 'x')).toHaveLength(3);
    expect((await pageItems(pdf, 4))[0]).toBe('Sumário');
  });

  test('EPUB: o mesmo calendário em tabela, com cabeçalhos, rótulos e hoje em destaque', () => {
    const doc = epubDocument(notebook, 'painel.xhtml');
    const table = doc.querySelector('table.calendario');
    expect(table).not.toBeNull();
    // O mês é um texto só ("set. de 2026"); o dia separa o número do "x".
    const tokens = [...table.querySelectorAll('th, td')]
      .flatMap((cell) =>
        cell.classList.contains('dia') ? cell.textContent.split(/\s+/) : [cell.textContent.trim()]
      )
      .filter(Boolean);
    expect(tokens).toEqual(gridTokens(calendar));
    expect(table.querySelectorAll('th[scope="col"]')).toHaveLength(7);
    const days = table.querySelectorAll('td.dia');
    expect(days).toHaveLength(84);
    expect([...days].every((td) => td.getAttribute('title'))).toBe(true);
    const today = table.querySelector('td.hoje');
    expect(today.getAttribute('title')).toBe('Hoje, quinta-feira, 3 de dezembro de 2026: estudou');
    expect(today.querySelector('strong').textContent).toBe('3');
    expect(table.querySelectorAll('td.estudou')).toHaveLength(3);
    expect(table.querySelectorAll('td.futuro')).toHaveLength(2);
    const texts = [...doc.querySelectorAll('.painel-nota')].map((p) => p.textContent);
    expect(texts).toEqual(expect.arrayContaining([calendar.period, calendar.caption]));
    // O calendário é a última seção, logo antes do sumário (nav).
    const titles = [...doc.querySelectorAll('h2')].map((h) => h.textContent);
    expect(titles.at(-1)).toBe('CALENDÁRIO DE ESTUDO');
  });

  test('PDF e EPUB em russo mostram o mesmo período', async () => {
    const options = { idiomaInterface: 'ru-RU' };
    const cal = buildCalendar(notebook, { hoje: TODAY, ...options });
    const doc = epubDocument(notebook, 'painel.xhtml', options);
    const notes = [...doc.querySelectorAll('.painel-nota')].map((p) => p.textContent);
    expect(notes).toContain(cal.period);
    expect(doc.querySelectorAll('td.dia')).toHaveLength(84);
    const pdf = await openPdf(notebook, options);
    // Sem rasterizador, o cirílico vira "?", mas as datas, os números e os "x" continuam.
    const items = await pageItems(pdf, 3);
    expect(items.filter((t) => t === 'x')).toHaveLength(3);
    expect(items.join(' ')).toContain('2026');
  });

  test('PDF: sumário com "Conteúdo {n} · Modo · nome", a data e as marcas, e os links', async () => {
    const pdf = await openPdf(notebook);
    const page = (await pageItems(pdf, 4)).join(' ');
    const expected = [
      'Conteúdo 1 · Palavras · Viagem',
      'Revisar em quarta-feira, 2 de dezembro de 2026',
      'ATRASADA',
      'PENDENTE',
      'Conteúdo 2 · Frases · No hotel',
      'Revisar em quinta-feira, 3 de dezembro de 2026',
      'PARA HOJE',
      'PENDENTE',
      'Conteúdo 3 · Texto · Notícia',
      'Revisar em sexta-feira, 4 de dezembro de 2026',
    ];
    let position = -1;
    for (const passage of expected) {
      const match = page.indexOf(passage, position + 1);
      expect(match, passage).toBeGreaterThan(position);
      position = match;
    }
    expect(page.split('PENDENTE')).toHaveLength(3);
    const links = (await (await pdf.getPage(4)).getAnnotations()).filter(
      (a) => a.subtype === 'Link' && a.dest
    );
    const targets = [];
    for (const link of links) {
      const target =
        typeof link.dest === 'string' ? await pdf.getDestination(link.dest) : link.dest;
      targets.push((await pdf.getPageIndex(target[0])) + 1);
    }
    expect(targets).toEqual([5, 6, 7]);
  });

  test('PDF em japonês: marcas e calendário pelo rasterizador, etiqueta na largura do texto', () => {
    const PIXEL =
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
    const texts = [];
    const rasterize = (text, { widthMm }) => {
      texts.push(text);
      return { imagem: PIXEL, widthMm, textWidthMm: 8, heightMm: 3 };
    };
    const tags = [];
    function JsPdfWithLog(...args) {
      const doc = new jsPDF(...args);
      const original = doc.roundedRect.bind(doc);
      doc.roundedRect = (x, y, width, height, ...rest) => {
        if (height === 4.6) tags.push(width);
        return original(x, y, width, height, ...rest);
      };
      return doc;
    }
    generateNotebookDocument(notebook, {
      jsPDF: JsPdfWithLog,
      rasterize,
      hoje: TODAY,
      idiomaInterface: 'ja-JP',
    });
    expect(texts).toEqual(
      expect.arrayContaining(['遅れ', '未復習', '学習カレンダー'.toUpperCase()])
    );
    // Quatro etiquetas (atrasada + pendente, para hoje + pendente), cada uma com 8 + 3 mm.
    expect(tags).toEqual([11, 11, 11, 11]);
  });

  test('PDF: sem marcas de pendente quando a revisão de hoje foi concluída', async () => {
    const reviewed = baseNotebook({ ultimaRevisao: '2026-12-03' });
    const page = (await pageItems(await openPdf(reviewed), 4)).join(' ');
    expect(page).toContain('ATRASADA');
    expect(page).toContain('PARA HOJE');
    expect(page).not.toContain('PENDENTE');
  });

  test('EPUB: sumário com as mesmas linhas e marcas dentro do link', () => {
    const doc = epubDocument(notebook, 'nav.xhtml');
    const links = [...doc.querySelectorAll('nav#toc a')].slice(2);
    expect(links.map((a) => a.getAttribute('href'))).toEqual([
      'sessao-1.xhtml',
      'sessao-2.xhtml',
      'sessao-3.xhtml',
    ]);
    expect(links.map((a) => a.querySelector('.titulo-sessao').textContent)).toEqual([
      'Conteúdo 1 · Palavras · Viagem',
      'Conteúdo 2 · Frases · No hotel',
      'Conteúdo 3 · Texto · Notícia',
    ]);
    expect(links[0].querySelector('.detalhe').textContent).toBe(
      'Revisar em quarta-feira, 2 de dezembro de 2026'
    );
    const marks = (a) => [...a.querySelectorAll('.marca')].map((m) => [m.className, m.textContent]);
    expect(marks(links[0])).toEqual([
      ['marca marca-atrasada', 'Atrasada'],
      ['marca marca-pendente', 'Pendente'],
    ]);
    expect(marks(links[1])).toEqual([
      ['marca marca-hoje', 'Para hoje'],
      ['marca marca-pendente', 'Pendente'],
    ]);
    expect(marks(links[2])).toEqual([]);
    // Cada item do sumário só tem o link (estrutura exigida pelo EPUB).
    for (const li of doc.querySelectorAll('nav#toc li')) {
      expect([...li.children].map((child) => child.localName)).toEqual(['a']);
    }
  });

  test.each(Object.keys(UI_LANGUAGES))('EPUB: sumário com "Conteúdo {n}" em %s', (language) => {
    const doc = epubDocument(notebook, 'nav.xhtml', { idiomaInterface: language });
    const first = doc.querySelectorAll('nav#toc a')[2];
    expect(first.querySelector('.titulo-sessao').textContent).toMatch(
      new RegExp(`^${translate('Conteúdo 1', language)} · `)
    );
    expect(first.querySelector('.detalhe').textContent).toContain(
      formatLongDate('2026-12-02', language)
    );
  });

  test('todos os documentos XHTML do EPUB continuam bem formados', () => {
    const { arquivos: files } = buildNotebookEpubFiles(notebook, { hoje: TODAY });
    for (const [name, content] of Object.entries(files)) {
      if (!name.endsWith('.xhtml')) continue;
      const doc = new JSDOM(content, { contentType: 'application/xhtml+xml' }).window.document;
      expect(doc.querySelector('parsererror'), name).toBeNull();
    }
  });
});

describe('calendário no app: estilos do tema', () => {
  // Os estilos na ordem dos links do index.html (CSS por área, Prompt 1): os dois limites
  // podem ficar em arquivos diferentes.
  const css = stylesheetsText();
  const start = css.indexOf('.study-calendar {');
  const end = css.indexOf('.material__actions');
  const rules = css.slice(start, end);

  test('as regras do calendário existem, na ordem esperada', () => {
    expect(start).toBeGreaterThan(-1);
    expect(end).toBeGreaterThan(start);
  });

  test('usa só os tokens de css/settings/tokens.css, para o tema escuro funcionar', () => {
    expect(rules).toContain('var(--primaria)');
    expect(rules).toContain('var(--superficie)');
    expect(rules).toContain('var(--texto');
    expect(rules).not.toMatch(/#[0-9a-f]{3,8}\b|rgb\(/i);
  });
});
