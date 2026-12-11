/**
 * Geração dos PDFs de estudo (palavras, frases e textos).
 *
 * Cada PDF tem um layout legível para impressão e, nas propriedades do
 * documento, o pacote de dados que permite ao app reabri-lo para revisão.
 */

import { APP, LANGUAGES, TYPES, typeName } from '../config.js';
import { fileTimestamp, formatShortDate, slug } from '../core/utils.js';
import { countWords, splitForReading, looksLikeTitle } from '../text/extract.js';
import { translate } from '../services/i18n.js';
import { encodePackage } from './format.js';
import { getJsPdf } from './libs.js';
import { createRasterizer } from './raster.js';

export const A4 = { largura: 210, altura: 297 };
export const MARGIN = 18;
export const CONTENT_WIDTH = A4.largura - MARGIN * 2;
const RODAPE = 14;
const MM_POR_PT = 25.4 / 72;

export const COLOR = {
  primaria: [109, 40, 217],
  primariaClara: [237, 233, 254],
  texto: [17, 24, 39],
  suave: [100, 116, 139],
  linha: [226, 232, 240],
  fundo: [248, 250, 252],
  revisar: [194, 65, 12],
  revisarFundo: [255, 237, 213],
  branco: [255, 255, 255],
};

const SUBSTITUICOES = [
  [/[\u2018\u2019\u201A\u2032]/g, "'"],
  [/[\u201C\u201D\u201E\u2033]/g, '"'],
  [/[\u2013\u2014\u2212]/g, '-'],
  [/…/g, '...'],
  [/[\u2022\u25CF]/g, '·'],
  [/[\u00A0\u2007\u202F]/g, ' '],
  [/[\u200B-\u200D\uFEFF]/g, ''],
];

// Caracteres que as fontes padrão do PDF (Latin-1) não conseguem desenhar.
const FORA_DO_LATIN1 = /[^\t\n\r\x20-\x7E\xA0-\xFF]/;
const FORA_DO_LATIN1_GLOBAL = new RegExp(FORA_DO_LATIN1.source, 'g');

/** Adapta o texto às fontes padrão do PDF (Latin-1). */
export function toLatin1(texto) {
  let resultado = String(texto ?? '');
  for (const [regex, troca] of SUBSTITUICOES) resultado = resultado.replace(regex, troca);
  return resultado;
}

export function fitsLatin1(texto) {
  return !FORA_DO_LATIN1.test(toLatin1(texto));
}

export function pdfFileName(pacote, data = new Date()) {
  const prefixo = {
    [TYPES.PALAVRAS]: 'palavras',
    [TYPES.FRASES]: 'frases',
    [TYPES.TEXTO]: 'texto',
  }[pacote.tipo];
  return `${prefixo}_${slug(pacote.titulo, 30)}_${fileTimestamp(data)}.pdf`;
}

export function label(texto, pacote) {
  return translate(texto, pacote.idiomaInterface || 'pt-BR');
}

function nomeTipoPdf(pacote, plural = true) {
  return label(typeName(pacote.tipo, { plural }), pacote);
}

export function pdfDate(data, pacote) {
  return formatShortDate(data, pacote.idiomaInterface || 'pt-BR');
}

export class Writer {
  constructor(doc, rasterizar) {
    this.doc = doc;
    this.rasterizar = rasterizar;
    this.y = MARGIN;
  }

  get limite() {
    return A4.altura - MARGIN - RODAPE;
  }

  novaPagina() {
    this.doc.addPage();
    this.y = MARGIN;
  }

  garantirEspaco(altura) {
    if (this.y + altura > this.limite) this.novaPagina();
  }

  fonte({ tamanho = 11, negrito = false, cor = COLOR.texto } = {}) {
    this.doc.setFont('helvetica', negrito ? 'bold' : 'normal');
    this.doc.setFontSize(tamanho);
    this.doc.setTextColor(...cor);
  }

