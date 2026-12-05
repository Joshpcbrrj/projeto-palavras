/**
 * Leitura de arquivos para revisão: PDF, TXT, MD e JSON.
 *
 * Ordem de interpretação:
 * 0. Caderno de Estudos (marcador próprio no PDF, `formato: 'caderno'` no JSON);
 * 1. pacote de dados embutido (PDFs/JSON gerados pela versão 3) — fidelidade total;
 * 2. formatos das versões anteriores (lista numerada, texto personalizado);
 * 3. texto livre (tratado como um texto para leitura/estudo).
 */

import { APP, TIPOS } from '../config.js';
import { decodificarPacote, tituloPadrao, validarPacote } from './format.js';
import { interpretarLegado } from './legacy.js';
import { obterPdfJs } from './libs.js';
import { normalizarTexto } from '../text/extract.js';
import { detectarIdioma } from '../text/idioma.js';
import { lerBytesDoArquivo, lerTextoDoArquivo } from '../core/dom.js';
import { extrairTextoLegendas } from '../text/subtitles.js';
import {
  ErroCaderno,
  FORMATO_CADERNO,
  MENSAGENS_CADERNO,
  validarCaderno,
} from '../study/caderno.js';
import {
  MODOS_CADERNO,
  abrirCopiaCaderno,
  lerIdentificacaoVisivel,
  lerMarcadorCaderno,
} from '../study/caderno-copia.js';
import { obterFflate } from '../epub/libs.js';

export const ORIGENS = Object.freeze({
  PACOTE: 'pacote',
  LEGADO: 'legado',
  TEXTO_LIVRE: 'texto-livre',
});

export class ErroImportacao extends Error {}

/** De onde veio um Caderno aberto: o JSON, um Caderno leve ou um Caderno completo (P10). */
export const ARQUIVOS_CADERNO = Object.freeze({
  JSON: 'json',
  LEVE: MODOS_CADERNO.LEVE,
  COMPLETO: MODOS_CADERNO.COMPLETO,
});

/**
 * Entrada da lista de arquivos abertos que representa um Caderno de Estudos.
 * O Caderno leve chega sem os dados (`caderno: null`), só com a identificação, e espera
 * o JSON correspondente.
 * @param {object|null} caderno
 * @param {string} nomeArquivo
 * @param {{arquivo?: string, identificacao?: object}} [opcoes]
 */
export function entradaCaderno(
  caderno,
  nomeArquivo,
  { arquivo = ARQUIVOS_CADERNO.JSON, identificacao = null } = {}
) {
  return {
    formato: FORMATO_CADERNO,
    id: caderno ? caderno.id : identificacao.id,
    caderno,
    nomeArquivo,
    arquivo,
    identificacao,
  };
}

/**
 * Abre o Caderno a partir do marcador lido (PDF ou EPUB). O fflate só é carregado quando a
 * cópia está compactada no marcador (PDF completo).
 */
export async function abrirEntradaCaderno(
  marcador,
  nomeArquivo,
  { json, carregarZip = obterFflate } = {}
) {
  const inflateSync = marcador.dados ? (await carregarZip()).inflateSync : undefined;
  const { modo, identificacao, caderno } = await abrirCopiaCaderno(marcador, { json, inflateSync });
  return entradaCaderno(caderno, nomeArquivo, { arquivo: modo, identificacao });
}

/**
 * Um arquivo sem marcador, mas com a identificação visível do Caderno no texto, perdeu a
 * cópia (foi impresso como PDF, convertido ou editado fora do app). Por enquanto é recusado;
 * a recuperação a partir das lições é o Prompt 11.
 * @throws {ErroCaderno}
 */
export function recusarCadernoSemCopia(texto) {
  if (lerIdentificacaoVisivel(texto)) throw new ErroCaderno(MENSAGENS_CADERNO.copiaAusente);
}

function extensao(nome) {
  return String(nome || '')
    .toLowerCase()
    .split('.')
    .pop();
}

function tituloDoArquivo(nome) {
  return String(nome || '')
    .replace(/\.[^.]+$/, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+\d{4}-\d{2}-\d{2}.*$/, '')
    .trim();
}

/** Monta um material (pacote + informações da origem) a partir de dados parciais. */
function criarMaterial(dados, { nomeArquivo, origem }) {
  const pacote = validarPacote({ app: APP.id, ...dados });
  if (!pacote) return null;
  return { ...pacote, nomeArquivo, origem };
}

/** Agrupa os fragmentos de uma página em linhas, pela posição vertical. */
function linhasDaPagina(itens) {
  const linhas = [];
  let ultimoY = null;
  let linha = '';
  let yLinha = null;
  const fechar = () => {
    if (linha.trim()) linhas.push({ texto: linha.trim(), y: yLinha });
    linha = '';
  };
  for (const item of itens) {
    if (typeof item.str !== 'string') continue;
    const y = Math.round(item.transform[5]);
    if (ultimoY !== null && Math.abs(y - ultimoY) > 3) {
      fechar();
      linha = item.str;
      yLinha = y;
    } else {
      if (!linha) yLinha = y;
      linha += (linha && item.str && !linha.endsWith(' ') ? ' ' : '') + item.str;
    }
    if (item.hasEOL) fechar();
    ultimoY = y;
  }
  fechar();
  return linhas;
}

