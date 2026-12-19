// @vitest-environment node
/**
 * Casos do gerador de PDF que a ida e volta não cobre: textos com vários
 * parágrafos marcados, progresso por item, datas antigas, atribuição parcial
 * e o download do arquivo.
 */
import { describe, expect, test, vi } from 'vitest';
import { jsPDF } from 'jspdf';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { createPackage } from '../js/contracts/package.js';
import { generatePdfDocument } from '../js/pdf/exporter.js';
import { extractPdfText, parsePdf } from '../js/pdf/importer.js';

const saved = vi.hoisted(() => []);
vi.mock('../js/pdf/libs.js', async () => {
  const { jsPDF: RealJsPdf } = await import('jspdf');
  // O jsPDF define `save` em cada instância; trocá-lo depois da construção evita gravar em disco.
  function JsPdfThatSaves(...args) {
    const doc = new RealJsPdf(...args);
    doc.save = (name) => saved.push({ nome: name, bytes: doc.output('arraybuffer').byteLength });
    return doc;
  }
  return { getJsPdf: async () => JsPdfThatSaves };
});

const nativeStructuredClone = globalThis.structuredClone;
// Avoid transfer-list incompatibility in PDF.js's loopback worker under Node's test runner.
globalThis.structuredClone = (value) => nativeStructuredClone(value);

const TODAY = new Date(2026, 9, 18);

function generateBytes(pkg) {
  const doc = generatePdfDocument(pkg, { jsPDF, rasterize: null, hoje: TODAY });
  return Uint8Array.from(new Uint8Array(doc.output('arraybuffer')));
}

async function visibleText(pkg) {
  const pdf = await pdfjsLib.getDocument({ data: generateBytes(pkg), verbosity: 0 }).promise;
  return { pdf, texto: await extractPdfText(pdf) };
}

describe('PDF: texto com marcações em vários parágrafos', () => {
  test('destaca só as frases marcadas e mantém títulos, linhas em branco e parágrafos longos', async () => {
    const long = Array.from(
      { length: 200 },
      (_, i) => `Sentence number ${i + 1} keeps the paragraph going.`
    ).join(' ');
    const text = [
      'Opening line one. Opening line two.',
      '',
      'Second Chapter',
      'A quiet paragraph without marks.',
      long,
      'Marked here. Not marked here.',
    ].join('\n');
    const pkg = createPackage({ tipo: 'texto', idioma: 'en-US', texto: text, revisao: null });
    const lastParagraph = text.lastIndexOf('Marked here.');
    const { splitForReading } = await import('../js/text/extract.js');
    const markedIndex = splitForReading(text, { idioma: 'en-US' }).findIndex(
      (passage) => passage.inicio === lastParagraph
    );
    const marked = createPackage({ ...pkg, marcacoesTexto: [0, markedIndex] });

    const { pdf, texto: visible } = await visibleText(marked);
    const material = await parsePdf(generateBytes(marked), 'texto.pdf', pdfjsLib);

    expect(material.texto).toBe(text);
    expect(material.marcacoesTexto).toEqual([0, markedIndex]);
    expect(pdf.numPages).toBeGreaterThan(1);
    expect(visible).toContain('Second Chapter');
    expect(visible).toContain('A quiet paragraph without marks.');
    expect(visible).toContain('Sentence number 200 keeps the paragraph going.');
    expect(visible).toContain('Not marked here.');
    // O selo de cada frase marcada fica numa linha própria.
    expect(visible.match(/^REVISAR$/gm)).toHaveLength(2);
  });

  test('marca frases do texto bilíngue alinhado', async () => {
    const pkg = createPackage({
      tipo: 'texto',
      idioma: 'en-US',
      texto: 'Good morning. See you later.',
      traducaoAlinhada: ['Bom dia.', 'Até mais.'],
      marcacoesTexto: [1],
      revisao: null,
    });

    const { texto: text } = await visibleText(pkg);

    expect(text).toContain('See you later.');
    expect(text).toContain('Até mais.');
    expect(text).toContain('REVISAR');
  });
});

