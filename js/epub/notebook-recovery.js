/**
 * Refazer o JSON a partir do EPUB do Caderno (Prompt 11, P10b).
 *
 * Lê o XHTML dos capítulos na ordem de leitura e reconhece cada parte pelo texto que o
 * gerador escreve (os rótulos de cada idioma da interface) e pela estrutura dos elementos:
 * títulos, parágrafos, listas e tabelas. Não depende das classes CSS, porque o Calibre as
 * renomeia ao converter o EPUB. O EPUB guarda todo o texto em XHTML, então recupera em
 * todos os idiomas, inclusive a imagem de capa e o idioma de cada lição.
 *
 * A montagem do Caderno e a lista do que se perdeu ficam em `js/study/notebook-recovery.js`.
 */

import { IDIOMAS } from '../config.js';
import { somarDias, dataISO, lerData } from '../core/utils.js';
import { MARCA_ESTUDO } from '../study/notebook-content.js';
import { TAMANHO_MAXIMO_CAPA } from '../study/notebook.js';
import { lerIdentificacaoVisivel } from '../study/notebook-copy.js';
import {
  ErroRecuperacao,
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
import { resolverCaminho } from './importer.js';

const IGNORADOS = new Set(['head', 'script', 'style', 'template', 'svg', 'math', 'rt', 'rp']);
const TITULOS = new Set(['h1', 'h2', 'h3', 'h4', 'h5', 'h6']);
const MIMES = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp' };

// Só recebe elementos, que sempre têm `localName` (minúsculo no XHTML; no HTML, também).
const nomeDe = (no) => no.localName.toLowerCase();
const textoDe = (no) => normalizar(no.textContent);

function lerXml(conteudo, tipo) {
  const doc = new DOMParser().parseFromString(conteudo, tipo);
  return doc.getElementsByTagName('parsererror').length ? null : doc;
}

/** Linhas de um parágrafo, separadas pelos `<br>`. */
function linhasDoParagrafo(p) {
  const linhas = [''];
  for (const filho of p.childNodes) {
    if (filho.nodeType === 1 && nomeDe(filho) === 'br') linhas.push('');
    else linhas[linhas.length - 1] += filho.textContent;
  }
  return linhas.map(normalizar).filter(Boolean);
}

/** Etiqueta no início do parágrafo (`<span>REVISAR</span>trecho`): o texto do span, ou null. */
function etiquetaInicial(p) {
  const primeiro = [...p.childNodes].find((n) => n.nodeType === 1 || normalizar(n.nodeValue));
  return primeiro?.nodeType === 1 && nomeDe(primeiro) === 'span' ? textoDe(primeiro) : null;
}

/**
 * Achata o corpo de um capítulo numa lista de blocos, na ordem do documento: títulos,
 * parágrafos (com as linhas e a etiqueta inicial), listas (cada item com os seus
 * parágrafos), tabelas, imagens e textos soltos dentro de divisões (etiquetas).
 */
function blocosDoCorpo(corpo, caminho, lang) {
  const blocos = [];
  const visitar = (no) => {
    for (const filho of no.childNodes) {
      if (filho.nodeType === 3) {
        const texto = normalizar(filho.nodeValue);
        if (texto) blocos.push({ tipo: 'etiqueta', texto });
        continue;
      }
      if (filho.nodeType !== 1) continue;
      const nome = nomeDe(filho);
      if (IGNORADOS.has(nome)) continue;
      if (TITULOS.has(nome)) blocos.push({ tipo: 'titulo', texto: textoDe(filho) });
      else if (nome === 'p') {
        const etiqueta = etiquetaInicial(filho);
        const texto = textoDe(filho);
        blocos.push({
          tipo: 'p',
          texto,
          linhas: linhasDoParagrafo(filho),
          etiqueta,
          semEtiqueta: etiqueta ? normalizar(texto.slice(etiqueta.length)) : texto,
          lang: filho.getAttribute('lang') || filho.getAttribute('xml:lang') || null,
        });
      } else if (nome === 'ol' || nome === 'ul') {
        const itens = [...filho.children]
          .filter((li) => nomeDe(li) === 'li')
          .map((li) => {
            const ps = [...li.children].filter((c) => nomeDe(c) === 'p');
            return ps.length ? ps.map(textoDe) : [textoDe(li)];
          });
        blocos.push({ tipo: nome === 'ol' ? 'lista' : 'ul', itens });
      } else if (nome === 'table') {
        const linhas = [...filho.getElementsByTagName('tr')].map((tr) =>
          [...tr.children].filter((c) => ['td', 'th'].includes(nomeDe(c))).map(textoDe)
        );
        blocos.push({ tipo: 'tabela', linhas });
      } else if (nome === 'img') {
        blocos.push({
          tipo: 'img',
          caminho: resolverCaminho(caminho, filho.getAttribute('src') || ''),
        });
      } else if (['span', 'strong', 'b', 'em', 'i', 'a'].includes(nome)) {
        const texto = textoDe(filho);
        if (texto) blocos.push({ tipo: 'etiqueta', texto });
      } else {
        visitar(filho);
      }
    }
  };
  visitar(corpo);
  return blocos.map((bloco) => ({ ...bloco, docLang: lang }));
}

/** Capítulos do EPUB na ordem de leitura, cada um com os seus blocos. */
function capitulosDoEpub(arquivos) {
  const texto = (caminho) => (arquivos[caminho] ? new TextDecoder().decode(arquivos[caminho]) : '');
  const container = lerXml(texto('META-INF/container.xml'), 'application/xml');
  const caminhoOpf = container?.getElementsByTagName('rootfile')[0]?.getAttribute('full-path');
  const opf = caminhoOpf && lerXml(texto(caminhoOpf), 'application/xml');
  if (!opf) throw new ErroRecuperacao('naoReconhecido');
  const manifesto = new Map(
    [...opf.getElementsByTagName('item')].map((item) => [item.getAttribute('id'), item])
  );
  return [...opf.getElementsByTagName('itemref')]
    .map((ref) => manifesto.get(ref.getAttribute('idref')))
    .filter(Boolean)
    .map((item) => resolverCaminho(caminhoOpf, item.getAttribute('href')))
    .flatMap((caminho) => {
      const conteudo = texto(caminho);
      const doc = lerXml(conteudo, 'application/xhtml+xml') || lerXml(conteudo, 'text/html');
      const corpo = doc?.getElementsByTagName('body')[0];
      if (!corpo) return [];
      const raiz = doc.documentElement;
      const lang = raiz.getAttribute('xml:lang') || raiz.getAttribute('lang') || null;
      return [{ caminho, blocos: blocosDoCorpo(corpo, caminho, lang) }];
    });
}

/** Imagem de capa como data URL, se for PNG, JPEG ou WebP de até 2 MB. */
function capaDoArquivo(arquivos, caminho) {
  const bytes = arquivos[caminho];
  const mime = MIMES[caminho.split('.').pop().toLowerCase()];
  if (!bytes || !mime) return null;
  let binario = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binario += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  const dataUrl = `data:${mime};base64,${btoa(binario)}`;
  return dataUrl.length <= TAMANHO_MAXIMO_CAPA ? dataUrl : null;
}

/** Lição a partir dos blocos entre a etiqueta "LIÇÃO N · MODO" e a próxima. */
function lerLicao(etiqueta, blocos, r) {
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
  };
  let secao = 'cabecalho';
  let parAtual = null;
  let revisarPendente = false;
  for (const bloco of blocos) {
    if (bloco.tipo === 'titulo') {
      if (secao === 'cabecalho' && !licao.titulo) {
        licao.titulo = bloco.texto;
        licao.idiomaOrigem = IDIOMAS[bloco.docLang] ? bloco.docLang : null;
        continue;
      }
      const texto = normalizar(bloco.texto);
      if (texto === r.favoritos) {
        secao = 'favoritos';
        continue;
      }
      const traducao = texto.match(
        new RegExp(`^${r.traducao.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\((.+)\\)$`, 'u')
      );
      if (traducao) {
        secao = 'traducao';
        licao.traducao = { idioma: idiomaPeloNome(traducao[1], r) };
        continue;
      }
      // Título de seção dentro de um texto.
      if (secao === 'traducao') (licao.traducao.blocos ||= []).push({ texto });
      else licao.blocos.push({ texto });
      continue;
    }
    if (bloco.tipo === 'tabela' && secao === 'cabecalho') {
      const [rotulos = [], valores = []] = bloco.linhas;
      rotulos.forEach((rotulo, i) => {
        const nome = normalizar(rotulo).toUpperCase();
        const valor = valores[i] || '';
        if (nome === r.campos.criadoEm.toUpperCase())
          licao.dataCriacao = lerDataLocal(valor, r.idioma);
        else if (nome === r.campos.revisarEm.toUpperCase())
          licao.dataRevisao = lerDataLocal(valor, r.idioma);
        else if (nome === r.campos.etapa.toUpperCase()) licao.etapa = valor;
      });
      secao = 'conteudo';
      continue;
    }
    if (bloco.tipo === 'lista') {
      if (secao === 'favoritos') licao.favoritos = bloco.itens.map((linhas) => linhas.join(' '));
      else if (secao === 'traducao') licao.traducao.itens = bloco.itens.map((linhas) => linhas[0]);
      else if (licao.itens === null) {
        licao.itens = bloco.itens.map(([texto, ...detalhes]) => ({
          texto: texto === '—' ? '' : texto,
          ...lerDetalhesItem(detalhes, r),
        }));
      }
      continue;
    }
    if (bloco.tipo === 'etiqueta') {
      if (normalizar(bloco.texto).toUpperCase() === r.revisar) revisarPendente = true;
      continue;
    }
    if (bloco.tipo !== 'p') continue;
    const texto = normalizar(bloco.texto);
    // Variante da lição, logo depois da faixa do cabeçalho (Decisão 22). O texto visível vale
    // mais que o xml:lang, que outros programas podem trocar.
    const idiomaVisivel = secao === 'conteudo' ? valorRotulado(texto, r.campos.idioma) : null;
    if (idiomaVisivel !== null && !licao.idiomaVisivelLido) {
      licao.idiomaVisivelLido = true;
      licao.idiomaOrigem = idiomaPeloNome(idiomaVisivel, r) || licao.idiomaOrigem;
      continue;
    }
    if (!texto || texto === r.legenda || r.descricoesTraducao.includes(texto)) continue;
    const fonte = lerFonte(bloco.linhas, r);
    if (fonte) {
      licao.fonte = fonte;
      continue;
    }
    if (licao.modo !== 'texto') continue;
    // Texto lado a lado: "Original", o trecho, "Tradução", a tradução.
    if (texto === r.original) {
      parAtual = { original: '', traducao: '', revisar: revisarPendente, etapa: 'original' };
      revisarPendente = false;
      continue;
    }
    if (parAtual && texto === r.traducao) {
      parAtual.etapa = 'traducao';
      continue;
    }
    if (parAtual) {
      parAtual[parAtual.etapa] = texto;
      if (parAtual.etapa === 'original' && bloco.lang && IDIOMAS[bloco.lang]) {
        licao.idiomaOrigem = bloco.lang;
      }
      if (parAtual.etapa === 'traducao') {
        if (bloco.lang && IDIOMAS[bloco.lang]) licao.traducao = { idioma: bloco.lang };
        licao.alinhado.push(parAtual);
        parAtual = null;
      }
      continue;
    }
    const revisar = bloco.etiqueta && normalizar(bloco.etiqueta).toUpperCase() === r.revisar;
    const conteudo = revisar ? bloco.semEtiqueta : texto;
    if (secao === 'traducao') (licao.traducao.blocos ||= []).push({ texto: conteudo });
    else licao.blocos.push({ texto: conteudo, revisar: Boolean(revisar) });
  }
  if (licao.modo !== 'texto' && !licao.itens?.some((item) => item.texto)) licao.perdida = 'naoLida';
  if (licao.modo === 'texto' && !licao.blocos.length && !licao.alinhado.length)
    licao.perdida = 'naoLida';
  return licao;
}

