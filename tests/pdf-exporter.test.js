// @vitest-environment node
/**
 * Casos do gerador de PDF que a ida e volta não cobre: textos com vários
 * parágrafos marcados, progresso por item, datas antigas, atribuição parcial
 * e o download do arquivo.
 */
import { describe, expect, test, vi } from 'vitest';
import { jsPDF } from 'jspdf';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { criarPacote } from '../js/pdf/format.js';
import { gerarDocumentoPdf } from '../js/pdf/exporter.js';
import { extrairTextoPdf, interpretarPdf } from '../js/pdf/importer.js';

const salvos = vi.hoisted(() => []);
vi.mock('../js/pdf/libs.js', async () => {
  const { jsPDF: JsPDFReal } = await import('jspdf');
  // O jsPDF define `save` em cada instância; trocá-lo depois da construção evita gravar em disco.
  function JsPDFQueSalva(...args) {
    const doc = new JsPDFReal(...args);
    doc.save = (nome) => salvos.push({ nome, bytes: doc.output('arraybuffer').byteLength });
    return doc;
  }
  return { obterJsPDF: async () => JsPDFQueSalva };
});

const nativeStructuredClone = globalThis.structuredClone;
// Avoid transfer-list incompatibility in PDF.js's loopback worker under Node's test runner.
globalThis.structuredClone = (value) => nativeStructuredClone(value);

const HOJE = new Date(2026, 9, 18);

function gerarBytes(pacote) {
  const doc = gerarDocumentoPdf(pacote, { jsPDF, rasterizar: null, hoje: HOJE });
  return Uint8Array.from(new Uint8Array(doc.output('arraybuffer')));
}

async function textoVisivel(pacote) {
  const pdf = await pdfjsLib.getDocument({ data: gerarBytes(pacote), verbosity: 0 }).promise;
  return { pdf, texto: await extrairTextoPdf(pdf) };
}

describe('PDF: texto com marcações em vários parágrafos', () => {
  test('destaca só as frases marcadas e mantém títulos, linhas em branco e parágrafos longos', async () => {
    const longo = Array.from(
      { length: 200 },
      (_, i) => `Sentence number ${i + 1} keeps the paragraph going.`
    ).join(' ');
    const texto = [
      'Opening line one. Opening line two.',
      '',
      'Second Chapter',
      'A quiet paragraph without marks.',
      longo,
      'Marked here. Not marked here.',
    ].join('\n');
    const pacote = criarPacote({ tipo: 'texto', idioma: 'en-US', texto, revisao: null });
    const ultimoParagrafo = texto.lastIndexOf('Marked here.');
    const { dividirParaLeitura } = await import('../js/text/extract.js');
    const indiceMarcado = dividirParaLeitura(texto, { idioma: 'en-US' }).findIndex(
      (trecho) => trecho.inicio === ultimoParagrafo
    );
    const marcado = criarPacote({ ...pacote, marcacoesTexto: [0, indiceMarcado] });

    const { pdf, texto: visivel } = await textoVisivel(marcado);
    const material = await interpretarPdf(gerarBytes(marcado), 'texto.pdf', pdfjsLib);

    expect(material.texto).toBe(texto);
    expect(material.marcacoesTexto).toEqual([0, indiceMarcado]);
    expect(pdf.numPages).toBeGreaterThan(1);
    expect(visivel).toContain('Second Chapter');
    expect(visivel).toContain('A quiet paragraph without marks.');
    expect(visivel).toContain('Sentence number 200 keeps the paragraph going.');
    expect(visivel).toContain('Not marked here.');
    // O selo de cada frase marcada fica numa linha própria.
    expect(visivel.match(/^REVISAR$/gm)).toHaveLength(2);
  });

  test('marca frases do texto bilíngue alinhado', async () => {
    const pacote = criarPacote({
      tipo: 'texto',
      idioma: 'en-US',
      texto: 'Good morning. See you later.',
      traducaoAlinhada: ['Bom dia.', 'Até mais.'],
      marcacoesTexto: [1],
      revisao: null,
    });

    const { texto } = await textoVisivel(pacote);

    expect(texto).toContain('See you later.');
    expect(texto).toContain('Até mais.');
    expect(texto).toContain('REVISAR');
  });
});