/** Linha com espaço entre todas as letras ("O h o m e m e m o c i o n a l"). */
export function ehLinhaEspacada(texto) {
  const partes = texto.trim().split(/\s+/);
  return (
    partes.length >= 6 && partes.filter((p) => [...p].length === 1).length >= partes.length * 0.8
  );
}

const semEspacos = (texto) => texto.replace(/\s+/g, '');

/** Texto sem espaços, com a posição de cada caractere no texto original. */
function indiceSemEspacos(texto) {
  let compacto = '';
  const posicoes = [];
  for (let i = 0; i < texto.length; i++) {
    if (/\s/.test(texto[i])) continue;
    compacto += texto[i];
    posicoes.push(i);
  }
  return { compacto, posicoes };
}

/**
 * Corrige linhas espaçadas letra a letra. Em PDFs que posicionam cada letra
 * separadamente, a combinação de fragmentos do pdf.js 2.x põe um espaço entre todas
 * as letras e apaga a diferença entre letras e palavras. Para essas linhas, pede os
 * fragmentos sem combinação (que podem juntar várias linhas num só fragmento),
 * procura nele a mesma sequência de letras, na ordem da página, e aproveita só os
 * espaços. As letras nunca mudam, e as demais linhas ficam como estão. (Versões
 * novas do pdf.js ignoram a opção; aí a linha também fica como está.)
 */
async function corrigirLinhasEspacadas(pagina, linhas) {
  if (!linhas.some((linha) => ehLinhaEspacada(linha.texto))) return linhas;
  const { items } = await pagina.getTextContent({ disableCombineTextItems: true });
  const corrido = items.map((item) => (typeof item.str === 'string' ? item.str : '')).join(' ');
  const { compacto, posicoes } = indiceSemEspacos(corrido);
  let cursor = 0;
  return linhas.map((linha) => {
    if (!ehLinhaEspacada(linha.texto)) return linha;
    const letras = semEspacos(linha.texto);
    let inicio = compacto.indexOf(letras, cursor);
    if (inicio < 0) inicio = compacto.indexOf(letras);
    if (inicio < 0) return linha;
    cursor = inicio + letras.length;
    const trecho = corrido.slice(posicoes[inicio], posicoes[cursor - 1] + 1);
    return { ...linha, texto: trecho.replace(/\s+/g, ' ').trim() };
  });
}

/**
 * Reconstrói o texto de um PDF agrupando os fragmentos por linha (posição vertical).
 * @param {object} pdf documento do pdf.js
 */
export async function extrairTextoPdf(pdf) {
  let texto = '';
  for (let numero = 1; numero <= pdf.numPages; numero++) {
    const pagina = await pdf.getPage(numero);
    const conteudo = await pagina.getTextContent();
    const linhas = await corrigirLinhasEspacadas(pagina, linhasDaPagina(conteudo.items));
    for (const linha of linhas) texto += linha.texto + '\n';
    texto += '\n';
  }
  return texto;
}

/** Interpreta texto (de .txt ou extraído de PDF). */
export function interpretarTexto(texto, nomeArquivo) {
  const pacote = decodificarPacote(texto);
  if (pacote) return { ...pacote, nomeArquivo, origem: ORIGENS.PACOTE };

  const legado = interpretarLegado(texto);
  if (legado) {
    const material = criarMaterial(legado, { nomeArquivo, origem: ORIGENS.LEGADO });
    if (material) return material;
  }

  const limpo = normalizarTexto(texto);
  if (!limpo) throw new ErroImportacao(`"${nomeArquivo}" não contém texto legível.`);
  return criarMaterial(
    {
      tipo: TIPOS.TEXTO,
      titulo: tituloDoArquivo(nomeArquivo) || tituloPadrao(TIPOS.TEXTO),
      texto: limpo,
      // Texto de outra fonte: o idioma vem do próprio texto (sem certeza, o padrão).
      idioma: detectarIdioma(limpo) || undefined,
    },
    { nomeArquivo, origem: ORIGENS.TEXTO_LIVRE }
  );
}

