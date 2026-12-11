/**
 * Refazer o JSON a partir do PDF do Caderno (Prompt 11, P10b, Decisão 11).
 *
 * Lê o texto das páginas com o pdf.js, com a posição e o tamanho de cada trecho, e usa o
 * desenho conhecido do gerador (`js/pdf/notebook.js` e `js/pdf/exporter.js`) e os rótulos de
 * cada idioma da interface para reconhecer a capa, o painel, o calendário e cada lição.
 *
 * Limites (Decisão 11): só se recupera o que foi escrito como texto. O que o gerador desenhou
 * como imagem (texto fora do Latin-1) se perde. Com a interface em japonês, chinês ou russo,
 * os rótulos saem como imagem e a recuperação pelo PDF não é oferecida. Com a interface em
 * alfabeto latino, as lições de material em japonês, coreano, chinês ou russo perdem o
 * conteúdo. PDF sem texto (escaneado ou só imagem) é recusado. Sem OCR.
 *
 * As posições são calibradas pela etiqueta "LIÇÃO N · MODO" (tamanho 9, na margem de 18 mm),
 * então um PDF passado por "imprimir como PDF", com outra escala ou margem, continua legível.
 */

import { APP, IDIOMAS_INTERFACE, TIPOS } from '../config.js';
import { dataISO, lerData, somarDias } from '../core/utils.js';
import { MARCA_ESTUDO } from '../study/notebook-content.js';
import { lerIdentificacaoVisivel } from '../study/notebook-copy.js';
import {
  ErroRecuperacao,
  INTERFACES_SEM_RECUPERACAO_PDF,
  PERDAS,
  detectarIdiomaInterface,
  idiomaBasePeloNome,
  idiomaPeloNome,
  lerDataLocal,
  lerDetalhesItem,
  lerEtiquetaLicao,
  lerFonte,
  montarCadernoRecuperado,
  normalizar,
  rotulosRecuperacao,
  valorRotulado,
} from '../study/notebook-recovery.js';
import { obterPdfJs } from './libs.js';

const MM_POR_PT = 25.4 / 72;
const MARGEM = 18;
/** Tamanhos (pt) e posições (mm) do gerador, usados para reconhecer cada papel do texto. */
const TAM = {
  etiqueta: 9,
  palavra: 11.5,
  detalhe: 9,
  numero: 9,
  frase: 12,
  numeroFrase: 8.5,
  texto: 11.5,
  tituloTexto: 13,
  revisar: 8,
  alinhado: 10.5,
  rotuloPar: 8,
  fonte: 8.5,
  tituloPagina: 16,
  descricao: 9.5,
  rotuloInfo: 7,
  valorInfo: 10,
  rodape: 8,
  diaCalendario: 8,
  marcaCalendario: 12,
};
const perto = (a, b, tolerancia = 0.45) => Math.abs(a - b) <= tolerancia;
/** Limite das colunas da grade de palavras sem detalhes (três colunas de 58 mm). */
const coluna = (x) => (x < MARGEM + 56 ? 0 : x < MARGEM + 114 ? 1 : 2);

/** Itens de texto de todas as páginas, com posição em unidades do PDF. */
async function itensDoPdf(pdf) {
  const paginas = [];
  for (let numero = 1; numero <= pdf.numPages; numero++) {
    const pagina = await pdf.getPage(numero);
    const [x0, y0, x1, y1] = pagina.view;
    const { items } = await pagina.getTextContent();
    paginas.push({
      numero,
      largura: x1 - x0,
      altura: y1 - y0,
      itens: items
        .filter((item) => typeof item.str === 'string' && item.str.trim())
        .map((item) => ({
          str: item.str,
          x: item.transform[4] - x0,
          y: y1 - item.transform[5],
          tamanho: Math.hypot(item.transform[2], item.transform[3]) || item.height,
        })),
    });
  }
  return paginas;
}

