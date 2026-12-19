// @vitest-environment node
/**
 * Teste de ida e volta: gera PDFs reais com jsPDF e os lê de volta com pdf.js,
 * exatamente como o app faz no navegador.
 */
import { describe, expect, test } from 'vitest';
import { jsPDF } from 'jspdf';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { createPackage, createReview } from '../js/contracts/package.js';
import { fitsLatin1, generatePdfDocument, toLatin1 } from '../js/pdf/exporter.js';
import { ORIGINS, extractPdfText, parsePdf } from '../js/pdf/importer.js';

const nativeStructuredClone = globalThis.structuredClone;
// Avoid transfer-list incompatibility in PDF.js's loopback worker under Node's test runner.
globalThis.structuredClone = (value) => nativeStructuredClone(value);

function generateBytes(pkg) {
  const doc = generatePdfDocument(pkg, { jsPDF, rasterize: null, hoje: new Date(2026, 9, 18) });
  return Uint8Array.from(new Uint8Array(doc.output('arraybuffer')));
}

describe('PDF: geração e revisão (ida e volta)', () => {
  test('adapta títulos longos, revisão opcional, contextos parciais e atribuição', async () => {
    const pkg = createPackage({
      tipo: 'palavras',
      titulo: 'Título longo '.repeat(5),
      idioma: 'en-US',
      itens: ['apple', 'pear'],
      contextos: ['An apple fell.', ''],
      traducao: ['maçã', 'pera'],
      revisao: null,
      fonte: {
        nome: 'Artigo',
        titulo: 'Conteúdo original',
        url: 'https://example.com/article',
        licenca: 'CC BY-SA',
      },
    });
    const doc = generatePdfDocument(pkg, {
      jsPDF,
      rasterize: null,
      hoje: new Date(2026, 9, 18),
    });
    const pdf = await pdfjsLib.getDocument({ data: doc.output('arraybuffer'), verbosity: 0 })
      .promise;
    const text = await extractPdfText(pdf);

    expect(text).toContain('Contexto: An apple fell.');
    expect(text).toContain('Fonte: Artigo');
    expect(text).toContain('Tradução (Português (Brasil))');
    expect(pkg.revisao).toBeNull();
  });

  test('usa rasterização para caracteres fora de Latin-1', () => {
    const pkg = createPackage({
      tipo: 'palavras',
      titulo: '日本語',
      idioma: 'en-US',
      itens: ['日本語'],
      revisao: null,
    });
    const rasterize = (text) => {
      expect(text).toContain('日本語');
      return {
        imagem:
          'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
        widthMm: 10,
        heightMm: 5,
      };
    };

    const doc = generatePdfDocument(pkg, { jsPDF, rasterize });
    expect(doc.output('arraybuffer').byteLength).toBeGreaterThan(0);
    expect(fitsLatin1('coração')).toBe(true);
    expect(toLatin1(null)).toBe('');
  });

  test('palavras com acentos voltam idênticas e na mesma ordem', async () => {
    const items = ['coração', 'ação', 'über', 'niño', 'garçon', 'straße', "don't", 'casa'];
    const pkg = createPackage({
      tipo: 'palavras',
      titulo: 'Lição 1 — Básico',
      idioma: 'pt-BR',
      itens: items,
    });
    const material = await parsePdf(generateBytes(pkg), 'licao.pdf', pdfjsLib);

    expect(material.origin).toBe(ORIGINS.PACKAGE);
    expect(material.tipo).toBe('palavras');
    expect(material.itens).toEqual(items);
    expect(material.titulo).toBe('Lição 1 — Básico');
    expect(material.id).toBe(pkg.id);
  });

  test('contextos de palavras permanecem alinhados e legíveis no PDF reaberto', async () => {
    const pkg = createPackage({
      tipo: 'palavras',
      idioma: 'en-US',
      itens: ['apple', '', 'bridge'],
      contextos: ['An apple fell from the tree.', 'ignorado', 'The bridge is old.'],
      significados: ['maçã', 'ignorado', 'ponte'],
      notas: ['fruit', '', 'structure'],
      progresso: [
        { revisadoEm: '2026-11-30', revisarEm: '2026-12-01', nivel: 'fraca' },
        null,
        { revisadoEm: '2026-11-30', revisarEm: '2026-12-07', nivel: 'forte' },
      ],
    });
    expect(pkg.contextos).toEqual(['An apple fell from the tree.', 'The bridge is old.']);

    const bytes = generateBytes(pkg);
    const material = await parsePdf(bytes, 'palavras.pdf', pdfjsLib);
    expect(material.contextos).toEqual(pkg.contextos);
    expect(material.significados).toEqual(['maçã', 'ponte']);
    expect(material.notas).toEqual(['fruit', 'structure']);
    expect(material.progresso).toEqual(pkg.progresso);

    const pdf = await pdfjsLib.getDocument({ data: bytes, verbosity: 0 }).promise;
    const text = await extractPdfText(pdf);
    expect(text).toContain('Contexto: An apple fell from the tree.');
    expect(text).toContain('Contexto: The bridge is old.');
    expect(text).toContain('Significado: maçã');
    expect(text).toContain('Nota: structure');
    expect(text).toContain('Nível de dificuldade: Fraca');
  });

  test('frases e data de revisão são preservadas', async () => {
    const review = createReview({ etapa: 2, revisarEm: '2026-10-25', historico: ['2026-10-18'] });
    const items = ['Where is the train station?', 'I would like a cup of coffee, please.'];
    const studyPreferences = {
      modo: 'shadowing',
      repeticoes: 3,
      repetitionPauseMs: 1000,
      pauseBetweenItemsSeconds: 2,
      velocidade: 1.15,
      audioAutomatico: false,
    };
    const pkg = createPackage({
      tipo: 'frases',
      idioma: 'en-US',
      itens: items,
      revisao: review,
      preferenciasEstudo: studyPreferences,
    });
    const material = await parsePdf(generateBytes(pkg), 'frases.pdf', pdfjsLib);

    expect(material.itens).toEqual(items);
    expect(material.idioma).toBe('en-US');
    expect(material.revisao).toMatchObject({ etapa: 2, revisarEm: '2026-10-25' });
    expect(material.preferenciasEstudo).toEqual(studyPreferences);
  });

  test('texto longo (várias páginas) e escrita não latina voltam intactos', async () => {
    const paragraph =
      'Aprender um idioma exige constância. Ouça, repita e revise em intervalos crescentes. ';
    const text = `${paragraph.repeat(120)}\n\nПривет! これは日本語の文です。`;
    const pkg = createPackage({
      tipo: 'texto',
      titulo: 'Texto longo',
      idioma: 'ru-RU',
      texto: text,
    });
    const bytes = generateBytes(pkg);
    const material = await parsePdf(bytes, 'texto.pdf', pdfjsLib);

    expect(material.texto).toBe(text);
    expect(material.idioma).toBe('ru-RU');

    const pdf = await pdfjsLib.getDocument({ data: bytes, verbosity: 0 }).promise;
    expect(pdf.numPages).toBeGreaterThan(1);
  });

  test('texto bilíngue alinhado mantém os pares e os mostra lado a lado no PDF', async () => {
    const pkg = createPackage({
      tipo: 'texto',
      idioma: 'en-US',
      idiomaDestino: 'es-ES',
      idiomaInterface: 'en-US',
      texto: 'The first sentence. The second sentence.',
      traducaoAlinhada: ['La primera frase.', 'La segunda frase.'],
    });
    const bytes = generateBytes(pkg);
    const material = await parsePdf(bytes, 'bilingue.pdf', pdfjsLib);
    const pdf = await pdfjsLib.getDocument({ data: bytes, verbosity: 0 }).promise;
    const visibleText = await extractPdfText(pdf);

    expect(material.traducaoAlinhada).toEqual(pkg.traducaoAlinhada);
    expect(material.idiomaDestino).toBe('es-ES');
    expect(material.idiomaInterface).toBe('en-US');
    expect(visibleText).toContain('The first sentence.');
    expect(visibleText).toContain('La primera frase.');
    expect(visibleText).toContain('Translation');
    expect(visibleText).toContain('The second sentence.');
    expect(visibleText).toContain('La segunda frase.');
  });

  test('o texto visível do PDF também é legível (acentos corretos)', async () => {
    const items = ['coração', 'atenção', 'pão'];
    const pkg = createPackage({ tipo: 'palavras', itens: items });
    const pdf = await pdfjsLib.getDocument({ data: generateBytes(pkg), verbosity: 0 }).promise;
    const text = await extractPdfText(pdf);

    for (const item of items) expect(text).toContain(item);
    expect(text).toContain('Página 1 de 1');
  });

  test('texto longo com títulos de seção volta intacto (títulos aparecem no PDF)', async () => {
    const paragraph = 'People have traded goods for thousands of years. '.repeat(12).trim();
    const text = [paragraph, 'A short history', paragraph, 'Markets today', paragraph].join('\n\n');
    const pkg = createPackage({ tipo: 'texto', idioma: 'en-US', titulo: 'Trade', texto: text });
    const bytes = generateBytes(pkg);
    expect((await parsePdf(bytes, 'texto.pdf', pdfjsLib)).texto).toBe(text);
    const visible = await extractPdfText(
      await pdfjsLib.getDocument({ data: bytes, verbosity: 0 }).promise
    );
    expect(visible).toContain('A short history');
    expect(visible).toContain('Markets today');
  });

  test('lista com tradução no fim: página própria, mesma numeração, e volta no pacote', async () => {
    const pkg = createPackage({
      tipo: 'frases',
      idioma: 'en-US',
      itens: ['Where is the station?', 'I am hungry.'],
      traducao: ['Onde fica a estação?', 'Estou com fome.'],
    });
    const bytes = generateBytes(pkg);
    const material = await parsePdf(bytes, 'frases.pdf', pdfjsLib);
    expect(material.traducao).toEqual(['Onde fica a estação?', 'Estou com fome.']);

    const pdf = await pdfjsLib.getDocument({ data: bytes, verbosity: 0 }).promise;
    expect(pdf.numPages).toBe(2); // a tradução começa numa página nova
    const last = await pdf.getPage(2);
    const text = (await last.getTextContent()).items.map((i) => i.str).join(' ');
    expect(text).toContain('Tradução (Português (Brasil))');
    expect(text).toMatch(/1\s+Onde fica a estação\?/);
    expect(text).toMatch(/2\s+Estou com fome\./);
  });

  test('texto com tradução no fim, nos mesmos parágrafos', async () => {
    const pkg = createPackage({
      tipo: 'texto',
      idioma: 'en-US',
      texto: 'The harvest was good.\n\nFarmers were happy.',
      traducao: 'A colheita foi boa.\n\nOs agricultores ficaram felizes.',
    });
    const pdf = await pdfjsLib.getDocument({ data: generateBytes(pkg), verbosity: 0 }).promise;
    const text = await extractPdfText(pdf);
    expect(text.indexOf('Farmers were happy.')).toBeLessThan(text.indexOf('A colheita foi boa.'));
    expect(text).toContain('Os agricultores ficaram felizes.');
  });

  test('oferece uma checklist imprimível sem prometer importar marcações manuais', async () => {
    const pkg = createPackage({ tipo: 'palavras', itens: ['apple'], revisao: null });
    const pdf = await pdfjsLib.getDocument({
      data: generateBytes(pkg),
      verbosity: 0,
    }).promise;
    const text = await extractPdfText(pdf);

    expect(text).toContain('Checklist da revisão');
    expect(text).toContain('Estudei');
    expect(text).toContain('Compreendi sem consultar');
    expect(text).toContain('Lembrei sem consultar');
    expect(text).toContain('Preciso revisar novamente');
    expect(text).toContain('As marcações manuais não atualizam os metadados');
  });

  test('localiza os rótulos do PDF pela interface e identifica o idioma da tradução', async () => {
    const pkg = createPackage({
      tipo: 'palavras',
      idioma: 'en-US',
      idiomaDestino: 'es-ES',
      idiomaInterface: 'en-US',
      itens: ['apple'],
      contextos: ['An apple fell.'],
      significados: ['maçã'],
      progresso: [{ revisadoEm: '2026-10-17', revisarEm: '2026-10-18', nivel: 'fraca' }],
      traducao: ['manzana'],
    });
    const bytes = generateBytes(pkg);
    const pdf = await pdfjsLib.getDocument({ data: bytes, verbosity: 0 }).promise;
    const text = await extractPdfText(pdf);

    expect(text).toContain('WORDS');
    expect(text).toContain('GENERATED ON');
    expect(text).toContain('CONTENT');
    expect(text).toContain('REVIEW ON');
    expect(text).toContain('Context: An apple fell.');
    expect(text).toContain('Meaning: maçã');
    expect(text).toContain('Last reviewed');
    expect(text).toContain('Difficulty level: Weak');
    expect(text).toContain('Translation (Spanish)');
    expect(text).toContain('Review checklist');
  });

  test('rasteriza os rótulos não latinos localizados no PDF', () => {
    const pkg = createPackage({
      tipo: 'palavras',
      titulo: 'Study',
      idioma: 'en-US',
      idiomaInterface: 'ja-JP',
      itens: ['apple'],
    });
    const rasterizedLabels = [];
    const rasterize = (text) => {
      rasterizedLabels.push(text);
      return {
        imagem:
          'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
        widthMm: 10,
        heightMm: 5,
      };
    };

    generatePdfDocument(pkg, { jsPDF, rasterize, hoje: new Date(2026, 9, 18) });

    expect(rasterizedLabels).toContain('内容');
    expect(rasterizedLabels).toContain('復習日');
    expect(rasterizedLabels).toContain('学習した');
  });

  test('marca trechos para revisão no PDF sem alterar o texto portátil', async () => {
    const pkg = createPackage({
      tipo: 'texto',
      idioma: 'en-US',
      texto: 'The first sentence. The second sentence.',
      marcacoesTexto: [1],
    });
    const bytes = generateBytes(pkg);
    const material = await parsePdf(bytes, 'texto.pdf', pdfjsLib);
    const pdf = await pdfjsLib.getDocument({ data: bytes, verbosity: 0 }).promise;
    const visible = await extractPdfText(pdf);

    expect(material.texto).toBe(pkg.texto);
    expect(material.marcacoesTexto).toEqual([1]);
    expect(visible).toContain('The first sentence.');
    expect(visible).toContain('The second sentence.');
    expect(visible).toContain('REVISAR');
  });

  test('inclui favoritos numa seção própria somente quando selecionada', async () => {
    const pkg = createPackage({
      tipo: 'frases',
      idioma: 'en-US',
      itens: ['A favorite phrase.', 'Another phrase.'],
      favoritos: [true, false],
      incluirFavoritos: true,
    });
    const bytes = generateBytes(pkg);
    const material = await parsePdf(bytes, 'frases.pdf', pdfjsLib);
    const pdf = await pdfjsLib.getDocument({ data: bytes, verbosity: 0 }).promise;
    const visible = await extractPdfText(pdf);

    expect(material.favoritos).toEqual([true, false]);
    expect(material.incluirFavoritos).toBe(true);
    expect(visible).toContain('Minhas palavras importantes');

    const withoutSection = createPackage({ ...pkg, incluirFavoritos: false });
    const pdfWithoutSection = await pdfjsLib.getDocument({
      data: generateBytes(withoutSection),
      verbosity: 0,
    }).promise;
    expect(await extractPdfText(pdfWithoutSection)).not.toContain('Minhas palavras importantes');
  });

  test('PDFs da v3.3–3.5 com tradução continuam abrindo (a tradução é ignorada)', async () => {
    const old = createPackage({ tipo: 'palavras', idioma: 'en-US', itens: ['kitchen'] });
    const doc = generatePdfDocument(
      { ...old, glossario: [{ term: 'kitchen', traducao: 'cozinha' }] },
      { jsPDF, rasterize: null }
    );
    const material = await parsePdf(
      new Uint8Array(doc.output('arraybuffer')),
      'antigo.pdf',
      pdfjsLib
    );
    expect(material.itens).toEqual(['kitchen']);
    expect(material).not.toHaveProperty('glossario');
  });

  test('PDF sem pacote cai na leitura do formato antigo', async () => {
    // Simula um PDF da versão 2 (lista numerada + metadados em texto).
    const doc = new jsPDF();
    doc.text('Palavras Estudadas', 20, 20);
    doc.text('Data: 10/07/2026', 20, 30);
    ['1. casa', '2. carro', '3. escola'].forEach((line, i) => doc.text(line, 20, 45 + i * 7));
    doc.setFontSize(6);
    doc.text('=== METADADOS DO ESTUDO ===', 20, 80);
    doc.text('IDIOMA: en-US', 20, 84);
    doc.text('TIPO: palavras', 20, 88);
    doc.text('=== FIM METADADOS ===', 20, 92);

    const material = await parsePdf(
      new Uint8Array(doc.output('arraybuffer')),
      'palavras_estudadas_2026-07-10.pdf',
      pdfjsLib
    );
    expect(material.origin).toBe(ORIGINS.LEGACY);
    expect(material.tipo).toBe('palavras');
    expect(material.itens).toEqual(['casa', 'carro', 'escola']);
    expect(material.idioma).toBe('en-US');
  });
});