/** Calendário do painel: o período e as células da grade, na ordem. */
function lerCalendario(blocos, r) {
  let inicio = null;
  for (const bloco of blocos) {
    if (bloco.tipo !== 'p') continue;
    const periodo = normalizar(bloco.texto).match(r.periodo);
    if (periodo) inicio = lerDataLocal(periodo[1], r.idioma);
  }
  const tabela = blocos.find(
    (b) =>
      b.tipo === 'tabela' &&
      b.linhas.slice(1).some((linha) => linha.slice(1).every((c) => /^\d{1,2}( x)?$/.test(c)))
  );
  if (!inicio || !tabela) return [];
  const celulas = tabela.linhas.slice(1).flatMap((linha) => linha.slice(1));
  const base = lerData(inicio);
  return celulas.flatMap((celula, i) => {
    const data = somarDias(base, i);
    const [numero, marca] = celula.split(' ');
    // O número do dia confere a posição da célula na grade.
    if (Number(numero) !== data.getDate()) return [];
    return marca === MARCA_ESTUDO ? [dataISO(data)] : [];
  });
}

/**
 * Lê o EPUB do Caderno e devolve o que é visível, para `montarCadernoRecuperado`.
 * @param {Record<string, Uint8Array>} arquivos o EPUB descompactado (todos os arquivos)
 * @returns {object} estrutura extraída
 * @throws {ErroRecuperacao}
 */