  /**
   * Prepara um bloco de texto com quebra de linha, devolvendo a altura (mm)
   * e uma função para desenhá-lo. Usa imagem quando o texto não cabe em Latin-1.
   */
  bloco(
    texto,
    {
      tamanho = 11,
      negrito = false,
      cor = COLOR.texto,
      largura = CONTENT_WIDTH,
      alturaLinha = 1.4,
    } = {}
  ) {
    const doc = this.doc;
    if (!fitsLatin1(texto) && this.rasterizar) {
      const img = this.rasterizar(texto, {
        tamanhoPt: tamanho,
        larguraMm: largura,
        cor,
        negrito,
        alturaLinha,
      });
      return {
        altura: img.alturaMm,
        largura: img.larguraTextoMm ?? img.larguraMm,
        desenhar: (x, y) => doc.addImage(img.imagem, 'PNG', x, y, img.larguraMm, img.alturaMm),
      };
    }
    this.fonte({ tamanho, negrito, cor });
    const linhas = doc.splitTextToSize(
      toLatin1(texto).replace(FORA_DO_LATIN1_GLOBAL, '?'),
      largura
    );
    const passo = tamanho * MM_POR_PT * alturaLinha;
    return {
      altura: linhas.length * passo,
      largura: Math.max(0, ...linhas.map((linha) => doc.getTextWidth(linha))),
      desenhar: (x, y) => {
        this.fonte({ tamanho, negrito, cor });
        linhas.forEach((linha, i) => doc.text(linha, x, y + i * passo, { baseline: 'top' }));
      },
    };
  }
}

function desenharCabecalho(esc, pacote, hoje) {
  const { doc } = esc;
  const idioma = LANGUAGES[pacote.idioma];
  const locale = pacote.idiomaInterface || 'pt-BR';

  doc.setFillColor(...COLOR.primaria);
  doc.rect(0, 0, A4.largura, 34, 'F');

  // O título ocupa uma única linha no cabeçalho; títulos longos são abreviados.
  const textoTitulo =
    pacote.titulo.length > 48 ? `${pacote.titulo.slice(0, 47).trimEnd()}…` : pacote.titulo;
  const titulo = esc.bloco(textoTitulo, {
    tamanho: 20,
    negrito: true,
    cor: COLOR.branco,
    alturaLinha: 1.2,
  });
  titulo.desenhar(MARGIN, 9);

  const tipo = nomeTipoPdf(pacote, pacote.tipo !== TYPES.TEXTO).toLocaleUpperCase(locale);
  const subtitulo = esc.bloco(`${tipo} · ${label(idioma?.nome || pacote.idioma, pacote)}`, {
    tamanho: 10,
    cor: [221, 214, 254],
    largura: CONTENT_WIDTH,
  });
  subtitulo.desenhar(MARGIN, 9 + Math.min(titulo.altura, 9) + 3);

  // Faixa de informações
  esc.y = 42;
  const quantidade =
    pacote.tipo === TYPES.TEXTO
      ? `${countWords(pacote.texto)} ${label('palavras', pacote)}`
      : `${pacote.itens.length} ${nomeTipoPdf(pacote, true)}`;
  const info = [
    [label('Gerado em', pacote), pdfDate(hoje, pacote)],
    [label('Conteúdo', pacote), quantidade],
    [label('Revisar em', pacote), pacote.revisao ? pdfDate(pacote.revisao.revisarEm, pacote) : '—'],
  ];
  doc.setFillColor(...COLOR.fundo);
  doc.setDrawColor(...COLOR.linha);
  doc.roundedRect(MARGIN, esc.y, CONTENT_WIDTH, 15, 2.5, 2.5, 'FD');
  const larguraColuna = CONTENT_WIDTH / info.length;
  info.forEach(([rotulo, valor], i) => {
    const x = MARGIN + 5 + i * larguraColuna;
    esc
      .bloco(rotulo.toLocaleUpperCase(locale), {
        tamanho: 7.5,
        cor: COLOR.suave,
        largura: larguraColuna - 8,
      })
      .desenhar(x, esc.y + 3.5);
    esc
      .bloco(valor, {
        tamanho: 10.5,
        negrito: true,
        largura: larguraColuna - 8,
      })
      .desenhar(x, esc.y + 8);
  });
  esc.y += 23;
}

