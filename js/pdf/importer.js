/**
 * Leitura de arquivos para revisão: PDF, TXT, MD e JSON.
 *
 * Ordem de interpretação:
 * 0. Caderno de Estudos (marcador próprio no PDF, `formato: 'caderno'` no JSON);
 * 1. pacote de dados embutido (PDFs/JSON gerados pela versão 3) — fidelidade total;
 * 2. formatos das versões anteriores (lista numerada, texto personalizado);
 * 3. texto livre (tratado como um texto para leitura/estudo).
 */

import { APP, TYPES } from '../config.js';
import { decodePackage, defaultTitle, validatePackage } from './format.js';
import { parseLegacy } from './legacy.js';
import { getPdfJs } from './libs.js';
import { normalizeText } from '../text/extract.js';
import { detectLanguage } from '../text/language.js';
import { readFileBytes, readFileText } from '../core/dom.js';
import { extractSubtitleText } from '../text/subtitles.js';
import { NotebookError, NOTEBOOK_FORMAT, validateNotebook } from '../study/notebook.js';
import {
  NOTEBOOK_MODES,
  BROKEN_COPY_REASONS,
  openNotebookCopy,
  readVisibleIdentification,
  readNotebookMarker,
} from '../study/notebook-copy.js';
import { getFflate } from '../epub/libs.js';

export const ORIGINS = Object.freeze({
  PACOTE: 'pacote',
  LEGADO: 'legado',
  TEXTO_LIVRE: 'texto-livre',
});

export class ImportError extends Error {}

/**
 * De onde veio um Caderno aberto: o JSON, um Caderno leve, um Caderno completo (P10) ou um
 * Caderno com a cópia do JSON quebrada (Prompt 11: convertido ou editado fora do app).
 */
export const NOTEBOOK_FILES = Object.freeze({
  JSON: 'json',
  LEVE: NOTEBOOK_MODES.LEVE,
  COMPLETO: NOTEBOOK_MODES.COMPLETO,
  QUEBRADO: 'quebrado',
});

/**
 * Entrada da lista de arquivos abertos que representa um Caderno de Estudos.
 * O Caderno leve e o Caderno com a cópia quebrada chegam sem os dados (`caderno: null`), só
 * com a identificação, e esperam o JSON correspondente (ou outro Caderno íntegro).
 * @param {object|null} caderno
 * @param {string} nomeArquivo
 * @param {{arquivo?: string, identificacao?: object, motivo?: string}} [opcoes] `motivo`
 *   (só na cópia quebrada): `copiaAlterada` ou `copiaAusente`
 */
export function notebookEntry(
  caderno,
  nomeArquivo,
  { arquivo = NOTEBOOK_FILES.JSON, identificacao = null, motivo } = {}
) {
  return {
    formato: NOTEBOOK_FORMAT,
    id: caderno ? caderno.id : identificacao.id,
    caderno,
    nomeArquivo,
    arquivo,
    identificacao,
    ...(motivo ? { motivo } : {}),
  };
}

/** Entrada de um Caderno com a cópia do JSON quebrada (Prompt 11). */
const entradaQuebrada = (nomeArquivo, identificacao, motivo) =>
  notebookEntry(null, nomeArquivo, { arquivo: NOTEBOOK_FILES.QUEBRADO, identificacao, motivo });

/**
 * Abre o Caderno a partir do marcador lido (PDF ou EPUB). O fflate só é carregado quando a
 * cópia está compactada no marcador (PDF completo). Soma diferente ou cópia ausente não
 * recusam o arquivo: viram a entrada da cópia quebrada, que pede o JSON (Prompt 11).
 */