/** Agrupa os itens de uma página em linhas (mesma altura), da esquerda para a direita. */
function linhasDaPagina(itens, tolerancia) {
  const ordenados = [...itens].sort((a, b) => a.y - b.y || a.x - b.x);
  const linhas = [];
  for (const item of ordenados) {
    const linha = linhas.at(-1);
    if (linha && Math.abs(linha.y - item.y) <= tolerancia) linha.itens.push(item);
    else linhas.push({ y: item.y, itens: [item] });
  }
  return linhas.map((linha) => {
    const itensLinha = linha.itens.sort((a, b) => a.x - b.x);
    return {
      y: linha.y,
      x: itensLinha[0].x,
      tamanho: Math.max(...itensLinha.map((i) => i.tamanho)),
      itens: itensLinha,
      texto: normalizar(itensLinha.map((i) => i.str).join(' ')),
    };
  });
}

/**
 * Calibração: a etiqueta da primeira lição tem tamanho 9 e começa na margem de 18 mm. Daí
 * saem a escala (unidades do PDF por pt) e o deslocamento horizontal. Sem etiqueta, vale a
 * página A4 sem deslocamento.
 */
function calibrar(paginas, rotulos) {
  for (const pagina of paginas) {
    for (const linha of linhasDaPagina(pagina.itens, 2)) {
      if (lerEtiquetaLicao(linha.texto, rotulos)) {
        const escala = linha.tamanho / TAM.etiqueta;
        return { escala, deslocamento: linha.x - (MARGEM / MM_POR_PT) * escala };
      }
    }
  }
  return { escala: paginas[0].largura / 595.28, deslocamento: 0 };
}

/** Converte as linhas para mm e pt do gerador. */
function normalizarPagina(pagina, { escala, deslocamento }) {
  const mm = (valor) => (valor / escala) * MM_POR_PT;
  const itens = pagina.itens.map((item) => ({
    ...item,
    x: mm(item.x - deslocamento),
    y: mm(item.y),
    tamanho: item.tamanho / escala,
  }));
  return {
    numero: pagina.numero,
    alturaMm: mm(pagina.altura),
    linhas: linhasDaPagina(itens, 1.2),
  };
}

/** Rodapé "Aprendendo Palavras · data" e "Página X de N": fora da recuperação. */
function semRodape(pagina) {
  const limite = pagina.alturaMm - MARGEM - 2;
  return pagina.linhas.filter(
    (linha) =>
      !(
        linha.y > limite &&
        perto(linha.tamanho, TAM.rodape, 0.6) &&
        (linha.texto.startsWith(APP.nome) || /\d+\D+\d+$/.test(linha.texto))
      )
  );
}

/** Junta linhas quebradas pelo PDF num só texto. */
const juntar = (linhas) => normalizar(linhas.map((l) => l.texto).join(' '));

/** Consome as linhas de um texto conhecido que o PDF quebrou (legenda, descrição). */
function consumirTexto(linhas, indice, alvo) {
  let acumulado = '';
  let i = indice;
  while (i < linhas.length) {
    const proximo = normalizar(`${acumulado} ${linhas[i].texto}`);
    if (!alvo.startsWith(proximo)) break;
    acumulado = proximo;
    i++;
    if (acumulado === alvo) return i;
  }
  return indice;
}

/** Itens de uma lista com âncora (número) e linhas de texto e de detalhe abaixo dela. */
function itensAncorados(linhas, { ehAncora, ehTexto, ehDetalhe }) {
  const itens = [];
  for (const linha of linhas) {
    const ancora = linha.itens.find(ehAncora);
    if (ancora) {
      const resto = linha.itens.filter((i) => i !== ancora);
      itens.push({ ancora: ancora.str.trim(), texto: [], detalhes: [] });
      if (resto.length) {
        const parte = {
          ...linha,
          itens: resto,
          x: resto[0].x,
          tamanho: Math.max(...resto.map((i) => i.tamanho)),
          texto: normalizar(resto.map((i) => i.str).join(' ')),
        };
        if (ehTexto(parte)) itens.at(-1).texto.push(parte);
        else if (ehDetalhe(parte)) itens.at(-1).detalhes.push(parte);
      }
      continue;
    }
    const atual = itens.at(-1);
    if (!atual) continue;
    if (ehTexto(linha)) atual.texto.push(linha);
    else if (ehDetalhe(linha)) atual.detalhes.push(linha);
  }
  return itens;
}