function detalhesDoItem(esc, indice, metadados, largura, pacote) {
  const { contextos = [], significados = [], notas = [], progresso = [] } = metadados;
  const linhas = [
    contextos[indice] ? `${label('Contexto', pacote)}: ${contextos[indice]}` : '',
    significados[indice] ? `${label('Significado', pacote)}: ${significados[indice]}` : '',
    notas[indice] ? `${label('Nota', pacote)}: ${notas[indice]}` : '',
  ];
  const revisao = progresso[indice];
  if (revisao) {
    if (revisao.nivel === 'fraca') {
      linhas.push(
        `${label('Revisar', pacote).toLocaleUpperCase(pacote.idiomaInterface || 'pt-BR')}: ${label('este item precisa de mais prática.', pacote)}`
      );
    }
    linhas.push(
      [
        revisao.revisadoEm
          ? `${label('Última revisão', pacote)}: ${pdfDate(revisao.revisadoEm, pacote)}`
          : '',
        revisao.revisarEm
          ? `${label('Revisar em', pacote)}: ${pdfDate(revisao.revisarEm, pacote)}`
          : '',
        revisao.nivel
          ? `${label('Nível de dificuldade', pacote)}: ${label(revisao.nivel === 'fraca' ? 'Fraca' : 'Forte', pacote)}`
          : '',
      ]
        .filter(Boolean)
        .join(' · ')
    );
  }
  return linhas.filter(Boolean).map((linha) =>
    esc.bloco(linha, {
      tamanho: 9,
      negrito: linha.startsWith(
        label('Revisar', pacote).toLocaleUpperCase(pacote.idiomaInterface || 'pt-BR')
      ),
      cor: linha.startsWith(
        label('Revisar', pacote).toLocaleUpperCase(pacote.idiomaInterface || 'pt-BR')
      )
        ? COLOR.revisar
        : COLOR.suave,
      largura,
      alturaLinha: 1.3,
    })
  );
}

function desenharPalavras(esc, itens, metadados = {}, pacote) {
  const temDetalhes = ['contextos', 'significados', 'notas', 'progresso'].some((campo) =>
    metadados[campo]?.some(Boolean)
  );
  if (temDetalhes) {
    const { doc } = esc;
    itens.forEach((item, i) => {
      const larguraTexto = CONTENT_WIDTH - 18;
      const palavra = esc.bloco(item, {
        tamanho: 11.5,
        negrito: true,
        largura: larguraTexto,
        alturaLinha: 1.25,
      });
      const detalhes = detalhesDoItem(esc, i, metadados, larguraTexto, pacote);
      const alturaDetalhes = detalhes.reduce((altura, bloco) => altura + bloco.altura + 1, 0);
      const altura = palavra.altura + alturaDetalhes + 5;
      const revisar = metadados.progresso?.[i]?.nivel === 'fraca';
      esc.garantirEspaco(altura);
      doc.setFillColor(...(revisar ? COLOR.revisarFundo : COLOR.fundo));
      doc.roundedRect(MARGIN, esc.y - 1, CONTENT_WIDTH, altura, 2, 2, 'F');
      esc.fonte({ tamanho: 9, negrito: true, cor: COLOR.primaria });
      doc.text(`${i + 1}.`, MARGIN + 7, esc.y + 0.4, { baseline: 'top' });
      palavra.desenhar(MARGIN + 12, esc.y);
      let yDetalhe = esc.y + palavra.altura + 1.5;
      detalhes.forEach((bloco) => {
        bloco.desenhar(MARGIN + 12, yDetalhe);
        yDetalhe += bloco.altura + 1;
      });
      esc.y += altura + 1.5;
    });
    return;
  }

  const { doc } = esc;
  const colunas = 3;
  const larguraColuna = CONTENT_WIDTH / colunas;
  const larguraTexto = larguraColuna - 12;
  let i = 0;
  while (i < itens.length) {
    const linha = itens.slice(i, i + colunas).map((item, k) => ({
      numero: i + k + 1,
      bloco: esc.bloco(item, { tamanho: 11.5, largura: larguraTexto, alturaLinha: 1.25 }),
    }));
    const altura = Math.max(...linha.map((c) => c.bloco.altura)) + 3.2;
    esc.garantirEspaco(altura);
    if ((i / colunas) % 2 === 0) {
      doc.setFillColor(...COLOR.fundo);
      doc.rect(MARGIN, esc.y - 1.2, CONTENT_WIDTH, altura, 'F');
    }
    linha.forEach((celula, k) => {
      const x = MARGIN + k * larguraColuna + 2;
      esc.fonte({ tamanho: 9, negrito: true, cor: COLOR.primaria });
      doc.text(`${celula.numero}.`, x + 7, esc.y + 0.4, { baseline: 'top', align: 'right' });
      celula.bloco.desenhar(x + 9, esc.y);
    });
    esc.y += altura;
    i += colunas;
  }
}

