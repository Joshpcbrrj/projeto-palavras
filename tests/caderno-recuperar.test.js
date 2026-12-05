// @vitest-environment node
/**
 * Refazer o JSON a partir das lições (Prompt 11, P10b, Decisão 11): leitura do EPUB e do PDF
 * do Caderno, fidelidade medida campo a campo, lista exata das perdas, recusas (interface
 * em japonês, chinês ou russo no PDF, PDF sem texto, arquivo não reconhecido), materiais
 * desenhados como imagem no PDF, "imprimir como PDF" e conversões reais do Calibre.
 *
 * O Prompt 16 roda estes testes de novo com os arquivos dos aparelhos reais: a medição está
 * em `tests/helpers/caderno-recuperar.js`.
 */
import { readFileSync } from 'node:fs';
import * as fflate from 'fflate';
import { JSDOM } from 'jsdom';
import { jsPDF } from 'jspdf';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { describe, expect, test, vi } from 'vitest';
import { IDIOMAS_INTERFACE, TIPOS } from '../js/config.js';
import { gerarEpubCaderno } from '../js/epub/caderno.js';
import { extrairCadernoEpub, recuperarCadernoEpub } from '../js/epub/caderno-recuperar.js';
import { gerarDocumentoCaderno } from '../js/pdf/caderno.js';
import { extrairCadernoPdf, recuperarCadernoPdf } from '../js/pdf/caderno-recuperar.js';
import {
  AVISOS_COPIA_QUEBRADA,
  criarNovoCaderno,
  incrementarSessao,
  validarCaderno,
} from '../js/study/caderno.js';
import {
  ErroRecuperacao,
  INTERFACES_SEM_RECUPERACAO_PDF,
  MATERIAIS_EM_IMAGEM_PDF,
  MENSAGENS_RECUPERACAO,
  PERDAS,
  PERDAS_SEMPRE,
  montarCadernoRecuperado,
} from '../js/study/caderno-recuperar.js';
import { refazerJsonDoCaderno } from '../js/services/caderno-recuperar.js';
import { traduzir } from '../js/services/i18n.js';
import { HOJE_RECUPERAR, cadernoCompleto, medirFidelidade } from './helpers/caderno-recuperar.js';

globalThis.DOMParser ??= new JSDOM().window.DOMParser;
// O pdf.js fica mais lento com a cobertura ligada (CI).
vi.setConfig({ testTimeout: 30000 });

const PIXEL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
/** Rasterizador falso: todo texto fora do Latin-1 vira uma imagem, como no navegador. */
const rasterizar = (texto, { larguraMm }) => ({ imagem: PIXEL, larguraMm, alturaMm: 5 });
const LATINAS = Object.keys(IDIOMAS_INTERFACE).filter(
  (i) => !INTERFACES_SEM_RECUPERACAO_PDF.includes(i)
);
/** A única diferença esperada: os parágrafos em volta do trecho marcado (lição 3). */
const DIFERENCA_ESPERADA = ['licao3.texto'];
const fixture = (nome) =>
  new Uint8Array(readFileSync(new URL(`./fixtures/recuperar/${nome}`, import.meta.url)));

const caderno = cadernoCompleto();

function pdfDoCaderno(c = caderno, opcoes = {}) {
  const { doc } = gerarDocumentoCaderno(c, {
    jsPDF,
    rasterizar: null,
    hoje: HOJE_RECUPERAR,
    ...opcoes,
  });
  return new Uint8Array(doc.output('arraybuffer'));
}
const epubDoCaderno = (c = caderno, opcoes = {}) =>
  gerarEpubCaderno(c, { zipSync: fflate.zipSync, hoje: HOJE_RECUPERAR, ...opcoes }).bytes;
const doPdf = (bytes, opcoes = {}) =>
  recuperarCadernoPdf(bytes, { pdfjsLib, hoje: HOJE_RECUPERAR, ...opcoes });
const doEpub = (bytes, opcoes = {}) =>
  recuperarCadernoEpub(bytes, { unzipSync: fflate.unzipSync, hoje: HOJE_RECUPERAR, ...opcoes });