/** Grade de palavras sem detalhes: três colunas, cada célula com o número e a palavra. */
function itensDaGrade(linhas) {
  const celulas = [];
  const abertas = [null, null, null];
  for (const linha of linhas) {
    for (const item of linha.itens) {
      const col = coluna(item.x);
      if (/^\d+\.$/.test(item.str.trim()) && perto(item.tamanho, TAM.numero)) {
        const celula = { numero: Number(item.str.trim().slice(0, -1)), partes: [] };
        celulas.push(celula);
        abertas[col] = celula;
      } else if (abertas[col] && perto(item.tamanho, TAM.palavra)) {
        abertas[col].partes.push(item.str);
      }
    }
  }
  return celulas
    .sort((a, b) => a.numero - b.numero)
    .map((celula) => normalizar(celula.partes.join(' ')));
}

/** Há células da grade nas colunas 2 e 3 (palavras sem detalhes). */
const ehGrade = (linhas) =>
  linhas.some((linha) =>
    linha.itens.some(
      (item) =>
        coluna(item.x) > 0 && /^\d+\.$/.test(item.str.trim()) && perto(item.tamanho, TAM.numero)
    )
  );

/** Lista de palavras: grade ou itens com detalhes. */
function lerPalavras(linhas, r) {
  if (ehGrade(linhas)) return itensDaGrade(linhas).map((texto) => ({ texto, detalhes: [] }));
  return itensAncorados(linhas, {
    ehAncora: (i) =>
      /^\d+\.$/.test(i.str.trim()) && perto(i.tamanho, TAM.numero) && i.x < MARGEM + 10,
    ehTexto: (l) => perto(l.tamanho, TAM.palavra) && l.x > MARGEM + 9,
    ehDetalhe: (l) => perto(l.tamanho, TAM.detalhe) && l.x > MARGEM + 9,
  }).map((item) => ({
    texto: juntar(item.texto),
    detalhes: item.detalhes.map((l) => l.texto),
    lerDetalhes: () =>
      lerDetalhesItem(
        item.detalhes.map((l) => l.texto),
        r
      ),
  }));
}

/** Lista de frases: o número no círculo ("!" quando difícil), a frase e os detalhes. */
function lerFrases(linhas) {
  return itensAncorados(linhas, {
    ehAncora: (i) =>
      /^(\d+|!)$/.test(i.str.trim()) && perto(i.tamanho, TAM.numeroFrase) && i.x < MARGEM + 7,
    ehTexto: (l) => perto(l.tamanho, TAM.frase) && l.x > MARGEM + 8,
    ehDetalhe: (l) => perto(l.tamanho, TAM.detalhe) && l.x > MARGEM + 8,
  }).map((item) => ({ texto: juntar(item.texto), detalhes: item.detalhes.map((l) => l.texto) }));
}

/**
 * Blocos de um texto: parágrafos (separados por um espaço vertical maior que o de uma
 * linha), títulos de seção e trechos marcados "Revisar" (recuados, com a etiqueta acima).
 */
function lerBlocosTexto(linhas, r) {
  const passo = TAM.texto * MM_POR_PT * 1.55;
  const blocos = [];
  let anterior = null;
  let revisar = false;
  for (const linha of linhas) {
    if (linha.texto.toUpperCase() === r.revisar && perto(linha.tamanho, TAM.revisar, 0.6)) {
      revisar = true;
      anterior = null;
      continue;
    }
    const titulo = perto(linha.tamanho, TAM.tituloTexto);
    const corpo = perto(linha.tamanho, TAM.texto);
    if (!titulo && !corpo) continue;
    const recuado = linha.x > MARGEM + 2.5;
    const continua =
      anterior &&
      !titulo &&
      !anterior.titulo &&
      anterior.pagina === linha.pagina &&
      anterior.recuado === recuado &&
      linha.y - anterior.y <= passo * 1.2;
    if (continua) {
      blocos.at(-1).texto = `${blocos.at(-1).texto} ${linha.texto}`;
    } else {
      blocos.push({ texto: linha.texto, revisar: revisar && recuado && !titulo });
      if (!recuado) revisar = false;
    }
    anterior = { y: linha.y, pagina: linha.pagina, recuado, titulo };
  }
  return blocos;
}