export async function openNotebookEntry(
  marcador,
  nomeArquivo,
  { json, carregarZip = getFflate } = {}
) {
  try {
    const inflateSync = marcador.dados ? (await carregarZip()).inflateSync : undefined;
    const { modo, identificacao, caderno } = await openNotebookCopy(marcador, {
      json,
      inflateSync,
    });
    return notebookEntry(caderno, nomeArquivo, { arquivo: modo, identificacao });
  } catch (erro) {
    if (erro instanceof NotebookError && BROKEN_COPY_REASONS.includes(erro.motivo)) {
      return entradaQuebrada(nomeArquivo, marcador.identificacao, erro.motivo);
    }
    throw erro;
  }
}

/**
 * Um arquivo sem marcador, mas com a identificação visível do Caderno no texto, perdeu o
 * marcador (foi impresso como PDF, convertido ou editado fora do app). Pelo modo visível:
 * o leve continua leve (não havia cópia a perder) e o completo é a cópia quebrada.
 * @returns {object|null} a entrada do Caderno, ou null se o texto não tiver a identificação
 */
export function notebookEntryWithoutMarker(texto, nomeArquivo) {
  const visivel = readVisibleIdentification(texto);
  if (!visivel) return null;
  if (visivel.modo === NOTEBOOK_MODES.LEVE) {
    return notebookEntry(null, nomeArquivo, {
      arquivo: NOTEBOOK_FILES.LEVE,
      identificacao: visivel.identificacao,
    });
  }
  return entradaQuebrada(nomeArquivo, visivel.identificacao, 'copiaAusente');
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
  const pacote = validatePackage({ app: APP.id, ...dados });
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
export function isSpacedLine(texto) {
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
  if (!linhas.some((linha) => isSpacedLine(linha.texto))) return linhas;
  const { items } = await pagina.getTextContent({ disableCombineTextItems: true });
  const corrido = items.map((item) => (typeof item.str === 'string' ? item.str : '')).join(' ');
  const { compacto, posicoes } = indiceSemEspacos(corrido);
  let cursor = 0;
  return linhas.map((linha) => {
    if (!isSpacedLine(linha.texto)) return linha;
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
export async function extractPdfText(pdf) {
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
export function parseText(texto, nomeArquivo) {
  const pacote = decodePackage(texto);
  if (pacote) return { ...pacote, nomeArquivo, origem: ORIGINS.PACOTE };

  const legado = parseLegacy(texto);
  if (legado) {
    const material = criarMaterial(legado, { nomeArquivo, origem: ORIGINS.LEGADO });
    if (material) return material;
  }

  const limpo = normalizeText(texto);
  if (!limpo) throw new ImportError(`"${nomeArquivo}" não contém texto legível.`);
  return criarMaterial(
    {
      tipo: TYPES.TEXTO,
      titulo: tituloDoArquivo(nomeArquivo) || defaultTitle(TYPES.TEXTO),
      texto: limpo,
      // Texto de outra fonte: o idioma vem do próprio texto (sem certeza, o padrão).
      idioma: detectLanguage(limpo) || undefined,
    },
    { nomeArquivo, origem: ORIGINS.TEXTO_LIVRE }
  );
}

/** Interpreta JSON exportado pelo app (v3) ou pelo analisador antigo. */
export function parseJson(conteudo, nomeArquivo) {
  let dados;
  try {
    dados = JSON.parse(conteudo);
  } catch {
    throw new ImportError(`"${nomeArquivo}" não é um JSON válido.`);
  }

  if (dados?.formato === NOTEBOOK_FORMAT)
    return [notebookEntry(validateNotebook(dados), nomeArquivo)];

  const lista = Array.isArray(dados?.materiais) ? dados.materiais : [dados];
  const materiais = lista
    .map((item) => validatePackage(item))
    .filter(Boolean)
    .map((p) => ({ ...p, nomeArquivo, origem: ORIGINS.PACOTE }));
  if (materiais.length) return materiais;

  // Formato do antigo "Verificar estudo": { itens: [...], tipoEstudo }
  if (Array.isArray(dados?.itens)) {
    const tipo = dados.tipoEstudo === TYPES.FRASES ? TYPES.FRASES : TYPES.PALAVRAS;
    const material = criarMaterial(
      { tipo, titulo: defaultTitle(tipo), itens: dados.itens },
      { nomeArquivo, origem: ORIGINS.LEGADO }
    );
    if (material) return [material];
  }

  if (dados?.dadosCompletos || dados?.progresso) {
    throw new ImportError(
      `"${nomeArquivo}" é um backup de progresso de uma versão anterior e não é compatível com esta versão.`
    );
  }
  throw new ImportError(`"${nomeArquivo}" não tem um formato reconhecido.`);
}

/**
 * Abre um PDF e devolve o material (ou a entrada do Caderno).
 * @param {Uint8Array} dadosBinarios
 * @param {string} nomeArquivo
 * @param {object} [pdfjsLib] injetável para testes
 * @param {{carregarZip?: Function}} [opcoes] fflate, para a cópia do Caderno completo
 */
export async function parsePdf(dadosBinarios, nomeArquivo, pdfjsLib, { carregarZip } = {}) {
  const lib = pdfjsLib || (await getPdfJs());
  let pdf;
  try {
    // Só precisamos do texto e das propriedades; os avisos sobre fontes não importam aqui.
    // `isEvalSupported: false` impede o pdf.js de gerar código a partir das fontes do
    // arquivo (CVE-2024-4367, que afeta a 2.16). O app não desenha páginas e a CSP já
    // bloqueia `eval`: é uma terceira barreira, para PDFs de qualquer origem.
    pdf = await lib.getDocument({ data: dadosBinarios, verbosity: 0, isEvalSupported: false })
      .promise;
  } catch {
    throw new ImportError(`Não foi possível abrir "${nomeArquivo}". O PDF pode estar corrompido.`);
  }
  try {
    const { info } = await pdf.getMetadata().catch(() => ({ info: {} }));
    // Caderno de Estudos: marcador próprio, verificado antes do pacote de material.
    const marcador = readNotebookMarker(info?.Keywords);
    if (marcador) return await openNotebookEntry(marcador, nomeArquivo, { carregarZip });
    const pacote = decodePackage(info?.Keywords) || decodePackage(info?.Subject);
    if (pacote) return { ...pacote, nomeArquivo, origem: ORIGINS.PACOTE };

    const texto = await extractPdfText(pdf);
    if (!texto.trim()) {
      throw new ImportError(
        `"${nomeArquivo}" não tem texto selecionável (pode ser um PDF digitalizado/imagem).`
      );
    }
    const semMarcador = notebookEntryWithoutMarker(texto, nomeArquivo);
    if (semMarcador) return semMarcador;
    return parseText(texto, nomeArquivo);
  } finally {
    pdf.destroy?.();
  }
}

/** Arquivo de áudio (ex.: o MP3 do kit de estudo, que fica na mesma pasta do PDF). */
export function isAudioFile(arquivo) {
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
export async function readFile(arquivo) {
  const nome = arquivo.name || 'arquivo';
  const ext = extensao(nome);

  if (ext === 'pdf' || arquivo.type === 'application/pdf') {
    const buffer = await readFileBytes(arquivo);
    return [await parsePdf(new Uint8Array(buffer), nome)];
  }
  if (ext === 'json') {
    return parseJson(await readFileText(arquivo), nome);
  }
  if (['srt', 'vtt'].includes(ext)) {
    const texto = extractSubtitleText(await readFileText(arquivo));
    return [
      criarMaterial(
        { tipo: TYPES.TEXTO, titulo: tituloDoArquivo(nome), texto },
        { nomeArquivo: nome, origem: ORIGINS.TEXTO_LIVRE }
      ),
    ];
  }
  if (['txt', 'md', 'text', 'markdown'].includes(ext) || arquivo.type.startsWith('text/')) {
    return [parseText(await readFileText(arquivo), nome)];
  }
  throw new ImportError(`Formato não suportado: "${nome}". Use PDF, TXT, MD, SRT, VTT ou JSON.`);
}
