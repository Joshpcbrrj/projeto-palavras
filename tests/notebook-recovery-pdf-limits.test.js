// @vitest-environment node
/**
 * Refazer o Caderno a partir do PDF (Prompt 11): casos-limite do leitor. Os itens de texto vêm
 * de um PDF real do app, lido pelo pdf.js, e cada teste entrega ao leitor uma cópia alterada
 * (linhas quebradas, cabeçalho sem a faixa, calendário trocado, páginas faltando).
 */
import { jsPDF } from 'jspdf';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { beforeAll, describe, expect, test, vi } from 'vitest';
import { generateNotebookDocument } from '../js/pdf/notebook.js';
import { extractNotebookFromPdf, recoverNotebookFromPdf } from '../js/pdf/notebook-recovery.js';
import { LOSSES, RecoveryError, buildRecoveredNotebook } from '../js/study/notebook-recovery.js';
import { translate } from '../js/services/i18n.js';
import { RECOVERY_TODAY, fullNotebook } from './helpers/notebook-recovery.js';

vi.mock('../js/pdf/libs.js', async (importOriginal) => ({
  ...(await importOriginal()),
  getPdfJs: async () => pdfjsLib,
}));
vi.setConfig({ testTimeout: 30000 });

let bytes;
let base;
let original;

/** Documento no formato do pdf.js, com as páginas dadas. */
const fakePdf = (pages) => ({
  numPages: pages.length,
  getPage: async (number) => ({
    view: pages[number - 1].view,
    getTextContent: async () => ({ items: pages[number - 1].itens }),
    getAnnotations: async () => [],
  }),
});

/** Item de texto do pdf.js: tamanho em pt, posição em unidades do PDF (y de baixo para cima). */
const item = (str, size, x, y) => ({
  str,
  transform: [size, 0, 0, size, x, y],
  height: size,
});

beforeAll(async () => {
  const { doc } = generateNotebookDocument(fullNotebook(), {
    jsPDF,
    rasterize: null,
    hoje: RECOVERY_TODAY,
  });
  bytes = new Uint8Array(doc.output('arraybuffer'));
  const pdf = await pdfjsLib.getDocument({ data: bytes.slice(), verbosity: 0 }).promise;
  base = [];
  for (let number = 1; number <= pdf.numPages; number++) {
    const page = await pdf.getPage(number);
    const { items } = await page.getTextContent();
    base.push({ view: [...page.view], itens: structuredClone(items) });
  }
  original = await extractNotebookFromPdf(fakePdf(base));
});

/** Página que tem um item com este texto. */
const pageWith = (pages, text) => pages.find((p) => p.itens.some((i) => i.str === text));
const itemWith = (page, text) => page.itens.find((i) => i.str === text);
const withoutItems = (page, ...texts) => {
  page.itens = page.itens.filter((i) => !texts.includes(i.str));
};
/** Troca um item por dois, o segundo uma linha abaixo (`passo` em unidades do PDF). */
function wrap(page, text, first, second, stepValue) {
  const current = itemWith(page, text);
  const [size, , , , x, y] = current.transform;
  page.itens.splice(
    page.itens.indexOf(current),
    1,
    item(first, size, x, y),
    item(second, size, x, y - stepValue)
  );
}

/** Extrai o PDF depois de alterar uma cópia das páginas. */
function extractChanged(change) {
  const pages = structuredClone(base);
  change(pages);
  return extractNotebookFromPdf(fakePdf(pages));
}

const lesson = (extracted, number) => extracted.licoes.find((l) => l.number === number);