describe('PDF: detalhes e progresso por item', () => {
  test('mostra significado, nota, dificuldade e datas de revisão de cada frase', async () => {
    const pacote = criarPacote({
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

    const { texto } = await textoVisivel(pacote);

    expect(texto).toContain('Significado: Frase difícil');
    expect(texto).toContain('Nota: Lembrar do contexto');
    expect(texto).toContain('REVISAR: este item precisa de mais prática.');
    expect(texto).toMatch(/Última revisão: 1 de out\.? de 2026/);
    expect(texto).toMatch(/Revisar em: 8 de out\.? de 2026/);
    expect(texto).toContain('Nível de dificuldade: Fraca');
    expect(texto).toContain('Nível de dificuldade: Forte');
  });

  test('aceita datas de progresso antigas no formato brasileiro e preserva datas ilegíveis', async () => {
    const pacote = criarPacote({
      tipo: 'palavras',
      idioma: 'en-US',
      itens: ['apple', 'pear'],
      revisao: null,
    });
    // PDFs antigos guardavam datas como texto livre; o desenho não deve quebrar com elas.
    pacote.progresso = [
      { revisadoEm: '05/09/2026', revisarEm: 'em breve', nivel: '' },
      { revisadoEm: new Date(2026, 8, 6), revisarEm: '—', nivel: '' },
    ];

    const { texto } = await textoVisivel(pacote);

    expect(texto).toMatch(/Última revisão: 5 de set\.? de 2026/);
    expect(texto).toContain('Revisar em: em breve');
    expect(texto).toMatch(/Última revisão: 6 de set\.? de 2026/);
    // O travessão vira hífen na conversão para Latin-1.
    expect(texto).toContain('Revisar em: -');
  });
});

describe('PDF: valores ausentes ou desconhecidos', () => {
  test('usa português quando o pacote não informa o idioma da interface', async () => {
    const pacote = criarPacote({
      tipo: 'frases',
      idioma: 'en-US',
      itens: ['Needs practice.'],
      traducao: ['Precisa de prática.'],
      progresso: [{ revisadoEm: '', revisarEm: '', nivel: 'fraca' }],
      revisao: null,
    });
    delete pacote.idiomaInterface;
    delete pacote.idiomaDestino;

    const { texto } = await textoVisivel(pacote);

    expect(texto).toContain('REVISAR: itens destacados precisam de atenção');
    expect(texto).toContain('Tradução (Português (Brasil))');
    expect(texto).toContain('Página 1 de');
  });

  test('mostra códigos de idioma desconhecidos sem traduzi-los', async () => {
    const pacote = criarPacote({
      tipo: 'palavras',
      idioma: 'en-US',
      itens: ['apple'],
      traducao: ['mela'],
      idiomaDestino: 'it-IT',
      revisao: null,
    });
    pacote.idioma = 'xx-XX';
    pacote.idiomaDestino = 'yy-YY';

    const { texto } = await textoVisivel(pacote);

    expect(texto).toContain('PALAVRAS · xx-XX');
    expect(texto).toContain('Tradução (yy-YY)');
  });

  test('atribui a fonte só com os dados informados, sem link quando não há endereço', async () => {
    const pacote = criarPacote({
      tipo: 'texto',
      idioma: 'en-US',
      texto: 'Short text.',
      fonte: { nome: 'Caderno pessoal' },
      revisao: null,
    });

    const { pdf, texto } = await textoVisivel(pacote);
    const anotacoes = await (await pdf.getPage(1)).getAnnotations();

    expect(texto).toContain('Fonte: Caderno pessoal');
    expect(texto).not.toContain('Licença');
    expect(anotacoes.filter((a) => a.url)).toEqual([]);
  });

  test('não cria a seção de favoritos quando nenhum item foi marcado', async () => {
    const pacote = criarPacote({
      tipo: 'palavras',
      idioma: 'en-US',
      itens: ['apple', 'pear'],
      favoritos: [false, false],
      incluirFavoritos: true,
      revisao: null,
    });

    const { texto } = await textoVisivel(pacote);

    expect(texto).not.toContain('Minhas palavras importantes');
  });
});

describe('PDF: download', () => {
  test('salva com o nome padrão ou com o nome escolhido', async () => {
    const { exportarPdf } = await import('../js/pdf/exporter.js');
    const pacote = criarPacote({
      tipo: 'frases',
      titulo: 'Viagem',
      idioma: 'en-US',
      itens: ['Where is the station?'],
      revisao: null,
    });

    const padrao = await exportarPdf(pacote);
    const escolhido = await exportarPdf(pacote, { nomeArquivo: 'kit-de-estudo.pdf' });

    expect(padrao).toMatch(/^frases_viagem_.+\.pdf$/);
    expect(escolhido).toBe('kit-de-estudo.pdf');
    expect(salvos.map((s) => s.nome)).toEqual([padrao, 'kit-de-estudo.pdf']);
    expect(salvos.every((s) => s.bytes > 0)).toBe(true);
  });
});