function desenharFrases(esc, itens, metadados = {}, pacote) {
  const { doc } = esc;
  itens.forEach((item, i) => {
    const bloco = esc.bloco(item, { tamanho: 12, largura: CONTENT_WIDTH - 12, alturaLinha: 1.4 });
    const detalhes = detalhesDoItem(esc, i, metadados, CONTENT_WIDTH - 12, pacote);
    const alturaDetalhes = detalhes.reduce((altura, detalhe) => altura + detalhe.altura + 1, 0);
    const altura = bloco.altura + alturaDetalhes + 5;
    const revisar = metadados.progresso?.[i]?.nivel === 'fraca';
    esc.garantirEspaco(altura);
    doc.setFillColor(...(revisar ? COLOR.revisarFundo : COLOR.primariaClara));
    doc.circle(MARGIN + 3.6, esc.y + 2.4, 3.6, 'F');
    esc.fonte({ tamanho: 8.5, negrito: true, cor: revisar ? COLOR.revisar : COLOR.primaria });
    doc.text(revisar ? '!' : String(i + 1), MARGIN + 3.6, esc.y + 2.4, {
      baseline: 'middle',
      align: 'center',
    });
    bloco.desenhar(MARGIN + 11, esc.y);
    let yDetalhe = esc.y + bloco.altura + 1.5;
    detalhes.forEach((detalhe) => {
      detalhe.desenhar(MARGIN + 11, yDetalhe);
      yDetalhe += detalhe.altura + 1;
    });
    esc.y += altura;
    if (i < itens.length - 1) {
      doc.setDrawColor(...COLOR.linha);
      doc.line(MARGIN + 11, esc.y - 2.5, MARGIN + CONTENT_WIDTH, esc.y - 2.5);
    }
  });
}

function desenharTextoMarcado(esc, texto, idioma, marcacoesTexto, pacote) {
  const original = String(texto).replace(/\r\n?/g, '\n');
  const trechos = splitForReading(original, { idioma });
  const marcacoes = new Set(marcacoesTexto);
  let indiceTrecho = 0;
  let inicioParagrafo = 0;

  for (const [i, paragrafo] of original.split('\n').entries()) {
    const fimParagrafo = inicioParagrafo + paragrafo.length;
    if (!paragrafo.trim()) {
      esc.y += 3;
      inicioParagrafo = fimParagrafo + 1;
      continue;
    }

    while (indiceTrecho < trechos.length && trechos[indiceTrecho].inicio < inicioParagrafo) {
      indiceTrecho++;
    }
    const partes = [];
    while (indiceTrecho < trechos.length && trechos[indiceTrecho].inicio < fimParagrafo) {
      partes.push({ ...trechos[indiceTrecho], indice: indiceTrecho });
      indiceTrecho++;
    }
    const temRevisao = partes.some((parte) => marcacoes.has(parte.indice));

    if (i > 0 && looksLikeTitle(paragrafo) && !temRevisao) {
      const titulo = esc.bloco(paragrafo, { tamanho: 13, negrito: true, cor: COLOR.primaria });
      esc.y += 2;
      esc.garantirEspaco(titulo.altura + 12);
      titulo.desenhar(MARGIN, esc.y);
      esc.y += titulo.altura + 2;
      inicioParagrafo = fimParagrafo + 1;
      continue;
    }

    if (!temRevisao) {
      const bloco = esc.bloco(paragrafo, { tamanho: 11.5, alturaLinha: 1.55 });
      if (bloco.altura <= esc.limite - MARGIN) {
        esc.garantirEspaco(bloco.altura);
        bloco.desenhar(MARGIN, esc.y);
        esc.y += bloco.altura + 2.5;
      } else {
        for (const frase of partes) {
          const parte = esc.bloco(original.slice(frase.inicio, frase.fim), {
            tamanho: 11.5,
            alturaLinha: 1.55,
          });
          esc.garantirEspaco(parte.altura);
          parte.desenhar(MARGIN, esc.y);
          esc.y += parte.altura;
        }
        esc.y += 2.5;
      }
      inicioParagrafo = fimParagrafo + 1;
      continue;
    }

    for (const parte of partes) {
      const textoTrecho = original.slice(parte.inicio, parte.fim);
      const bloco = esc.bloco(textoTrecho, { tamanho: 11.5, alturaLinha: 1.55 });
      if (marcacoes.has(parte.indice)) {
        const altura = bloco.altura + 9;
        esc.garantirEspaco(altura);
        esc.doc.setFillColor(...COLOR.revisarFundo);
        esc.doc.roundedRect(MARGIN, esc.y - 1, CONTENT_WIDTH, altura, 2, 2, 'F');
        const revisao = esc.bloco(
          label('Revisar', pacote).toLocaleUpperCase(pacote.idiomaInterface || 'pt-BR'),
          { tamanho: 8, negrito: true, cor: COLOR.revisar }
        );
        revisao.desenhar(MARGIN + 4, esc.y + 1);
        bloco.desenhar(MARGIN + 4, esc.y + 4);
        esc.y += altura + 2.5;
      } else {
        esc.garantirEspaco(bloco.altura);
        bloco.desenhar(MARGIN, esc.y);
        esc.y += bloco.altura + 1;
      }
    }
    esc.y += 1.5;
    inicioParagrafo = fimParagrafo + 1;
  }
}