describe('texto que muda de lugar ou de linha', () => {
  test('sem a matriz de tamanho, vale a altura do item', async () => {
    const extracted = await extractChanged((pages) => {
      for (const i of pages.flatMap((p) => p.itens)) i.transform[3] = 0;
    });
    expect(extracted).toEqual(original);
  });

  test('texto de rodapé que não é o do app fica na página', async () => {
    const extracted = await extractChanged((pages) => {
      pages[0].itens.push(item('nota', 8, 51.02, 40));
    });
    expect(extracted).toEqual(original);
  });

  test('legenda, frase e parágrafo quebrados em duas linhas continuam inteiros', async () => {
    const extracted = await extractChanged((pages) => {
      wrap(
        pageWith(pages, 'CONTEÚDO 1'),
        'REVISAR: itens destacados precisam de atenção na próxima revisão.',
        'REVISAR: itens destacados precisam',
        'de atenção na próxima revisão.',
        10
      );
      wrap(
        pageWith(pages, 'Título: Cumprimentos'),
        'See you tomorrow.',
        'See you',
        'tomorrow.',
        12
      );
      wrap(
        pageWith(pages, 'Título: Uma viagem'),
        'We took the train at noon.',
        'We took the',
        'train at noon.',
        13
      );
    });
    expect(extracted.licoes).toEqual(original.licoes);
  });

  test('texto antes do primeiro número e outro título na lista são ignorados', async () => {
    const extracted = await extractChanged((pages) => {
      const page = pageWith(pages, 'CONTEÚDO 1');
      page.itens.push(item('antes', 11.5, 85.04, 640), item('Outro título', 16, 51.02, 420));
    });
    expect(lesson(extracted, 1).itens).toEqual(lesson(original, 1).itens);
  });

  test('número com detalhe ou com texto desconhecido na mesma linha: itens sem texto se perdem', async () => {
    const extracted = await extractChanged((pages) => {
      pageWith(pages, 'Título: Cumprimentos').itens.push(
        item('3', 8.5, 58.89, 500),
        item('Nota: extra', 9, 82.2, 500),
        item('4', 8.5, 58.89, 470),
        item('XX', 20, 82.2, 470)
      );
    });
    expect(lesson(extracted, 2).itens).toEqual(lesson(original, 2).itens);
    expect(lesson(extracted, 2).lostItems).toBe(2);
  });
});

describe('lições', () => {
  test('cabeçalho sem a faixa de datas: a lição volta sem as datas', async () => {
    const extracted = await extractChanged((pages) => {
      const page = pageWith(pages, 'CONTEÚDO 5');
      page.itens = page.itens.filter((i) => ![7, 10].includes(i.height));
    });
    expect(lesson(extracted, 5)).toMatchObject({ dataCriacao: null, dataRevisao: null, etapa: '' });
    expect(lesson(extracted, 5).itens).toEqual(lesson(original, 5).itens);
  });

  test('etiqueta "CONTEÚDO N": o título sai sem o rótulo, e o tipo vem da linha "Tipo"', async () => {
    expect(lesson(original, 1)).toMatchObject({
      titulo: 'Na estação',
      tipo: 'palavras',
      novo: true,
    });
  });

  test('sem a linha "Tipo", ou com ela sem o rótulo, o conteúdo não é lido', async () => {
    const extracted = await extractChanged((pages) => {
      withoutItems(pageWith(pages, 'CONTEÚDO 1'), 'Tipo: Palavras');
      itemWith(pageWith(pages, 'CONTEÚDO 2'), 'Tipo: Frases').str = 'Frases';
    });
    for (const number of [1, 2]) {
      expect(lesson(extracted, number)).toMatchObject({ modo: null, tipo: null });
    }
    // Sem a linha, a faixa de datas logo abaixo continua lida.
    expect(lesson(extracted, 1).dataCriacao).toBe(lesson(original, 1).dataCriacao);
    const { losses } = buildRecoveredNotebook(extracted, { hoje: RECOVERY_TODAY });
    expect(losses).toEqual(
      expect.arrayContaining([
        translate(LOSSES.unreadLesson, 'pt-BR').replace('{n}', '1'),
        translate(LOSSES.unreadLesson, 'pt-BR').replace('{n}', '2'),
      ])
    );
  });

  test('texto sem trechos e tradução sem parágrafos ficam marcados como perdidos', async () => {
    const extracted = await extractChanged((pages) => {
      withoutItems(
        pageWith(pages, 'Título: Uma viagem'),
        'We took the train at noon.',
        'REVISAR',
        'The station was full.',
        'The trip was long but nice.'
      );
      withoutItems(
        pageWith(pages, 'A viagem foi longa, mas boa.'),
        'Pegamos o trem ao meio-dia. A estação estava cheia.',
        'A viagem foi longa, mas boa.'
      );
    });
    expect(lesson(extracted, 3)).toMatchObject({ lost: 'imagem', lostTranslation: true });
    expect(lesson(original, 3).lost).toBeUndefined();
  });

  test('tradução sem a descrição abaixo do título: os parágrafos continuam todos', async () => {
    const extracted = await extractChanged((pages) => {
      withoutItems(
        pageWith(pages, 'A viagem foi longa, mas boa.'),
        'Os parágrafos e títulos estão na mesma ordem do texto original.'
      );
    });
    expect(lesson(extracted, 3).traducao).toEqual(lesson(original, 3).traducao);
  });

  test('tradução de frases volta item a item', async () => {
    const extracted = await extractChanged((pages) => {
      const index = pages.indexOf(pageWith(pages, 'Título: Cumprimentos'));
      pages.splice(index + 1, 0, {
        view: pages[index].view,
        itens: [
          item('Tradução (Português (Brasil))', 16, 51.02, 777.27),
          item('Os números seguem a mesma ordem da lista original.', 9.5, 51.02, 754.72),
          item('1', 8.5, 58.89, 718),
          item('Bom dia.', 12, 82.2, 717.6),
          item('2', 8.5, 58.89, 690),
          item('Até amanhã.', 12, 82.2, 689.6),
        ],
      });
    });
    expect(lesson(extracted, 2).traducao).toEqual({
      idioma: 'pt-BR',
      itens: ['Bom dia.', 'Até amanhã.'],
    });
  });

  test('página em branco entre as lições não muda nada', async () => {
    const extracted = await extractChanged((pages) => {
      pages.push({ view: pages[0].view, itens: [] });
    });
    expect(extracted).toEqual(original);
  });

  test('sem nenhuma lição, o PDF é recusado', async () => {
    const refusal = extractChanged((pages) => {
      pages.splice(pages.indexOf(pageWith(pages, 'CONTEÚDO 1')));
    });
    await expect(refusal).rejects.toBeInstanceOf(RecoveryError);
    await expect(refusal).rejects.toMatchObject({ motivo: 'semLicoes' });
  });
});