/** Texto lado a lado: pares "Original" e "Tradução", com o destaque "Revisar". */
function lerAlinhado(linhas, r) {
  const meio = MARGEM + 88;
  const pares = [];
  let atual = null;
  let revisar = false;
  for (const linha of linhas) {
    const rotulos = linha.itens.map((i) => normalizar(i.str));
    if (rotulos.includes(r.original) && perto(linha.tamanho, TAM.rotuloPar, 0.6)) {
      atual = { original: [], traducao: [], revisar };
      pares.push(atual);
      revisar = false;
      continue;
    }
    if (linha.texto.toUpperCase() === r.revisar) {
      revisar = true;
      continue;
    }
    if (!atual || !perto(linha.tamanho, TAM.alinhado)) continue;
    for (const item of linha.itens)
      (item.x < meio ? atual.original : atual.traducao).push(item.str);
  }
  return pares.map((par) => ({
    original: normalizar(par.original.join(' ')),
    traducao: normalizar(par.traducao.join(' ')),
    revisar: par.revisar,
  }));
}

/** Há pares "Original" e "Tradução" (texto lado a lado). */
const ehAlinhado = (linhas, r) =>
  linhas.some(
    (l) =>
      perto(l.tamanho, TAM.rotuloPar, 0.6) && l.itens.some((i) => normalizar(i.str) === r.original)
  );

/** Cabeçalho da lição: título e a faixa "Criado em · Revisar em · Etapa · Intervalo". */
function lerCabecalho(linhas, r, licao) {
  let i = 1;
  const titulo = [];
  while (i < linhas.length && perto(linhas[i].tamanho, 18, 0.8)) titulo.push(linhas[i++]);
  licao.titulo = juntar(titulo);
  const rotulos = linhas[i] && perto(linhas[i].tamanho, TAM.rotuloInfo, 0.6) ? linhas[i++] : null;
  const valores = linhas[i] && perto(linhas[i].tamanho, TAM.valorInfo, 0.6) ? linhas[i++] : null;
  if (rotulos && valores) {
    const porColuna = (linha) => {
      const colunas = ['', '', '', ''];
      for (const item of linha.itens) {
        const col = Math.min(3, Math.max(0, Math.floor((item.x - MARGEM) / 43.5)));
        colunas[col] = normalizar(`${colunas[col]} ${item.str}`);
      }
      return colunas;
    };
    const nomes = porColuna(rotulos).map((n) => n.toUpperCase());
    const conteudo = porColuna(valores);
    nomes.forEach((nome, col) => {
      if (nome === r.campos.criadoEm.toUpperCase())
        licao.dataCriacao = lerDataLocal(conteudo[col], r.idioma);
      else if (nome === r.campos.revisarEm.toUpperCase())
        licao.dataRevisao = lerDataLocal(conteudo[col], r.idioma);
      else if (nome === r.campos.etapa.toUpperCase()) licao.etapa = conteudo[col];
    });
  }
  // Variante da lição, logo abaixo da faixa: "Idioma: Inglês (Reino Unido)" (Decisão 22).
  // Os PDFs da versão 3.22 não têm essa linha: a variante vem da detecção do texto.
  const idioma = valorRotulado(linhas[i]?.texto, r.campos.idioma);
  if (idioma !== null) {
    licao.idiomaOrigem = idiomaPeloNome(idioma, r);
    i++;
  }
  return i;
}

