// @vitest-environment node
/**
 * Teste de ida e volta: gera PDFs reais com jsPDF e os lê de volta com pdf.js,
 * exatamente como o app faz no navegador.
 */
import { describe, expect, test } from 'vitest';
import { jsPDF } from 'jspdf';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { criarPacote, criarRevisao } from '../js/pdf/format.js';
import { cabeEmLatin1, gerarDocumentoPdf, paraLatin1 } from '../js/pdf/exporter.js';
import { ORIGENS, extrairTextoPdf, interpretarPdf } from '../js/pdf/importer.js';

const nativeStructuredClone = globalThis.structuredClone;
// Avoid transfer-list incompatibility in PDF.js's loopback worker under Node's test runner.
globalThis.structuredClone = (value) => nativeStructuredClone(value);

function gerarBytes(pacote) {
  const doc = gerarDocumentoPdf(pacote, { jsPDF, rasterizar: null, hoje: new Date(2026, 9, 18) });
  return Uint8Array.from(new Uint8Array(doc.output('arraybuffer')));
}

describe('PDF: geração e revisão (ida e volta)', () => {
  test('adapta títulos longos, revisão opcional, contextos parciais e atribuição', async () => {
    const pacote = criarPacote({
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
    const doc = gerarDocumentoPdf(pacote, {
      jsPDF,
      rasterizar: null,
      hoje: new Date(2026, 9, 18),
    });
    const pdf = await pdfjsLib.getDocument({ data: doc.output('arraybuffer'), verbosity: 0 })
      .promise;
    const texto = await extrairTextoPdf(pdf);

    expect(texto).toContain('Contexto: An apple fell.');
    expect(texto).toContain('Fonte: Artigo');
    expect(texto).toContain('Tradução (Português (Brasil))');
    expect(pacote.revisao).toBeNull();
  });

  test('usa rasterização para caracteres fora de Latin-1', () => {
    const pacote = criarPacote({
      tipo: 'palavras',
      titulo: '日本語',
      idioma: 'en-US',
      itens: ['日本語'],
      revisao: null,
    });
    const rasterizar = (texto) => {
      expect(texto).toContain('日本語');
      return {
        imagem:
          'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
        larguraMm: 10,
        alturaMm: 5,
      };
    };

    const doc = gerarDocumentoPdf(pacote, { jsPDF, rasterizar });
    expect(doc.output('arraybuffer').byteLength).toBeGreaterThan(0);
    expect(cabeEmLatin1('coração')).toBe(true);
    expect(paraLatin1(null)).toBe('');
  });

  test('palavras com acentos voltam idênticas e na mesma ordem', async () => {
    const itens = ['coração', 'ação', 'über', 'niño', 'garçon', 'straße', "don't", 'casa'];
    const pacote = criarPacote({
      tipo: 'palavras',
      titulo: 'Lição 1 — Básico',
      idioma: 'pt-BR',
      itens,
    });
    const material = await interpretarPdf(gerarBytes(pacote), 'licao.pdf', pdfjsLib);

    expect(material.origem).toBe(ORIGENS.PACOTE);
    expect(material.tipo).toBe('palavras');
    expect(material.itens).toEqual(itens);
    expect(material.titulo).toBe('Lição 1 — Básico');
    expect(material.id).toBe(pacote.id);
  });

  test('contextos de palavras permanecem alinhados e legíveis no PDF reaberto', async () => {
    const pacote = criarPacote({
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
    expect(pacote.contextos).toEqual(['An apple fell from the tree.', 'The bridge is old.']);

    const bytes = gerarBytes(pacote);
    const material = await interpretarPdf(bytes, 'palavras.pdf', pdfjsLib);
    expect(material.contextos).toEqual(pacote.contextos);
    expect(material.significados).toEqual(['maçã', 'ponte']);
    expect(material.notas).toEqual(['fruit', 'structure']);
    expect(material.progresso).toEqual(pacote.progresso);

    const pdf = await pdfjsLib.getDocument({ data: bytes, verbosity: 0 }).promise;
    const texto = await extrairTextoPdf(pdf);
    expect(texto).toContain('Contexto: An apple fell from the tree.');
    expect(texto).toContain('Contexto: The bridge is old.');
    expect(texto).toContain('Significado: maçã');
    expect(texto).toContain('Nota: structure');
    expect(texto).toContain('Nível de dificuldade: Fraca');
  });

  test('frases e data de revisão são preservadas', async () => {
    const revisao = criarRevisao({ etapa: 2, revisarEm: '2026-10-25', historico: ['2026-10-18'] });
    const itens = ['Where is the train station?', 'I would like a cup of coffee, please.'];
    const preferenciasEstudo = {
      modo: 'shadowing',
      repeticoes: 3,
      pausaRepeticaoMs: 1000,
      pausaEntreItensSegundos: 2,
      velocidade: 1.15,
      audioAutomatico: false,
    };
    const pacote = criarPacote({
      tipo: 'frases',
      idioma: 'en-US',
      itens,
      revisao,
      preferenciasEstudo,
    });
    const material = await interpretarPdf(gerarBytes(pacote), 'frases.pdf', pdfjsLib);

    expect(material.itens).toEqual(itens);
    expect(material.idioma).toBe('en-US');
    expect(material.revisao).toMatchObject({ etapa: 2, revisarEm: '2026-10-25' });
    expect(material.preferenciasEstudo).toEqual(preferenciasEstudo);
  });

  test('texto longo (várias páginas) e escrita não latina voltam intactos', async () => {
    const paragrafo =
      'Aprender um idioma exige constância. Ouça, repita e revise em intervalos crescentes. ';
    const texto = `${paragrafo.repeat(120)}\n\nПривет! これは日本語の文です。`;
    const pacote = criarPacote({ tipo: 'texto', titulo: 'Texto longo', idioma: 'ru-RU', texto });
    const bytes = gerarBytes(pacote);
    const material = await interpretarPdf(bytes, 'texto.pdf', pdfjsLib);

    expect(material.texto).toBe(texto);
    expect(material.idioma).toBe('ru-RU');

    const pdf = await pdfjsLib.getDocument({ data: bytes, verbosity: 0 }).promise;
    expect(pdf.numPages).toBeGreaterThan(1);
  });

  test('texto bilíngue alinhado mantém os pares e os mostra lado a lado no PDF', async () => {
    const pacote = criarPacote({
      tipo: 'texto',
      idioma: 'en-US',
      idiomaDestino: 'es-ES',
      idiomaInterface: 'en-US',
      texto: 'The first sentence. The second sentence.',
      traducaoAlinhada: ['La primera frase.', 'La segunda frase.'],
    });
    const bytes = gerarBytes(pacote);
    const material = await interpretarPdf(bytes, 'bilingue.pdf', pdfjsLib);
    const pdf = await pdfjsLib.getDocument({ data: bytes, verbosity: 0 }).promise;
    const textoVisivel = await extrairTextoPdf(pdf);

    expect(material.traducaoAlinhada).toEqual(pacote.traducaoAlinhada);
    expect(material.idiomaDestino).toBe('es-ES');
    expect(material.idiomaInterface).toBe('en-US');
    expect(textoVisivel).toContain('The first sentence.');
    expect(textoVisivel).toContain('La primera frase.');
    expect(textoVisivel).toContain('Translation');
    expect(textoVisivel).toContain('The second sentence.');
    expect(textoVisivel).toContain('La segunda frase.');
  });

  test('o texto visível do PDF também é legível (acentos corretos)', async () => {
    const itens = ['coração', 'atenção', 'pão'];
    const pacote = criarPacote({ tipo: 'palavras', itens });
    const pdf = await pdfjsLib.getDocument({ data: gerarBytes(pacote), verbosity: 0 }).promise;
    const texto = await extrairTextoPdf(pdf);

    for (const item of itens) expect(texto).toContain(item);
    expect(texto).toContain('Página 1 de 1');
  });

  test('texto longo com títulos de seção volta intacto (títulos aparecem no PDF)', async () => {
    const paragrafo = 'People have traded goods for thousands of years. '.repeat(12).trim();
    const texto = [paragrafo, 'A short history', paragrafo, 'Markets today', paragrafo].join(
      '\n\n'
    );
    const pacote = criarPacote({ tipo: 'texto', idioma: 'en-US', titulo: 'Trade', texto });
    const bytes = gerarBytes(pacote);
    expect((await interpretarPdf(bytes, 'texto.pdf', pdfjsLib)).texto).toBe(texto);
    const visivel = await extrairTextoPdf(
      await pdfjsLib.getDocument({ data: bytes, verbosity: 0 }).promise
    );
    expect(visivel).toContain('A short history');
    expect(visivel).toContain('Markets today');
  });

  test('lista com tradução no fim: página própria, mesma numeração, e volta no pacote', async () => {
    const pacote = criarPacote({
      tipo: 'frases',
      idioma: 'en-US',
      itens: ['Where is the station?', 'I am hungry.'],
      traducao: ['Onde fica a estação?', 'Estou com fome.'],
    });
    const bytes = gerarBytes(pacote);
    const material = await interpretarPdf(bytes, 'frases.pdf', pdfjsLib);
    expect(material.traducao).toEqual(['Onde fica a estação?', 'Estou com fome.']);

    const pdf = await pdfjsLib.getDocument({ data: bytes, verbosity: 0 }).promise;
    expect(pdf.numPages).toBe(2); // a tradução começa numa página nova
    const ultima = await pdf.getPage(2);
    const texto = (await ultima.getTextContent()).items.map((i) => i.str).join(' ');
    expect(texto).toContain('Tradução (Português (Brasil))');
    expect(texto).toMatch(/1\s+Onde fica a estação\?/);
    expect(texto).toMatch(/2\s+Estou com fome\./);
  });

  test('texto com tradução no fim, nos mesmos parágrafos', async () => {
    const pacote = criarPacote({
      tipo: 'texto',
      idioma: 'en-US',
      texto: 'The harvest was good.\n\nFarmers were happy.',
      traducao: 'A colheita foi boa.\n\nOs agricultores ficaram felizes.',
    });
    const pdf = await pdfjsLib.getDocument({ data: gerarBytes(pacote), verbosity: 0 }).promise;
    const texto = await extrairTextoPdf(pdf);
    expect(texto.indexOf('Farmers were happy.')).toBeLessThan(texto.indexOf('A colheita foi boa.'));
    expect(texto).toContain('Os agricultores ficaram felizes.');
  });

  test('oferece uma checklist imprimível sem prometer importar marcações manuais', async () => {
    const pacote = criarPacote({ tipo: 'palavras', itens: ['apple'], revisao: null });
    const pdf = await pdfjsLib.getDocument({
      data: gerarBytes(pacote),
      verbosity: 0,
    }).promise;
    const texto = await extrairTextoPdf(pdf);

    expect(texto).toContain('Checklist da revisão');
    expect(texto).toContain('Estudei');
    expect(texto).toContain('Compreendi sem consultar');
    expect(texto).toContain('Lembrei sem consultar');
    expect(texto).toContain('Preciso revisar novamente');
    expect(texto).toContain('As marcações manuais não atualizam os metadados');
  });

  test('localiza os rótulos do PDF pela interface e identifica o idioma da tradução', async () => {
    const pacote = criarPacote({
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
    const bytes = gerarBytes(pacote);
    const pdf = await pdfjsLib.getDocument({ data: bytes, verbosity: 0 }).promise;
    const texto = await extrairTextoPdf(pdf);

    expect(texto).toContain('WORDS');
    expect(texto).toContain('GENERATED ON');
    expect(texto).toContain('CONTENT');
    expect(texto).toContain('REVIEW ON');
    expect(texto).toContain('Context: An apple fell.');
    expect(texto).toContain('Meaning: maçã');
    expect(texto).toContain('Last reviewed');
    expect(texto).toContain('Difficulty level: Weak');
    expect(texto).toContain('Translation (Spanish)');
    expect(texto).toContain('Review checklist');
  });

  test('rasteriza os rótulos não latinos localizados no PDF', () => {
    const pacote = criarPacote({
      tipo: 'palavras',
      titulo: 'Study',
      idioma: 'en-US',
      idiomaInterface: 'ja-JP',
      itens: ['apple'],
    });
    const rotulosRasterizados = [];
    const rasterizar = (texto) => {
      rotulosRasterizados.push(texto);
      return {
        imagem:
          'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
        larguraMm: 10,
        alturaMm: 5,
      };
    };

    gerarDocumentoPdf(pacote, { jsPDF, rasterizar, hoje: new Date(2026, 9, 18) });

    expect(rotulosRasterizados).toContain('内容');
    expect(rotulosRasterizados).toContain('復習日');
    expect(rotulosRasterizados).toContain('学習した');
  });

  test('marca trechos para revisão no PDF sem alterar o texto portátil', async () => {
    const pacote = criarPacote({
      tipo: 'texto',
      idioma: 'en-US',
      texto: 'The first sentence. The second sentence.',
      marcacoesTexto: [1],
    });
    const bytes = gerarBytes(pacote);
    const material = await interpretarPdf(bytes, 'texto.pdf', pdfjsLib);
    const pdf = await pdfjsLib.getDocument({ data: bytes, verbosity: 0 }).promise;
    const visivel = await extrairTextoPdf(pdf);

    expect(material.texto).toBe(pacote.texto);
    expect(material.marcacoesTexto).toEqual([1]);
    expect(visivel).toContain('The first sentence.');
    expect(visivel).toContain('The second sentence.');
    expect(visivel).toContain('REVISAR');
  });

  test('inclui favoritos numa seção própria somente quando selecionada', async () => {
    const pacote = criarPacote({
      tipo: 'frases',
      idioma: 'en-US',
      itens: ['A favorite phrase.', 'Another phrase.'],
      favoritos: [true, false],
      incluirFavoritos: true,
    });
    const bytes = gerarBytes(pacote);
    const material = await interpretarPdf(bytes, 'frases.pdf', pdfjsLib);
    const pdf = await pdfjsLib.getDocument({ data: bytes, verbosity: 0 }).promise;
    const visivel = await extrairTextoPdf(pdf);

    expect(material.favoritos).toEqual([true, false]);
    expect(material.incluirFavoritos).toBe(true);
    expect(visivel).toContain('Minhas palavras importantes');

    const semSecao = criarPacote({ ...pacote, incluirFavoritos: false });
    const pdfSemSecao = await pdfjsLib.getDocument({
      data: gerarBytes(semSecao),
      verbosity: 0,
    }).promise;
    expect(await extrairTextoPdf(pdfSemSecao)).not.toContain('Minhas palavras importantes');
  });

  test('PDFs da v3.3–3.5 com tradução continuam abrindo (a tradução é ignorada)', async () => {
    const antigo = criarPacote({ tipo: 'palavras', idioma: 'en-US', itens: ['kitchen'] });
    const doc = gerarDocumentoPdf(
      { ...antigo, glossario: [{ termo: 'kitchen', traducao: 'cozinha' }] },
      { jsPDF, rasterizar: null }
    );
    const material = await interpretarPdf(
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
    ['1. casa', '2. carro', '3. escola'].forEach((linha, i) => doc.text(linha, 20, 45 + i * 7));
    doc.setFontSize(6);
    doc.text('=== METADADOS DO ESTUDO ===', 20, 80);
    doc.text('IDIOMA: en-US', 20, 84);
    doc.text('TIPO: palavras', 20, 88);
    doc.text('=== FIM METADADOS ===', 20, 92);

    const material = await interpretarPdf(
      new Uint8Array(doc.output('arraybuffer')),
      'palavras_estudadas_2026-07-10.pdf',
      pdfjsLib
    );
    expect(material.origem).toBe(ORIGENS.LEGADO);
    expect(material.tipo).toBe('palavras');
    expect(material.itens).toEqual(['casa', 'carro', 'escola']);
    expect(material.idioma).toBe('en-US');
  });
});