function desenharTexto(esc, texto, { idioma, marcacoesTexto = [], pacote } = {}) {
  if (marcacoesTexto.length) {
    desenharTextoMarcado(esc, texto, idioma, marcacoesTexto, pacote);
    return;
  }
  const paragrafos = String(texto).replace(/\r/g, '').split(/\n/);
  for (const [i, paragrafo] of paragrafos.entries()) {
    if (!paragrafo.trim()) {
      esc.y += 3;
      continue;
    }
    // Títulos de seção (textos longos são divididos em seções) em destaque.
    if (i > 0 && looksLikeTitle(paragrafo)) {
      const titulo = esc.bloco(paragrafo, { tamanho: 13, negrito: true, cor: COLOR.primaria });
      esc.y += 2;
      esc.garantirEspaco(titulo.altura + 12); // não deixa o título sozinho no fim da página
      titulo.desenhar(MARGIN, esc.y);
      esc.y += titulo.altura + 2;
      continue;
    }
    // Parágrafos longos são divididos linha a linha para quebrar páginas corretamente.
    const bloco = esc.bloco(paragrafo, { tamanho: 11.5, alturaLinha: 1.55 });
    if (bloco.altura <= esc.limite - MARGIN) {
      esc.garantirEspaco(bloco.altura);
      bloco.desenhar(MARGIN, esc.y);
      esc.y += bloco.altura + 2.5;
      continue;
    }
    const frases = paragrafo.match(/[^.!?。！？]+[.!?。！？]*\s*/gu) || [paragrafo];
    for (const frase of frases) {
      const parte = esc.bloco(frase, { tamanho: 11.5, alturaLinha: 1.55 });
      esc.garantirEspaco(parte.altura);
      parte.desenhar(MARGIN, esc.y);
      esc.y += parte.altura;
    }
    esc.y += 2.5;
  }
}

function desenharTextoAlinhado(esc, pacote) {
  const trechos = splitForReading(pacote.texto, {
    idioma: pacote.idiomaOrigem || pacote.idioma,
  });
  const larguraColuna = (CONTENT_WIDTH - 8) / 2;
  const marcacoes = new Set(pacote.marcacoesTexto || []);

  trechos.forEach((trecho, indice) => {
    const original = pacote.texto.slice(trecho.inicio, trecho.fim);
    const traducao = pacote.traducaoAlinhada[indice];
    const blocoOriginal = esc.bloco(original, {
      tamanho: 10.5,
      largura: larguraColuna,
      alturaLinha: 1.4,
    });
    const blocoTraducao = esc.bloco(traducao, {
      tamanho: 10.5,
      largura: larguraColuna,
      alturaLinha: 1.4,
    });
    const altura = Math.max(blocoOriginal.altura, blocoTraducao.altura) + 10;
    esc.garantirEspaco(altura + 2);

    if (marcacoes.has(indice)) {
      esc.doc.setFillColor(...COLOR.revisarFundo);
      esc.doc.roundedRect(MARGIN, esc.y - 1, CONTENT_WIDTH, altura + 1, 2, 2, 'F');
      esc
        .bloco(label('Revisar', pacote).toLocaleUpperCase(pacote.idiomaInterface || 'pt-BR'), {
          tamanho: 7.5,
          negrito: true,
          cor: COLOR.revisar,
        })
        .desenhar(MARGIN + 3, esc.y);
    }

    esc.fonte({ tamanho: 8, negrito: true, cor: COLOR.suave });
    esc
      .bloco(label('Original', pacote), { tamanho: 8, negrito: true, cor: COLOR.suave })
      .desenhar(MARGIN + 3, esc.y + 3);
    esc
      .bloco(label('Tradução', pacote), { tamanho: 8, negrito: true, cor: COLOR.suave })
      .desenhar(MARGIN + larguraColuna + 8, esc.y + 3);
    blocoOriginal.desenhar(MARGIN + 3, esc.y + 7);
    blocoTraducao.desenhar(MARGIN + larguraColuna + 8, esc.y + 7);
    esc.y += altura + 2;
  });
}