/** Separa as linhas da lição em seções: conteúdo, favoritos, tradução e fonte. */
function secoesDaLicao(linhas, r) {
  const secoes = { conteudo: [], favoritos: null, traducao: null, idiomaTraducao: null, fonte: [] };
  let destino = secoes.conteudo;
  const regexTraducao = new RegExp(
    `^${r.traducao.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\((.+)\\)$`,
    'u'
  );
  for (let i = 0; i < linhas.length; i++) {
    const linha = linhas[i];
    if (perto(linha.tamanho, TAM.tituloPagina, 0.8)) {
      if (linha.texto === r.favoritos) {
        destino = secoes.favoritos = [];
        continue;
      }
      const traducao = linha.texto.match(regexTraducao);
      if (traducao) {
        destino = secoes.traducao = [];
        secoes.idiomaTraducao = idiomaPeloNome(traducao[1], r);
        for (const descricao of r.descricoesTraducao) {
          const fim = consumirTexto(linhas, i + 1, descricao);
          if (fim > i + 1) {
            i = fim - 1;
            break;
          }
        }
        continue;
      }
    }
    if (
      perto(linha.tamanho, TAM.fonte, 0.3) &&
      valorRotulado(linha.texto, r.campos.fonte) !== null
    ) {
      secoes.fonte.push(linha);
      while (linhas[i + 1] && perto(linhas[i + 1].tamanho, TAM.fonte, 0.3))
        secoes.fonte.push(linhas[++i]);
      continue;
    }
    if (linha.texto.startsWith(`${r.revisar}:`)) {
      const fim = consumirTexto(linhas, i, r.legenda);
      if (fim > i) {
        i = fim - 1;
        continue;
      }
    }
    destino.push(linha);
  }
  return secoes;
}

/** Lê uma lição a partir das suas linhas (de uma ou mais páginas). */
function lerLicao(etiqueta, linhas, r) {
  const licao = {
    numero: etiqueta.numero,
    modo: etiqueta.modo,
    titulo: '',
    dataCriacao: null,
    dataRevisao: null,
    etapa: '',
    idiomaOrigem: null,
    itens: null,
    blocos: [],
    alinhado: [],
    favoritos: null,
    fonte: null,
    traducao: null,
    itensPerdidos: 0,
  };
  const inicio = lerCabecalho(linhas, r, licao);
  const secoes = secoesDaLicao(linhas.slice(inicio), r);
  // Sem nenhum texto no conteúdo, ele foi desenhado como imagem; com texto que não se
  // reconhece, o arquivo foi convertido ou alterado.
  // (Os números da lista continuam como texto: só contam as linhas do tamanho do conteúdo.)
  const tamanhosConteudo = [TAM.palavra, TAM.frase, TAM.tituloTexto, TAM.alinhado];
  const perda = secoes.conteudo.some((l) => tamanhosConteudo.some((t) => perto(l.tamanho, t)))
    ? 'naoLida'
    : 'imagem';
  if (secoes.fonte.length)
    licao.fonte = lerFonte(
      secoes.fonte.map((l) => l.texto),
      r
    );

  if (licao.modo === TIPOS.TEXTO) {
    if (ehAlinhado(secoes.conteudo, r)) licao.alinhado = lerAlinhado(secoes.conteudo, r);
    else licao.blocos = lerBlocosTexto(secoes.conteudo, r);
    if (secoes.traducao) {
      licao.traducao = {
        idioma: secoes.idiomaTraducao,
        blocos: lerBlocosTexto(secoes.traducao, r),
      };
      if (!licao.traducao.blocos.length) licao.traducaoPerdida = true;
    }
    if (!licao.blocos.length && !licao.alinhado.some((p) => p.original)) licao.perdida = perda;
    return licao;
  }

  const lidos =
    licao.modo === TIPOS.PALAVRAS ? lerPalavras(secoes.conteudo, r) : lerFrases(secoes.conteudo);
  licao.itens = lidos
    .filter((item) => item.texto)
    .map((item) => ({ texto: item.texto, ...lerDetalhesItem(item.detalhes, r) }));
  licao.itensPerdidos = lidos.length - licao.itens.length;
  if (!licao.itens.length) licao.perdida = perda;
  if (secoes.favoritos) {
    licao.favoritos = itensAncorados(secoes.favoritos, {
      ehAncora: (i) => /^\d+\.$/.test(i.str.trim()) && perto(i.tamanho, TAM.numero),
      ehTexto: (l) => perto(l.tamanho, TAM.palavra),
      ehDetalhe: () => false,
    }).map((item) => juntar(item.texto));
  }
  if (secoes.traducao) {
    const traduzidos =
      licao.modo === TIPOS.PALAVRAS
        ? lerPalavras(secoes.traducao, r).map((i) => i.texto)
        : lerFrases(secoes.traducao).map((i) => i.texto);
    // A tradução só vale item a item: com itens perdidos, não dá para alinhar.
    if (traduzidos.length === lidos.length && !licao.itensPerdidos && traduzidos.every(Boolean)) {
      licao.traducao = { idioma: secoes.idiomaTraducao, itens: traduzidos };
    } else {
      licao.traducaoPerdida = true;
    }
  }
  return licao;
}

