/**
 * Montagem do conteúdo do Caderno para os arquivos visíveis (fase P4).
 *
 * Transforma o Caderno validado em dados prontos para desenhar: capa, sumário e uma
 * entrada por sessão, com o cabeçalho de revisão e o pacote do material. O PDF
 * (`js/pdf/caderno.js`) e o EPUB (`js/epub/caderno.js`) usam esta mesma montagem, então
 * os dois mostram as mesmas informações na mesma ordem.
 */

import { ETAPAS_REVISAO, IDIOMA_INTERFACE_PADRAO } from '../config.js';
import { carimboArquivo, slug } from '../core/utils.js';
import { validarCaderno } from './caderno.js';

/**
 * Endereço do site impresso na capa (igual ao `homepage` do package.json; um teste confere).
 * É só texto e link no arquivo: o app não faz requisição a ele.
 */
export const SITE_APP = 'https://joshpcbrrj.github.io/projeto-palavras/';

const CAPA = /^data:image\/(png|jpeg|webp);base64,(.+)$/;

/** Nome-base dos arquivos do Caderno: `caderno_<título>_<AAAA-MM-DD>_<HHhMM>`. */
export function nomeBaseCaderno(caderno, data = new Date()) {
  return `caderno_${slug(caderno.titulo, 30)}_${carimboArquivo(data)}`;
}

/** Separa o tipo e os dados da imagem de capa (data URL já validada no Caderno). */
export function lerImagemCapa(imagemCapa) {
  const partes = typeof imagemCapa === 'string' && imagemCapa.match(CAPA);
  if (!partes) return null;
  const formato = partes[1] === 'jpeg' ? 'JPEG' : partes[1].toUpperCase();
  return { formato, mime: `image/${partes[1]}`, base64: partes[2], dataUrl: imagemCapa };
}

const ASSINATURAS = {
  'image/png': (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47,
  'image/jpeg': (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  'image/webp': (b) =>
    String.fromCharCode(...b.subarray(0, 4)) === 'RIFF' &&
    String.fromCharCode(...b.subarray(8, 12)) === 'WEBP',
};

/**
 * Bytes da imagem de capa, conferindo a assinatura do formato declarado.
 * Retorna null se o base64 for inválido ou se o conteúdo não for do formato declarado.
 */
export function bytesDaCapa(capa) {
  if (!capa) return null;
  let binario;
  try {
    binario = atob(capa.base64);
  } catch {
    return null;
  }
  const bytes = Uint8Array.from(binario, (c) => c.charCodeAt(0));
  return bytes.length >= 12 && ASSINATURAS[capa.mime]?.(bytes) ? bytes : null;
}

/**
 * Dados prontos para desenhar o Caderno.
 * @param {object} caderno Caderno (validado aqui)
 * @param {object} [opcoes]
 * @param {string} [opcoes.idiomaInterface] idioma dos rótulos
 * @returns {{
 *   caderno: object, titulo: string, idioma: string, idiomaInterface: string, site: string,
 *   criador?: string, dataCriacao: string, dataAtualizacao: string, versaoConteudo: number,
 *   capa: null | {formato: string, mime: string, base64: string, dataUrl: string},
 *   sessoes: {numero: number, id: string, titulo: string, modo: string, dataCriacao: string,
 *     dataRevisao: string, etapaRevisao: number, totalEtapas: number, intervaloDias: number,
 *     pacote: object}[]
 * }}
 */
export function montarConteudoCaderno(caderno, { idiomaInterface = IDIOMA_INTERFACE_PADRAO } = {}) {
  const valido = validarCaderno(caderno);
  return {
    caderno: valido,
    titulo: valido.titulo,
    idioma: valido.idioma,
    idiomaInterface,
    site: SITE_APP,
    ...(valido.criador ? { criador: valido.criador } : {}),
    dataCriacao: valido.dataCriacao,
    dataAtualizacao: valido.dataAtualizacao,
    versaoConteudo: valido.versaoConteudo,
    capa: lerImagemCapa(valido.imagemCapa),
    sessoes: valido.sessoes.map((sessao, indice) => ({
      numero: indice + 1,
      id: sessao.id,
      titulo: sessao.titulo,
      modo: sessao.modo,
      dataCriacao: sessao.dataCriacao,
      dataRevisao: sessao.dataRevisao,
      etapaRevisao: sessao.etapaRevisao,
      totalEtapas: ETAPAS_REVISAO.length,
      intervaloDias: ETAPAS_REVISAO[sessao.etapaRevisao],
      // Os rótulos do material seguem o idioma escolhido para o Caderno.
      pacote: { ...sessao.conteudo, idiomaInterface },
    })),
  };
}