/**
 * Tradução no fim do arquivo, numa página própria, para revisar
 * rápido. Listas usam a mesma numeração do original; textos, os mesmos parágrafos.
 */
function desenharTraducao(esc, pacote) {
  esc.novaPagina();
  const codigoDestino = pacote.idiomaDestino || 'pt-BR';
  const idiomaDestino = label(LANGUAGES[codigoDestino]?.nome || codigoDestino, pacote);
  const titulo = esc.bloco(`${label('Tradução', pacote)} (${idiomaDestino})`, {
    tamanho: 16,
    negrito: true,
    cor: COLOR.primaria,
  });
  titulo.desenhar(MARGIN, esc.y);
  esc.y += titulo.altura + 2;
  const descricao =
    pacote.tipo === TYPES.TEXTO
      ? label('Os parágrafos e títulos estão na mesma ordem do texto original.', pacote)
      : label('Os números seguem a mesma ordem da lista original.', pacote);
  const blocoDescricao = esc.bloco(descricao, {
    tamanho: 9.5,
    cor: COLOR.suave,
  });
  blocoDescricao.desenhar(MARGIN, esc.y);
  esc.y += blocoDescricao.altura + 2;
  esc.doc.setDrawColor(...COLOR.linha);
  esc.doc.line(MARGIN, esc.y, MARGIN + CONTENT_WIDTH, esc.y);
  esc.y += 6;
  if (pacote.tipo === TYPES.PALAVRAS) desenharPalavras(esc, pacote.traducao, {}, pacote);
  else if (pacote.tipo === TYPES.FRASES) desenharFrases(esc, pacote.traducao, {}, pacote);
  else desenharTexto(esc, pacote.traducao, { idioma: pacote.idiomaDestino, pacote });
}

function desenharLegendaRevisao(esc, pacote) {
  const texto = `${label('Revisar', pacote).toLocaleUpperCase(pacote.idiomaInterface || 'pt-BR')}: ${label('itens destacados precisam de atenção na próxima revisão.', pacote)}`;
  const bloco = esc.bloco(texto, {
    tamanho: 8.5,
    negrito: true,
    cor: COLOR.revisar,
    largura: CONTENT_WIDTH - 8,
  });
  const altura = Math.max(8, bloco.altura + 4);
  esc.garantirEspaco(altura);
  esc.doc.setFillColor(...COLOR.revisarFundo);
  esc.doc.roundedRect(MARGIN, esc.y, CONTENT_WIDTH, altura, 2, 2, 'F');
  bloco.desenhar(MARGIN + 4, esc.y + 2);
  esc.y += altura + 3;
}

function desenharFavoritos(esc, pacote) {
  const favoritos = pacote.itens.flatMap((item, indice) =>
    pacote.favoritos?.[indice] ? [item] : []
  );
  if (!favoritos.length) return;

  esc.novaPagina();
  const titulo = esc.bloco(label('Minhas palavras importantes', pacote), {
    tamanho: 16,
    negrito: true,
    cor: COLOR.primaria,
  });
  titulo.desenhar(MARGIN, esc.y);
  esc.y += titulo.altura + 4;
  favoritos.forEach((item, indice) => {
    const bloco = esc.bloco(item, { tamanho: 11.5, negrito: true, largura: CONTENT_WIDTH - 12 });
    esc.garantirEspaco(bloco.altura + 5);
    esc.doc.setFillColor(...COLOR.primariaClara);
    esc.doc.roundedRect(MARGIN, esc.y - 1, CONTENT_WIDTH, bloco.altura + 4, 2, 2, 'F');
    esc.fonte({ tamanho: 9, negrito: true, cor: COLOR.primaria });
    esc.doc.text(`${indice + 1}.`, MARGIN + 4, esc.y, { baseline: 'top' });
    bloco.desenhar(MARGIN + 12, esc.y);
    esc.y += bloco.altura + 5;
  });
}