async function motivoDoErro(promessa) {
  try {
    await promessa;
  } catch (erro) {
    expect(erro).toBeInstanceOf(ErroRecuperacao);
    expect(erro.message).toBe(MENSAGENS_RECUPERACAO[erro.motivo]);
    return erro.motivo;
  }
  throw new Error('a recuperação deveria ter sido recusada');
}

describe('fidelidade medida (Caderno gerado pelo app)', () => {
  test.each(Object.keys(IDIOMAS_INTERFACE))('EPUB com a interface em %s: 98%%', (idioma) => {
    const { caderno: refeito } = doEpub(epubDoCaderno(caderno, { idiomaInterface: idioma }));
    const medida = medirFidelidade(caderno, refeito);
    expect(medida.diferentes).toEqual(DIFERENCA_ESPERADA);
    expect(medida.fidelidade).toBe(98);
  });

  test.each(LATINAS)('PDF com a interface em %s: 98%%', async (idioma) => {
    const { caderno: refeito } = await doPdf(pdfDoCaderno(caderno, { idiomaInterface: idioma }));
    const medida = medirFidelidade(caderno, refeito);
    expect(medida.diferentes).toEqual(DIFERENCA_ESPERADA);
    expect(medida.fidelidade).toBe(98);
  });

  test.each(INTERFACES_SEM_RECUPERACAO_PDF)(
    'PDF com a interface em %s: recusado (rótulos em imagem)',
    async (idioma) => {
      const bytes = pdfDoCaderno(caderno, { idiomaInterface: idioma, rasterizar });
      expect(await motivoDoErro(doPdf(bytes))).toBe('interfaceSemTexto');
    }
  );

  test('o que volta: lições, detalhes, progresso, favoritos, tradução, fonte e textos', async () => {
    const { caderno: refeito, resumo } = await doPdf(pdfDoCaderno());
    expect(resumo).toEqual({ licoes: 5, total: 5, itens: 10, dias: 4 });
    const [palavras, frases, texto, alinhado, grade] = refeito.sessoes;
    expect(palavras.conteudo).toMatchObject({
      itens: ['ticket', 'train', 'station'],
      significados: ['bilhete', '', 'estação'],
      contextos: ['A ticket to London.', '', ''],
      notas: ['', 'Também "comboio" em Portugal.', ''],
      favoritos: [true, false, true],
      traducao: ['bilhete', 'trem', 'estação'],
      fonte: caderno.sessoes[0].conteudo.fonte,
    });
    expect(frases.conteudo.progresso).toEqual(caderno.sessoes[1].conteudo.progresso);
    // Os parágrafos em volta do trecho marcado se juntam; a marcação continua no trecho.
    expect(texto.conteudo.texto).toBe(
      'We took the train at noon. The station was full. The trip was long but nice.'
    );
    expect(texto.conteudo.marcacoesTexto).toEqual([1]);
    expect(texto.conteudo.traducao).toBe(caderno.sessoes[2].conteudo.traducao);
    expect(alinhado.conteudo.traducaoAlinhada).toEqual(['Eu gosto de trens.', 'Eles são rápidos.']);
    expect(grade.conteudo.itens).toEqual(['cat', 'dog', 'bird', 'fish', 'horse']);
  });

  test('o JSON refeito é uma nova versão, marcada com recuperadoEm e válida', async () => {
    const { caderno: refeito } = await doPdf(pdfDoCaderno());
    expect(refeito).toMatchObject({
      id: caderno.id,
      versaoConteudo: caderno.versaoConteudo + 1,
      dataAtualizacao: '2026-12-05',
      recuperadoEm: '2026-12-05',
    });
    expect(refeito.sessoes.every((s) => s.horaCriacao === '00:00')).toBe(true);
    expect(refeito.sessoes.map((s) => s.id)).not.toEqual(caderno.sessoes.map((s) => s.id));
    expect(refeito.copiaQuebradaEm).toBeUndefined();
    expect(validarCaderno(JSON.parse(JSON.stringify(refeito)))).toEqual(refeito);
  });

  test('vindo de uma cópia quebrada, o Caderno também ganha copiaQuebradaEm', () => {
    const { caderno: refeito } = doEpub(epubDoCaderno(), { copiaQuebrada: true });
    expect(refeito.copiaQuebradaEm).toBe('2026-12-05');
    expect(refeito.avisosCopiaQuebrada).toBe(AVISOS_COPIA_QUEBRADA);
    expect(refeito.recuperadoEm).toBe('2026-12-05');
  });
});