describe('PDF de outra fonte com espaçamento entre letras (pdf.js 4)', () => {
  /** Como um livro que espaça as letras dos títulos: `Tc` (espaço entre caracteres) no PDF. */
  function spacedBook() {
    const doc = new jsPDF();
    doc.setFontSize(12);
    doc.setCharSpace(2);
    doc.text('O homem burro destrói', 20, 30);
    doc.text('tudo o que constrói.', 20, 40);
    doc.setCharSpace(0);
    doc.text('Linha normal, sem espaçamento.', 20, 50);
    return new Uint8Array(doc.output('arraybuffer'));
  }

  test('a camada de texto separa as letras, e as instruções de desenho guardam as palavras', async () => {
    const pdf = await pdfjsLib.getDocument({ data: spacedBook(), verbosity: 0 }).promise;
    const page = await pdf.getPage(1);
    const { items } = await page.getTextContent();
    expect(items.map((item) => item.str)).toContain('h o m e m');
    // Os números das instruções de texto que o leitor usa são os da biblioteca.
    const { OPS } = pdfjsLib;
    expect([
      OPS.showText,
      OPS.showSpacedText,
      OPS.nextLineShowText,
      OPS.nextLineSetSpacingShowText,
    ]).toEqual([44, 45, 46, 47]);
  });

  test('só os espaços mudam, nunca as letras, e só nas linhas espaçadas', async () => {
    const material = await parsePdf(spacedBook(), 'livro.pdf', pdfjsLib);
    expect(material.origin).toBe(ORIGINS.FREE_TEXT);
    expect(material.texto).toContain('O homem burro destrói');
    expect(material.texto).toContain('tudo o que constrói.');
    expect(material.texto).toContain('Linha normal, sem espaçamento.');
    expect(material.texto).not.toMatch(/h o m e m/);
  });
});