/** Dias de estudo marcados com "x" no calendário, pela posição de cada número na grade. */
function lerCalendario(linhas, r) {
  let inicio = null;
  for (const linha of linhas) {
    const periodo = linha.texto.match(r.periodo);
    if (periodo) inicio = lerDataLocal(periodo[1], r.idioma);
  }
  if (!inicio) return [];
  const itens = linhas.flatMap((l) => l.itens);
  const numeros = itens.filter(
    (i) => /^\d{1,2}$/.test(i.str.trim()) && perto(i.tamanho, TAM.diaCalendario, 0.6)
  );
  const marcas = itens.filter(
    (i) => i.str.trim() === MARCA_ESTUDO && perto(i.tamanho, TAM.marcaCalendario, 0.8)
  );
  const base = lerData(inicio);
  // Cada "x" fica no canto inferior direito do quadrado do dia: o número mais próximo acima
  // e à esquerda é o do mesmo dia.
  return marcas.flatMap((marca) => {
    const candidatos = numeros.filter(
      (n) => n.x < marca.x && marca.x - n.x < 14 && n.y <= marca.y + 0.5 && marca.y - n.y < 8
    );
    const numero = candidatos.sort(
      (a, b) => marca.x - a.x + (marca.y - a.y) - (marca.x - b.x + (marca.y - b.y))
    )[0];
    if (!numero) return [];
    const indice = numeros.indexOf(numero);
    const data = somarDias(base, indice);
    return Number(numero.str) === data.getDate() ? [dataISO(data)] : [];
  });
}

/**
 * Lê o PDF do Caderno e devolve o que é visível, para `montarCadernoRecuperado`.
 * @param {object} pdf documento aberto pelo pdf.js
 * @returns {Promise<object>} estrutura extraída
 * @throws {ErroRecuperacao}
 */