/** Atribuição da fonte (exigida, por exemplo, pela licença CC BY-SA da Wikipédia). */
function desenharFonte(esc, fonte, pacote) {
  const partes = [`${label('Fonte', pacote)}: ${fonte.nome || ''}`.trim()];
  if (fonte.titulo) partes.push(`"${fonte.titulo}"`);
  if (fonte.licenca) partes.push(`${label('Licença', pacote)} ${fonte.licenca}`);
  const bloco = esc.bloco(`${partes.join(' — ')}${fonte.url ? `\n${fonte.url}` : ''}`, {
    tamanho: 8.5,
    cor: COLOR.suave,
    alturaLinha: 1.35,
  });
  esc.y += 3;
  esc.garantirEspaco(bloco.altura);
  bloco.desenhar(MARGIN, esc.y);
  if (fonte.url) {
    esc.doc.link(MARGIN, esc.y, CONTENT_WIDTH, bloco.altura, { url: fonte.url });
  }
  esc.y += bloco.altura;
}

function desenharDicaRevisao(esc, pacote) {
  const { doc } = esc;
  const titulo = esc.bloco(label('Como revisar este arquivo', pacote), {
    tamanho: 9.5,
    negrito: true,
    cor: COLOR.primaria,
    largura: CONTENT_WIDTH - 10,
  });
  const instrucao = esc.bloco(
    label('Abra o Aprendendo Palavras, escolha "Revisar arquivo" e selecione este PDF.', pacote),
    { tamanho: 9, cor: COLOR.texto, largura: CONTENT_WIDTH - 10 }
  );
  const altura = Math.max(16, titulo.altura + instrucao.altura + 7);
  esc.y += 4;
  esc.garantirEspaco(altura);
  doc.setFillColor(...COLOR.primariaClara);
  doc.roundedRect(MARGIN, esc.y, CONTENT_WIDTH, altura, 2.5, 2.5, 'F');
  titulo.desenhar(MARGIN + 5, esc.y + 2.5);
  instrucao.desenhar(MARGIN + 5, esc.y + titulo.altura + 3.5);
  esc.y += altura;
}

function desenharChecklistEstudo(esc, pacote) {
  const { doc } = esc;
  const itens = [
    'Estudei',
    'Compreendi sem consultar',
    'Lembrei sem consultar',
    'Preciso revisar novamente',
  ];
  const titulo = label('Checklist da revisão — marque durante o estudo', pacote);
  const nota = label('As marcações manuais não atualizam os metadados do arquivo.', pacote);
  const altura = 25;
  const larguraColuna = CONTENT_WIDTH / 2;
  esc.garantirEspaco(altura);
  doc.setFillColor(...COLOR.fundo);
  doc.roundedRect(MARGIN, esc.y, CONTENT_WIDTH, altura, 2.5, 2.5, 'F');
  esc
    .bloco(titulo, { tamanho: 9, negrito: true, cor: COLOR.primaria, largura: CONTENT_WIDTH - 8 })
    .desenhar(MARGIN + 4, esc.y + 2);
  itens.forEach((item, indice) => {
    const coluna = indice % 2;
    const linha = Math.floor(indice / 2);
    const x = MARGIN + 4 + coluna * larguraColuna;
    const y = esc.y + 8 + linha * 5;
    doc.setDrawColor(...COLOR.suave);
    doc.rect(x, y, 3, 3);
    esc
      .bloco(label(item, pacote), { tamanho: 8.5, largura: larguraColuna - 12 })
      .desenhar(x + 5, y - 0.2);
  });
  esc
    .bloco(nota, { tamanho: 7.5, cor: COLOR.suave, largura: CONTENT_WIDTH - 8 })
    .desenhar(MARGIN + 4, esc.y + 20);
  esc.y += altura + 3;
}