describe('idioma-base e variante por lição (Decisão 22)', () => {
  // Lição 2 em inglês britânico: o texto em inglês seria detectado como en-US, então só o
  // cabeçalho "Idioma: Inglês (Reino Unido)" devolve a variante certa.
  const misto = () => {
    let c = criarNovoCaderno(
      { titulo: 'Variantes', idioma: 'en' },
      {
        conteudo: { tipo: TIPOS.PALAVRAS, idioma: 'en-US', titulo: 'Caminhões', itens: ['truck'] },
      },
      { hoje: new Date(2026, 11, 3) }
    );
    c = incrementarSessao(
      c,
      {
        conteudo: {
          tipo: TIPOS.TEXTO,
          idioma: 'en-GB',
          titulo: 'No apartamento',
          texto:
            'The lorry was parked by the flat. It was the colour of the sky and they would not move it.',
        },
      },
      { hoje: HOJE_RECUPERAR }
    );
    return c;
  };

  test.each(LATINAS)('PDF (interface %s): a variante vem do cabeçalho da lição', async (idioma) => {
    const { caderno: refeito } = await doPdf(pdfDoCaderno(misto(), { idiomaInterface: idioma }));
    expect(refeito.idioma).toBe('en');
    expect(refeito.sessoes.map((s) => s.conteudo.idioma)).toEqual(['en-US', 'en-GB']);
  });

  test('EPUB: a variante vem do cabeçalho visível', () => {
    const { caderno: refeito } = doEpub(epubDoCaderno(misto(), { idiomaInterface: 'ja-JP' }));
    expect(refeito.idioma).toBe('en');
    expect(refeito.sessoes.map((s) => s.conteudo.idioma)).toEqual(['en-US', 'en-GB']);
  });

  test('a capa e o painel mostram o idioma-base; o cabeçalho, a variante', async () => {
    const pdf = await pdfjsLib.getDocument({ data: pdfDoCaderno(misto()) }).promise;
    const paginas = [];
    for (let n = 1; n <= pdf.numPages; n++) {
      const pagina = await (await pdf.getPage(n)).getTextContent();
      paginas.push(pagina.items.map((i) => i.str).join(' '));
    }
    expect(paginas[0]).toContain('Idioma: Inglês');
    expect(paginas[0]).not.toContain('Inglês (EUA)');
    expect(paginas.join(' ')).toContain('Idioma: Inglês (Reino Unido)');
    // O sumário não mostra a variante.
    const sumario = paginas.find((p) => p.includes('Sumário'));
    expect(sumario).not.toContain('Reino Unido');
  });

  test('PDF sem a linha do idioma (versão 3.22): a variante vem da detecção', async () => {
    // O jsPDF copia os métodos para cada documento: a troca é feita na instância.
    function SemLinhaIdioma(...args) {
      const doc = new jsPDF(...args);
      const texto = doc.text.bind(doc);
      doc.text = (conteudo, ...resto) =>
        /^Idioma: .+\(/.test([].concat(conteudo).join(' ')) ? doc : texto(conteudo, ...resto);
      return doc;
    }
    const bytes = pdfDoCaderno(misto(), { jsPDF: SemLinhaIdioma });
    const { caderno: refeito } = await doPdf(bytes);
    expect(refeito.idioma).toBe('en');
    expect(refeito.sessoes.map((s) => s.conteudo.idioma)).toEqual(['en-US', 'en-US']);
  });

  test('EPUB com nome de idioma desconhecido no cabeçalho: vale o xml:lang', () => {
    const arquivos = fflate.unzipSync(epubDoCaderno(misto()));
    const nome = 'OEBPS/sessao-2.xhtml';
    arquivos[nome] = fflate.strToU8(
      fflate.strFromU8(arquivos[nome]).replace('Idioma: Inglês (Reino Unido)', 'Idioma: Klingon')
    );
    expect(fflate.strFromU8(arquivos[nome])).toContain('Idioma: Klingon');
    const { caderno: refeito } = doEpub(fflate.zipSync(arquivos));
    expect(refeito.sessoes.map((s) => s.conteudo.idioma)).toEqual(['en-US', 'en-GB']);
  });
});

describe('lista exata das perdas', () => {
  const marcados = PERDAS.paragrafosMarcados.replace('{n}', '3');

  test('EPUB: só o que nunca aparece na página', () => {
    expect(doEpub(epubDoCaderno()).perdas).toEqual([...PERDAS_SEMPRE, marcados]);
  });

  test('PDF: também a capa e os sinais tipográficos (o idioma da lição volta)', async () => {
    expect((await doPdf(pdfDoCaderno())).perdas).toEqual([
      ...PERDAS_SEMPRE,
      PERDAS.capaPdf,
      PERDAS.sinaisPdf,
      marcados,
    ]);
  });

  test('a lista sai no idioma pedido', async () => {
    const { perdas } = await doPdf(pdfDoCaderno(), { idioma: 'en-US' });
    expect(perdas[0]).toBe(traduzir(PERDAS_SEMPRE[0], 'en-US'));
    expect(perdas.at(-1)).toBe(traduzir(PERDAS.paragrafosMarcados, 'en-US').replace('{n}', '3'));
    expect(perdas.at(-1)).toMatch(/^Lesson 3:/);
  });

  test('dias de estudo anteriores ao calendário entram na lista', () => {
    const antigo = validarCaderno({
      ...caderno,
      dataCriacao: '2026-01-05',
      diasEstudo: ['2026-01-05', '2026-03-10', ...caderno.diasEstudo],
    });
    const { caderno: refeito, perdas } = doEpub(epubDoCaderno(antigo));
    expect(refeito.diasEstudo).toEqual(['2026-01-05', ...caderno.diasEstudo]);
    expect(perdas).toContain(
      PERDAS.dias.replace('{total}', String(antigo.diasEstudo.length)).replace('{n}', '5')
    );
  });
});

describe('materiais desenhados como imagem no PDF (interface em alfabeto latino)', () => {
  const materiais = {
    'ja-JP': ['おはようございます。', 'さようなら。'],
    'ko-KR': ['안녕하세요.', '감사합니다.'],
    'zh-CN': ['你好。', '谢谢。'],
    'ru-RU': ['Привет.', 'Спасибо.'],
  };

  test.each(MATERIAIS_EM_IMAGEM_PDF)(
    '%s: a lição se perde no PDF e volta pelo EPUB',
    async (idioma) => {
      // Um Caderno tem um idioma só (Decisão 22): a lição 1 vem romanizada (texto latino) e
      // a lição 2 na escrita própria, desenhada como imagem no PDF.
      let c = criarNovoCaderno(
        { titulo: 'Caderno', idioma },
        { conteudo: { tipo: TIPOS.PALAVRAS, idioma, titulo: 'Romanizado', itens: ['ok', 'da'] } },
        { hoje: new Date(2026, 11, 3) }
      );
      c = incrementarSessao(
        c,
        { conteudo: { tipo: TIPOS.FRASES, idioma, titulo: 'Frases', itens: materiais[idioma] } },
        { hoje: HOJE_RECUPERAR }
      );
      const pdf = await doPdf(pdfDoCaderno(c, { rasterizar, idiomaInterface: 'pt-BR' }));
      expect(pdf.perdas).toContain(PERDAS.licaoImagem.replace('{n}', '2'));
      expect(pdf.resumo).toMatchObject({ licoes: 1, total: 2 });
      expect(pdf.caderno.idioma).toBe(idioma.slice(0, 2));
      expect(pdf.caderno.sessoes.map((s) => s.titulo)).toEqual(['Romanizado']);
      // A variante vem do cabeçalho "Idioma: …" da lição.
      expect(pdf.caderno.sessoes[0].conteudo.idioma).toBe(idioma);

      const epub = doEpub(epubDoCaderno(c));
      expect(epub.caderno.sessoes[1].conteudo.itens).toEqual(materiais[idioma]);
      expect(epub.caderno.sessoes[1].conteudo.idioma).toBe(idioma);
    }
  );

  test('alguns itens em imagem: a lição volta sem eles e sem a tradução', async () => {
    const c = criarNovoCaderno(
      { titulo: 'Misto', idioma: 'en-US' },
      {
        conteudo: {
          tipo: TIPOS.PALAVRAS,
          idioma: 'en-US',
          itens: ['tea', '茶', 'water'],
          traducao: ['chá', 'chá', 'água'],
        },
      },
      { hoje: HOJE_RECUPERAR }
    );
    const { caderno: refeito, perdas } = await doPdf(pdfDoCaderno(c, { rasterizar }));
    expect(refeito.sessoes[0].conteudo.itens).toEqual(['tea', 'water']);
    expect(refeito.sessoes[0].conteudo.traducao).toBeUndefined();
    expect(perdas).toEqual(
      expect.arrayContaining([
        PERDAS.itensImagem.replace('{n}', '1').replace('{itens}', '1'),
        PERDAS.traducaoLicao.replace('{n}', '1'),
      ])
    );
  });

  test('todas as lições em imagem: recusa com a explicação', async () => {
    const c = criarNovoCaderno(
      { titulo: 'Japonês', idioma: 'ja-JP' },
      { conteudo: { tipo: TIPOS.FRASES, idioma: 'ja-JP', itens: materiais['ja-JP'] } },
      { hoje: HOJE_RECUPERAR }
    );
    expect(await motivoDoErro(doPdf(pdfDoCaderno(c, { rasterizar })))).toBe('semLicoes');
  });
});

describe('recusas', () => {
  test('PDF sem texto (digitalizado ou só imagem)', async () => {
    const doc = new jsPDF();
    doc.addImage(PIXEL, 'PNG', 10, 10, 100, 100);
    expect(await motivoDoErro(doPdf(new Uint8Array(doc.output('arraybuffer'))))).toBe('semTexto');
  });

  test('PDF que não é um Caderno', async () => {
    const doc = new jsPDF();
    doc.text('Uma lista de compras', 20, 20);
    expect(await motivoDoErro(doPdf(new Uint8Array(doc.output('arraybuffer'))))).toBe(
      'naoReconhecido'
    );
  });

  test('PDF com rótulos de lição, mas sem a identificação do Caderno', async () => {
    const doc = new jsPDF();
    doc.text('LIÇÃO 1 · PALAVRAS', 20, 20);
    doc.text('CADERNO DE ESTUDOS', 20, 40);
    expect(await motivoDoErro(doPdf(new Uint8Array(doc.output('arraybuffer'))))).toBe(
      'naoReconhecido'
    );
  });

  test('capa em formato que o app não reabre fica de fora', () => {
    const bytes = epubAlterado((arquivos, texto) => {
      const capa = Object.keys(arquivos).find((c) => /capa\.xhtml$/.test(c));
      arquivos[capa] = fflate.strToU8(
        texto(capa).replace(/<body([^>]*)>/, '<body$1><img src="capa.gif" alt=""/>')
      );
    });
    expect(doEpub(bytes).caderno.imagemCapa).toBeUndefined();
  });

  test('arquivos corrompidos', async () => {
    const lixo = new TextEncoder().encode('isto não é um arquivo');
    expect(await motivoDoErro(doPdf(lixo))).toBe('naoReconhecido');
    expect(await motivoDoErro(Promise.resolve().then(() => doEpub(lixo)))).toBe('naoReconhecido');
  });

  test('EPUB sem lições do Caderno', async () => {
    const vazio = fflate.zipSync({
      mimetype: fflate.strToU8('application/epub+zip'),
      'META-INF/container.xml': fflate.strToU8(
        '<?xml version="1.0"?><container><rootfiles><rootfile full-path="c.opf"/></rootfiles></container>'
      ),
      'c.opf': fflate.strToU8('<?xml version="1.0"?><package><manifest/><spine/></package>'),
    });
    expect(await motivoDoErro(Promise.resolve().then(() => doEpub(vazio)))).toBe('naoReconhecido');
  });

  /** EPUB do app com os arquivos alterados à mão. */
  function epubAlterado(alterar) {
    const arquivos = fflate.unzipSync(epubDoCaderno());
    const texto = (caminho) => new TextDecoder().decode(arquivos[caminho]);
    alterar(arquivos, texto);
    return fflate.zipSync(arquivos);
  }

  test('EPUB sem os capítulos das lições', async () => {
    const bytes = epubAlterado((arquivos, texto) => {
      const opf = Object.keys(arquivos).find((c) => c.endsWith('.opf'));
      arquivos[opf] = fflate.strToU8(texto(opf).replace(/<itemref idref="sessao[^>]*>/g, ''));
    });
    expect(await motivoDoErro(Promise.resolve().then(() => doEpub(bytes)))).toBe('naoReconhecido');
  });

  test('EPUB com um capítulo quebrado: as outras lições voltam', () => {
    const bytes = epubAlterado((arquivos) => {
      const capitulo = Object.keys(arquivos).find((c) => /sessao-1\.xhtml$/.test(c));
      arquivos[capitulo] = fflate.strToU8('<html><p>sem corpo & quebrado');
    });
    const { resumo } = doEpub(bytes);
    expect(resumo).toMatchObject({ licoes: 4, total: 4 });
  });

  test('lição sem cabeçalho reconhecido não entra no Caderno refeito', () => {
    const extraido = extrairCadernoEpub(fflate.unzipSync(epubDoCaderno()));
    extraido.licoes[0].dataCriacao = null;
    const { caderno: refeito, perdas } = montarCadernoRecuperado(extraido, {
      hoje: HOJE_RECUPERAR,
    });
    expect(refeito.sessoes).toHaveLength(4);
    expect(perdas).toContain(PERDAS.licaoNaoLida.replace('{n}', '1'));
  });
});

describe('arquivos passados por outros programas', () => {
  /** "Imprimir como PDF": outra página, outra escala e outra margem. */
  async function impresso(bytes, escala, dx, dy) {
    const pdf = await pdfjsLib.getDocument({ data: bytes, verbosity: 0 }).promise;
    return {
      numPages: pdf.numPages,
      async getPage(numero) {
        const pagina = await pdf.getPage(numero);
        const altura = pagina.view[3];
        return {
          view: [0, 0, 612, 792],
          async getTextContent() {
            const { items } = await pagina.getTextContent();
            return {
              items: items.map((item) => {
                const [a, b, c, d, x, y] = item.transform;
                return {
                  ...item,
                  transform: [
                    a * escala,
                    b * escala,
                    c * escala,
                    d * escala,
                    x * escala + dx,
                    792 - ((altura - y) * escala + dy),
                  ],
                };
              }),
            };
          },
        };
      },
    };
  }

  test.each([
    [0.93, 14, 20],
    [1.1, -5, 3],
    [0.8, 40, 60],
  ])('"imprimir como PDF" (escala %s): a mesma fidelidade', async (escala, dx, dy) => {
    const pdf = await impresso(pdfDoCaderno(), escala, dx, dy);
    const { caderno: refeito } = montarCadernoRecuperado(await extrairCadernoPdf(pdf), {
      hoje: HOJE_RECUPERAR,
    });
    expect(medirFidelidade(caderno, refeito).diferentes).toEqual(DIFERENCA_ESPERADA);
  });

  // Arquivos convertidos de verdade pelo Calibre 8 (ebook-convert), a partir do Caderno
  // leve de `fixtures/recuperar/caderno.json`.
  const original = JSON.parse(
    readFileSync(new URL('./fixtures/recuperar/caderno.json', import.meta.url))
  );

  test('Calibre EPUB → EPUB: 98%, como o original', () => {
    const { caderno: refeito } = doEpub(fixture('calibre-epub-para-epub.epub'));
    const medida = medirFidelidade(original, refeito);
    expect(medida.diferentes).toEqual(DIFERENCA_ESPERADA);
    expect(medida.fidelidade).toBe(98);
  });

  test('Calibre PDF → EPUB: o desenho muda e a recuperação é recusada', async () => {
    expect(
      await motivoDoErro(
        Promise.resolve().then(() => doEpub(fixture('calibre-pdf-para-epub.epub')))
      )
    ).toBe('naoReconhecido');
  });
});

describe('serviço da tela', () => {
  const arquivo = (bytes, name) => ({ name, arrayBuffer: async () => bytes.buffer });

  test('EPUB: carrega o fflate e lê o EPUB', async () => {
    const resultado = await refazerJsonDoCaderno(arquivo(epubDoCaderno(), 'c.epub'), {
      hoje: HOJE_RECUPERAR,
      carregarZip: async () => fflate,
      carregarPdfJs: async () => {
        throw new Error('não deveria carregar o pdf.js');
      },
    });
    expect(resultado.resumo.licoes).toBe(5);
  });

  test('PDF: carrega o pdf.js e passa o idioma das perdas', async () => {
    const resultado = await refazerJsonDoCaderno(arquivo(pdfDoCaderno(), 'c.pdf'), {
      hoje: HOJE_RECUPERAR,
      idioma: 'es-ES',
      copiaQuebrada: true,
      carregarPdfJs: async () => pdfjsLib,
    });
    expect(resultado.perdas[0]).toBe(traduzir(PERDAS_SEMPRE[0], 'es-ES'));
    expect(resultado.caderno.copiaQuebradaEm).toBe('2026-12-05');
  });
});

describe('Caderno com capa, títulos de seção, detalhes longos e dias antigos', () => {
  const longo =
    'A long context sentence that keeps going and going so that the line has to wrap onto another line in both formats.';
  let variado = criarNovoCaderno(
    { titulo: 'Viagem longa', idioma: 'en-US', criador: 'Bia', imagemCapa: PIXEL },
    {
      conteudo: {
        tipo: TIPOS.PALAVRAS,
        idioma: 'en-US',
        titulo: 'Detalhes',
        itens: ['journey', 'platform'],
        contextos: [longo, ''],
        significados: ['viagem', 'plataforma'],
      },
    },
    { hoje: new Date(2026, 11, 1) }
  );
  variado = incrementarSessao(
    variado,
    {
      conteudo: {
        tipo: TIPOS.TEXTO,
        idioma: 'en-US',
        titulo: 'Com seções',
        texto:
          'We arrived at the station early.\nThe Journey\nThe train left at noon and the trip was long.',
        traducao:
          'Chegamos cedo à estação.\nA Viagem\nO trem saiu ao meio-dia e a viagem foi longa.',
      },
    },
    { hoje: new Date(2026, 11, 2) }
  );
  variado = validarCaderno({
    ...variado,
    dataCriacao: '2026-01-05',
    diasEstudo: ['2026-01-05', '2026-03-10', ...variado.diasEstudo],
  });

  test.each(['EPUB', 'PDF'])(
    '%s: títulos de seção, detalhes longos e dias antigos',
    async (formato) => {
      const { caderno: refeito, perdas } =
        formato === 'EPUB' ? doEpub(epubDoCaderno(variado)) : await doPdf(pdfDoCaderno(variado));
      // O dia 10/03 fica antes do calendário e se perde; o da criação é garantido.
      expect(medirFidelidade(variado, refeito).diferentes).toEqual(['caderno.diasEstudo']);
      expect(refeito.diasEstudo).toEqual(variado.diasEstudo.filter((d) => d !== '2026-03-10'));
      expect(perdas).toContain(PERDAS.dias.replace('{total}', '4').replace('{n}', '3'));
      expect(refeito.criador).toBe('Bia');
      // No EPUB a capa volta; no PDF ela entra na lista de perdas.
      if (formato === 'EPUB') expect(refeito.imagemCapa).toBe(variado.imagemCapa);
      else expect(refeito.imagemCapa).toBeUndefined();
    }
  );
});