describe('capa, painel e calendário', () => {
  test('sem a data na capa, a data de criação vem do painel, por extenso', async () => {
    const extracted = await extractChanged((pages) => {
      withoutItems(pages[0], 'Criado em: 1 de dez. de 2026');
    });
    expect(extracted.dataCriacao).toBe('2026-12-01');
  });

  test('total de dias ilegível vira zero', async () => {
    const extracted = await extractChanged((pages) => {
      itemWith(pageWith(pages, 'Total de dias de estudo: 4'), 'Total de dias de estudo: 4').str =
        'Total de dias de estudo: ?';
    });
    expect(extracted.totalDias).toBe(0);
    expect(original.totalDias).toBe(4);
  });

  test('calendário sem o período não marca nenhum dia', async () => {
    const extracted = await extractChanged((pages) => {
      withoutItems(
        pageWith(pages, 'CALENDÁRIO DE ESTUDO'),
        'Período: de 13 de set. de 2026 a 5 de dez. de 2026'
      );
    });
    expect(original.calendarDays.length).toBeGreaterThan(0);
    expect(extracted.calendarDays).toEqual([]);
  });

  test('marca longe dos números e número fora da posição não contam', async () => {
    const extracted = await extractChanged((pages) => {
      const page = pageWith(pages, 'CALENDÁRIO DE ESTUDO');
      const marks = page.itens.filter((i) => i.str === 'x');
      marks[0].transform[4] = 520;
      const day3 = page.itens.find(
        (i) => i.str === '3' && i.transform[4] > 290 && i.transform[5] < 450
      );
      day3.str = '9';
    });
    expect(original.calendarDays).toEqual(expect.arrayContaining(['2026-12-01', '2026-12-03']));
    expect(extracted.calendarDays).not.toContain('2026-12-01');
    expect(extracted.calendarDays).not.toContain('2026-12-03');
    expect(extracted.calendarDays).toHaveLength(original.calendarDays.length - 2);
  });
});

test('sem o pdf.js informado, carrega o da biblioteca do app', async () => {
  const { summary } = await recoverNotebookFromPdf(bytes.slice(), { hoje: RECOVERY_TODAY });
  expect(summary).toMatchObject({ licoes: 5, total: 5 });
});