export function drawFooters(esc, hoje, pacote) {
  const { doc } = esc;
  const total = doc.getNumberOfPages();
  for (let pagina = 1; pagina <= total; pagina++) {
    doc.setPage(pagina);
    const y = A4.altura - MARGIN + 4;
    doc.setDrawColor(...COLOR.linha);
    doc.line(MARGIN, y - 4, A4.largura - MARGIN, y - 4);
    esc
      .bloco(`${APP.nome} · ${pdfDate(hoje, pacote)}`, {
        tamanho: 8,
        cor: COLOR.suave,
        largura: 100,
      })
      .desenhar(MARGIN, y);
    esc
      .bloco(label(`Página ${pagina} de ${total}`, pacote), {
        tamanho: 8,
        cor: COLOR.suave,
        largura: 50,
      })
      .desenhar(A4.largura - MARGIN - 50, y);
  }
}

/**
 * Desenha o conteúdo de um pacote (legenda de revisão, itens ou texto, favoritos e fonte),
 * sem cabeçalho, checklist nem tradução. Reaproveitado pelo PDF do Caderno.
 */
export function drawMaterial(esc, pacote) {
  const metadados = {
    contextos: pacote.contextos || [],
    significados: pacote.significados || [],
    notas: pacote.notas || [],
    progresso: pacote.progresso || [],
  };
  const temRevisao =
    metadados.progresso.some((item) => item?.nivel === 'fraca') ||
    (pacote.marcacoesTexto?.length || 0) > 0;
  if (temRevisao) desenharLegendaRevisao(esc, pacote);
  if (pacote.tipo === TYPES.PALAVRAS) desenharPalavras(esc, pacote.itens, metadados, pacote);
  else if (pacote.tipo === TYPES.FRASES) desenharFrases(esc, pacote.itens, metadados, pacote);
  else if (pacote.traducaoAlinhada?.length) desenharTextoAlinhado(esc, pacote);
  else {
    desenharTexto(esc, pacote.texto, {
      idioma: pacote.idiomaOrigem || pacote.idioma,
      marcacoesTexto: pacote.marcacoesTexto || [],
      pacote,
    });
  }
  if (pacote.tipo !== TYPES.TEXTO && pacote.incluirFavoritos) desenharFavoritos(esc, pacote);
  if (pacote.fonte) desenharFonte(esc, pacote.fonte, pacote);
}

/** Desenha a tradução, quando o pacote tem uma. */
export function drawTranslationIfAny(esc, pacote) {
  if (pacote.traducao?.length) desenharTraducao(esc, pacote);
}

/**
 * Gera o documento PDF de um pacote.
 * @param {object} pacote pacote validado (ver format.js)
 * @param {object} [opcoes]
 * @param {Function} [opcoes.jsPDF] construtor do jsPDF (injetável para testes)
 * @param {Function|null} [opcoes.rasterizar] renderizador de texto em imagem
 * @param {Date} [opcoes.hoje]
 */
export function generatePdfDocument(
  pacote,
  { jsPDF, rasterizar = createRasterizer(), hoje = new Date() } = {}
) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
  const esc = new Writer(doc, rasterizar);

  desenharCabecalho(esc, pacote, hoje);
  drawMaterial(esc, pacote);
  desenharChecklistEstudo(esc, pacote);
  desenharDicaRevisao(esc, pacote);
  drawTranslationIfAny(esc, pacote);
  drawFooters(esc, hoje, pacote);

  doc.setProperties({
    title: toLatin1(pacote.titulo),
    subject: `${APP.nome} - ${nomeTipoPdf(pacote, pacote.tipo !== TYPES.TEXTO)}`,
    author: APP.nome,
    creator: `${APP.nome} ${APP.versao}`,
    keywords: encodePackage(pacote),
  });
  return doc;
}

/**
 * Gera e baixa o PDF. Retorna o nome do arquivo.
 * @param {object} pacote
 * @param {object} [opcoes]
 * @param {string} [opcoes.nomeArquivo] nome a usar (ex.: o mesmo do MP3 no kit de estudo)
 */
export async function exportPdf(pacote, { nomeArquivo } = {}) {
  const jsPDF = await getJsPdf();
  const hoje = new Date();
  const doc = generatePdfDocument(pacote, { jsPDF, hoje });
  const nome = nomeArquivo || pdfFileName(pacote, hoje);
  doc.save(nome);
  return nome;
}
