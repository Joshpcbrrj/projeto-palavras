// @vitest-environment node
/**
 * Refazer o JSON a partir do PDF (Prompt 11): casos-limite do leitor. Os itens de texto vêm
 * de um PDF real do app, lido pelo pdf.js, e cada teste entrega ao leitor uma cópia alterada
 * (linhas quebradas, cabeçalho sem a faixa, calendário trocado, páginas faltando).
 */
import { jsPDF } from 'jspdf';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { beforeAll, describe, expect, test, vi } from 'vitest';
import { generateNotebookDocument } from '../js/pdf/notebook.js';
import { extractNotebookFromPdf, recoverNotebookFromPdf } from '../js/pdf/notebook-recovery.js';
import { RecoveryError } from '../js/study/notebook-recovery.js';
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
const pdfFalso = (paginas) => ({
  numPages: paginas.length,
  getPage: async (numero) => ({
    view: paginas[numero - 1].view,
    getTextContent: async () => ({ items: paginas[numero - 1].itens }),
  }),
});

/** Item de texto do pdf.js: tamanho em pt, posição em unidades do PDF (y de baixo para cima). */
const item = (str, tamanho, x, y) => ({
  str,
  transform: [tamanho, 0, 0, tamanho, x, y],
  height: tamanho,
});

beforeAll(async () => {
  const { doc } = generateNotebookDocument(fullNotebook(), {
    jsPDF,
    rasterizar: null,
    hoje: RECOVERY_TODAY,
  });
  bytes = new Uint8Array(doc.output('arraybuffer'));
  const pdf = await pdfjsLib.getDocument({ data: bytes.slice(), verbosity: 0 }).promise;
  base = [];
  for (let numero = 1; numero <= pdf.numPages; numero++) {
    const pagina = await pdf.getPage(numero);
    const { items } = await pagina.getTextContent();
    base.push({ view: [...pagina.view], itens: structuredClone(items) });
  }
  original = await extractNotebookFromPdf(pdfFalso(base));
});

/** Página que tem um item com este texto. */
const paginaCom = (paginas, texto) => paginas.find((p) => p.itens.some((i) => i.str === texto));
const itemCom = (pagina, texto) => pagina.itens.find((i) => i.str === texto);
const semItens = (pagina, ...textos) => {
  pagina.itens = pagina.itens.filter((i) => !textos.includes(i.str));
};
/** Troca um item por dois, o segundo uma linha abaixo (`passo` em unidades do PDF). */
function quebrar(pagina, texto, primeira, segunda, passo) {
  const atual = itemCom(pagina, texto);
  const [tamanho, , , , x, y] = atual.transform;
  pagina.itens.splice(
    pagina.itens.indexOf(atual),
    1,
    item(primeira, tamanho, x, y),
    item(segunda, tamanho, x, y - passo)
  );
}

/** Extrai o PDF depois de alterar uma cópia das páginas. */
function extrairAlterado(alterar) {
  const paginas = structuredClone(base);
  alterar(paginas);
  return extractNotebookFromPdf(pdfFalso(paginas));
}

const licao = (extraido, numero) => extraido.licoes.find((l) => l.numero === numero);

describe('texto que muda de lugar ou de linha', () => {
  test('sem a matriz de tamanho, vale a altura do item', async () => {
    const extraido = await extrairAlterado((paginas) => {
      for (const i of paginas.flatMap((p) => p.itens)) i.transform[3] = 0;
    });
    expect(extraido).toEqual(original);
  });

  test('texto de rodapé que não é o do app fica na página', async () => {
    const extraido = await extrairAlterado((paginas) => {
      paginas[0].itens.push(item('nota', 8, 51.02, 40));
    });
    expect(extraido).toEqual(original);
  });

  test('legenda, frase e parágrafo quebrados em duas linhas continuam inteiros', async () => {
    const extraido = await extrairAlterado((paginas) => {
      quebrar(
        paginaCom(paginas, 'LIÇÃO 1 · PALAVRAS'),
        'REVISAR: itens destacados precisam de atenção na próxima revisão.',
        'REVISAR: itens destacados precisam',
        'de atenção na próxima revisão.',
        10
      );
      quebrar(paginaCom(paginas, 'Cumprimentos'), 'See you tomorrow.', 'See you', 'tomorrow.', 12);
      quebrar(
        paginaCom(paginas, 'Uma viagem'),
        'We took the train at noon.',
        'We took the',
        'train at noon.',
        13
      );
    });
    expect(extraido.licoes).toEqual(original.licoes);
  });

  test('texto antes do primeiro número e outro título na lista são ignorados', async () => {
    const extraido = await extrairAlterado((paginas) => {
      const pagina = paginaCom(paginas, 'LIÇÃO 1 · PALAVRAS');
      pagina.itens.push(item('antes', 11.5, 85.04, 640), item('Outro título', 16, 51.02, 420));
    });
    expect(licao(extraido, 1).itens).toEqual(licao(original, 1).itens);
  });

  test('número com detalhe ou com texto desconhecido na mesma linha: itens sem texto se perdem', async () => {
    const extraido = await extrairAlterado((paginas) => {
      paginaCom(paginas, 'Cumprimentos').itens.push(
        item('3', 8.5, 58.89, 500),
        item('Nota: extra', 9, 82.2, 500),
        item('4', 8.5, 58.89, 470),
        item('XX', 20, 82.2, 470)
      );
    });
    expect(licao(extraido, 2).itens).toEqual(licao(original, 2).itens);
    expect(licao(extraido, 2).itensPerdidos).toBe(2);
  });
});