/** Interpreta JSON exportado pelo app (v3) ou pelo analisador antigo. */
export function interpretarJSON(conteudo, nomeArquivo) {
  let dados;
  try {
    dados = JSON.parse(conteudo);
  } catch {
    throw new ErroImportacao(`"${nomeArquivo}" não é um JSON válido.`);
  }

  if (dados?.formato === FORMATO_CADERNO)
    return [entradaCaderno(validarCaderno(dados), nomeArquivo)];

  const lista = Array.isArray(dados?.materiais) ? dados.materiais : [dados];
  const materiais = lista
    .map((item) => validarPacote(item))
    .filter(Boolean)
    .map((p) => ({ ...p, nomeArquivo, origem: ORIGENS.PACOTE }));
  if (materiais.length) return materiais;

  // Formato do antigo "Verificar estudo": { itens: [...], tipoEstudo }
  if (Array.isArray(dados?.itens)) {
    const tipo = dados.tipoEstudo === TIPOS.FRASES ? TIPOS.FRASES : TIPOS.PALAVRAS;
    const material = criarMaterial(
      { tipo, titulo: tituloPadrao(tipo), itens: dados.itens },
      { nomeArquivo, origem: ORIGENS.LEGADO }
    );
    if (material) return [material];
  }

  if (dados?.dadosCompletos || dados?.progresso) {
    throw new ErroImportacao(
      `"${nomeArquivo}" é um backup de progresso de uma versão anterior e não é compatível com esta versão.`
    );
  }
  throw new ErroImportacao(`"${nomeArquivo}" não tem um formato reconhecido.`);
}

/**
 * Abre um PDF e devolve o material (ou a entrada do Caderno).
 * @param {Uint8Array} dadosBinarios
 * @param {string} nomeArquivo
 * @param {object} [pdfjsLib] injetável para testes
 * @param {{carregarZip?: Function}} [opcoes] fflate, para a cópia do Caderno completo
 */
export async function interpretarPdf(dadosBinarios, nomeArquivo, pdfjsLib, { carregarZip } = {}) {
  const lib = pdfjsLib || (await obterPdfJs());
  let pdf;
  try {
    // Só precisamos do texto e das propriedades; os avisos sobre fontes não importam aqui.
    // `isEvalSupported: false` impede o pdf.js de gerar código a partir das fontes do
    // arquivo (CVE-2024-4367, que afeta a 2.16). O app não desenha páginas e a CSP já
    // bloqueia `eval`: é uma terceira barreira, para PDFs de qualquer origem.
    pdf = await lib.getDocument({ data: dadosBinarios, verbosity: 0, isEvalSupported: false })
      .promise;
  } catch {
    throw new ErroImportacao(
      `Não foi possível abrir "${nomeArquivo}". O PDF pode estar corrompido.`
    );
  }
  try {
    const { info } = await pdf.getMetadata().catch(() => ({ info: {} }));
    // Caderno de Estudos: marcador próprio, verificado antes do pacote de material.
    const marcador = lerMarcadorCaderno(info?.Keywords);
    if (marcador) return await abrirEntradaCaderno(marcador, nomeArquivo, { carregarZip });
    const pacote = decodificarPacote(info?.Keywords) || decodificarPacote(info?.Subject);
    if (pacote) return { ...pacote, nomeArquivo, origem: ORIGENS.PACOTE };

    const texto = await extrairTextoPdf(pdf);
    if (!texto.trim()) {
      throw new ErroImportacao(
        `"${nomeArquivo}" não tem texto selecionável (pode ser um PDF digitalizado/imagem).`
      );
    }
    recusarCadernoSemCopia(texto);
    return interpretarTexto(texto, nomeArquivo);
  } finally {
    pdf.destroy?.();
  }
}

/** Arquivo de áudio (ex.: o MP3 do kit de estudo, que fica na mesma pasta do PDF). */
export function ehArquivoDeAudio(arquivo) {
  return (
    /^audio\//.test(arquivo?.type || '') ||
    ['mp3', 'wav', 'm4a', 'ogg', 'aac'].includes(extensao(arquivo?.name))
  );
}

/**
 * Lê um arquivo selecionado pelo usuário.
 * @param {File} arquivo
 * @returns {Promise<object[]>} lista de materiais (um arquivo JSON pode conter vários)
 */
export async function lerArquivo(arquivo) {
  const nome = arquivo.name || 'arquivo';
  const ext = extensao(nome);

  if (ext === 'pdf' || arquivo.type === 'application/pdf') {
    const buffer = await lerBytesDoArquivo(arquivo);
    return [await interpretarPdf(new Uint8Array(buffer), nome)];
  }
  if (ext === 'json') {
    return interpretarJSON(await lerTextoDoArquivo(arquivo), nome);
  }
  if (['srt', 'vtt'].includes(ext)) {
    const texto = extrairTextoLegendas(await lerTextoDoArquivo(arquivo));
    return [
      criarMaterial(
        { tipo: TIPOS.TEXTO, titulo: tituloDoArquivo(nome), texto },
        { nomeArquivo: nome, origem: ORIGENS.TEXTO_LIVRE }
      ),
    ];
  }
  if (['txt', 'md', 'text', 'markdown'].includes(ext) || arquivo.type.startsWith('text/')) {
    return [interpretarTexto(await lerTextoDoArquivo(arquivo), nome)];
  }
  throw new ErroImportacao(`Formato não suportado: "${nome}". Use PDF, TXT, MD, SRT, VTT ou JSON.`);
}