export async function extrairCadernoPdf(pdf) {
  const brutas = await itensDoPdf(pdf);
  if (!brutas.some((p) => p.itens.length)) throw new ErroRecuperacao('semTexto');
  const todasLinhas = brutas.flatMap((p) => linhasDaPagina(p.itens, 2).map((l) => l.texto));
  const visivel = lerIdentificacaoVisivel(todasLinhas.join('\n'));
  const latinos = Object.keys(IDIOMAS_INTERFACE).filter(
    (i) => !INTERFACES_SEM_RECUPERACAO_PDF.includes(i)
  );
  const idiomaInterface = detectarIdiomaInterface(todasLinhas, latinos);
  if (!idiomaInterface) {
    // Com a identificação, mas sem nenhum rótulo latino: a interface era japonês, chinês ou
    // russo, e os rótulos saíram como imagem.
    throw new ErroRecuperacao(visivel ? 'interfaceSemTexto' : 'naoReconhecido');
  }
  if (!visivel) throw new ErroRecuperacao('naoReconhecido');
  const r = rotulosRecuperacao(idiomaInterface);
  const calibracao = calibrar(brutas, r);
  const paginas = brutas.map((p) => normalizarPagina(p, calibracao));

  const extraido = {
    formato: 'pdf',
    idiomaInterface,
    identificacao: visivel.identificacao,
    titulo: '',
    idioma: null,
    criador: null,
    dataCriacao: null,
    ultimaRevisao: null,
    totalDias: 0,
    diasCalendario: [],
    imagemCapa: null,
    licoes: [],
    perdas: [{ texto: PERDAS.capaPdf }, { texto: PERDAS.sinaisPdf }],
  };

  let atual = null;
  let secao = 'capa';
  const fechar = () => {
    if (atual) extraido.licoes.push(lerLicao(atual.etiqueta, atual.linhas, r));
    atual = null;
  };
  for (const pagina of paginas) {
    const linhas = semRodape(pagina).map((l) => ({ ...l, pagina: pagina.numero }));
    const primeira = linhas[0]?.texto || '';
    const etiqueta = lerEtiquetaLicao(primeira, r);
    if (etiqueta) {
      fechar();
      secao = 'licao';
      atual = { etiqueta, linhas: [...linhas] };
      continue;
    }
    if (primeira === r.painel) secao = 'painel';
    else if (primeira.toUpperCase() === r.calendario.toUpperCase()) secao = 'calendario';
    else if (primeira === r.sumario) secao = 'sumario';
    if (secao === 'licao' && atual) {
      atual.linhas.push(...linhas);
      continue;
    }
    if (secao === 'calendario') extraido.diasCalendario.push(...lerCalendario(linhas, r));
    if (secao === 'capa') {
      const maiores = linhas.filter((l) => l.tamanho > 20);
      extraido.titulo ||= juntar(maiores);
    }
    if (secao === 'capa' || secao === 'painel') {
      for (const linha of linhas) {
        const campo = (nome) => valorRotulado(linha.texto, r.campos[nome]);
        if (campo('criadoPor') !== null) extraido.criador = campo('criadoPor');
        else if (campo('idioma') !== null)
          extraido.idioma ||= idiomaBasePeloNome(campo('idioma'), r);
        else if (campo('criadoEm') !== null) {
          extraido.dataCriacao ||=
            lerDataLocal(campo('criadoEm'), idiomaInterface) ||
            lerDataLocal(campo('criadoEm'), idiomaInterface, 'extenso');
        } else if (campo('ultimaRevisaoApp') !== null) {
          extraido.ultimaRevisao = lerDataLocal(
            campo('ultimaRevisaoApp'),
            idiomaInterface,
            'extenso'
          );
        } else if (campo('totalDias') !== null) {
          extraido.totalDias = Number(campo('totalDias')) || 0;
        }
      }
    }
  }
  fechar();
  if (!extraido.licoes.length) throw new ErroRecuperacao('semLicoes');
  return extraido;
}

/**
 * Refaz o JSON a partir do PDF do Caderno.
 * @param {Uint8Array} bytes
 * @param {{pdfjsLib?: object, hoje?: Date, copiaQuebrada?: boolean, idioma?: string}} [opcoes]
 *   ver `montarCadernoRecuperado`
 * @returns {Promise<{caderno: object, perdas: string[], resumo: object}>}
 * @throws {ErroRecuperacao}
 */
export async function recuperarCadernoPdf(
  bytes,
  { pdfjsLib, hoje = new Date(), copiaQuebrada = false, idioma } = {}
) {
  const lib = pdfjsLib || (await obterPdfJs());
  let pdf;
  try {
    pdf = await lib.getDocument({ data: bytes, verbosity: 0, isEvalSupported: false }).promise;
  } catch {
    throw new ErroRecuperacao('naoReconhecido');
  }
  try {
    return montarCadernoRecuperado(await extrairCadernoPdf(pdf), { hoje, copiaQuebrada, idioma });
  } finally {
    pdf.destroy?.();
  }
}