describe('lições', () => {
  test('cabeçalho sem a faixa de datas: a lição volta sem as datas', async () => {
    const extraido = await extrairAlterado((paginas) => {
      const pagina = paginaCom(paginas, 'LIÇÃO 5 · PALAVRAS');
      pagina.itens = pagina.itens.filter((i) => ![7, 10].includes(i.height));
    });
    expect(licao(extraido, 5)).toMatchObject({ dataCriacao: null, dataRevisao: null, etapa: '' });
    expect(licao(extraido, 5).itens).toEqual(licao(original, 5).itens);
  });

  test('texto sem trechos e tradução sem parágrafos ficam marcados como perdidos', async () => {
    const extraido = await extrairAlterado((paginas) => {
      semItens(
        paginaCom(paginas, 'Uma viagem'),
        'We took the train at noon.',
        'REVISAR',
        'The station was full.',
        'The trip was long but nice.'
      );
      semItens(
        paginaCom(paginas, 'A viagem foi longa, mas boa.'),
        'Pegamos o trem ao meio-dia. A estação estava cheia.',
        'A viagem foi longa, mas boa.'
      );
    });
    expect(licao(extraido, 3)).toMatchObject({ perdida: 'imagem', traducaoPerdida: true });
    expect(licao(original, 3).perdida).toBeUndefined();
  });

  test('tradução de frases volta item a item', async () => {
    const extraido = await extrairAlterado((paginas) => {
      const indice = paginas.indexOf(paginaCom(paginas, 'Cumprimentos'));
      paginas.splice(indice + 1, 0, {
        view: paginas[indice].view,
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
    expect(licao(extraido, 2).traducao).toEqual({
      idioma: 'pt-BR',
      itens: ['Bom dia.', 'Até amanhã.'],
    });
  });

  test('página em branco entre as lições não muda nada', async () => {
    const extraido = await extrairAlterado((paginas) => {
      paginas.push({ view: paginas[0].view, itens: [] });
    });
    expect(extraido).toEqual(original);
  });

  test('sem nenhuma lição, o PDF é recusado', async () => {
    const recusa = extrairAlterado((paginas) => {
      paginas.splice(paginas.indexOf(paginaCom(paginas, 'LIÇÃO 1 · PALAVRAS')));
    });
    await expect(recusa).rejects.toBeInstanceOf(RecoveryError);
    await expect(recusa).rejects.toMatchObject({ motivo: 'semLicoes' });
  });
});

describe('capa, painel e calendário', () => {
  test('sem a data na capa, a data de criação vem do painel, por extenso', async () => {
    const extraido = await extrairAlterado((paginas) => {
      semItens(paginas[0], 'Criado em: 1 de dez. de 2026');
    });
    expect(extraido.dataCriacao).toBe('2026-12-01');
  });

  test('total de dias ilegível vira zero', async () => {
    const extraido = await extrairAlterado((paginas) => {
      itemCom(paginaCom(paginas, 'Total de dias de estudo: 4'), 'Total de dias de estudo: 4').str =
        'Total de dias de estudo: ?';
    });
    expect(extraido.totalDias).toBe(0);
    expect(original.totalDias).toBe(4);
  });

  test('calendário sem o período não marca nenhum dia', async () => {
    const extraido = await extrairAlterado((paginas) => {
      semItens(
        paginaCom(paginas, 'CALENDÁRIO DE ESTUDO'),
        'Período: de 13 de set. de 2026 a 5 de dez. de 2026'
      );
    });
    expect(original.diasCalendario.length).toBeGreaterThan(0);
    expect(extraido.diasCalendario).toEqual([]);
  });

  test('marca longe dos números e número fora da posição não contam', async () => {
    const extraido = await extrairAlterado((paginas) => {
      const pagina = paginaCom(paginas, 'CALENDÁRIO DE ESTUDO');
      const marcas = pagina.itens.filter((i) => i.str === 'x');
      marcas[0].transform[4] = 520;
      const dia3 = pagina.itens.find(
        (i) => i.str === '3' && i.transform[4] > 290 && i.transform[5] < 450
      );
      dia3.str = '9';
    });
    expect(original.diasCalendario).toEqual(expect.arrayContaining(['2026-12-01', '2026-12-03']));
    expect(extraido.diasCalendario).not.toContain('2026-12-01');
    expect(extraido.diasCalendario).not.toContain('2026-12-03');
    expect(extraido.diasCalendario).toHaveLength(original.diasCalendario.length - 2);
  });
});

test('sem o pdf.js informado, carrega o da biblioteca do app', async () => {
  const { resumo } = await recoverNotebookFromPdf(bytes.slice(), { hoje: RECOVERY_TODAY });
  expect(resumo).toMatchObject({ licoes: 5, total: 5 });
});