export function extrairCadernoEpub(arquivos) {
  const capitulos = capitulosDoEpub(arquivos);
  const todos = capitulos.flatMap((c) => c.blocos);
  const textos = todos.flatMap((b) =>
    b.tipo === 'lista' || b.tipo === 'ul' ? b.itens.flat() : b.texto ? [b.texto] : []
  );
  const visivel = lerIdentificacaoVisivel(textos.join('\n'));
  const idiomaInterface = detectarIdiomaInterface(textos);
  if (!visivel || !idiomaInterface) throw new ErroRecuperacao('naoReconhecido');
  const r = rotulosRecuperacao(idiomaInterface);

  const extraido = {
    formato: 'epub',
    idiomaInterface,
    identificacao: visivel.identificacao,
    titulo: '',
    idioma: null,
    criador: null,
    dataCriacao: null,
    ultimaRevisao: null,
    totalDias: 0,
    diasCalendario: lerCalendario(todos, r),
    imagemCapa: null,
    licoes: [],
    perdas: [],
  };

  // Capa: o capítulo com a etiqueta "CADERNO DE ESTUDOS", com a imagem e o título.
  const capa = capitulos.find((c) =>
    c.blocos.some((b) => b.texto && normalizar(b.texto).toUpperCase() === r.caderno)
  );
  if (capa) {
    const titulo = capa.blocos.find((b) => b.tipo === 'titulo');
    extraido.titulo = titulo?.texto || '';
    const imagem = capa.blocos.find((b) => b.tipo === 'img');
    if (imagem) extraido.imagemCapa = capaDoArquivo(arquivos, imagem.caminho);
  }

  // Campos "Rótulo: valor" da capa e do painel (datas curtas na capa, por extenso no painel).
  for (const linha of todos.filter((b) => b.tipo === 'ul').flatMap((b) => b.itens.flat())) {
    const campo = (nome) => valorRotulado(linha, r.campos[nome]);
    if (campo('criadoPor') !== null) extraido.criador = campo('criadoPor');
    else if (campo('idioma') !== null) extraido.idioma ||= idiomaBasePeloNome(campo('idioma'), r);
    else if (campo('criadoEm') !== null) {
      extraido.dataCriacao ||=
        lerDataLocal(campo('criadoEm'), idiomaInterface) ||
        lerDataLocal(campo('criadoEm'), idiomaInterface, 'extenso');
    } else if (campo('ultimaRevisaoApp') !== null) {
      extraido.ultimaRevisao = lerDataLocal(campo('ultimaRevisaoApp'), idiomaInterface, 'extenso');
    } else if (campo('totalDias') !== null) {
      extraido.totalDias = Number(campo('totalDias')) || 0;
    }
  }

  // Lições: cada etiqueta "LIÇÃO N · MODO" abre uma, até a próxima.
  let atual = null;
  const fechar = () => {
    if (atual) extraido.licoes.push(lerLicao(atual.etiqueta, atual.blocos, r));
  };
  for (const bloco of todos) {
    const etiqueta =
      bloco.tipo === 'p' || bloco.tipo === 'etiqueta' ? lerEtiquetaLicao(bloco.texto, r) : null;
    if (etiqueta) {
      fechar();
      atual = { etiqueta, blocos: [] };
    } else if (atual) atual.blocos.push(bloco);
  }
  fechar();
  if (!extraido.licoes.length) throw new ErroRecuperacao('naoReconhecido');
  return extraido;
}

/**
 * Refaz o JSON a partir do EPUB do Caderno.
 * @param {Uint8Array} bytes
 * @param {{unzipSync: Function, hoje?: Date, copiaQuebrada?: boolean, idioma?: string}} opcoes
 *   ver `montarCadernoRecuperado`
 * @returns {{caderno: object, perdas: string[], resumo: object}}
 * @throws {ErroRecuperacao}
 */
export function recuperarCadernoEpub(
  bytes,
  { unzipSync, hoje = new Date(), copiaQuebrada = false, idioma }
) {
  let arquivos;
  try {
    arquivos = unzipSync(bytes);
  } catch {
    throw new ErroRecuperacao('naoReconhecido');
  }
  return montarCadernoRecuperado(extrairCadernoEpub(arquivos), { hoje, copiaQuebrada, idioma });
}