describe('PDF: detalhes e progresso por item', () => {
  test('mostra significado, nota, dificuldade e datas de revisão de cada frase', async () => {
    const pkg = createPackage({
      tipo: 'frases',
      idioma: 'en-US',
      itens: ['Hard sentence.', 'Easy sentence.', 'Plain sentence.'],
      significados: ['Frase difícil', '', ''],
      notas: ['', 'Lembrar do contexto', ''],
      progresso: [
        { revisadoEm: '2026-10-01', revisarEm: '2026-10-08', nivel: 'fraca' },
        { revisadoEm: '', revisarEm: '', nivel: 'forte' },
        null,
      ],
      revisao: null,
    });

    const { texto: text } = await visibleText(pkg);

    expect(text).toContain('Significado: Frase difícil');
    expect(text).toContain('Nota: Lembrar do contexto');
    expect(text).toContain('REVISAR: este item precisa de mais prática.');
    expect(text).toMatch(/Última revisão: 1 de out\.? de 2026/);
    expect(text).toMatch(/Revisar em: 8 de out\.? de 2026/);
    expect(text).toContain('Nível de dificuldade: Fraca');
    expect(text).toContain('Nível de dificuldade: Forte');
  });

  test('aceita datas de progresso antigas no formato brasileiro e preserva datas ilegíveis', async () => {
    const pkg = createPackage({
      tipo: 'palavras',
      idioma: 'en-US',
      itens: ['apple', 'pear'],
      revisao: null,
    });
    // PDFs antigos guardavam datas como texto livre; o desenho não deve quebrar com elas.
    pkg.progresso = [
      { revisadoEm: '05/09/2026', revisarEm: 'em breve', nivel: '' },
      { revisadoEm: new Date(2026, 8, 6), revisarEm: '—', nivel: '' },
    ];

    const { texto: text } = await visibleText(pkg);

    expect(text).toMatch(/Última revisão: 5 de set\.? de 2026/);
    expect(text).toContain('Revisar em: em breve');
    expect(text).toMatch(/Última revisão: 6 de set\.? de 2026/);
    // O travessão vira hífen na conversão para Latin-1.
    expect(text).toContain('Revisar em: -');
  });
});

describe('PDF: valores ausentes ou desconhecidos', () => {
  test('usa português quando o pacote não informa o idioma da interface', async () => {
    const pkg = createPackage({
      tipo: 'frases',
      idioma: 'en-US',
      itens: ['Needs practice.'],
      traducao: ['Precisa de prática.'],
      progresso: [{ revisadoEm: '', revisarEm: '', nivel: 'fraca' }],
      revisao: null,
    });
    delete pkg.idiomaInterface;
    delete pkg.idiomaDestino;

    const { texto: text } = await visibleText(pkg);

    expect(text).toContain('REVISAR: itens destacados precisam de atenção');
    expect(text).toContain('Tradução (Português (Brasil))');
    expect(text).toContain('Página 1 de');
  });

  test('mostra códigos de idioma desconhecidos sem traduzi-los', async () => {
    const pkg = createPackage({
      tipo: 'palavras',
      idioma: 'en-US',
      itens: ['apple'],
      traducao: ['mela'],
      idiomaDestino: 'it-IT',
      revisao: null,
    });
    pkg.idioma = 'xx-XX';
    pkg.idiomaDestino = 'yy-YY';

    const { texto: text } = await visibleText(pkg);

    expect(text).toContain('PALAVRAS · xx-XX');
    expect(text).toContain('Tradução (yy-YY)');
  });

  test('atribui a fonte só com os dados informados, sem link quando não há endereço', async () => {
    const pkg = createPackage({
      tipo: 'texto',
      idioma: 'en-US',
      texto: 'Short text.',
      fonte: { nome: 'Caderno pessoal' },
      revisao: null,
    });

    const { pdf, texto: text } = await visibleText(pkg);
    const annotations = await (await pdf.getPage(1)).getAnnotations();

    expect(text).toContain('Fonte: Caderno pessoal');
    expect(text).not.toContain('Licença');
    expect(annotations.filter((a) => a.url)).toEqual([]);
  });

  test('não cria a seção de favoritos quando nenhum item foi marcado', async () => {
    const pkg = createPackage({
      tipo: 'palavras',
      idioma: 'en-US',
      itens: ['apple', 'pear'],
      favoritos: [false, false],
      incluirFavoritos: true,
      revisao: null,
    });

    const { texto: text } = await visibleText(pkg);

    expect(text).not.toContain('Minhas palavras importantes');
  });
});

describe('PDF: download', () => {
  test('salva com o nome padrão ou com o nome escolhido', async () => {
    const { exportPdf } = await import('../js/pdf/exporter.js');
    const pkg = createPackage({
      tipo: 'frases',
      titulo: 'Viagem',
      idioma: 'en-US',
      itens: ['Where is the station?'],
      revisao: null,
    });

    const fallback = await exportPdf(pkg);
    const chosen = await exportPdf(pkg, { fileName: 'kit-de-estudo.pdf' });

    expect(fallback).toMatch(/^frases_viagem_.+\.pdf$/);
    expect(chosen).toBe('kit-de-estudo.pdf');
    expect(saved.map((s) => s.nome)).toEqual([fallback, 'kit-de-estudo.pdf']);
    expect(saved.every((s) => s.bytes > 0)).toBe(true);
  });
});
